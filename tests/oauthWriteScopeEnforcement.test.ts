import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  extractScopesFromCorrelation,
  evaluateWriteScopeForTool,
  type TokenScopeInventory
} from '../src/governance/oauthWriteScopeEnforcement.js';
import type { OAuthCorrelationSummary } from '../src/tools/oauthCorrelation.js';

describe('oauthWriteScopeEnforcement', () => {
  const mockSummary: OAuthCorrelationSummary = {
    observedAt: '2026-12-25T06:00:00Z',
    totalAttempts: 3,
    completedAttempts: 2,
    failedAttempts: 1,
    pendingAttempts: 0,
    recentAttempts: [
      {
        oauthAttemptRef: 'oa_1',
        clientId: 'client-a',
        subject: 'user1',
        scope: 'mcp:read mcp:write',
        phases: ['ENTRY', 'CALLBACK', 'TOKEN_ISSUED'],
        grantId: 'grant-1',
        entryAt: '2026-12-25T05:00:00Z',
        callbackAt: '2026-12-25T05:01:00Z',
        tokenIssuedAt: '2026-12-25T05:02:00Z',
        refreshIssuedAt: null,
        failedAt: null,
        failureReason: null,
        correlationComplete: true
      },
      {
        oauthAttemptRef: 'oa_2',
        clientId: 'client-b',
        subject: 'user2',
        scope: 'mcp:read',
        phases: ['ENTRY', 'CALLBACK', 'TOKEN_ISSUED'],
        grantId: 'grant-2',
        entryAt: '2026-12-25T05:10:00Z',
        callbackAt: '2026-12-25T05:11:00Z',
        tokenIssuedAt: '2026-12-25T05:12:00Z',
        refreshIssuedAt: null,
        failedAt: null,
        failureReason: null,
        correlationComplete: true
      },
      {
        oauthAttemptRef: 'oa_3',
        clientId: 'client-c',
        subject: 'user3',
        scope: 'mcp:read',
        phases: ['ENTRY', 'FAILED'],
        grantId: null,
        entryAt: '2026-12-25T05:20:00Z',
        callbackAt: null,
        tokenIssuedAt: null,
        refreshIssuedAt: null,
        failedAt: '2026-12-25T05:21:00Z',
        failureReason: 'access_denied',
        correlationComplete: true
      }
    ]
  };

  it('extracts scope inventory from correlation summary', () => {
    const inv = extractScopesFromCorrelation(mockSummary);
    assert.equal(inv.totalTokens, 2);
    assert.equal(inv.tokensWithWriteScope, 1);
    assert.equal(inv.tokensWithoutWriteScope, 1);
    assert.equal(inv.writeScopeEnforceable, true);
    assert.equal(inv.writeScopePattern, 'mcp:write');
  });

  it('reports non-enforceable when no tokens have write', () => {
    const noWrite: OAuthCorrelationSummary = {
      ...mockSummary,
      recentAttempts: [mockSummary.recentAttempts[1]]
    };
    const inv = extractScopesFromCorrelation(noWrite);
    assert.equal(inv.tokensWithWriteScope, 0);
    assert.equal(inv.writeScopeEnforceable, false);
  });

  it('evaluateWriteScopeForTool — off mode', () => {
    const d = evaluateWriteScopeForTool('some_tool', null, null, 'off');
    assert.equal(d.enforcement, 'off');
    assert.equal(d.wouldBlock, false);
  });

  it('evaluateWriteScopeForTool — shadow mode with write scope', () => {
    const d = evaluateWriteScopeForTool('some_tool', 'client-a', 'mcp:read mcp:write', 'shadow');
    assert.equal(d.hasWriteScope, true);
    assert.equal(d.wouldBlock, false);
  });

  it('evaluateWriteScopeForTool — enforced without write scope blocks', () => {
    const d = evaluateWriteScopeForTool('some_tool', 'client-b', 'mcp:read', 'enforced');
    assert.equal(d.hasWriteScope, false);
    assert.equal(d.wouldBlock, true);
    assert.equal(d.enforcement, 'enforced');
  });

  it('evaluateWriteScopeForTool — null scope does not crash', () => {
    const d = evaluateWriteScopeForTool('some_tool', null, null, 'shadow');
    assert.equal(d.hasWriteScope, false);
    assert.equal(d.wouldBlock, false);
  });
});
