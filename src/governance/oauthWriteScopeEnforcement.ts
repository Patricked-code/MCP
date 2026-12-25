import type { OAuthAttemptCorrelation, OAuthCorrelationSummary } from '../tools/oauthCorrelation.js';
import { getOAuthCorrelationSummary } from '../tools/oauthCorrelation.js';

export type TokenScopeEntry = {
  clientId: string;
  subject: string;
  scope: string;
  hasWriteScope: boolean;
  observedAt: string;
};

export type TokenScopeInventory = {
  observedAt: string;
  entries: TokenScopeEntry[];
  totalTokens: number;
  tokensWithWriteScope: number;
  tokensWithoutWriteScope: number;
  writeScopeEnforceable: boolean;
  writeScopePattern: string;
};

export type WriteScopeEnforcementDecision = {
  toolName: string;
  clientId: string | null;
  scope: string | null;
  hasWriteScope: boolean;
  enforcement: 'off' | 'shadow' | 'enforced';
  wouldBlock: boolean;
  reason: string;
  observedAt: string;
};

const WRITE_SCOPE_PATTERN = 'mcp:write';

export function extractScopesFromCorrelation(
  summary: OAuthCorrelationSummary
): TokenScopeInventory {
  const entries: TokenScopeEntry[] = summary.recentAttempts
    .filter((a: OAuthAttemptCorrelation) => a.correlationComplete && !a.phases.includes('FAILED'))
    .map((a: OAuthAttemptCorrelation) => ({
      clientId: a.clientId,
      subject: a.subject,
      scope: a.scope,
      hasWriteScope: a.scope.split(/\s+/).includes(WRITE_SCOPE_PATTERN),
      observedAt: a.tokenIssuedAt ?? a.entryAt ?? new Date().toISOString()
    }));

  const withWrite = entries.filter(e => e.hasWriteScope);

  return {
    observedAt: new Date().toISOString(),
    entries,
    totalTokens: entries.length,
    tokensWithWriteScope: withWrite.length,
    tokensWithoutWriteScope: entries.length - withWrite.length,
    writeScopeEnforceable: entries.length > 0 && withWrite.length > 0,
    writeScopePattern: WRITE_SCOPE_PATTERN
  };
}

export function evaluateWriteScopeForTool(
  toolName: string,
  clientId: string | null,
  scope: string | null,
  mode: 'off' | 'shadow' | 'enforced'
): WriteScopeEnforcementDecision {
  if (mode === 'off') {
    return {
      toolName,
      clientId,
      scope,
      hasWriteScope: false,
      enforcement: 'off',
      wouldBlock: false,
      reason: 'Write scope enforcement is disabled',
      observedAt: new Date().toISOString()
    };
  }

  const hasWrite = scope ? scope.split(/\s+/).includes(WRITE_SCOPE_PATTERN) : false;
  const wouldBlock = !hasWrite;

  return {
    toolName,
    clientId,
    scope,
    hasWriteScope: hasWrite,
    enforcement: mode,
    wouldBlock: mode === 'enforced' ? wouldBlock : false,
    reason: hasWrite
      ? `Token carries ${WRITE_SCOPE_PATTERN} scope`
      : scope === null
        ? 'No token scope available for evaluation'
        : `Token scope "${scope}" does not include ${WRITE_SCOPE_PATTERN}`,
    observedAt: new Date().toISOString()
  };
}

export function getTokenScopeInventory(): TokenScopeInventory {
  const summary = getOAuthCorrelationSummary();
  return extractScopesFromCorrelation(summary);
}
