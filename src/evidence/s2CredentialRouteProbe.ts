import { createHash } from 'node:crypto';
import type { GithubCredentialAccessProjection } from '../github/credentialAccessProjection.js';
import type { GitRegistry } from '../github/registry.js';

const MAX_MAPPINGS = 12;
const login = /^[A-Za-z0-9][A-Za-z0-9-]{0,99}$/;
const repo = /^[A-Za-z0-9_.-]{1,100}$/;
const path = /^\/(?:opt\/apps|var\/www\/vhosts)\/[A-Za-z0-9_./-]{1,300}$/;
const digest = (s: string) => createHash('sha256').update(s).digest('hex');
type Scope = { owner: string; repository: string; path: string; mappingDigest: string };
const statuses = [
  'CHECKOUT_UNAVAILABLE','ORIGIN_MISMATCH','HOST_WIDE_ROUTING',
  'USERNAME_UNVERIFIED','HELPER_UNVERIFIED','STORE_FILE_DECLARED',
  'CONFIG_UNAVAILABLE'
] as const;
type RoutingStatus = typeof statuses[number];

/** IAM-09: existing S2 read mappings of declared user accounts only.
 * A declaration of a Git helper or owner is not a credential binding. */
export function planS2CredentialRouteEvidence(
  registry: Pick<GitRegistry,'repoMappings'>, access: GithubCredentialAccessProjection
): Scope[] | null {
  if (!registry || !Array.isArray(registry.repoMappings) || registry.repoMappings.length > 1000
    || !access || access.status === 'CONFLICT' || !Array.isArray(access.bindings)
    || access.grantsPermission !== false || access.writesPerformed !== false) return null;
  const scopes: Scope[] = [];
  const paths = new Set<string>();
  const mappings = new Set<string>();
  for (const m of registry.repoMappings) {
    if (m.serverId !== 'S2' || m.allowedAccess !== 'read') continue;
    if (typeof m.githubOwner !== 'string' || typeof m.githubRepo !== 'string') return null;
    const bindings = access.bindings.filter(b => b.purpose === 'account' &&
      b.accountType === 'user' && b.owner.toLowerCase() === m.githubOwner.toLowerCase());
    if (!bindings.length) continue;
    if (bindings.length !== 1 || !login.test(m.githubOwner) || !repo.test(m.githubRepo)
      || m.githubRepo === '.' || m.githubRepo === '..' || typeof m.serverPath !== 'string'
      || !path.test(m.serverPath) || m.serverPath.split('/').slice(1).some(p => !p || p === '.' || p === '..')
      || typeof m.id !== 'string' || m.id.length > 250 || paths.has(m.serverPath)
      || mappings.has(m.id)) return null;
    paths.add(m.serverPath);
    mappings.add(m.id);
    scopes.push({owner:m.githubOwner,repository:m.githubRepo,path:m.serverPath,mappingDigest:digest(m.id)});
  }
  return scopes.length > 0 && scopes.length <= MAX_MAPPINGS ? scopes : null;
}

// Derived solely from the registries. No user-provided command or secret.
export function buildS2CredentialRouteCommand(scopes: readonly Scope[]): string {
  const input = JSON.stringify(JSON.stringify(scopes));
  return `python3 -I -B - <<'WT_IAM09'
import json, os, subprocess
scopes = json.loads(${input})
def config(root, *args):
    env = {k:v for k,v in os.environ.items() if not k.startswith('GIT_')}
    env['GIT_TERMINAL_PROMPT'] = '0'
    p = subprocess.run(['/usr/bin/git','-C',root,'config','--no-includes',*args],
                       stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                       env=env, timeout=1, check=False)
    if p.returncode == 1: return []
    if p.returncode != 0 or len(p.stdout) > 16384: raise ValueError()
    return p.stdout.decode('utf-8','strict').splitlines()
def inspect(s):
    root = s['path']
    if not os.path.isdir(root) or os.path.realpath(root) != root or not os.path.isdir(root+'/.git') or os.path.islink(root+'/.git'):
        return 'CHECKOUT_UNAVAILABLE'
    url = 'https://github.com/'+s['owner']+'/'+s['repository']+'.git'
    origins = config(root,'--local','--no-includes','--get-all','remote.origin.url')
    if len(origins) != 1 or origins[0].lower() not in (url.lower(),url[:-4].lower()):
        return 'ORIGIN_MISMATCH'
    if config(root,'--get-urlmatch','credential.useHttpPath',url) != ['true']:
        return 'HOST_WIDE_ROUTING'
    if [v.lower() for v in config(root,'--get-urlmatch','credential.username',url)] != [s['owner'].lower()]:
        return 'USERNAME_UNVERIFIED'
    # Even a scoped store declaration is not authority to inspect its file.
    helper = config(root,'--get-urlmatch','credential.helper',url)
    if len(helper) != 1 or not helper[0].startswith('store --file='):
        return 'HELPER_UNVERIFIED'
    return 'STORE_FILE_DECLARED'
rows=[]
for s in scopes:
    try: status=inspect(s)
    except Exception: status='CONFIG_UNAVAILABLE'
    rows.append({'mappingDigest':s['mappingDigest'],'routing':status})
print(json.dumps({'schemaVersion':1,'rows':rows},separators=(',',':')))
WT_IAM09`;
}

export function projectS2CredentialRouteEvidence(scopes: readonly Scope[], raw: string): string {
  if (typeof raw !== 'string' || Buffer.byteLength(raw,'utf8') > 8192) throw new Error('S2_ROUTE_OUTPUT_INVALID');
  const value = JSON.parse(raw);
  if (!value || Object.keys(value).sort().join(',') !== 'rows,schemaVersion' || value.schemaVersion !== 1
    || !Array.isArray(value.rows) || value.rows.length !== scopes.length) throw new Error('S2_ROUTE_OUTPUT_INVALID');
  const rows = scopes.map(s => {
    const matches = (value.rows as unknown[]).filter((r): r is Record<string,unknown> =>
      !!r && typeof r === 'object' && !Array.isArray(r) && (r as Record<string,unknown>).mappingDigest === s.mappingDigest);
    const row = matches[0];
    if (matches.length !== 1 || !row || Object.keys(row).sort().join(',') !== 'mappingDigest,routing'
      || !statuses.includes(row.routing as RoutingStatus)) throw new Error('S2_ROUTE_OUTPUT_INVALID');
    return {mappingDigest:s.mappingDigest, routing:row.routing as RoutingStatus};
  });
  return JSON.stringify({
    schemaVersion:1, authority:'IAM-09', target:'s2',
    coverage:'ROUTING_DECLARATIONS_ONLY', observedAt:new Date().toISOString(),
    status:'PARTIAL', s2Authentication:'UNVERIFIED', s2Installation:'UNVERIFIED',
    crossHostCredentialEquality:'UNVERIFIED', grantsPermission:false, writesPerformed:false,
    reasons:['S2_INDEPENDENT_EVIDENCE_REQUIRED','S2_IAM_DESTINATION_AUTHORITY_REQUIRED'],
    rows
  });
}
