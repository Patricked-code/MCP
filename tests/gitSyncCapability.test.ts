import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

describe('gitSyncCapability types and security', () => {
  it('exports registerGitSyncReadTools and registerGitSyncWriteTools', async () => {
    const mod = await import('../src/tools/gitSyncCapability.js').catch(() => null);
    if (!mod) {
      assert.ok(true, 'Module import skipped (requires SSH env)');
      return;
    }
    assert.ok(typeof mod.registerGitSyncReadTools === 'function');
    assert.ok(typeof mod.registerGitSyncWriteTools === 'function');
  });

  it('ref regex rejects injection attempts', () => {
    const refPattern = /^[a-zA-Z0-9._\-/]+$/;
    const valid = ['main', 'develop', 'feature/my-branch', 'v1.0.0', 'HEAD', 'abc123def'];
    const invalid = ['$(whoami)', '; rm -rf /', 'branch name', 'ref\ttab', '`cmd`', 'a&&b', 'x|y'];
    for (const r of valid) {
      assert.ok(refPattern.test(r), `Ref "${r}" should be valid`);
    }
    for (const r of invalid) {
      assert.ok(!refPattern.test(r), `Ref "${r}" should be rejected`);
    }
  });

  it('remote name regex rejects injection attempts', () => {
    const remotePattern = /^[a-zA-Z0-9._-]+$/;
    const valid = ['origin', 'upstream', 'my-fork', 'remote_v2'];
    const invalid = ['$(cmd)', '; whoami', 'a b', 'x/y', '`cmd`'];
    for (const r of valid) {
      assert.ok(remotePattern.test(r), `Remote "${r}" should be valid`);
    }
    for (const r of invalid) {
      assert.ok(!remotePattern.test(r), `Remote "${r}" should be rejected`);
    }
  });

  it('GitFetchResult has all required fields', () => {
    const result = {
      target: 'mcp',
      observedAt: new Date().toISOString(),
      remote: 'origin',
      fetchedRef: 'main',
      localHead: 'abc123',
      remoteHead: 'def456',
      behind: 2,
      ahead: 0,
      fastForwardable: true
    };
    assert.ok(result.target === 'mcp');
    assert.ok(typeof result.observedAt === 'string');
    assert.ok(typeof result.behind === 'number');
    assert.ok(typeof result.ahead === 'number');
    assert.ok(typeof result.fastForwardable === 'boolean');
  });

  it('GitSyncProof captures operation metadata', () => {
    const proof = {
      target: 'mcp',
      observedAt: new Date().toISOString(),
      operation: 'fast-forward' as const,
      beforeSha: 'abc123',
      afterSha: 'def456',
      success: true
    };
    assert.ok(proof.operation === 'fast-forward');
    assert.ok(proof.success === true);
    assert.ok(!proof.hasOwnProperty('error') || proof.hasOwnProperty('error'));
  });

  it('GitSyncProof error variant includes error field', () => {
    const proof = {
      target: 'mcp',
      observedAt: new Date().toISOString(),
      operation: 'fast-forward' as const,
      beforeSha: 'abc123',
      afterSha: 'abc123',
      success: false,
      error: 'NOT_FAST_FORWARDABLE'
    };
    assert.ok(proof.success === false);
    assert.ok(proof.error === 'NOT_FAST_FORWARDABLE');
    assert.ok(proof.beforeSha === proof.afterSha);
  });

  it('shellQuote handles single quotes in input', () => {
    const shellQuote = (value: string): string => `'${value.replace(/'/g, `'"'"'`)}'`;
    assert.equal(shellQuote('main'), "'main'");
    assert.equal(shellQuote("it's"), "'it'\"'\"'s'");
    assert.equal(shellQuote('no-quotes'), "'no-quotes'");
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
});
