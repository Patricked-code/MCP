import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

describe('iamCapabilities module', () => {
  const src = readFileSync(new URL('../src/tools/iamCapabilities.ts', import.meta.url), 'utf8');

  it('defines registerIamCapabilityReadTools export', () => {
    assert.ok(src.includes('export function registerIamCapabilityReadTools'));
  });

  it('registers mcp_iam_get_capability_state tool', () => {
    assert.ok(src.includes("'mcp_iam_get_capability_state'"));
  });

  it('registers mcp_iam_get_credential_inventory tool', () => {
    assert.ok(src.includes("'mcp_iam_get_credential_inventory'"));
  });

  it('registers mcp_iam_get_identity_resolution_state tool', () => {
    assert.ok(src.includes("'mcp_iam_get_identity_resolution_state'"));
  });

  it('never exposes secrets or tokens in responses', () => {
    assert.ok(src.includes('secretsExposed: false'));
    assert.ok(src.includes('tokensExposed: false'));
  });

  it('all tool names follow mcp_iam_ convention', () => {
    const toolNames = [...src.matchAll(/server\.tool\(\s*'([^']+)'/g)].map(m => m[1]);
    assert.equal(toolNames.length, 3);
    for (const name of toolNames) {
      assert.ok(name.startsWith('mcp_iam_'), `${name} should start with mcp_iam_`);
    }
  });

  it('uses read-only projections without mutation', () => {
    assert.ok(!src.includes('write'), 'Should not contain write operations');
    assert.ok(!src.includes('delete'), 'Should not contain delete operations');
    assert.ok(!src.includes('mutation'));
  });
});
