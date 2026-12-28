import { readFile, stat } from 'node:fs/promises';
import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import {
  githubJsonRequest,
  githubJsonRequestWithServerCredential,
  observeGithubAuthenticatedPrincipalEvidence,
  type GitHubAuthenticatedPrincipalEvidence,
  type GitHubJsonResponse
} from '../github/connection.js';
import { resolveGithubIdentity, selectGithubIdentityBinding } from '../github/identityResolution.js';
import type { GithubControlTargetResolver } from '../github/controlOwner.js';
import type {
  DurableGithubIdentityObservation,
  GithubAuthenticatedPrincipalObservation
} from '../github/identityResolution.js';
import type {
  DurableGithubRepositoryObservation,
  GithubRepositoryReasonCode
} from '../github/repositoryResolution.js';
import { asText } from './format.js';
import { env } from '../config/env.js';
import { CUG_APP_ID } from '../cug/admission.js';
import { CUG_PILOT_REPOSITORY_ID } from '../cug/discoveryRegister.js';
import { CUG_PILOT_RECEIPT_DIRECTORIES, readCugPilotReceiptInventory } from '../cug/receiptConsumer.js';
import { probeDelegatedGithubRepositoryPermissions, type GithubRepositoryPermissionEvidence } from '../github/delegatedRepositoryPermissions.js';
import { loadGithubIdentityPolicy, type LoadedGithubIdentityPolicy } from '../github/identityPolicy.js';
import { projectGithubCredentialAccess, projectGithubCredentialResources, projectGithubCredentialPermissionEvidence, MAX_CREDENTIAL_REPOSITORY_TARGETS,
  projectGithubCredentialLifecycle, projectGithubCredentialProvisioningReadiness, projectGithubCredentialChangeImpact, projectGithubCredentialConsumers, projectGithubCredentialConsumerPermissionLinks, projectGithubCredentialHostReferences, projectGithubOidcTechnicalIdentities,
  projectGithubCugInstallationEvidence, type CugInstallationEvidenceTarget, type GithubCugInstallationEvidence,
  resolveDeclaredGithubAccountCredentialSlot, type CredentialIdentityObservation,
  type GithubCredentialAccessProjection, type CredentialLifecycleEvidence,
  type CredentialRepositoryTarget, type CredentialRepositoryEvidence, type CredentialPullRequestListEvidence, type CredentialRootContentsEvidence } from '../github/credentialAccessProjection.js';

const ACCOUNTS_FILE = process.env.MCP_GITHUB_ACCOUNTS_FILE || '/app/data/github-accounts.json';
const SECRET_PREFIX = '/app/secrets/';

export type DurableGithubAccountConfig = {
  owner?: string;
  type?: string;
  role?: string;
  tokenFile?: string;
  credentialRef?: string;
  additionalAccountCredentials?: Array<{credentialRef:string;tokenFile:string}>;
  s2GithubCli?: {credentialRef:string;githubUserId:number;configDirectory:string};
  e2JournalTokenFile?: string;
  e2JournalCredentialRef?: string;
  status?: string;
};
type AccountsFile = { defaultTargetOwner?: string; accounts?: DurableGithubAccountConfig[] };

const clean = (v: unknown) => String(v ?? '').trim().replace(/^@/, '').replace(/[^A-Za-z0-9_.-]/g, '');
const tokenPath = (v: unknown) => String(v ?? '').trim() || '/app/secrets/github_token';
const allowedSecret = (p: string) => p.startsWith(SECRET_PREFIX) && !p.includes('..');

function accountType(value: unknown): DurableGithubIdentityObservation['type'] {
  if (value === 'user' || value === 'organization') return value;
  return 'organization_or_user';
}

function activeOrganizationMembership(value: unknown, owner: string): boolean {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const membership = value as {
    state?: unknown;
    organization?: { login?: unknown };
  };
  return membership.state === 'active'
    && typeof membership.organization?.login === 'string'
    && membership.organization.login.toLowerCase() === owner.toLowerCase();
}

async function readJson(): Promise<AccountsFile> {
  try {
    return JSON.parse(await readFile(ACCOUNTS_FILE, 'utf8')) as AccountsFile;
  } catch {
    return { accounts: [] };
  }
}

async function readToken(path: string): Promise<string | null> {
  try {
    return (await readFile(path, 'utf8')).trim() || null;
  } catch {
    return null;
  }
}

async function modeOf(path: string): Promise<string | null> {
  try {
    return ((await stat(path)).mode & 0o777).toString(8);
  } catch {
    return null;
  }
}

function unavailablePrincipal(
  observedAt: string
): GithubAuthenticatedPrincipalObservation {
  return {
    status: 'UNAVAILABLE', observedAt, freshness: 'UNKNOWN', login: null,
    accountType: null, reasonCode: 'GITHUB_IDENTITY_AUTH_MISSING'
  };
}

export type DurableGithubIdentityObservationDependencies = {
  readToken?: (path: string) => Promise<string | null>;
  observePrincipal?: (token: string) => Promise<GithubAuthenticatedPrincipalObservation>;
  observePrincipalEvidence?: (token: string) => Promise<GitHubAuthenticatedPrincipalEvidence>;
  verifyAccountContext?: (
    token: string,
    owner: string,
    type: DurableGithubIdentityObservation['type'],
    principal: GithubAuthenticatedPrincipalObservation
  ) => Promise<boolean>;
  requestJson?: (token: string, endpoint: string) => Promise<GitHubJsonResponse>;
  now?: () => Date;
};

type DurableRepositoryEvidenceBundle={observation:DurableGithubRepositoryObservation;
  reportedRepositoryPermissions:GithubRepositoryPermissionEvidence|null};
export type DurableGithubObservationBatch = {
  identityObservations: DurableGithubIdentityObservation[];
  getPrincipalEvidence?(authenticationContextId: string): GitHubAuthenticatedPrincipalEvidence | null;
  observeRepository(
    authenticationContextId: string,
    repository: { owner: string; name: string }
  ): Promise<DurableGithubRepositoryObservation>;
  observeRepositoryWithPermissions?(
    authenticationContextId:string, repository:{owner:string;name:string}
  ):Promise<DurableRepositoryEvidenceBundle>;
  observeRepositoryPullRequests?(authenticationContextId:string,
    repository:{owner:string;name:string;githubRepositoryId:number}):Promise<CredentialPullRequestListEvidence>;
  observeRepositoryRootContents?(authenticationContextId:string,
    repository:{owner:string;name:string;githubRepositoryId:number}):Promise<CredentialRootContentsEvidence>;
};

function repositoryFailure(
  observedAt: string,
  requestedFullName: string,
  status: DurableGithubRepositoryObservation['status'],
  reasonCode: GithubRepositoryReasonCode
): DurableGithubRepositoryObservation {
  return {
    status,
    observedAt,
    freshness: 'UNKNOWN',
    requestedFullName,
    repository: null,
    reasonCode
  };
}

function boundedString(value: unknown, max = 255): string | null {
  return typeof value === 'string' && value.length > 0 && value.length <= max
    ? value
    : null;
}

