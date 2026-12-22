import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { GovernedSessionToolExtra } from './governedSessions.js';
import type { CurrentStateInventory } from '../currentState/service.js';
import { projectCapabilityDiagnosis, projectCapabilityRelease } from '../currentState/capabilityDiscovery.js';
import { createCapabilityAssessment, resolveTaskCapabilitySet } from '../currentState/capabilityAssessment.js';

// The caller supplies the existing authenticated Current-State inventory loader.
// This adapter performs no target invocation or write and does not accept a session ID.
export function registerCapabilityAssessmentTools(
  server: McpServer,
  inventory: (extra: GovernedSessionToolExtra) => Promise<CurrentStateInventory>,
  errorCode: (error: unknown) => string
): void {
  const name = z.string().min(1).max(160).regex(/^[A-Za-z0-9][A-Za-z0-9._:/-]*$/);
  const annotations = { readOnlyHint: true, destructiveHint: false };
  const ports = { diagnose: projectCapabilityDiagnosis, verifyRelease: projectCapabilityRelease };
  const reply = (value: unknown) => ({ content: [{ type: 'text' as const, text: JSON.stringify(value) }] });
  async function observe<T>(extra: GovernedSessionToolExtra, project: (state: CurrentStateInventory) => T) {
    try {
      const state = await inventory(extra);
      return reply({ ok: true, authority: 'current_state_tool_catalog', projection: project(state),
        executionAuthorized: false, invocationPerformed: false, mutationPerformed: false });
    } catch (error) {
      return { isError: true, ...reply({ ok: false, error: { code: errorCode(error) } }) };
    }
  }
  server.registerTool('mcp_check_capability_readiness', {
    title: 'Check Capability Readiness',
    description: 'Compose les preuves natives de registration, callabilite, revision et autorisation sans admettre une execution.',
    inputSchema: { name }, annotations
  }, async ({ name }, extra) => observe(extra, state => createCapabilityAssessment(state, name, ports)));
  server.registerTool('mcp_get_capability_health', {
    title: 'Get Capability Health',
    description: 'Observe la sante runtime et la callabilite attestee; ne pretend pas tester le fournisseur cible.',
    inputSchema: { name }, annotations
  }, async ({ name }, extra) => observe(extra, state => {
    const { health, observedAt, catalogueDigest, contractDigest } = createCapabilityAssessment(state, name, ports);
    return { name, observedAt, catalogueDigest, contractDigest, ...health };
  }));
  server.registerTool('mcp_get_capability_permissions', {
    title: 'Get Capability Permissions',
    description: 'Retourne la preuve native d autorisation du contexte courant sans inferer les droits fournisseur.',
    inputSchema: { name }, annotations
  }, async ({ name }, extra) => observe(extra, state => {
    const { permissions, observedAt, catalogueDigest, contractDigest } = createCapabilityAssessment(state, name, ports);
    return { name, observedAt, catalogueDigest, contractDigest, ...permissions };
  }));
  server.registerTool('mcp_resolve_capabilities_for_task', {
    title: 'Resolve Capabilities for Task',
    description: 'Resout l action exacte de la tache liee et les noms proposes; ne pretend pas connaitre toutes les exigences.',
    inputSchema: {
      taskId: z.string().regex(/^TASK-[0-9]{8}-[0-9]{3,}$/).max(64),
      expectedTaskRevision: z.number().int().min(0), proposedNames: z.array(name).max(50).optional()
    }, annotations
  }, async (input, extra) => observe(extra, state => resolveTaskCapabilitySet(state, input, ports)));
}
