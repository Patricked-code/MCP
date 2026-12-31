import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { runReadOnlyCommand } from '../ssh/client.js';
import { asText, commandResultToText } from './format.js';

function toText(result: Awaited<ReturnType<typeof runReadOnlyCommand>>): string {
  return commandResultToText(result);
}
import type { ServerId } from '../config/servers.js';

const MCP_ROOT = '/opt/apps/wealthtech-mcp-ssh-bridge';

function shellQuote(value: string): string {
  return `'${value.replace(/'/g, `'"'"'`)}'`;
}

const targetSchema = z.enum(['mcp']).describe('Target repository identifier');
const refSchema = z.string().regex(/^[a-zA-Z0-9._\-/]+$/).describe('Git ref (branch, tag, SHA) — alphanumeric with . _ - / only');

export type GitFetchResult = {
  target: string;
  observedAt: string;
  remote: string;
  fetchedRef: string;
  localHead: string;
  remoteHead: string;
  behind: number;
  ahead: number;
  fastForwardable: boolean;
};

export type GitSyncProof = {
  target: string;
  observedAt: string;
  operation: 'fetch' | 'fast-forward';
  beforeSha: string;
  afterSha: string;
  success: boolean;
  error?: string;
};

export function registerGitSyncReadTools(server: McpServer): void {
  server.tool(
    'mcp_git_fetch_compare',
    'Fetch from remote and compare local vs remote HEAD. Returns ahead/behind counts and fast-forward eligibility. Read-only on working tree.',
    {
      target: targetSchema,
      ref: refSchema.default('main').describe('Branch to compare (default: main)')
    },
    async ({ target, ref }) => {
      if (target !== 'mcp') return asText(JSON.stringify({ error: 'UNSUPPORTED_TARGET' }));
      const raw = toText(await runReadOnlyCommand('s1' as ServerId, `set -euo pipefail
cd ${shellQuote(MCP_ROOT)}
git fetch origin ${shellQuote(ref)} 2>&1 || true
LOCAL=$(git rev-parse ${shellQuote(ref)} 2>/dev/null || echo 'NONE')
REMOTE=$(git rev-parse origin/${shellQuote(ref)} 2>/dev/null || echo 'NONE')
if [ "$LOCAL" != "NONE" ] && [ "$REMOTE" != "NONE" ]; then
  BEHIND=$(git rev-list --count ${shellQuote(ref)}..origin/${shellQuote(ref)} 2>/dev/null || echo 0)
  AHEAD=$(git rev-list --count origin/${shellQuote(ref)}..${shellQuote(ref)} 2>/dev/null || echo 0)
  MERGE_BASE=$(git merge-base ${shellQuote(ref)} origin/${shellQuote(ref)} 2>/dev/null || echo 'NONE')
  FF=false
  if [ "$MERGE_BASE" = "$LOCAL" ] && [ "$BEHIND" != "0" ]; then FF=true; fi
else
  BEHIND=0; AHEAD=0; FF=false
fi
echo "LOCAL=$LOCAL"
echo "REMOTE=$REMOTE"
echo "BEHIND=$BEHIND"
echo "AHEAD=$AHEAD"
echo "FF=$FF"`));

      const lines = raw.split('\n');
      const vals: Record<string, string> = {};
      for (const l of lines) {
        const eq = l.indexOf('=');
        if (eq > 0) vals[l.slice(0, eq)] = l.slice(eq + 1);
      }

      const result: GitFetchResult = {
        target,
        observedAt: new Date().toISOString(),
        remote: 'origin',
        fetchedRef: ref,
        localHead: vals.LOCAL ?? 'UNKNOWN',
        remoteHead: vals.REMOTE ?? 'UNKNOWN',
        behind: parseInt(vals.BEHIND ?? '0', 10) || 0,
        ahead: parseInt(vals.AHEAD ?? '0', 10) || 0,
        fastForwardable: vals.FF === 'true'
      };
      return asText(JSON.stringify(result, null, 2));
    }
  );

  server.tool(
    'mcp_git_remote_verify',
    'Verify remote URL and connectivity. Returns remote name, URL, and fetch/push accessibility.',
    {
      target: targetSchema,
      remote: z.string().regex(/^[a-zA-Z0-9._-]+$/).default('origin').describe('Remote name')
    },
    async ({ target, remote }) => {
      if (target !== 'mcp') return asText(JSON.stringify({ error: 'UNSUPPORTED_TARGET' }));
      const raw = toText(await runReadOnlyCommand('s1' as ServerId, `set -euo pipefail
cd ${shellQuote(MCP_ROOT)}
URL=$(git remote get-url ${shellQuote(remote)} 2>/dev/null || echo 'NOT_FOUND')
PUSH_URL=$(git remote get-url --push ${shellQuote(remote)} 2>/dev/null || echo 'NOT_FOUND')
echo "REMOTE=${remote}"
echo "FETCH_URL=$URL"
echo "PUSH_URL=$PUSH_URL"
git ls-remote --heads ${shellQuote(remote)} 2>/dev/null | head -5 | while read sha ref; do echo "REF=$ref=$sha"; done || echo "REACHABLE=false"`));

      return asText(raw);
    }
  );
}