function parseRepositoryObservation(
  response: GitHubJsonResponse,
  observedAt: string,
  requestedFullName: string
): DurableGithubRepositoryObservation {
  if (!response.ok) {
    if (response.status === 401) {
      return repositoryFailure(observedAt, requestedFullName, 'AUTH_INVALID', 'GITHUB_REPOSITORY_AUTH_INVALID');
    }
    if (response.status === 403) {
      return repositoryFailure(observedAt, requestedFullName, 'PERMISSION_DENIED', 'GITHUB_REPOSITORY_PERMISSION_DENIED');
    }
    if (response.status === 404) {
      return repositoryFailure(
        observedAt,
        requestedFullName,
        'NOT_FOUND_OR_INVISIBLE',
        'GITHUB_REPOSITORY_NOT_FOUND_OR_INVISIBLE'
      );
    }
    return repositoryFailure(observedAt, requestedFullName, 'UNAVAILABLE', 'GITHUB_REPOSITORY_API_UNAVAILABLE');
  }
  const root = response.json && typeof response.json === 'object' && !Array.isArray(response.json)
    ? response.json as Record<string, unknown>
    : null;
  const ownerRoot = root?.owner && typeof root.owner === 'object' && !Array.isArray(root.owner)
    ? root.owner as Record<string, unknown>
    : null;
  const githubRepositoryId = root?.id;
  const owner = boundedString(ownerRoot?.login, 100);
  const name = boundedString(root?.name, 100);
  const fullName = boundedString(root?.full_name, 202);
  const ownerType = ownerRoot?.type === 'User'
    ? 'user' as const
    : ownerRoot?.type === 'Organization'
      ? 'organization' as const
      : null;
  const defaultBranch = root?.default_branch === null || root?.default_branch === undefined
    ? null
    : boundedString(root.default_branch, 255);
  const visibility = root?.visibility === 'public'
    || root?.visibility === 'private'
    || root?.visibility === 'internal'
    ? root.visibility
    : root?.visibility === null || root?.visibility === undefined
      ? null
      : undefined;
  if (
    typeof githubRepositoryId !== 'number'
    || !Number.isSafeInteger(githubRepositoryId)
    || githubRepositoryId < 1
    || !owner
    || !name
    || !fullName
    || !ownerType
    || fullName.toLowerCase() !== `${owner}/${name}`.toLowerCase()
    || (root?.default_branch !== null && root?.default_branch !== undefined && !defaultBranch)
    || visibility === undefined
    || typeof root?.archived !== 'boolean'
    || typeof root?.fork !== 'boolean'
  ) {
    return repositoryFailure(observedAt, requestedFullName, 'MALFORMED', 'GITHUB_REPOSITORY_RESPONSE_INVALID');
  }
  return {
    status: 'VERIFIED',
    observedAt,
    freshness: 'CURRENT',
    requestedFullName,
    repository: {
      githubRepositoryId,
      owner,
      ownerType,
      name,
      fullName,
      defaultBranch,
      visibility,
      archived: root.archived,
      fork: root.fork
    },
    reasonCode: null
  };
}

