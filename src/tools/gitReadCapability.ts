import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { runReadOnlyCommand } from '../ssh/client.js';
import { asText, commandResultToText } from './format.js';
import type { ServerId } from '../config/servers.js';

const MCP_ROOT = '/opt/apps/wealthtech-mcp-ssh-bridge';

function shellQuote(value: string): string {
  return `'${value.replace(/'/g, `'"'"'`)}'`;
}

function maskSecretsSed(): string {
  return `sed -E 's/(PASSWORD|SECRET|TOKEN|KEY|PRIVATE|ACCESS_KEY|CLIENT_SECRET)([=:][ ]*)[^ "'"'"']*/\\1\\2[REDACTED]/gi'`;
}

const targetSchema = z.enum(['mcp']).describe('Target repository identifier (currently only mcp)');

export type GitReadObservation = {
  target: string;
  observedAt: string;
  branch: string | null;
  head: string | null;
  remoteBranch: string | null;
  remoteHead: string | null;
  dirty: boolean;
  untrackedCount: number;
  modifiedFiles: string[];
  status: string;
};

export type GitLogEntry = {
  sha: string;
  shortSha: string;
  subject: string;
  author: string;
  date: string;
};

export type GitDiffObservation = {
  target: string;
  observedAt: string;
  staged: boolean;
  diff: string;
  truncated: boolean;
};

async function runMcpGitRead(command: string): Promise<string> {
  const result = await runReadOnlyCommand('s1' as ServerId, command);
  return commandResultToText(result);
}

