import { describe, it, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

let mod: typeof import('../src/tools/oauthCorrelation.js');
let registeredTools: Map<string, { description: string; schema: unknown; handler: Function }>;

before(async () => {
  mod = await import('../src/tools/oauthCorrelation.js');
  registeredTools = new Map();
  const fakeServer = {
    tool: (name: string, description: string, schema: unknown, handler: Function) => {
      registeredTools.set(name, { description, schema, handler });
    }
  };
  mod.registerOAuthCorrelationTools(fakeServer as any);
});

describe('oauthCorrelation', () => {
  it('registers exactly 2 tools', () => {
    assert.equal(registeredTools.size, 2);
    assert.ok(registeredTools.has('mcp_oauth_correlation_summary'));
    assert.ok(registeredTools.has('mcp_oauth_correlation_lookup'));
  });

  it('records entry phase', () => {
    mod.recordOAuthAttemptEntry('oa_test1', 'client1', 'admin', 'read write');
    const entry = mod.getOAuthAttemptCorrelation('oa_test1');
    assert.ok(entry);
    assert.deepEqual(entry.phases, ['ENTRY']);
    assert.equal(entry.clientId, 'client1');
    assert.equal(entry.correlationComplete, false);
  });

  it('records full correlation lifecycle', () => {
    mod.recordOAuthAttemptEntry('oa_test2', 'client2', 'admin', 'read');
    mod.recordOAuthAttemptCallback('oa_test2');
    mod.recordOAuthAttemptTokenIssued('oa_test2', 'grant_123');
    const entry = mod.getOAuthAttemptCorrelation('oa_test2');
    assert.ok(entry);
    assert.deepEqual(entry.phases, ['ENTRY', 'CALLBACK', 'TOKEN_ISSUED']);
    assert.equal(entry.grantId, 'grant_123');
    assert.equal(entry.correlationComplete, true);
  });

  it('records failure phase', () => {
    mod.recordOAuthAttemptEntry('oa_test3', 'client3', 'admin', 'read');
    mod.recordOAuthAttemptFailed('oa_test3', 'PKCE_VERIFICATION_FAILED');
    const entry = mod.getOAuthAttemptCorrelation('oa_test3');
    assert.ok(entry);
    assert.ok(entry.phases.includes('FAILED'));
    assert.equal(entry.failureReason, 'PKCE_VERIFICATION_FAILED');
    assert.equal(entry.correlationComplete, true);
  });

  it('records refresh phase', () => {
    mod.recordOAuthAttemptEntry('oa_test4', 'client4', 'admin', 'read offline_access');
    mod.recordOAuthAttemptCallback('oa_test4');
    mod.recordOAuthAttemptTokenIssued('oa_test4', 'grant_456');
    mod.recordOAuthAttemptRefreshIssued('oa_test4');
    const entry = mod.getOAuthAttemptCorrelation('oa_test4');
    assert.ok(entry);
    assert.deepEqual(entry.phases, ['ENTRY', 'CALLBACK', 'TOKEN_ISSUED', 'REFRESH_ISSUED']);
  });

  it('summary returns correct counts', () => {
    const summary = mod.getOAuthCorrelationSummary();
    assert.ok(summary.totalAttempts >= 4);
    assert.ok(summary.completedAttempts >= 2);
    assert.ok(summary.failedAttempts >= 1);
    assert.ok(summary.observedAt);
  });

  it('lookup returns null for unknown ref', () => {
    const entry = mod.getOAuthAttemptCorrelation('oa_nonexistent');
    assert.equal(entry, null);
  });

  it('summary tool returns JSON', async () => {
    const handler = registeredTools.get('mcp_oauth_correlation_summary')!.handler;
    const result = await handler({});
    const parsed = JSON.parse(result.content[0].text);
    assert.ok(parsed.observedAt);
    assert.ok(typeof parsed.totalAttempts === 'number');
  });

  it('lookup tool returns NOT_FOUND for unknown', async () => {
    const handler = registeredTools.get('mcp_oauth_correlation_lookup')!.handler;
    const result = await handler({ oauthAttemptRef: 'oa_missing' });
    const parsed = JSON.parse(result.content[0].text);
    assert.equal(parsed.error, 'NOT_FOUND');
  });
});