export async function collectDurableGithubObservationBatch(
  accounts: DurableGithubAccountConfig[],
  dependencies: DurableGithubIdentityObservationDependencies = {}
): Promise<DurableGithubObservationBatch> {
  const now = dependencies.now ?? (() => new Date());
  const tokenReader = dependencies.readToken ?? readToken;
  const principalObserver = dependencies.observePrincipalEvidence
    ?? (dependencies.observePrincipal ? async (token: string):Promise<GitHubAuthenticatedPrincipalEvidence> => ({
      principal:await dependencies.observePrincipal!(token),httpStatus:null,tokenExpiresAt:null,oauthScopes:[]
    }) : ((token:string)=>observeGithubAuthenticatedPrincipalEvidence(token,{now})));
  const unavailableEvidence = (at:string):GitHubAuthenticatedPrincipalEvidence =>
    ({principal:unavailablePrincipal(at),httpStatus:null,tokenExpiresAt:null,oauthScopes:[]});
  const contextVerifier = dependencies.verifyAccountContext ?? (async (
    token,
    owner,
    type,
    principal
  ) => {
    if (type === 'user') {
      return Boolean(principal.login && principal.login.toLowerCase() === owner.toLowerCase());
    }
    if (type === 'organization') {
      const membership = await githubJsonRequest(
        token,
        `/user/memberships/orgs/${encodeURIComponent(owner)}`
      );
      return membership.ok && activeOrganizationMembership(membership.json, owner);
    }
    if (principal.login?.toLowerCase() === owner.toLowerCase()) return true;
    const membership = await githubJsonRequest(
      token,
      `/user/memberships/orgs/${encodeURIComponent(owner)}`
    );
    return membership.ok && activeOrganizationMembership(membership.json, owner);
  });
  const byTokenFile = new Map<string, Promise<{
    authenticationContextId: string;
    token: string | null;
    principalEvidence: GitHubAuthenticatedPrincipalEvidence;
  }>>();
  let nextAuthenticationContext = 0;

  const observations = await Promise.all(accounts.slice(0, 100).map(async (account) => {
    const owner = clean(account.owner);
    const type = accountType(account.type);
    const configuredStatus = String(account.status ?? 'unknown').slice(0, 120);
    const file = tokenPath(account.tokenFile);
    const observedAt = now().toISOString();
    if (!owner || !allowedSecret(file)) {
      return {
        owner,
        type,
        configuredStatus,
        authenticationContextId: null,
        principal: unavailablePrincipal(observedAt),
        accountVerified: false
      };
    }
    let shared = byTokenFile.get(file);
    if (!shared) {
      const authenticationContextId = `durable-authentication-context-${++nextAuthenticationContext}`;
      shared = tokenReader(file).then(async (token) => ({
        authenticationContextId,
        token,
        principalEvidence: token
          ? await principalObserver(token)
          : unavailableEvidence(observedAt)
      })).catch(() => ({
        authenticationContextId,
        token: null,
        principalEvidence: unavailableEvidence(observedAt)
      }));
      byTokenFile.set(file, shared);
    }
    const { authenticationContextId, token, principalEvidence } = await shared;
    const principal=principalEvidence.principal;
    const accountVerified = Boolean(
      token
      && principal.status === 'VERIFIED'
      && await contextVerifier(token, owner, type, principal).catch(() => false)
    );
    return {
      owner,
      type,
      configuredStatus,
      authenticationContextId,
      principal,
      accountVerified
    };
  }));
  const tokenByAuthenticationContext = new Map<string, string>();
  const evidenceByAuthenticationContext = new Map<string,GitHubAuthenticatedPrincipalEvidence>();
  for (const shared of byTokenFile.values()) {
    const { authenticationContextId, token, principalEvidence } = await shared;
    if (token) tokenByAuthenticationContext.set(authenticationContextId, token);
    evidenceByAuthenticationContext.set(authenticationContextId,principalEvidence);
  }
  const requestJson = dependencies.requestJson
    ?? ((token: string, endpoint: string) => githubJsonRequest(token, endpoint));
  // Bounded metadata receipts from this exact batch and authentication context.
  const verifiedRepositoryReads=new Map<string,{id:number;at:string}|null>();
  const repositoryReadKey=(context:string,fullName:string)=>context+'|'+fullName.toLowerCase();
  const observeRepositoryWithPermissions=async(authenticationContextId:string,
    repository:{owner:string;name:string}):Promise<DurableRepositoryEvidenceBundle>=> {
      const observedAt = now().toISOString();
      const owner = clean(repository.owner);
      const name = clean(repository.name);
      const requestedFullName = owner && name ? `${owner}/${name}` : 'invalid/invalid';
      const token = tokenByAuthenticationContext.get(authenticationContextId);
      if (!token) {
        return {observation:repositoryFailure(observedAt,requestedFullName,'UNAVAILABLE',
          'GITHUB_REPOSITORY_AUTH_MISSING'),reportedRepositoryPermissions:null};
      }
      if (!owner || !name || owner !== repository.owner || name !== repository.name) {
        return {observation:repositoryFailure(observedAt,requestedFullName,'MALFORMED',
          'GITHUB_REPOSITORY_RESPONSE_INVALID'),reportedRepositoryPermissions:null};
      }
      const response = await requestJson(
        token,
        `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`
      ).catch((): GitHubJsonResponse => ({
        ok: false,
        status: null,
        json: null,
        tokenExpiresAt: null,
        oauthScopes: []
      }));
      const observation=parseRepositoryObservation(response,observedAt,requestedFullName);
      const metadataKey=repositoryReadKey(authenticationContextId,requestedFullName);
      if(verifiedRepositoryReads.has(metadataKey)||verifiedRepositoryReads.size<MAX_CREDENTIAL_REPOSITORY_TARGETS){
        const previous=verifiedRepositoryReads.get(metadataKey);
        const id=observation.repository?.githubRepositoryId;
        const valid=response.status===200&&observation.status==='VERIFIED'&&typeof id==='number'
          &&observation.repository?.fullName.toLowerCase()===requestedFullName.toLowerCase();
        verifiedRepositoryReads.set(metadataKey,valid&&previous!==null&&(!previous||previous.id===id)
          ?{id:id!,at:observedAt}:null);
      }
      let reportedRepositoryPermissions:GithubRepositoryPermissionEvidence|null=null;
      if(observation.status==='VERIFIED' && observation.repository?.fullName.toLowerCase()===requestedFullName.toLowerCase()){
        // Reuse the existing permission parser through a response-only port.
        // No second request, no token passed to this parser.
        reportedRepositoryPermissions=await probeDelegatedGithubRepositoryPermissions(requestedFullName,async endpoint=>
          endpoint===`/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`
            ? response : {ok:false,status:null,json:null}).catch(()=>null);
      }
      return {observation,reportedRepositoryPermissions};
  };
  const observeRepositoryPullRequests=async(authenticationContextId:string,
    repository:{owner:string;name:string;githubRepositoryId:number}):Promise<CredentialPullRequestListEvidence>=>{
    const {owner,name,githubRepositoryId}=repository;
    const requestedFullName=owner+'/'+name;
    const result=(status:CredentialPullRequestListEvidence['status'],httpStatus:number|null):CredentialPullRequestListEvidence=>
      ({source:'github_api:list_pull_requests',requestedFullName,githubRepositoryId,observedAt:now().toISOString(),httpStatus,status});
    const token=tokenByAuthenticationContext.get(authenticationContextId);
    const metadata=verifiedRepositoryReads.get(repositoryReadKey(authenticationContextId,requestedFullName));
    const age=metadata?now().getTime()-Date.parse(metadata.at):NaN;
    if(!token||!metadata||metadata.id!==githubRepositoryId||!Number.isFinite(age)||age<0||age>5*60*1000
      ||!Number.isSafeInteger(githubRepositoryId)||githubRepositoryId<=0
      ||!(/^[A-Za-z0-9][A-Za-z0-9-]{0,99}$/).test(owner)||!(/^[A-Za-z0-9_.-]{1,100}$/).test(name)
      ||name==='.'||name==='..') return result('UNVERIFIED',null);
    const response=await requestJson(token,
      `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}/pulls?state=all&per_page=1`).catch(()=>null);
    if(!response)return result('UNVERIFIED',null);
    if(!response.ok&&(response.status===401||response.status===403))
      return result('OBSERVED_REFUSAL',response.status);
    if(!response.ok||response.status!==200||!Array.isArray(response.json)||response.json.length>1)
      return result('UNVERIFIED',response.status);
    if(response.json.length===1){
      const record=(value:unknown):Record<string,unknown>|null=>value&&typeof value==='object'&&!Array.isArray(value)?value as Record<string,unknown>:null;
      const item=record(response.json[0]);const base=record(item?.base);const baseRepo=record(base?.repo);
      if(!item||typeof item.number!=='number'||!Number.isSafeInteger(item.number)||item.number<=0
        ||baseRepo?.id!==githubRepositoryId||typeof baseRepo.full_name!=='string'
        ||baseRepo.full_name.toLowerCase()!==requestedFullName.toLowerCase()) return result('UNVERIFIED',response.status);
    }
    // Discard all response content. This attests only this bounded GET,
    // never arbitrary PR operations, a consumer invocation or a scope grant.
    return result('OBSERVED_SUCCESS',response.status);
  };
  const observeRepositoryRootContents=async(authenticationContextId:string,
    repository:{owner:string;name:string;githubRepositoryId:number}):Promise<CredentialRootContentsEvidence>=>{
    const {owner,name,githubRepositoryId}=repository;
    const requestedFullName=owner+'/'+name;
    const result=(status:CredentialRootContentsEvidence['status'],httpStatus:number|null):CredentialRootContentsEvidence=>
      ({source:'github_api:list_root_contents',requestedFullName,githubRepositoryId,observedAt:now().toISOString(),httpStatus,status});
    const token=tokenByAuthenticationContext.get(authenticationContextId);
    const metadata=verifiedRepositoryReads.get(repositoryReadKey(authenticationContextId,requestedFullName));
    const age=metadata?now().getTime()-Date.parse(metadata.at):NaN;
    if(!token||!metadata||metadata.id!==githubRepositoryId||!Number.isFinite(age)||age<0||age>5*60*1000
      ||!Number.isSafeInteger(githubRepositoryId)||githubRepositoryId<=0
      ||!(/^[A-Za-z0-9][A-Za-z0-9-]{0,99}$/).test(owner)||!(/^[A-Za-z0-9_.-]{1,100}$/).test(name)
      ||name==='.'||name==='..')return result('UNVERIFIED',null);
    // Exact root directory only; the existing transport bounds response bytes.
    // No arbitrary path, ref, file body or download is requested.
    const response=await requestJson(token,
      `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}/contents`).catch(()=>null);
    if(!response)return result('UNVERIFIED',null);
    if(!response.ok&&(response.status===401||response.status===403))
      return result('OBSERVED_REFUSAL',response.status);
    if(!response.ok||response.status!==200||!Array.isArray(response.json)||response.json.length>1000)
      return result('UNVERIFIED',response.status);
    const names=new Set<string>();
    for(const raw of response.json){
      if(!raw||typeof raw!=='object'||Array.isArray(raw))return result('UNVERIFIED',response.status);
      const item=raw as Record<string,unknown>;
      if(typeof item.name!=='string'||!item.name||item.name.length>255||item.name.includes('/')
        ||item.name==='.'||item.name==='..'||item.path!==item.name||names.has(item.name)
        ||typeof item.sha!=='string'||!/^[a-f0-9]{40}$/i.test(item.sha)
        ||typeof item.type!=='string'||!['file','dir','symlink','submodule'].includes(item.type))
        return result('UNVERIFIED',response.status);
      names.add(item.name);
    }
    // Discard all entry names, SHAs, URLs and contents. Only the exact
    // diagnostic root-list GET outcome is projected, not arbitrary file access.
    return result('OBSERVED_SUCCESS',response.status);
  };
  return {identityObservations:observations,
    getPrincipalEvidence:id=>evidenceByAuthenticationContext.get(id)??null,
    observeRepository:async(id,repository)=>(await observeRepositoryWithPermissions(id,repository)).observation,
    observeRepositoryWithPermissions,observeRepositoryPullRequests,observeRepositoryRootContents};
}

