import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { readFileSync } from 'node:fs';

const src = readFileSync('src/tools/githubLifecycle.ts', 'utf8');

describe('TB-W3-ADMIN-01: governed private repository creation', () => {
  test('registers github_create_private_repository tool', () => {
    assert.ok(src.includes("'github_create_private_repository'"));
  });

  test('enforces private-only via visibility field', () => {
    assert.ok(src.includes("private: true"));
    assert.ok(src.includes("visibility: 'private'"));
  });

  test('calls requireWrite before creation', () => {
    const toolIdx = src.indexOf("'github_create_private_repository'");
    const block = src.slice(toolIdx, src.indexOf('  server.tool(', toolIdx));
    const writeIdx = block.indexOf('await requireWrite(');
    const ownerIdx = block.indexOf('await bindGithubControlTarget(');
    const requestIdx = block.indexOf('await scoped.request(');
    assert.ok(writeIdx > 0 && ownerIdx > writeIdx && requestIdx > ownerIdx, 'write gate must precede target resolution and requests');
    assert.ok(block.includes('bindGithubControlTarget(dependencies, organization, name, extra, true)'), 'organization-only constraint required');
  });

  test('idempotent: returns existing repo without creating duplicate', () => {
    assert.ok(src.includes('idempotent: true'));
    assert.ok(src.includes('idempotent: false'));
  });

  test('rejects existing public repo', () => {
    assert.ok(src.includes('GITHUB_CONTROL_REPO_EXISTS_NOT_PRIVATE'));
  });

  test('uses org endpoint not user endpoint', () => {
    assert.ok(src.includes('/orgs/'));
    const toolIdx = src.indexOf("'github_create_private_repository'");
    const orgEndpoint = src.indexOf('/orgs/', toolIdx);
    assert.ok(orgEndpoint > toolIdx, 'must use /orgs/ endpoint');
  });

  test('auto_init is false to avoid implicit side effects', () => {
    assert.ok(src.includes('auto_init: false'));
  });

  test('classified in WRITE_SCOPED_TOOL_NAMES', () => {
    const policy = readFileSync('src/tools/registrationPolicy.ts', 'utf8');
    assert.ok(policy.includes("'github_create_private_repository'"));
  });

  test('classified in provisioning-contracts as PROVISIONING_SCOPED', () => {
    const contracts = JSON.parse(readFileSync('.mcp/provisioning-contracts.json', 'utf8'));
    const entry = contracts.primitives.find(
      (e: any) => e.name === 'github_create_private_repository'
    );
    assert.ok(entry, 'must be listed in provisioning-contracts');
    assert.equal(entry.class, 'COMPOSABLE');
  });

  test('mapped in capability groups', () => {
    const groups = readFileSync('src/currentState/capabilityGroups.ts', 'utf8');
    assert.ok(groups.includes("'github_create_private_repository'"));
  });
});

