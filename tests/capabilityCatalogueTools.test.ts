import assert from 'node:assert/strict';
import test from 'node:test';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { CurrentToolCatalog } from '../src/currentState/toolCatalog.js';

process.env.MCP_AUTH_TOKEN ??= 'mcp-unit-test-value-20260822-abcdef';
process.env.S1_HOST ??= '127.0.0.1';
process.env.S1_KEY_PATH ??= '/tmp/mcp-unit-test-s1-key';
process.env.S2_HOST ??= '127.0.0.1';
process.env.S2_KEY_PATH ??= '/tmp/mcp-unit-test-s2-key';
const { registerCurrentStateTools } = await import('../src/tools/currentState.js');

const schema = { type: 'object', properties: { value: { type: 'string' } } };
const contracts = ['a_tool', 'b_tool', 'c_tool'].map((name) => ({
  name, title: null, description: null, surface: 'read' as const,
  annotations: { readOnlyHint: true, destructiveHint: false },
  inputSchema: schema, contractDigest: 'a'.repeat(64)
}));
function fixture() {
  const handlers = new Map<string, (input: any) => Promise<any>>();
  const configs = new Map<string, any>();
  const server = {
    registerResource() {},
    registerTool(name: string, config: unknown, handler: (input: any) => Promise<any>) {
      handlers.set(name, handler);
      configs.set(name, config);
    }
  } as unknown as McpServer;
  const catalogue = { catalogueDigest: 'b'.repeat(64), tools: contracts } as CurrentToolCatalog;
  registerCurrentStateTools(server, { async getInventory() { throw Error('inventory not needed'); } }, () => catalogue);
  const call = async (name: string, input: any) => {
    const result = await handlers.get(name)!(input);
    return { result, body: JSON.parse(result.content[0].text) };
  };
  return { call, configs };
}

test('capability catalogue exposes bounded pages from the native registry', async () => {
  const { call, configs } = fixture();
  const first = (await call('mcp_get_capability_catalogue', { offset: 0, limit: 2 })).body;
  assert.equal(first.total, 3);
  assert.deepEqual(first.tools.map((t: any) => t.name), ['a_tool', 'b_tool']);
  assert.equal(first.nextOffset, 2);
  assert.equal(first.tools[0].inputSchema, undefined);
  const last = (await call('mcp_get_capability_catalogue', { offset: 2, limit: 2 })).body;
  assert.equal(last.nextOffset, null);
  const beyond = (await call('mcp_get_capability_catalogue', { offset: 99 })).body;
  assert.deepEqual(beyond.tools, []);
  assert.equal(beyond.nextOffset, null);
  assert.equal(first.executionAuthorized, false);
  assert.equal(first.clientCallabilityAttested, false);
  assert.equal(configs.get('mcp_get_capability_catalogue').inputSchema.limit.safeParse(101).success, false);
});

test('contract and schema use exact names and reject unavailable tools', async () => {
  const { call, configs } = fixture();
  const contract = (await call('mcp_get_capability_contract', { name: 'b_tool' })).body;
  assert.deepEqual(contract.contract, contracts[1]);
  const result = (await call('mcp_get_tool_schema', { name: 'b_tool' })).body;
  assert.deepEqual(result.inputSchema, schema);
  assert.equal(result.contractDigest, contract.contract.contractDigest);
  assert.equal(result.executionAuthorized, false);
  for (const name of ['mcp_get_capability_contract', 'mcp_get_tool_schema']) {
    const missing = await call(name, { name: 'absent' });
    assert.equal(missing.result.isError, true);
    assert.equal(missing.body.error.code, 'CAPABILITY_NOT_REGISTERED');
    assert.equal(configs.get(name).annotations.readOnlyHint, true);
    assert.equal(configs.get(name).inputSchema.name.safeParse('').success, false);
  }
});