export async function collectDurableGithubIdentityObservations(
  accounts: DurableGithubAccountConfig[],
  dependencies: DurableGithubIdentityObservationDependencies = {}
): Promise<DurableGithubIdentityObservation[]> {
  return (await collectDurableGithubObservationBatch(accounts, dependencies)).identityObservations;
}

export async function loadDurableGithubIdentityObservations(
  dependencies: DurableGithubIdentityObservationDependencies = {}
): Promise<DurableGithubIdentityObservation[]> {
  const cfg = await readJson();
  return collectDurableGithubIdentityObservations(
    Array.isArray(cfg.accounts) ? cfg.accounts : [],
    dependencies
  );
}

/** Internal read-only projection; no new transport or permission. */
export async function loadDurableGithubCredentialAccessProjection(
  dependencies: DurableGithubIdentityObservationDependencies = {}
) {
  const cfg = await readJson();
  const accounts = Array.isArray(cfg?.accounts) ? cfg.accounts : [];
  return collectDurableGithubCredentialAccessProjection(accounts, dependencies);
}

type CredentialObservationBatch = Omit<DurableGithubObservationBatch,'identityObservations'> & {
  identityObservations:CredentialIdentityObservation[];
};
/** The existing observer preserves input order (Promise.all). Tag only the
 * internal slot-scoped result; historical identity/transport APIs are unchanged.
 */
async function collectCredentialObservationBatch(accounts:DurableGithubAccountConfig[],
  dependencies:DurableGithubIdentityObservationDependencies):Promise<CredentialObservationBatch> {
  const batch=await collectDurableGithubObservationBatch(accounts,dependencies);
  return {...batch,identityObservations:batch.identityObservations.map((observation,i)=>
    ({...observation,credentialRef:accounts[i]?.credentialRef}))};
}

function lifecycleEvidenceFromBatch(access:GithubCredentialAccessProjection,
  batch:CredentialObservationBatch):CredentialLifecycleEvidence[] {
  return access.bindings.filter(b=>b.purpose==='account').map(b=>{
    const identity=batch.identityObservations.find(o=>o.owner.toLowerCase()===b.owner.toLowerCase()
      && o.type===b.accountType&&o.credentialRef===b.credentialRef);
    return {credentialRef:b.credentialRef,accountOwner:b.owner,accountType:b.accountType,
      providerEvidence:identity?.authenticationContextId
        ? batch.getPrincipalEvidence?.(identity.authenticationContextId)??null:null};
  });
}

/** Explicit internal CUG lookup. No directory supplied by an external client,
 * no default scan and no authority inferred from a receipt or a target.
 */
type DurableCugReceiptLookup = Readonly<{
  target:CugInstallationEvidenceTarget; deliveryId:string;
  receiptDirectory:string; inventoryDirectory:string;
}>;
type DurableCugReceiptRequest = Pick<DurableCugReceiptLookup,'target'|'deliveryId'>;
export type DurableCugReceiptEvidence = Readonly<{
  receiptStatus:'NOT_REQUESTED'|'UNVERIFIED'|'VERIFIED_RECEIPT';
  reason:'NO_EXPLICIT_LOOKUP'|'SCOPE_UNAVAILABLE'|'RECEIPT_OR_OUTCOME_MISSING'
    |'RECEIPT_UNAVAILABLE_OR_CONFLICT'|'EXISTING_RECEIPT_VALIDATED';
  evidenceRef:{deliveryId:string;inventoryDigest:string}|null;
  installation:GithubCugInstallationEvidence|null;
  grantsPermission:false; writesPerformed:false;
}>;
async function collectDurableCugReceiptEvidence(
  lookup:DurableCugReceiptLookup|null|undefined,at:string
):Promise<DurableCugReceiptEvidence> {
  const absent=(receiptStatus:'NOT_REQUESTED'|'UNVERIFIED',reason:DurableCugReceiptEvidence['reason']):DurableCugReceiptEvidence=>
    ({receiptStatus,reason,evidenceRef:null,installation:null,grantsPermission:false,writesPerformed:false});
  if(lookup===undefined)return absent('NOT_REQUESTED','NO_EXPLICIT_LOOKUP');
  if(!lookup||!lookup.target||lookup.target.appId!==Number(CUG_APP_ID)
    ||lookup.target.githubRepositoryId!==CUG_PILOT_REPOSITORY_ID
    ||projectGithubCugInstallationEvidence(lookup.target,null,at).reason==='TARGET_INVALID')
    return absent('UNVERIFIED','SCOPE_UNAVAILABLE');
  try{
    const evidence=await readCugPilotReceiptInventory({
      receiptDirectory:lookup.receiptDirectory,inventoryDirectory:lookup.inventoryDirectory,
      installationId:lookup.target.installationId,deliveryId:lookup.deliveryId});
    if(!evidence)return absent('UNVERIFIED','RECEIPT_OR_OUTCOME_MISSING');
    return {receiptStatus:'VERIFIED_RECEIPT',reason:'EXISTING_RECEIPT_VALIDATED',
      evidenceRef:{deliveryId:evidence.deliveryId,inventoryDigest:evidence.inventoryDigest},
      installation:projectGithubCugInstallationEvidence(lookup.target,evidence.inventory,at),
      grantsPermission:false,writesPerformed:false};
  }catch{return absent('UNVERIFIED','RECEIPT_UNAVAILABLE_OR_CONFLICT');}
}

/** Internal aggregate from the existing accounts, identity-policy and explicitly
 * scoped CUG receipt sources. No new public tool or permission gate.
 */