export function registerGitSyncWriteTools(server: McpServer): void {
  server.tool(
    'mcp_git_fast_forward',
    'Fast-forward a local branch to its remote counterpart. Only succeeds when fast-forward is possible (no divergence). Returns before/after SHA proof.',
    {
      target: targetSchema,
      ref: refSchema.default('main').describe('Branch to fast-forward')
    },
    async ({ target, ref }) => {
      if (target !== 'mcp') return asText(JSON.stringify({ error: 'UNSUPPORTED_TARGET' }));
      const raw = toText(await runReadOnlyCommand('s1' as ServerId, `set -euo pipefail
cd ${shellQuote(MCP_ROOT)}
BEFORE=$(git rev-parse ${shellQuote(ref)} 2>/dev/null || echo 'NONE')
git fetch origin ${shellQuote(ref)} 2>&1
MERGE_BASE=$(git merge-base ${shellQuote(ref)} origin/${shellQuote(ref)} 2>/dev/null || echo 'NONE')
if [ "$MERGE_BASE" != "$BEFORE" ]; then
  echo "ERROR=NOT_FAST_FORWARDABLE"
  echo "BEFORE=$BEFORE"
  exit 0
fi
git checkout ${shellQuote(ref)} 2>&1
git merge --ff-only origin/${shellQuote(ref)} 2>&1
AFTER=$(git rev-parse HEAD)
echo "BEFORE=$BEFORE"
echo "AFTER=$AFTER"
echo "SUCCESS=true"`));

      const lines = raw.split('\n');
      const vals: Record<string, string> = {};
      for (const l of lines) {
        const eq = l.indexOf('=');
        if (eq > 0) vals[l.slice(0, eq)] = l.slice(eq + 1);
      }

      if (vals.ERROR) {
        const proof: GitSyncProof = {
          target,
          observedAt: new Date().toISOString(),
          operation: 'fast-forward',
          beforeSha: vals.BEFORE ?? 'UNKNOWN',
          afterSha: vals.BEFORE ?? 'UNKNOWN',
          success: false,
          error: vals.ERROR
        };
        return asText(JSON.stringify(proof, null, 2));
      }

      const proof: GitSyncProof = {
        target,
        observedAt: new Date().toISOString(),
        operation: 'fast-forward',
        beforeSha: vals.BEFORE ?? 'UNKNOWN',
        afterSha: vals.AFTER ?? 'UNKNOWN',
        success: vals.SUCCESS === 'true'
      };
      return asText(JSON.stringify(proof, null, 2));
    }
  );
}