export function registerGitReadCapabilityTools(server: McpServer): void {
  server.tool(
    'mcp_git_observation',
    'Returns a structured Git repository observation: branch, HEAD, remote state, dirty state, modified files. No shell escape, no secrets.',
    { target: targetSchema },
    async ({ target }) => {
      if (target !== 'mcp') {
        return asText(JSON.stringify({ error: 'UNSUPPORTED_TARGET', target }));
      }
      const raw = await runMcpGitRead(`set -euo pipefail
cd ${shellQuote(MCP_ROOT)}
echo "BRANCH=$(git branch --show-current 2>/dev/null || echo '')"
echo "HEAD=$(git rev-parse HEAD 2>/dev/null || echo '')"
echo "REMOTE_BRANCH=main"
echo "REMOTE_HEAD=$(git rev-parse origin/main 2>/dev/null || echo '')"
PORCELAIN="$(git status --porcelain --untracked-files=normal 2>/dev/null || echo '')"
DIRTY=false
UNTRACKED=0
if [ -n "$PORCELAIN" ]; then DIRTY=true; fi
UNTRACKED=$(echo "$PORCELAIN" | grep -c '^??' || true)
echo "DIRTY=$DIRTY"
echo "UNTRACKED=$UNTRACKED"
echo "---STATUS---"
git status -sb
echo "---MODIFIED---"
echo "$PORCELAIN" | grep -v '^??' | sed 's/^...//' || true`);

      const lines = raw.split('\n');
      const obs: GitReadObservation = {
        target,
        observedAt: new Date().toISOString(),
        branch: null,
        head: null,
        remoteBranch: null,
        remoteHead: null,
        dirty: false,
        untrackedCount: 0,
        modifiedFiles: [],
        status: ''
      };

      let inStatus = false;
      let inModified = false;
      const statusLines: string[] = [];
      const modifiedFiles: string[] = [];

      for (const line of lines) {
        if (line.startsWith('BRANCH=')) { obs.branch = line.slice(7) || null; continue; }
        if (line.startsWith('HEAD=')) { obs.head = line.slice(5) || null; continue; }
        if (line.startsWith('REMOTE_BRANCH=')) { obs.remoteBranch = line.slice(14) || null; continue; }
        if (line.startsWith('REMOTE_HEAD=')) { obs.remoteHead = line.slice(12) || null; continue; }
        if (line.startsWith('DIRTY=')) { obs.dirty = line.slice(6) === 'true'; continue; }
        if (line.startsWith('UNTRACKED=')) { obs.untrackedCount = parseInt(line.slice(10), 10) || 0; continue; }
        if (line === '---STATUS---') { inStatus = true; inModified = false; continue; }
        if (line === '---MODIFIED---') { inModified = true; inStatus = false; continue; }
        if (inStatus) statusLines.push(line);
        if (inModified && line.trim()) modifiedFiles.push(line.trim());
      }
      obs.status = statusLines.join('\n');
      obs.modifiedFiles = modifiedFiles;
      return asText(JSON.stringify(obs, null, 2));
    }
  );

  server.tool(
    'mcp_git_log_bounded',
    'Returns the last N commits as structured entries (SHA, subject, author, date). Bounded, no shell escape.',
    {
      target: targetSchema,
      count: z.number().int().min(1).max(50).default(10).describe('Number of commits to return (1-50)')
    },
    async ({ target, count }) => {
      if (target !== 'mcp') {
        return asText(JSON.stringify({ error: 'UNSUPPORTED_TARGET', target }));
      }
      const raw = await runMcpGitRead(`set -euo pipefail
cd ${shellQuote(MCP_ROOT)}
git log -${count} --format='%H|%h|%s|%an|%aI' | head -${count}`);

      const entries: GitLogEntry[] = raw.split('\n')
        .filter(l => l.includes('|'))
        .map(line => {
          const parts = line.split('|');
          return { sha: parts[0] ?? '', shortSha: parts[1] ?? '', subject: parts[2] ?? '', author: parts[3] ?? '', date: parts[4] ?? '' };
        });

      return asText(JSON.stringify({
        target,
        observedAt: new Date().toISOString(),
        count: entries.length,
        entries
      }, null, 2));
    }
  );

  server.tool(
    'mcp_git_diff_bounded',
    'Returns the Git diff for the target repository, with secrets masked. Bounded to tracked files, excludes .env/secrets/keys.',
    {
      target: targetSchema,
      staged: z.boolean().default(false).describe('If true, show only staged changes')
    },
    async ({ target, staged }) => {
      if (target !== 'mcp') {
        return asText(JSON.stringify({ error: 'UNSUPPORTED_TARGET', target }));
      }
      const stageFlag = staged ? '--cached' : '';
      const raw = await runMcpGitRead(`set -euo pipefail
cd ${shellQuote(MCP_ROOT)}
DIFF="$(git diff ${stageFlag} -- . ':(exclude).env' ':(exclude).env.*' ':(exclude)secrets/**' ':(exclude)keys/**' ':(exclude)node_modules/**' | ${maskSecretsSed()} | head -5000)"
LINES="$(echo "$DIFF" | wc -l)"
echo "$DIFF"
if [ "$LINES" -ge 5000 ]; then echo "---TRUNCATED---"; fi`);

      const truncated = raw.includes('---TRUNCATED---');
      const diff = truncated ? raw.replace('---TRUNCATED---', '').trimEnd() : raw;

      return asText(JSON.stringify({
        target,
        observedAt: new Date().toISOString(),
        staged,
        diff,
        truncated
      } satisfies GitDiffObservation, null, 2));
    }
  );

  server.tool(
    'mcp_git_file_at_ref',
    'Read a single file at a specific Git ref (branch/tag/SHA), without checking it out. Secrets masked.',
    {
      target: targetSchema,
      ref: z.string().regex(/^[a-zA-Z0-9._\/-]+$/).describe('Git ref (branch, tag, or SHA)'),
      path: z.string().regex(/^[a-zA-Z0-9._\/-]+(\.[a-zA-Z0-9]+)?$/).describe('File path relative to repo root')
    },
    async ({ target, ref, path }) => {
      if (target !== 'mcp') {
        return asText(JSON.stringify({ error: 'UNSUPPORTED_TARGET', target }));
      }
      const forbidden = ['.env', 'secrets/', 'keys/', '.pem', '.key', '.crt', '.p12'];
      if (forbidden.some(f => path.includes(f))) {
        return asText(JSON.stringify({ error: 'FORBIDDEN_PATH', path, reason: 'Secret or sensitive file path' }));
      }

      const raw = await runMcpGitRead(`set -euo pipefail
cd ${shellQuote(MCP_ROOT)}
git show ${shellQuote(ref)}:${shellQuote(path)} 2>&1 | ${maskSecretsSed()} | head -2000`);

      return asText(JSON.stringify({
        target,
        observedAt: new Date().toISOString(),
        ref,
        path,
        content: raw,
        truncated: raw.split('\n').length >= 2000
      }, null, 2));
    }
  );

  server.tool(
    'mcp_git_compare_refs',
    'Compare two Git refs and return the commit list between them. Bounded, structured.',
    {
      target: targetSchema,
      base: z.string().regex(/^[a-zA-Z0-9._\/-]+$/).describe('Base ref'),
      head: z.string().regex(/^[a-zA-Z0-9._\/-]+$/).describe('Head ref')
    },
    async ({ target, base, head }) => {
      if (target !== 'mcp') {
        return asText(JSON.stringify({ error: 'UNSUPPORTED_TARGET', target }));
      }
      const raw = await runMcpGitRead(`set -euo pipefail
cd ${shellQuote(MCP_ROOT)}
echo "---RANGE---"
git log --format='%H|%h|%s|%an|%aI' ${shellQuote(base)}..${shellQuote(head)} | head -100
echo "---STAT---"
git diff --stat ${shellQuote(base)}..${shellQuote(head)} | tail -1`);

      const rangeLine = raw.indexOf('---RANGE---');
      const statLine = raw.indexOf('---STAT---');
      const rangeBlock = raw.slice(rangeLine + 12, statLine).trim();
      const statBlock = raw.slice(statLine + 10).trim();

      const commits: GitLogEntry[] = rangeBlock.split('\n')
        .filter(l => l.includes('|'))
        .map(line => {
          const parts = line.split('|');
          return { sha: parts[0] ?? '', shortSha: parts[1] ?? '', subject: parts[2] ?? '', author: parts[3] ?? '', date: parts[4] ?? '' };
        });

      return asText(JSON.stringify({
        target,
        observedAt: new Date().toISOString(),
        base,
        head,
        commitCount: commits.length,
        commits,
        diffStat: statBlock
      }, null, 2));
    }
  );
}