export async function collectDurableGithubCredentialRegistryProjection(
  accounts:DurableGithubAccountConfig[], policy:LoadedGithubIdentityPolicy|null,
  dependencies:DurableGithubIdentityObservationDependencies={},
  cugReceipt?:DurableCugReceiptLookup|null,
  repositoryTargets?:readonly CredentialRepositoryTarget[]
) {
  // A scoped caller reuses the established target-bound observer and its
  // single batch. Do not separately collect the unscoped account projection.
  // Omitted targets retain the historical behavior; [] requests no probes.
  if(repositoryTargets!==undefined){
    const scoped=await collectDurableGithubCredentialResourceInventory(accounts,repositoryTargets,dependencies,policy);
    const at=scoped.inventory.observedAt;
    const conflict=scoped.access.status==='CONFLICT'||scoped.inventory.status==='CONFLICT'
      ||scoped.permissionEvidence.status==='CONFLICT';
    return {access:scoped.access,lifecycle:scoped.lifecycle,
      provisioningReadiness:projectGithubCredentialProvisioningReadiness(scoped.access,scoped.lifecycle,at??''),
      hostReferences:projectGithubCredentialHostReferences(accounts,scoped.access,scoped.lifecycle,at??''),
      oidcTechnicalIdentities:projectGithubOidcTechnicalIdentities(at??''),
      cugReceiptEvidence:await collectDurableCugReceiptEvidence(conflict&&cugReceipt!==undefined?null:cugReceipt,at??''),
      consumers:scoped.consumers,changeImpact:projectGithubCredentialChangeImpact(scoped.access,scoped.consumers,at??''),
      resourceInventory:scoped.inventory,permissionEvidence:scoped.permissionEvidence,
      consumerPermissionLinks:scoped.consumers ? projectGithubCredentialConsumerPermissionLinks(scoped.consumers,scoped.permissionEvidence,at??'') : null};
  }
  const now=dependencies.now??(()=>new Date());
  const initialAt=now().toISOString();
  const declared=projectGithubCredentialAccess(accounts,[],initialAt);
  if (declared.status==='CONFLICT') {
    const lifecycle=projectGithubCredentialLifecycle(declared,[],initialAt);
    const consumers=policy?projectGithubCredentialConsumers(declared,policy,initialAt):null;
    return {access:declared,lifecycle,
      provisioningReadiness:projectGithubCredentialProvisioningReadiness(declared,lifecycle,initialAt),
      hostReferences:projectGithubCredentialHostReferences(accounts,declared,lifecycle,initialAt),
      oidcTechnicalIdentities:projectGithubOidcTechnicalIdentities(initialAt),
      cugReceiptEvidence:await collectDurableCugReceiptEvidence(cugReceipt===undefined?undefined:null,initialAt),
      consumers,changeImpact:projectGithubCredentialChangeImpact(declared,consumers,initialAt),
      resourceInventory:null,permissionEvidence:null,consumerPermissionLinks:null};
  }
  const batch=await collectCredentialObservationBatch(
    accounts.filter(account => typeof account?.credentialRef === 'string'
      && typeof account?.tokenFile === 'string'
      && declared.bindings.some(binding => binding.purpose === 'account'
        && binding.credentialRef === account.credentialRef
        && binding.owner.toLowerCase() === String(account.owner).toLowerCase()
        && binding.accountType === account.type)),dependencies);
  const at=now().toISOString();
  const access=projectGithubCredentialAccess(accounts,batch.identityObservations,at);
  const lifecycle=projectGithubCredentialLifecycle(access,lifecycleEvidenceFromBatch(access,batch),at);
  const consumers=policy?projectGithubCredentialConsumers(access,policy,at):null;
  return {access,lifecycle,provisioningReadiness:projectGithubCredentialProvisioningReadiness(access,lifecycle,at),hostReferences:projectGithubCredentialHostReferences(accounts,access,lifecycle,at),
    oidcTechnicalIdentities:projectGithubOidcTechnicalIdentities(at),
    cugReceiptEvidence:await collectDurableCugReceiptEvidence(cugReceipt,at),
    consumers,changeImpact:projectGithubCredentialChangeImpact(access,consumers,at),
    resourceInventory:null,permissionEvidence:null,consumerPermissionLinks:null};
}

/** Declarations only: no token read, provider call or authorization. */
export async function loadDurableGithubCredentialDeclarationsProjection() {
  const cfg=await readJson();
  return projectGithubCredentialAccess(Array.isArray(cfg.accounts)?cfg.accounts:[],[],new Date().toISOString());
}

export async function loadDurableGithubCredentialRegistryProjection(
  dependencies:DurableGithubIdentityObservationDependencies={},
  cugRequest?:DurableCugReceiptRequest,
  repositoryTargets?:readonly CredentialRepositoryTarget[]
) {
  const cfg=await readJson();
  const policy=await loadGithubIdentityPolicy();
  // Only an explicitly admitted internal caller may request a receipt.
  // Configured scope must agree; this does not enable the producer or polling.
  const cugLookup:DurableCugReceiptLookup|null|undefined=cugRequest===undefined?undefined:
    env.MCP_CUG_RECEIPT_CONSUMER_ENABLED&&env.MCP_CUG_WEBHOOK_ENABLED
    &&/^[1-9][0-9]*$/.test(env.MCP_CUG_WEBHOOK_PILOT_INSTALLATION_ID)
    &&Number(env.MCP_CUG_WEBHOOK_PILOT_INSTALLATION_ID)===cugRequest.target?.installationId
    ? {...cugRequest,...CUG_PILOT_RECEIPT_DIRECTORIES}:null;
  return collectDurableGithubCredentialRegistryProjection(Array.isArray(cfg.accounts)?cfg.accounts:[],policy,dependencies,cugLookup,repositoryTargets);
}

export async function collectDurableGithubCredentialAccessProjection(
  accounts: DurableGithubAccountConfig[],
  dependencies: DurableGithubIdentityObservationDependencies = {}
) {
  return (await collectDurableGithubCredentialRegistryProjection(accounts,null,dependencies)).access;
}

/** Internal IAM-06 adapter. Targets are explicit; no broad scan, no E2 read,
 * no fallback to another credential on refusal. Reuses one observer batch.
 */
