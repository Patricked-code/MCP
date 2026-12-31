import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { asText } from './format.js';

export type OAuthAttemptPhase = 'ENTRY' | 'CALLBACK' | 'TOKEN_ISSUED' | 'REFRESH_ISSUED' | 'EXPIRED' | 'FAILED';

export type OAuthAttemptCorrelation = {
  oauthAttemptRef: string;
  clientId: string;
  subject: string;
  scope: string;
  phases: OAuthAttemptPhase[];
  grantId: string | null;
  entryAt: string | null;
  callbackAt: string | null;
  tokenIssuedAt: string | null;
  refreshIssuedAt: string | null;
  failedAt: string | null;
  failureReason: string | null;
  correlationComplete: boolean;
};

export type OAuthCorrelationSummary = {
  observedAt: string;
  totalAttempts: number;
  completedAttempts: number;
  failedAttempts: number;
  pendingAttempts: number;
  recentAttempts: OAuthAttemptCorrelation[];
};

const attemptStore = new Map<string, OAuthAttemptCorrelation>();

export function recordOAuthAttemptEntry(ref: string, clientId: string, subject: string, scope: string): void {
  attemptStore.set(ref, {
    oauthAttemptRef: ref,
    clientId,
    subject,
    scope,
    phases: ['ENTRY'],
    grantId: null,
    entryAt: new Date().toISOString(),
    callbackAt: null,
    tokenIssuedAt: null,
    refreshIssuedAt: null,
    failedAt: null,
    failureReason: null,
    correlationComplete: false
  });
}

export function recordOAuthAttemptCallback(ref: string): void {
  const entry = attemptStore.get(ref);
  if (!entry) return;
  entry.phases.push('CALLBACK');
  entry.callbackAt = new Date().toISOString();
}

export function recordOAuthAttemptTokenIssued(ref: string, grantId: string): void {
  const entry = attemptStore.get(ref);
  if (!entry) return;
  entry.phases.push('TOKEN_ISSUED');
  entry.grantId = grantId;
  entry.tokenIssuedAt = new Date().toISOString();
  entry.correlationComplete = true;
}

export function recordOAuthAttemptRefreshIssued(ref: string): void {
  const entry = attemptStore.get(ref);
  if (!entry) return;
  entry.phases.push('REFRESH_ISSUED');
  entry.refreshIssuedAt = new Date().toISOString();
}

export function recordOAuthAttemptFailed(ref: string, reason: string): void {
  const entry = attemptStore.get(ref);
  if (!entry) return;
  entry.phases.push('FAILED');
  entry.failedAt = new Date().toISOString();
  entry.failureReason = reason;
  entry.correlationComplete = true;
}

export function getOAuthCorrelationSummary(): OAuthCorrelationSummary {
  const all = Array.from(attemptStore.values());
  const completed = all.filter(a => a.correlationComplete && !a.phases.includes('FAILED'));
  const failed = all.filter(a => a.phases.includes('FAILED'));
  const pending = all.filter(a => !a.correlationComplete);
  const recent = all
    .sort((a, b) => (b.entryAt ?? '').localeCompare(a.entryAt ?? ''))
    .slice(0, 20);
  return {
    observedAt: new Date().toISOString(),
    totalAttempts: all.length,
    completedAttempts: completed.length,
    failedAttempts: failed.length,
    pendingAttempts: pending.length,
    recentAttempts: recent
  };
}

export function getOAuthAttemptCorrelation(ref: string): OAuthAttemptCorrelation | null {
  return attemptStore.get(ref) ?? null;
}

export function registerOAuthCorrelationTools(server: McpServer): void {
  server.tool(
    'mcp_oauth_correlation_summary',
    'Returns a summary of OAuth attempt correlations: entry→callback→token phases, without exposing raw tokens or codes.',
    {},
    async () => {
      const summary = getOAuthCorrelationSummary();
      return asText(JSON.stringify(summary, null, 2));
    }
  );

  server.tool(
    'mcp_oauth_correlation_lookup',
    'Look up a specific OAuth attempt by its correlation reference. Returns phases traversed, timestamps, and completion status.',
    {
      oauthAttemptRef: z.string().describe('The oa_ prefixed OAuth attempt reference')
    },
    async ({ oauthAttemptRef }) => {
      const entry = getOAuthAttemptCorrelation(oauthAttemptRef);
      if (!entry) {
        return asText(JSON.stringify({ error: 'NOT_FOUND', oauthAttemptRef }));
      }
      return asText(JSON.stringify(entry, null, 2));
    }
  );
}
