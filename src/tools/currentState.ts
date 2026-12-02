import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { registerCapabilityAssessmentTools } from './capabilityAssessmentTools.js';
import { buildUniversalCapabilityDiscovery } from '../provisioning/universalCapabilityDiscovery.js';
import { schemaDigest, searchRegisteredCapabilities, compareCapabilityDigest, projectCapabilityCoverage, projectCapabilityDiagnosis, projectCapabilityRelease } from '../currentState/capabilityDiscovery.js';
import { getCurrentToolCatalog, type CurrentToolCatalog } from '../currentState/toolCatalog.js';

import { createCurrentStateService, type CurrentStateService } from '../currentState/service.js';
import type { ProgramNextWorkSource } from '../governance/nextWorkProjection.js';
import { loadProgramProjection, loadReadinessLibrary } from '../governance/programBlueprintMaterialization.js';
import { liveStateEngine } from '../liveState/engine.js';
import { sessionRequestFromToolExtra, getGovernedSessionToolDependencies, type GovernedSessionToolExtra } from './governedSessions.js';
import { getGovernedTaskToolDependencies } from './governedTasks.js';

export const CURRENT_STATE_RESOURCE_URI = 'mcp://wealthtech/current-state/inventory';

let sharedService: CurrentStateService | null = null;
let deployedProgram: Promise<ProgramNextWorkSource> | null = null;

/**
 * DISPATCH-03: the program projection and readiness library ship with the
 * deployed revision, so one successful load serves the process; a failed load
 * is retried on the next read and the inventory reports it as unavailable.
 */
export function loadDeployedProgramSource(): Promise<ProgramNextWorkSource | null> {
  const pending = deployedProgram ??= Promise.all([loadProgramProjection(), loadReadinessLibrary()])
    .then(([snapshot, library]) => ({ ...snapshot, library }));
  return pending.catch(() => {
    if (deployedProgram === pending) deployedProgram = null;
    return null;
  });
}

export function getCurrentStateService(): CurrentStateService {
  if (sharedService) return sharedService;
  const taskDependencies = getGovernedTaskToolDependencies();
  const operational = getGovernedSessionToolDependencies();
  sharedService = createCurrentStateService({
    liveState: liveStateEngine,
    tasks: taskDependencies.queue,
    sessions: operational.sessions,
    locks: operational.locks,
    program: loadDeployedProgramSource
  });
  return sharedService;
}

function errorCode(error: unknown): string {
  const message = error instanceof Error ? error.message : '';
  return /^[A-Z][A-Z0-9_]{2,79}$/.test(message) ? message : 'CURRENT_STATE_INVENTORY_UNAVAILABLE';
}