export async function collectDurableGithubCredentialResourceInventory(
  accounts: DurableGithubAccountConfig[],
  targets: readonly CredentialRepositoryTarget[],
  dependencies: DurableGithubIdentityObservationDependencies = {},
  policy:LoadedGithubIdentityPolicy|null=null
) {
  const now = dependencies.now ?? (()=>new Date());
  const preflightAt=now().toISOString();
  const declared = projectGithubCredentialAccess(accounts,[],preflightAt);
  const bounded = Array.isArray(targets) && targets.length<=MAX_CREDENTIAL_REPOSITORY_TARGETS;
  const placeholders: CredentialRepositoryEvidence[] = bounded
    ? targets.map(target=>({target,principalGithubUserId:null,observation:null}))
    : [];
  const initialEvidence = bounded ? placeholders
    : Array.from({length:MAX_CREDENTIAL_REPOSITORY_TARGETS+1},()=>null!);
  const preflight = projectGithubCredentialResources(declared,initialEvidence,preflightAt);
  if (preflight.status==='CONFLICT' || !targets.length) return {access:declared,inventory:preflight,
    permissionEvidence:projectGithubCredentialPermissionEvidence(declared,initialEvidence,preflightAt),
    lifecycle:projectGithubCredentialLifecycle(declared,[],preflightAt),
    consumers:policy?projectGithubCredentialConsumers(declared,policy,preflightAt):null};
  const requestedAccounts=accounts.flatMap(account=>{
    const refs=[...new Set(targets.filter(t=>t.accountOwner.toLowerCase()===String(account.owner).toLowerCase()
      &&t.accountType===account.type).map(t=>t.credentialRef))];
    return refs.flatMap(ref=>{
      const slot=resolveDeclaredGithubAccountCredentialSlot(account,ref);
      return slot?[{...account,credentialRef:slot.credentialRef,tokenFile:slot.tokenFile}]:[];
    });
  });
  const batch = await collectCredentialObservationBatch(requestedAccounts,dependencies);
  const access = projectGithubCredentialAccess(accounts,batch.identityObservations,now().toISOString());
  if (access.status==='CONFLICT') {
    const at = access.observedAt??now().toISOString();
    return {access,inventory:projectGithubCredentialResources(access,placeholders,at),
      permissionEvidence:projectGithubCredentialPermissionEvidence(access,placeholders,at),
      lifecycle:projectGithubCredentialLifecycle(access,[],at),
      consumers:policy?projectGithubCredentialConsumers(access,policy,at):null};
  }
  const repositoryReads = new Map<string,Promise<DurableRepositoryEvidenceBundle>>();
  const evidence = await Promise.all(targets.map(async (target):Promise<CredentialRepositoryEvidence>=>{
    const binding = access.bindings.find(b=>b.purpose==='account' && b.credentialRef===target.credentialRef
      && b.owner.toLowerCase()===target.accountOwner.toLowerCase() && b.accountType===target.accountType);
    const identity = batch.identityObservations.find(o=>o.owner.toLowerCase()===target.accountOwner.toLowerCase()
      && o.type===target.accountType&&o.credentialRef===target.credentialRef);
    if (binding?.status!=='VERIFIED' || !binding.principal || !identity?.authenticationContextId)
      return {target,principalGithubUserId:null,observation:null};
    const [owner,name] = target.repositoryFullName.split('/') as [string,string];
    const requestKey = identity.authenticationContextId+'|'+target.repositoryFullName.toLowerCase();
    let pending = repositoryReads.get(requestKey);
    if (!pending) {
      pending=batch.observeRepositoryWithPermissions
        ? batch.observeRepositoryWithPermissions(identity.authenticationContextId,{owner,name})
        : batch.observeRepository(identity.authenticationContextId,{owner,name}).then(observation=>({observation,reportedRepositoryPermissions:null}));
      repositoryReads.set(requestKey,pending);
    }
    const bundle=await pending;
    return {target,principalGithubUserId:binding.principal.githubUserId,...bundle};
  }));
  const metadataAt=now().toISOString();
  const metadataInventory=projectGithubCredentialResources(access,evidence,metadataAt);
  const listReads=new Map<string,Promise<CredentialPullRequestListEvidence>>();
  const contentsReads=new Map<string,Promise<CredentialRootContentsEvidence>>();
  const enrichedEvidence=metadataInventory.status==='CONFLICT'?evidence:await Promise.all(evidence.map(async e=>{
    const target=e.target;
    if(target.observePullRequests!==true&&target.observeRootContents!==true)return e;
    const row=metadataInventory.observations.find(r=>r.credentialRef===target.credentialRef
      &&r.accountType===target.accountType&&r.accountOwner.toLowerCase()===target.accountOwner.toLowerCase()
      &&r.requestedFullName===target.repositoryFullName.toLowerCase());
    const identity=batch.identityObservations.find(o=>o.credentialRef===target.credentialRef
      &&o.type===target.accountType&&o.owner.toLowerCase()===target.accountOwner.toLowerCase());
    if(row?.status!=='VISIBLE'||row.githubRepositoryId===null||!identity?.authenticationContextId)return e;
    const [owner,name]=target.repositoryFullName.split('/') as [string,string];
    const key=identity.authenticationContextId+'|'+row.requestedFullName+'|'+row.githubRepositoryId;
    const exact={owner,name,githubRepositoryId:row.githubRepositoryId};
    let pulls:Promise<CredentialPullRequestListEvidence>|undefined;
    let contents:Promise<CredentialRootContentsEvidence>|undefined;
    if(target.observePullRequests===true&&batch.observeRepositoryPullRequests){
      pulls=listReads.get(key);
      if(!pulls){pulls=batch.observeRepositoryPullRequests(identity.authenticationContextId,exact);listReads.set(key,pulls);}
    }
    if(target.observeRootContents===true&&batch.observeRepositoryRootContents){
      contents=contentsReads.get(key);
      if(!contents){contents=batch.observeRepositoryRootContents(identity.authenticationContextId,exact);contentsReads.set(key,contents);}
    }
    const [pullRequestListEvidence,rootContentsEvidence]=await Promise.all([pulls,contents]);
    return {...e,...(pullRequestListEvidence?{pullRequestListEvidence}:{}),
      ...(rootContentsEvidence?{rootContentsEvidence}:{})};
  }));
  // Evaluate the same batch at one final projection time. Reuse original
  // principal/repository timestamps; do not renew evidence or repeat I/O.
  // Expired identity evidence is no longer evidence for a repository probe.
  // Never downgrade an already detected cross-target conflict to a partial result.
  const at = now().toISOString();
  const finalAccess=projectGithubCredentialAccess(accounts,batch.identityObservations,at);
  const finalEvidence=finalAccess.status==='CONFLICT'?enrichedEvidence:
    enrichedEvidence.map(e=>{
      const b=finalAccess.bindings.find(b=>b.purpose==='account'&&b.credentialRef===e.target.credentialRef
        &&b.accountType===e.target.accountType&&b.owner.toLowerCase()===e.target.accountOwner.toLowerCase());
      return b?.status!=='VERIFIED'&&e.principalGithubUserId!==null
        ?{target:e.target,principalGithubUserId:null,observation:null}:e;
    });
  // A conflict already observed in this batch is terminal for the resource
  // and permission projections, even if a later clock or freshness change
  // would hide its original cause. Carry only the empty conflict verdict.
  const finalInventory=metadataInventory.status==='CONFLICT'
    ? {...metadataInventory,observedAt:at}
    : projectGithubCredentialResources(finalAccess,finalEvidence,at);
  const finalPermissions=metadataInventory.status==='CONFLICT'
    ? {...projectGithubCredentialPermissionEvidence(access,evidence,metadataAt),observedAt:at}
    : projectGithubCredentialPermissionEvidence(finalAccess,finalEvidence,at);
  return {access:finalAccess,inventory:finalInventory,
    permissionEvidence:finalPermissions,
    lifecycle:projectGithubCredentialLifecycle(finalAccess,lifecycleEvidenceFromBatch(finalAccess,batch),at),
    consumers:policy?projectGithubCredentialConsumers(finalAccess,policy,at):null};
}

export async function loadDurableGithubObservationBatch(
  dependencies: DurableGithubIdentityObservationDependencies = {}
): Promise<DurableGithubObservationBatch> {
  const cfg = await readJson();
  return collectDurableGithubObservationBatch(
    Array.isArray(cfg.accounts) ? cfg.accounts : [],
    dependencies
  );
}

/** Internal policy-bound observer. The caller must resolve the existing
 * authenticated identity policy first. A selector is not a permission grant.
 * Invalid, ambiguous or dedicated targets perform no credential read.
 */
export async function collectDurableGithubCredentialObservationBatchForSelector(
  accounts:DurableGithubAccountConfig[],
  selector:{owner:string;type:'user'|'organization';credentialRef:string},
  dependencies:DurableGithubIdentityObservationDependencies={}
):Promise<DurableGithubObservationBatch> {
  const at=(dependencies.now??(()=>new Date()))().toISOString();
  const declared=projectGithubCredentialAccess(accounts,[],at);
  if(declared.status==='CONFLICT') return collectCredentialObservationBatch([],dependencies);
  const matches=accounts.filter(a=>typeof a.owner==='string'&&a.owner.toLowerCase()===selector.owner.toLowerCase()
    &&a.type===selector.type);
  const account=matches[0];
  const slot=account&&matches.length===1?resolveDeclaredGithubAccountCredentialSlot(account,selector.credentialRef):null;
  return collectCredentialObservationBatch(account&&slot?[{...account,credentialRef:slot.credentialRef,tokenFile:slot.tokenFile}]:[],dependencies);
}
export async function loadDurableGithubCredentialObservationBatchForSelector(
  selector:{owner:string;type:'user'|'organization';credentialRef:string},
  dependencies:DurableGithubIdentityObservationDependencies={}
):Promise<DurableGithubObservationBatch> {
  const cfg=await readJson();
  return collectDurableGithubCredentialObservationBatchForSelector(Array.isArray(cfg.accounts)?cfg.accounts:[],selector,dependencies);
}

