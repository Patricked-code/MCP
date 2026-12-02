import assert from 'node:assert/strict';
import test from 'node:test';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { CurrentStateInventory } from '../src/currentState/service.js';
import { registerCapabilityAssessmentTools } from '../src/tools/capabilityAssessmentTools.js';

const NOW = '2026-12-02T04:36:00Z';
const TASK = 'TASK-20261202-001';
const SESSION = '11111111-1111-4111-8111-111111111111';
const HASH = 'b'.repeat(64);
function fixture() {
  const handlers = new Map<string, (input: any, extra: any) => Promise<any>>();
  const configs = new Map<string, any>();
  const server = { registerTool(name: string, config: any, handler: any) { handlers.set(name, handler); configs.set(name, config); } } as unknown as McpServer;
  const state = { generatedAt: NOW, catalogue: { catalogueDigest: HASH, tools: [{ name: 'tool_a', contractDigest: HASH }] },
    coordination: { session: { governedSessionId: SESSION } }, sessions: [], liveState: null, contradictions: [],
    currentTask: { taskId: TASK, taskRevision: 7, ownerGovernedSessionId: SESSION, nextAction: 'tool_a' }, source: { taskStoreRevision: 9 } } as unknown as CurrentStateInventory;
  const context = { sessionId: 'actual-transport' };
  let loads = 0;
  registerCapabilityAssessmentTools(server, async extra => { assert.equal(extra, context); loads++; return state; }, () => 'INVENTORY_UNAVAILABLE');
  const call = async (name: string, input: any) => {
    const response = await handlers.get(name)!(input, context);
    return JSON.parse(response.content[0].text);
  };
  return { handlers, configs, call, state, loads: () => loads };
}

test('four registered handlers share the existing inventory loader and never invoke targets', async () => {
  const { call, handlers, configs, loads } = fixture();
  assert.equal(handlers.size, 4);
  for (const [tool, config] of configs) {
    assert.equal(config.annotations.readOnlyHint, true, tool);
    assert.equal(config.annotations.destructiveHint, false, tool);
  }
  const ready = await call('mcp_check_capability_readiness', { name: 'tool_a' });
  const health = await call('mcp_get_capability_health', { name: 'tool_a' });
  const rights = await call('mcp_get_capability_permissions', { name: 'tool_a' });
  const resolution = await call('mcp_resolve_capabilities_for_task', { taskId: TASK, expectedTaskRevision: 7 });
  assert.equal(ready.projection.readiness.status, 'UNVERIFIED');
  assert.equal(health.projection.providerHealth, 'UNKNOWN');
  assert.equal(rights.projection.authorization.status, 'UNKNOWN');
  assert.equal(resolution.projection.capabilities[0].name, 'tool_a');
  assert.equal(resolution.projection.requiredSetComplete, false);
  for (const result of [ready, health, rights, resolution]) {
    assert.equal(result.executionAuthorized, false);
    assert.equal(result.invocationPerformed, false);
    assert.equal(result.mutationPerformed, false);
  }
  assert.equal(loads(), 4);
});

test('invalid input and stale task revisions do not produce positive proofs', async () => {
  const { call, configs, state } = fixture();
  const taskSchema = configs.get('mcp_resolve_capabilities_for_task').inputSchema;
  assert.equal(taskSchema.expectedTaskRevision.safeParse(-1).success, false);
  assert.equal(taskSchema.proposedNames.safeParse(Array(51).fill('tool_a')).success, false);
  assert.equal(configs.get('mcp_check_capability_readiness').inputSchema.name.safeParse(' ').success, false);
  const stale = await call('mcp_resolve_capabilities_for_task', { taskId: TASK, expectedTaskRevision: 6 });
  assert.equal(stale.projection.status, 'BLOCKED');
  state.coordination = { ...state.coordination, session: null };
  const unbound = await call('mcp_resolve_capabilities_for_task', { taskId: TASK, expectedTaskRevision: 7 });
  assert.equal(unbound.projection.status, 'BLOCKED');
});
