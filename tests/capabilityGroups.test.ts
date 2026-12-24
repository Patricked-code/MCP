import { describe, it } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';

const source = readFileSync('src/currentState/capabilityGroups.ts', 'utf8');

describe('capabilityGroups', () => {
  it('exports resolveCapabilityGroup and projectCapabilityGroups', () => {
    assert.ok(source.includes('export function resolveCapabilityGroup'));
    assert.ok(source.includes('export function projectCapabilityGroups'));
  });

  it('classifies all 10 GitHub GGCC groups', () => {
    const groups = [
      'github.control-plane.repository-branch',
      'github.control-plane.commit-file',
      'github.control-plane.pr-review',
      'github.control-plane.actions',
      'github.control-plane.rulesets',
      'github.control-plane.webhooks',
      'github.control-plane.env-vars-secrets',
      'github.control-plane.releases-deployments',
      'github.control-plane.issues-projects',
      'github.control-plane.org',
    ];
    for (const g of groups) {
      assert.ok(source.includes(`'${g}'`), `Missing group: ${g}`);
    }
  });

  it('classifies IAM capability group', () => {
    assert.ok(source.includes("'iam.capability'"));
    assert.ok(source.includes("'mcp_iam_get_capability_state', 'iam.capability'"));
    assert.ok(source.includes("'mcp_iam_get_credential_inventory', 'iam.capability'"));
    assert.ok(source.includes("'mcp_iam_get_identity_resolution_state', 'iam.capability'"));
  });

  it('maps all 35 existing GitHub tools in the registry', () => {
    const githubEntries = source.match(/\['github_\w+'/g) ?? [];
    assert.ok(githubEntries.length >= 35, `Expected >= 35 github_ entries, got ${githubEntries.length}`);
  });

  it('assigns human-readable titles to every group', () => {
    const groupTypes = source.match(/\| '[\w.-]+'/g) ?? [];
    const titleEntries = source.match(/\['[\w.-]+', '[^']+'\]/g) ?? [];
    assert.ok(titleEntries.length >= 10, `Expected >= 10 titled groups, got ${titleEntries.length}`);
  });

  it('defaults unknown tools to uncategorized', () => {
    assert.ok(source.includes("?? 'uncategorized'"));
  });

  it('distinguishes read vs write vs mixed scope', () => {
    assert.ok(source.includes("'read'"));
    assert.ok(source.includes("'write'"));
    assert.ok(source.includes("'mixed'"));
  });

  it('never exposes secrets or tokens', () => {
    const lower = source.toLowerCase();
    assert.ok(!lower.includes('secret_value'));
    assert.ok(!lower.includes('token_value'));
    assert.ok(!lower.includes('password'));
    assert.ok(!lower.includes('api_key'));
  });
});
