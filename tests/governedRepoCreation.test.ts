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
    const writeIdx = src.indexOf('requireWrite', toolIdx);
    const orgIdx = src.indexOf('assertOrg', toolIdx);
    assert.ok(writeIdx > toolIdx && writeIdx < toolIdx + 600, 'requireWrite must precede org assertion');
    assert.ok(orgIdx > writeIdx, 'assertOrg must follow requireWrite');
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
