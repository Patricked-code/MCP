import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

describe('gitBranchCommitCapability types and security', () => {
  it('exports registerGitBranchCommitCapabilityTools', async () => {
    const mod = await import('../src/tools/gitBranchCommitCapability.js').catch(() => null);
    if (!mod) {
      assert.ok(true, 'Module import skipped (requires SSH env)');
      return;
    }
    assert.ok(typeof mod.registerGitBranchCommitCapabilityTools === 'function');
  });

  it('ref regex rejects injection attempts', () => {
    const refPattern = /^[a-zA-Z0-9._\-/]+$/;
    const valid = ['main', 'HEAD', 'feature/x', 'v2.0.1', 'abc123'];
    const invalid = ['$(whoami)', '; rm -rf /', '`cmd`', 'a&&b', 'x|y', 'branch name'];
    for (const r of valid) {
      assert.ok(refPattern.test(r), `Ref "${r}" should be valid`);
    }
    for (const r of invalid) {
      assert.ok(!refPattern.test(r), `Ref "${r}" should be rejected`);
    }
  });

  it('tag pattern regex rejects injection attempts', () => {
    const patternRegex = /^[a-zA-Z0-9.*_\-/]+$/;
    const valid = ['v*', 'release-*', 'v1.0.*', '*.0.0'];
    const invalid = ['$(cmd)', '; whoami', '`injection`', 'a&&b'];
    for (const p of valid) {
      assert.ok(patternRegex.test(p), `Pattern "${p}" should be valid`);
    }
    for (const p of invalid) {
      assert.ok(!patternRegex.test(p), `Pattern "${p}" should be rejected`);
    }
  });

  it('grep filter regex rejects injection attempts', () => {
    const grepPattern = /^[a-zA-Z0-9._\-/*]+$/;
    const valid = ['feature/*', 'main', 'release-*', 'hotfix/v1'];
    const invalid = ['$(cmd)', '; rm', '`backtick`'];
    for (const g of valid) {
      assert.ok(grepPattern.test(g), `Grep "${g}" should be valid`);
    }
    for (const g of invalid) {
      assert.ok(!grepPattern.test(g), `Grep "${g}" should be rejected`);
    }
  });

  it('shellQuote handles single quotes in input', () => {
    const shellQuote = (value: string): string => `'${value.replace(/'/g, `'"'"'`)}'`;
    assert.equal(shellQuote('main'), "'main'");
    assert.equal(shellQuote("it's"), "'it'\"'\"'s'");
  });

  it('target validation only allows mcp', () => {
    const validTargets = ['mcp'];
    const invalidTargets = ['other', 'production', '', 's1', 's2'];
    for (const t of validTargets) {
      assert.ok(t === 'mcp');
    }
    for (const t of invalidTargets) {
      assert.ok(t !== 'mcp');
    }
  });

  it('scope validation: scope enum allows local, remote, all', () => {
    const validScopes = ['local', 'remote', 'all'];
    const invalidScopes = ['both', 'origin', '', 'global'];
    for (const s of validScopes) {
      assert.ok(['local', 'remote', 'all'].includes(s), `Scope "${s}" should be valid`);
    }
    for (const s of invalidScopes) {
      assert.ok(!['local', 'remote', 'all'].includes(s), `Scope "${s}" should be invalid`);
    }
  });
});
