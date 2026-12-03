/**
 * E2 #359 only. Reuse the durable account registry and existing GitHub
 * transport. Never replace the shared credential or grant runtime authority.
 */
import { constants } from 'node:fs';
import { open, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const DEDICATED = '/app/secrets/github_token_e2_journal';
const SHARED = '/app/secrets/github_token';
const OWNER = 'Patricked-code';
const OWNER_ID = 270385782;
const unavailable = () => ({ ok: false, status: null, json: null });
type Options = { method?: 'GET' | 'POST'; jsonBody?: unknown };
type Reply = { ok: boolean; status: number | null; json: unknown };
type Request = (endpoint: string, options?: Options) => Promise<Reply>;
type Dependencies = {
  journalRoot: string; // Canonical internal constant from e2EntryJournal.ts.
  legacy: Request;
  request: (credential: string, endpoint: string, options?: Options) => Promise<Reply>;
  readRegistry?: () => Promise<unknown>;
  readDedicated?: (file: string) => Promise<string | null>;
  sharedTokenFile?: string;
};
const record = (value: unknown): Record<string, unknown> | null =>
  value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown> : null;

function journalEndpoint(endpoint: string, method: 'GET' | 'POST', root: string, readbackRoot: string): boolean {
  if (method === 'POST') return endpoint === root;
  return endpoint === root
    || (endpoint.startsWith(root + '?') && /^per_page=100&page=[1-9][0-9]*$/.test(endpoint.slice(root.length + 1)))
    || (endpoint.startsWith(readbackRoot) && /^[1-9][0-9]*$/.test(endpoint.slice(readbackRoot.length)));
}

// A valid legacy registry without the opt-in remains compatible. Once the
// dedicated reference is configured, missing/invalid credentials fail closed.
function select(registry: unknown, shared: string): 'LEGACY' | 'DEDICATED' | 'BLOCKED' {
  const accounts = record(registry)?.accounts;
  if (!Array.isArray(accounts)) return 'BLOCKED';
  const rows = accounts.map(record);
  if (rows.some(row => !row || typeof row.owner !== 'string')) return 'BLOCKED';
  const matches = rows.filter(row => String(row?.owner).toLowerCase() === OWNER.toLowerCase());
  const account = matches[0];
  if (matches.length !== 1 || account?.type !== 'user' || account.status !== 'active') return 'BLOCKED';
  if (rows.some(row => row !== account && row?.e2JournalTokenFile !== undefined)) return 'BLOCKED';
  if (account.e2JournalTokenFile === undefined) return 'LEGACY';
  if (account.e2JournalTokenFile !== DEDICATED || resolve(shared) === DEDICATED) return 'BLOCKED';
  if (rows.some(row => typeof row?.tokenFile === 'string' && resolve(row.tokenFile) === DEDICATED)) return 'BLOCKED';
  return 'DEDICATED';
}

export async function readProtectedE2Credential(file: string): Promise<string | null> {
  try {
    const handle = await open(file, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
    try {
      const info = await handle.stat();
      if (!info.isFile() || (info.mode & 0o7777) !== 0o600 || info.nlink !== 1 || info.size < 1 || info.size > 4096) return null;
      const value = (await handle.readFile('utf8')).trim();
      // Only a fine-grained PAT is accepted by this opt-in route.
      return /^github_pat_[A-Za-z0-9_]{20,300}$/.test(value) ? value : null;
    } finally { await handle.close(); }
  } catch { return null; }
}

export function createE2JournalRequest(deps: Dependencies): Request {
  // The E2 journal owns this fixed repository boundary; never derive it from a
  // selected TargetScope, tool argument or credential configuration.
  const root = deps.journalRoot;
  if (!/^\/repos\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/issues\/359\/comments$/.test(root)) {
    throw new Error('E2_JOURNAL_ROUTE_INVALID');
  }
  const readbackRoot = root.slice(0, -'359/comments'.length) + 'comments/';
  const readRegistry = deps.readRegistry ?? (async () => JSON.parse(await readFile(
    process.env.MCP_GITHUB_ACCOUNTS_FILE || '/app/data/github-accounts.json', 'utf8')) as unknown);
  const readDedicated = deps.readDedicated ?? readProtectedE2Credential;
  return async (endpoint, options) => {
    if (!journalEndpoint(endpoint, options?.method ?? 'GET', root, readbackRoot)) return deps.legacy(endpoint, options);
    try {
      const selection = select(await readRegistry(), deps.sharedTokenFile ?? (process.env.GITHUB_TOKEN_FILE || SHARED));
      if (selection === 'LEGACY') return deps.legacy(endpoint, options);
      if (selection !== 'DEDICATED') return unavailable();
      const credential = await readDedicated(DEDICATED);
      if (!credential) return unavailable();
      const identity = await deps.request(credential, '/user');
      const principal = record(identity.json);
      if (!identity.ok || identity.status !== 200 || principal?.id !== OWNER_ID
        || typeof principal.login !== 'string' || principal.login.toLowerCase() !== OWNER.toLowerCase()
        || principal.type !== 'User') return unavailable();
      return await deps.request(credential, endpoint, options);
    } catch { return unavailable(); }
  };
}