/** Control-plane transport, selected from the existing IAM binding and durable registry.
 * The legacy shared credential can only address the original configured organization.
 * OAuth credentials are pinned for the invocation; no retry on GitHub refusal.
 */
export function createDurableGithubControlTargetResolver(dependencies: {
  loadAccounts?: () => Promise<AccountsFile>;
  loadPolicy?: typeof loadGithubIdentityPolicy;
  readCredential?: typeof readToken;
  observeAccounts?: typeof collectDurableGithubObservationBatch;
  request?: typeof githubJsonRequest;
} = {}): GithubControlTargetResolver {
  return async (owner, repository, extra) => {
    const denied = () => { throw new Error('GITHUB_CONTROL_ORG_NOT_ALLOWED'); };
    const same = (left: string | undefined, right: string) => left?.toLowerCase() === right.toLowerCase();
    const cfg = await (dependencies.loadAccounts ?? readJson)();
    const accounts = Array.isArray(cfg?.accounts) ? cfg.accounts : [];
    const at = new Date().toISOString();
    if (projectGithubCredentialAccess(accounts, [], at).status === 'CONFLICT') return denied();
    const matching = accounts.filter(account => same(account.owner, owner));
    if (matching.length > 1 || (matching.length === 1 && matching[0]!.status !== 'active')) return denied();
    const auth = (extra as { authInfo?: { extra?: Record<string, unknown> } } | undefined)?.authInfo?.extra;
    const principalId = auth?.identityAssurance === 'oauth_subject' && typeof auth.governedPrincipalId === 'string'
      && auth.governedPrincipalId.startsWith('oauth:') ? auth.governedPrincipalId : null;
    if (!principalId) {
      // Preserve the established single-organization transport, never expand it.
      if (auth?.identityAssurance === 'oauth_subject' || !same(env.GITHUB_ORG, owner)
        || (matching.length === 1 && matching[0]!.type !== 'organization')) return denied();
      return { owner, type: 'organization', request: githubJsonRequestWithServerCredential };
    }
    const target = matching[0];
    if (!target || (target.type !== 'user' && target.type !== 'organization')) return denied();
    const loaded = await (dependencies.loadPolicy ?? loadGithubIdentityPolicy)();
    const scope = { oauthPrincipalId: principalId, ownerContext: owner, repositoryContext: repository === null ? null : `${owner}/${repository}`,
      policy: loaded.parse.ok ? loaded.parse.policy : null, policyValid: loaded.parse.ok };
    const selection = selectGithubIdentityBinding(scope);
    if (selection.status !== 'MATCHED') throw new Error(selection.reasonCode);
    const selector = selection.binding.connectionSelector;
    const selectedMatches = accounts.filter(account => same(account.owner, selector.owner) && account.type === selector.type);
    const selected = selectedMatches[0];
    if (selectedMatches.length !== 1 || !selected || selected.status !== 'active') return denied();
    const ref = selector.credentialRef ?? selected.credentialRef;
    // Existing unannotated primary slots remain usable by legacy IAM bindings,
    // but never select additional or journal credentials by inference.
    const primarySlot = (account: DurableGithubAccountConfig) => {
      if (account.credentialRef !== undefined) return null;
      const tokenFile = tokenPath(account.tokenFile);
      return allowedSecret(tokenFile) && !tokenFile.endsWith('/')
        ? { tokenFile, credentialRef: undefined } : null;
    };
    const selectedSlot = ref === undefined ? primarySlot(selected) : resolveDeclaredGithubAccountCredentialSlot(selected, ref);
    const targetSlot = ref === undefined ? primarySlot(target) : resolveDeclaredGithubAccountCredentialSlot(target, ref);
    if (!selectedSlot || !targetSlot || targetSlot.tokenFile !== selectedSlot.tokenFile) return denied();
    const token = await (dependencies.readCredential ?? readToken)(selectedSlot.tokenFile);
    if (!token) throw new Error('GITHUB_IDENTITY_AUTH_MISSING');
    const selectedAccount = { ...selected, tokenFile: selectedSlot.tokenFile, credentialRef: ref };
    const targetAccount = { ...target, tokenFile: targetSlot.tokenFile, credentialRef: ref };
    const observationAccounts = selected === target ? [selectedAccount] : [selectedAccount, targetAccount];
    // Use one immutable token snapshot for identity verification and all subsequent requests.
    const batch = await (dependencies.observeAccounts ?? collectDurableGithubObservationBatch)(observationAccounts, {
      readToken: async path => path === selectedSlot.tokenFile ? token : null
    });
    const connections = batch.identityObservations.map(observation => selector.credentialRef === undefined
      ? observation : { ...observation, credentialRef: ref });
    const identity = resolveGithubIdentity({ ...scope, connections, policyDigest: loaded.digest, observedAt: at });
    const observed = connections.find(connection => same(connection.owner, owner) && connection.type === target.type);
    if (identity.status !== 'RESOLVED' || !observed?.accountVerified || observed.principal.status !== 'VERIFIED') {
      throw new Error(identity.reasonCodes[0] ?? 'GITHUB_IDENTITY_ACCOUNT_CONTEXT_UNVERIFIED');
    }
    return { owner, type: target.type, request: (endpoint, options) => (dependencies.request ?? githubJsonRequest)(token, endpoint, options) };
  };
}

export const resolveDurableGithubControlTarget = createDurableGithubControlTargetResolver();

/** Metadata from the existing repository-list response only.
 * Never a GET-repository permission proof or a credential-identity proof.
 * Reject missing, malformed, unsafe or inconsistent identity metadata.
 */
export function durableRepositoryListIdentity(item:unknown, httpStatus:number|null):{githubRepositoryId:number;fullName:string}|null {
  if(httpStatus!==200 || !item || typeof item!=='object' || Array.isArray(item)) return null;
  const r=item as Record<string,unknown>;
  if(typeof r.id!=='number' || !Number.isSafeInteger(r.id) || r.id<=0
    || typeof r.full_name!=='string' || r.full_name.length>201
    || !/^[A-Za-z0-9][A-Za-z0-9-]*\/[A-Za-z0-9_.-]+$/.test(r.full_name)) return null;
  const [owner,name]=r.full_name.split('/') as [string,string];
  if(name==='.' || name==='..') return null;
  const o=r.owner && typeof r.owner==='object' && !Array.isArray(r.owner)
    ? r.owner as Record<string,unknown> : null;
  if(!o || typeof o.login!=='string' || o.login.toLowerCase()!==owner.toLowerCase()
    || typeof r.name!=='string' || r.name.toLowerCase()!==name.toLowerCase()) return null;
  return {githubRepositoryId:r.id,fullName:r.full_name.toLowerCase()};
}

/** Deduplication of visible repository metadata, not of credentials or access.
 * Conflicting ID/name associations remain unresolved, not silently merged.
 */
export function summarizeDurableRepositoryListIdentities(
  rows:readonly {githubRepositoryId:number;fullName:string}[]
):{observations:number;distinctIds:number;distinctNames:number;conflictingIds:number;conflictingNames:number;consistentDistinctIds:number} {
  const namesById=new Map<number,Set<string>>();
  const idsByName=new Map<string,Set<number>>();
  for(const row of rows) {
    const names=namesById.get(row.githubRepositoryId)??new Set<string>();
    const ids=idsByName.get(row.fullName)??new Set<number>();
    names.add(row.fullName);ids.add(row.githubRepositoryId);
    namesById.set(row.githubRepositoryId,names);idsByName.set(row.fullName,ids);
  }
  let consistentDistinctIds=0;
  for(const names of namesById.values()) {
    if(names.size===1 && idsByName.get([...names][0]!)?.size===1) consistentDistinctIds++;
  }
  return {observations:rows.length,distinctIds:namesById.size,distinctNames:idsByName.size,
    conflictingIds:[...namesById.values()].filter(x=>x.size>1).length,
    conflictingNames:[...idsByName.values()].filter(x=>x.size>1).length,consistentDistinctIds};
}

