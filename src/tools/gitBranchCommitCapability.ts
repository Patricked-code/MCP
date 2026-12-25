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
const branchNameSchema = z.string().regex(/^[a-zA-Z0-9._\-/]+$/).max(100).describe('Branch name — alphanumeric with . _ - / only, max 100 chars');

export function registerGitBranchCommitCapabilityTools(server: McpServer): void {
  server.tool(
    'mcp_git_branch_list',
    'List local and remote branches with their HEADs. Read-only.',
    {
      target: targetSchema,
      pattern: z.string().max(50).optional().describe('Optional grep pattern to filter branch names')
    },
    async ({ target, pattern }) => {
      if (target !== 'mcp') return asText(JSON.stringify({ error: 'UNSUPPORTED_TARGET' }));
      const grepPart = pattern ? ` | grep -i ${shellQuote(pattern)}` : '';
      const raw = toText(await runReadOnlyCommand('s1' as ServerId, `set -euo pipefail
cd ${shellQuote(MCP_ROOT)}
echo "=== LOCAL ==="
git branch -v --no-color${grepPart} 2>/dev/null || true
echo "=== REMOTE ==="
git branch -rv --no-color${grepPart} 2>/dev/null | head -30 || true
echo "=== CURRENT ==="
git branch --show-current 2>/dev/null || echo 'detached'`));
      return asText(raw);
    }
  );

  server.tool(
    'mcp_git_stash_list',
    'List current stash entries. Read-only.',
    { target: targetSchema },
    async ({ target }) => {
      if (target !== 'mcp') return asText(JSON.stringify({ error: 'UNSUPPORTED_TARGET' }));
      const raw = toText(await runReadOnlyCommand('s1' as ServerId, `set -euo pipefail
cd ${shellQuote(MCP_ROOT)}
STASH=$(git stash list 2>/dev/null || echo '')
if [ -z "$STASH" ]; then echo "NO_STASH"; else echo "$STASH"; fi`));
      return asText(raw);
    }
  );

  server.tool(
    'mcp_git_tag_list',
    'List tags with optional pattern filter. Read-only.',
    {
      target: targetSchema,
      pattern: z.string().max(50).optional().describe('Optional glob pattern for tag names')
    },
    async ({ target, pattern }) => {
      if (target !== 'mcp') return asText(JSON.stringify({ error: 'UNSUPPORTED_TARGET' }));
      const listArg = pattern ? ` -l ${shellQuote(pattern)}` : '';
      const raw = toText(await runReadOnlyCommand('s1' as ServerId, `set -euo pipefail
cd ${shellQuote(MCP_ROOT)}
git tag${listArg} --sort=-creatordate 2>/dev/null | head -50 || echo 'NO_TAGS'`));
      return asText(raw);
    }
  );

  server.tool(
    'mcp_git_commit_detail',
    'Show detailed information about a specific commit: author, date, message, stats, parent(s).',
    {
      target: targetSchema,
      ref: z.string().regex(/^[a-fA-F0-9]{7,40}$/).describe('Commit SHA (7-40 hex chars)')
    },
    async ({ target, ref }) => {
      if (target !== 'mcp') return asText(JSON.stringify({ error: 'UNSUPPORTED_TARGET' }));
      const raw = toText(await runReadOnlyCommand('s1' as ServerId, `set -euo pipefail
cd ${shellQuote(MCP_ROOT)}
git show --stat --no-patch --format='SHA=%H%nPARENTS=%P%nAUTHOR=%an <%ae>%nDATE=%aI%nSUBJECT=%s%nBODY=%b' ${shellQuote(ref)} 2>/dev/null
echo "---STAT---"
git diff --stat ${shellQuote(ref)}^..${shellQuote(ref)} 2>/dev/null | tail -1 || true`));
      return asText(raw);
    }
  );

  server.tool(
    'mcp_git_merge_base',
    'Find the merge base (common ancestor) of two refs.',
    {
      target: targetSchema,
      ref1: branchNameSchema.describe('First ref'),
      ref2: branchNameSchema.describe('Second ref')
    },
    async ({ target, ref1, ref2 }) => {
      if (target !== 'mcp') return asText(JSON.stringify({ error: 'UNSUPPORTED_TARGET' }));
      const raw = toText(await runReadOnlyCommand('s1' as ServerId, `set -euo pipefail
cd ${shellQuote(MCP_ROOT)}
MB=$(git merge-base ${shellQuote(ref1)} ${shellQuote(ref2)} 2>/dev/null || echo 'NONE')
echo "MERGE_BASE=$MB"
echo "REF1_SHA=$(git rev-parse ${shellQuote(ref1)} 2>/dev/null || echo 'UNKNOWN')"
echo "REF2_SHA=$(git rev-parse ${shellQuote(ref2)} 2>/dev/null || echo 'UNKNOWN')"
if [ "$MB" != "NONE" ]; then
  echo "REF1_AHEAD=$(git rev-list --count $MB..${shellQuote(ref1)} 2>/dev/null || echo 0)"
  echo "REF2_AHEAD=$(git rev-list --count $MB..${shellQuote(ref2)} 2>/dev/null || echo 0)"
fi`));
      return asText(raw);
    }
  );
}
