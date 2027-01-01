import assert from 'node:assert/strict';
import test from 'node:test';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

process.env.NODE_ENV = 'test';
process.env.MCP_AUTH_TOKEN ??= 'test-only-mcp-auth-value-000000';
process.env.S1_HOST ??= '127.0.0.1';
process.env.S1_KEY_PATH ??= '/tmp/test-s1-key';
process.env.S2_HOST ??= '127.0.0.1';
process.env.S2_KEY_PATH ??= '/tmp/test-s2-key';
process.env.ENABLE_WRITE_TOOLS = 'true';
process.env.MCP_GOVERNED_SESSIONS_ENABLED = 'true';
process.env.MCP_WRITE_GATE_MODE = 'shadow';
process.env.GITHUB_ORG = 'chainsolutions-wealthtech';

const { buildMcpServer } = await import('../src/server.js');
buildMcpServer();

const { registerGgccCoverageTools } = await import('../src/tools/ggccCoverage.js');
const { resolveCapabilityGroup } = await import('../src/currentState/capabilityGroups.js');
const { getCurrentToolCatalog } = await import('../src/currentState/toolCatalog.js');

function collectTools(register: (server: McpServer) => void): Map<string, Function> {
  const tools = new Map<string, Function>();
  const server = {
    tool(name: string, _desc: string, _schema: unknown, callback: Function) {
      tools.set(name, callback);
    }
  } as unknown as McpServer;
  register(server);
  return tools;
}

test('registerGgccCoverageTools registers exactly 2 tools', () => {
  const tools = collectTools(registerGgccCoverageTools);
  assert.equal(tools.size, 2);
  assert.ok(tools.has('mcp_ggcc_get_group_coverage'));
  assert.ok(tools.has('mcp_ggcc_get_full_coverage'));
});

test('mcp_ggcc_get_full_coverage returns valid projection', async () => {
  const tools = collectTools(registerGgccCoverageTools);
  const handler = tools.get('mcp_ggcc_get_full_coverage')!;
  const result = await handler({});
  const text = result.content[0].text;
  const parsed = JSON.parse(text);
  assert.equal(parsed.schemaVersion, 1);
  assert.equal(parsed.projectionKind, 'GGCC_FULL_COVERAGE');
  assert.ok(parsed.totalGroups > 0, `totalGroups should be > 0, got ${parsed.totalGroups}`);
  assert.ok(parsed.totalTools > 0, `totalTools should be > 0, got ${parsed.totalTools}`);
  assert.ok(Array.isArray(parsed.groups));
  assert.ok(parsed.groups.length > 0);
  assert.ok(typeof parsed.observedAt === 'string');
});

test('mcp_ggcc_get_group_coverage returns report for iam.capability', async () => {
  const tools = collectTools(registerGgccCoverageTools);
  const handler = tools.get('mcp_ggcc_get_group_coverage')!;
  const result = await handler({ groupId: 'iam.capability' });
  const text = result.content[0].text;
  const parsed = JSON.parse(text);
  assert.equal(parsed.schemaVersion, 1);
  assert.equal(parsed.projectionKind, 'GGCC_CAPABILITY_COVERAGE');
  assert.equal(parsed.group.id, 'iam.capability');
  assert.ok(parsed.tools.length > 0);
});

test('mcp_ggcc_get_group_coverage returns error for unknown group', async () => {
  const tools = collectTools(registerGgccCoverageTools);
  const handler = tools.get('mcp_ggcc_get_group_coverage')!;
  const result = await handler({ groupId: 'nonexistent.group' });
  const text = result.content[0].text;
  const parsed = JSON.parse(text);
  assert.equal(parsed.error, 'GROUP_NOT_FOUND');
  assert.ok(Array.isArray(parsed.availableGroups));
});

test('env-vars-secrets group has tools registered', () => {
  const catalog = getCurrentToolCatalog();
  const envTools = catalog.tools.filter(
    t => resolveCapabilityGroup(t.name) === 'github.control-plane.env-vars-secrets'
  );
  assert.ok(envTools.length >= 5, `expected >=5 env-vars-secrets tools, got ${envTools.length}`);
  const names = envTools.map(t => t.name).sort();
  assert.ok(names.includes('github_get_environments'));
  assert.ok(names.includes('github_get_environment_variables'));
  assert.ok(names.includes('github_get_environment_secrets_names'));
  assert.ok(names.includes('github_get_repository_variables'));
  assert.ok(names.includes('github_get_repository_secrets_names'));
});

test('ggcc coverage tools are in mcp.governance group', () => {
  assert.equal(resolveCapabilityGroup('mcp_ggcc_get_group_coverage'), 'mcp.governance');
  assert.equal(resolveCapabilityGroup('mcp_ggcc_get_full_coverage'), 'mcp.governance');
});

test('every registered GitHub Projects tool is classified, read-only and covered', async () => {
  const names = [
    'github_project_access_preflight', 'github_project_v2_inventory',
    'github_project_v2_workflow_catalogue', 'github_project_v2_workflow_preflight',
    'github_project_v2_workflow_run_readonly', 'github_projects_discover',
    'github_projects_inventory', 'github_project_inspect', 'github_projects_reconcile'
  ];
  const registered = getCurrentToolCatalog().tools.filter(t => /^github_projects?_/.test(t.name));
  assert.deepEqual(registered.map(t => t.name).sort(), [...names].sort());
  for (const tool of registered) {
    assert.equal(resolveCapabilityGroup(tool.name), 'github.control-plane.issues-projects', tool.name);
    assert.equal(tool.surface, 'read', tool.name);
  }
  // Without the hint, the coverage reports count a read tool as a write tool.
  for (const name of names.slice(5)) {
    const hints = registered.find(t => t.name === name)!.annotations;
    assert.deepEqual([hints.readOnlyHint, hints.destructiveHint], [true, false], name);
  }
  const handler = collectTools(registerGgccCoverageTools).get('mcp_ggcc_get_group_coverage')!;
  const parsed = JSON.parse((await handler({ groupId: 'github.control-plane.issues-projects' })).content[0].text);
  const covered = parsed.tools.map((t: { name: string }) => t.name);
  for (const name of names) assert.ok(covered.includes(name), `${name} missing from coverage`);
});