async function accountLines(
  account: DurableGithubAccountConfig,
  includeRepos: boolean,
  maxRepos: number,
  principalEvidence: GitHubAuthenticatedPrincipalEvidence | null,
  listIdentities: {githubRepositoryId:number;fullName:string}[]
): Promise<string[]> {
  const owner = clean(account.owner);
  const type = String(account.type ?? 'unknown');
  const role = String(account.role ?? 'unknown');
  const configuredStatus = String(account.status ?? 'unknown');
  const file = tokenPath(account.tokenFile);
  const lines: string[] = [];
  lines.push(`- ${owner || 'owner_invalide'} | type=${type} | role=${role} | configuredStatus=${configuredStatus}`);
  lines.push(`  tokenFile=${file}`);

  if (!owner) {
    lines.push('  error=owner manquant ou invalide');
    return lines;
  }
  if (!allowedSecret(file)) {
    lines.push(`  error=chemin token refusé; seuls ${SECRET_PREFIX}* sont autorisés`);
    return lines;
  }

  const mode = await modeOf(file);
  const token = await readToken(file);
  lines.push(`  tokenFileExists=${Boolean(mode)} | mode=${mode ?? 'n/a'}`);
  if (mode && mode !== '600') lines.push(`  warning=permissions ${mode}; recommandé 600`);
  if (!token) {
    lines.push('  connected=false | error=token absent ou illisible');
    return lines;
  }

  const evidence = principalEvidence
    ?? await observeGithubAuthenticatedPrincipalEvidence(token);
  const principal = evidence.principal;
  const login = principal.login;
  lines.push(`  githubUserCheck=${principal.status === 'VERIFIED'} | http=${evidence.httpStatus ?? 'n/a'} | login=${login ?? 'n/a'} | tokenExpires=${evidence.tokenExpiresAt ?? 'n/a'}`);
  lines.push(`  scopes=${evidence.oauthScopes.length ? evidence.oauthScopes.join(',') : 'non_communique_ou_token_finement_limite'}`);
  if (principal.status !== 'VERIFIED' || !login) {
    lines.push('  connected=false');
    return lines;
  }

  const isOrg = type.toLowerCase().includes('org') || owner.toLowerCase() !== login.toLowerCase();
  if (isOrg) {
    const org = await githubJsonRequest(token, `/orgs/${encodeURIComponent(owner)}`);
    lines.push(`  orgAccess=${org.ok} | orgHttp=${org.status}`);
    if (!org.ok) lines.push(`  warning=${owner} n'est pas confirmé accessible avec ce token`);
  } else {
    lines.push(`  ownerMatchesLogin=${owner.toLowerCase() === login.toLowerCase()}`);
  }

  if (includeRepos) {
    const endpoint = isOrg
      ? `/orgs/${encodeURIComponent(owner)}/repos?per_page=${Math.max(1, Math.min(maxRepos, 100))}&type=all&sort=updated`
      : `/user/repos?per_page=${Math.max(1, Math.min(maxRepos, 100))}&visibility=all&affiliation=owner,collaborator,organization_member&sort=updated`;
    const repos = await githubJsonRequest(token, endpoint);
    const arr = Array.isArray(repos.json) ? repos.json : [];
    lines.push(`  reposHttp=${repos.status} | reposReturned=${arr.length}`);
    // Existing bounded list only: no extra provider calls or pagination claims.
    let listIdsVerified=0;
    for (const item of arr.slice(0, maxRepos)) {
      if (!item || typeof item !== 'object') continue;
      const repo = item as Record<string, unknown>;
      const full = typeof repo.full_name === 'string' ? repo.full_name : 'repo_inconnu';
      const identity=durableRepositoryListIdentity(repo,repos.ok?repos.status:null);
      if(identity) { listIdentities.push(identity); listIdsVerified++; }
      lines.push(`    repo=${full} | private=${Boolean(repo.private)} | archived=${Boolean(repo.archived)} | fork=${Boolean(repo.fork)} | branch=${String(repo.default_branch ?? 'main')}`);
      if(identity) lines.push(`      githubRepositoryId=${identity.githubRepositoryId} | evidence=REPOSITORY_LIST_METADATA_ONLY`);
    }
    lines.push(`  repoListIdsObserved=${listIdsVerified} | coverage=BOUNDED_LIST_ONLY`);
  }

  return lines;
}

async function render(includeRepos: boolean, maxRepos: number): Promise<string> {
  const cfg = await readJson();
  const accounts = Array.isArray(cfg.accounts) ? cfg.accounts : [];
  const lines: string[] = [];
  lines.push('Gestion durable des comptes MCP — GitHub');
  lines.push(`checkedAt=${new Date().toISOString()}`);
  lines.push(`accountsFile=${ACCOUNTS_FILE}`);
  lines.push(`defaultTargetOwner=${cfg.defaultTargetOwner ?? 'n/a'}`);
  lines.push(`accountsConfigured=${accounts.length}`);
  lines.push('security=aucun token affiché; chemins secrets limités à /app/secrets/*; lecture seule; aucun clone; aucune suppression; aucune écriture GitHub');
  lines.push('');
  const principalByTokenFile = new Map<string, Promise<GitHubAuthenticatedPrincipalEvidence | null>>();
  const listIdentities: {githubRepositoryId:number;fullName:string}[]=[];
  for (const account of accounts) {
    const file = tokenPath(account.tokenFile);
    let principal = principalByTokenFile.get(file);
    if (!principal && allowedSecret(file)) {
      principal = readToken(file).then((token) => (
        token ? observeGithubAuthenticatedPrincipalEvidence(token) : null
      )).catch(() => null);
      principalByTokenFile.set(file, principal);
    }
    lines.push(...await accountLines(
      account,
      includeRepos,
      maxRepos,
      principal ? await principal : null,
      listIdentities
    ));
  }
  if (accounts.length === 0) lines.push('Aucun compte configuré.');
  if(includeRepos) {
    lines.push(`repositoryListIdentitySummary=${JSON.stringify(summarizeDurableRepositoryListIdentities(listIdentities))}`);
    lines.push('repositoryListIdentityCoverage=BOUNDED_LIST_ONLY | effectivePermissions=UNVERIFIED | grantsPermission=false');
  }
  return lines.join('\n');
}

export function registerDurableAccountReadOnlyTools(server: McpServer): void {
  server.tool(
    'github_durable_accounts_status',
    'Vérifie durablement tous les comptes GitHub déclarés dans le registre MCP, sans afficher les secrets et sans écrire.',
    {},
    async () => asText(await render(false, 0))
  );

  server.tool(
    'github_durable_accounts_inventory',
    'Inventorie les dépôts visibles par les comptes GitHub durablement configurés, sans écrire, sans cloner et sans supprimer.',
    { maxReposPerAccount: z.number().int().min(1).max(100).default(30) },
    async ({ maxReposPerAccount }) => asText(await render(true, maxReposPerAccount))
  );
}