export function registerCurrentStateTools(server: McpServer, service: CurrentStateService = getCurrentStateService(), catalogue: () => CurrentToolCatalog = getCurrentToolCatalog): void {
  const inventory = (extra: GovernedSessionToolExtra) => service.getInventory(sessionRequestFromToolExtra(extra));
  server.registerResource(
    'wealthtech-current-state-inventory',
    CURRENT_STATE_RESOURCE_URI,
    {
      title: 'WealthTech Current-State Inventory',
      description: 'Cartographie dérivée et bornée des capacités, architectures, audits, sessions et tâches courantes.',
      mimeType: 'application/json',
      annotations: { audience: ['assistant'], priority: 1 }
    },
    async (_uri, extra) => {
      try {
        return { contents: [{ uri: CURRENT_STATE_RESOURCE_URI, mimeType: 'application/json', text: JSON.stringify(await inventory(extra)) }] };
      } catch (error) {
        return { contents: [{ uri: CURRENT_STATE_RESOURCE_URI, mimeType: 'application/json', text: JSON.stringify({ ok: false, error: { code: errorCode(error) } }) }] };
      }
    }
  );
  server.registerTool('mcp_get_current_state_inventory', {
    title: 'Get Current-State Inventory',
    description: 'Retourne la dernière cartographie dérivée, la baseline d’audit, les sessions et la file de travail.',
    inputSchema: {},
    annotations: { readOnlyHint: true, destructiveHint: false }
  }, async (_input, extra) => {
    try {
      return { content: [{ type: 'text' as const, text: JSON.stringify(await inventory(extra)) }] };
    } catch (error) {
      return { isError: true, content: [{ type: 'text' as const, text: JSON.stringify({ ok: false, error: { code: errorCode(error) } }) }] };
    }
  });

  // Read-only projections of the same runtime registration authority.
  // Registration does not prove client callability or execution authorization.
  const reply = (value: unknown) => ({ content: [{ type: 'text' as const, text: JSON.stringify(value) }] });
  const missing = () => ({ isError: true, ...reply({ ok: false, error: { code: 'CAPABILITY_NOT_REGISTERED' } }) });
  const name = z.string().min(1).max(160).regex(/^[A-Za-z0-9][A-Za-z0-9._:/-]*$/);
  server.registerTool('mcp_get_capability_catalogue', {
    title: 'Get Capability Catalogue',
    description: 'Liste paginee des outils MCP enregistres et de leurs empreintes de contrat.',
    inputSchema: { offset: z.number().int().min(0).optional(), limit: z.number().int().min(1).max(100).optional() },
    annotations: { readOnlyHint: true, destructiveHint: false }
  }, async ({ offset = 0, limit = 50 }) => {
    const current = catalogue();
    const tools = current.tools.slice(offset, offset + limit).map(({ name, title, surface, contractDigest }) => ({
      name, title, surface, contractDigest
    }));
    return reply({
      ok: true, authority: 'current_state_tool_catalog', catalogueDigest: current.catalogueDigest,
      total: current.tools.length, offset, limit, tools,
      nextOffset: offset + tools.length < current.tools.length ? offset + tools.length : null,
      executionAuthorized: false, clientCallabilityAttested: false
    });
  });
  server.registerTool('mcp_get_capability_contract', {
    title: 'Get Capability Contract',
    description: "Retourne le contrat exact d'un outil MCP enregistre, sans autoriser son execution.",
    inputSchema: { name },
    annotations: { readOnlyHint: true, destructiveHint: false }
  }, async ({ name }) => {
    const current = catalogue();
    const contract = current.tools.find(tool => tool.name === name);
    return contract ? reply({
      ok: true, authority: 'current_state_tool_catalog', catalogueDigest: current.catalogueDigest,
      contract, executionAuthorized: false, clientCallabilityAttested: false
    }) : missing();
  });
  server.registerTool('mcp_get_tool_schema', {
    title: 'Get Tool Schema',
    description: "Retourne le schema d'entree exact d'un outil MCP enregistre.",
    inputSchema: { name },
    annotations: { readOnlyHint: true, destructiveHint: false }
  }, async ({ name }) => {
    const current = catalogue();
    const contract = current.tools.find(tool => tool.name === name);
    return contract ? reply({
      ok: true, authority: 'current_state_tool_catalog', catalogueDigest: current.catalogueDigest,
      name: contract.name, contractDigest: contract.contractDigest, inputSchema: contract.inputSchema, schemaDigest: schemaDigest(contract),
      executionAuthorized: false, clientCallabilityAttested: false
    }) : missing();
  });

  // CAT: bounded read projections, using the existing native catalogue and session evidence.
  const page = { offset: z.number().int().min(0).optional(), limit: z.number().int().min(1).max(100).optional() };
  const expectedDigest = z.string().regex(/^[a-f0-9]{64}$/);
  const expectedRevision = z.string().regex(/^[a-f0-9]{40}$/);
  const readAnnotations = { readOnlyHint: true, destructiveHint: false };
  const evidenceReply = (current: CurrentToolCatalog, value: object) => reply({
    ok: true, authority: 'current_state_tool_catalog', catalogueDigest: current.catalogueDigest,
    ...value, executionAuthorized: false, clientCallabilityAttested: false
  });
  const inventoryError = (error: unknown) => ({ isError: true, ...reply({ ok: false, error: { code: errorCode(error) } }) });
  server.registerTool('mcp_search_capabilities', {
    title: 'Search Capabilities', description: 'Recherche litterale et paginee dans les contrats MCP enregistres.',
    inputSchema: { query: z.string().min(1).max(160).regex(/\S/), ...page }, annotations: readAnnotations
  }, async ({ query, offset = 0, limit = 50 }) => {
    const current = catalogue();
    return evidenceReply(current, searchRegisteredCapabilities(current, query, offset, limit));
  });
  server.registerTool('mcp_discover_capabilities', {
    title: 'Discover Capabilities', description: 'Decouvre les cibles GD-U et leurs raccordements au catalogue natif, sans autorisation implicite.', inputSchema: page, annotations: readAnnotations
  }, async ({ offset = 0, limit = 50 }) => {
    const current = catalogue();
    return evidenceReply(current, { discovery: buildUniversalCapabilityDiscovery({
      existingToolNames: current.tools.map(t => t.name), registeredTools: current.tools,
      offset, limit
    }) });
  });
  server.registerTool('mcp_get_capability_version', {
    title: 'Get Capability Version', description: 'Retourne la version du catalogue et les empreintes exactes du contrat et du schema.', inputSchema: { name }, annotations: readAnnotations
  }, async ({ name }) => {
    const current = catalogue();
    const contract = current.tools.find(t => t.name === name);
    return contract ? evidenceReply(current, { name, catalogueVersion: current.catalogueVersion,
      contractDigest: contract.contractDigest, schemaDigest: schemaDigest(contract) }) : missing();
  });
  server.registerTool('mcp_validate_capability_contract', {
    title: 'Validate Capability Contract', description: 'Compare une empreinte de contrat attendue au contrat natif actuel, sans invocation.', inputSchema: { name, expectedDigest }, annotations: readAnnotations
  }, async ({ name, expectedDigest }) => {
    const current = catalogue();
    const contract = current.tools.find(t => t.name === name);
    return contract ? evidenceReply(current, { name, ...compareCapabilityDigest(contract, expectedDigest, 'contract') }) : missing();
  });
  server.registerTool('mcp_validate_tool_schema', {
    title: 'Validate Tool Schema', description: 'Compare une empreinte de schema attendue au schema natif actuel, sans invocation.', inputSchema: { name, expectedDigest }, annotations: readAnnotations
  }, async ({ name, expectedDigest }) => {
    const current = catalogue();
    const contract = current.tools.find(t => t.name === name);
    return contract ? evidenceReply(current, { name, ...compareCapabilityDigest(contract, expectedDigest, 'schema') }) : missing();
  });
  server.registerTool('mcp_get_capability_coverage', {
    title: 'Get Capability Coverage', description: 'Compare les outils enregistres aux observations de la session cliente courante.', inputSchema: {}, annotations: readAnnotations
  }, async (_input, extra) => {
    try {
      const current = await inventory(extra);
      return evidenceReply(current.catalogue, { toolSurface: projectCapabilityCoverage(current) });
    } catch (error) { return inventoryError(error); }
  });
  server.registerTool('mcp_diagnose_missing_capability', {
    title: 'Diagnose Missing Capability', description: 'Distingue absence du registre et callabilite cliente non attestee, sans inferer de droits.', inputSchema: { name }, annotations: readAnnotations
  }, async ({ name }, extra) => {
    try {
      const current = await inventory(extra);
      return evidenceReply(current.catalogue, projectCapabilityDiagnosis(current, name));
    } catch (error) { return inventoryError(error); }
  });
  server.registerTool('mcp_verify_capability_release', {
    title: 'Verify Capability Release', description: 'Compare le contrat et la revision attendus aux preuves Live State courantes, sans invocation.', inputSchema: { name, expectedDigest, expectedRevision }, annotations: readAnnotations
  }, async ({ name, expectedDigest, expectedRevision }, extra) => {
    try {
      const current = await inventory(extra);
      return evidenceReply(current.catalogue, projectCapabilityRelease(current, name, expectedDigest, expectedRevision));
    } catch (error) { return inventoryError(error); }
  });

  registerCapabilityAssessmentTools(server, inventory, errorCode);
}
