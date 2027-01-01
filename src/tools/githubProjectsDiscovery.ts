import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import {
  githubJsonRequestWithPersonalProjectsCredential,
  type GitHubJsonRequestOptions, type GitHubJsonResponse
} from '../github/connection.js';
import { DISCOVER_QUERIES, INSPECT_QUERIES } from '../github/projectsReadCredential.js';
import {
  admitPrivateProjects, PRIVATE_PROJECT_NOT_AUTHORIZED, privateProjectRefusal, withholdPrivateProjects,
  type PrivateProjectsAdmission
} from './githubProjectsPrivacy.js';
import { asText } from './format.js';

/** Additive read-only discovery. Existing GitRegistry remains the authority. */
export const OWNER_KINDS = {
  'Patricked-code': 'user',
  'Wealthtechinnovations': 'user',
  'chainsolutions-wealthtech': 'organization'
} as const;
export const OwnerSchema = z.enum(['Patricked-code', 'Wealthtechinnovations', 'chainsolutions-wealthtech']);
export type Owner = z.infer<typeof OwnerSchema>;
type Request = (endpoint: string, options?: GitHubJsonRequestOptions) => Promise<GitHubJsonResponse>;
type Rec = Record<string, unknown>;
const obj = (v: unknown): Rec | null => v && typeof v === 'object' && !Array.isArray(v) ? v as Rec : null;
const str = (v: unknown): string | null => typeof v === 'string' && v.length > 0 ? v : null;
const num = (v: unknown): number | null => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 ? v : null;
const targetUrl = (owner: Owner, n: number) => 'https://github.com/' +
  (OWNER_KINDS[owner] === 'user' ? 'users/' : 'orgs/') + owner + '/projects/' + n;

export { DISCOVER_QUERIES, INSPECT_QUERIES };

export type Project = {id: string; number: number; title: string; url: string; public: boolean; closed: boolean};
const normalizeProject = (v: unknown, owner: Owner): Project | null => {
  const p = obj(v), n = num(p?.number), id = str(p?.id), title = str(p?.title), url = str(p?.url);
  if (!n || !id || !title || !url || typeof p?.public !== 'boolean' || typeof p?.closed !== 'boolean' ||
      url.replace(/\/$/, '').toLowerCase() !== targetUrl(owner, n).toLowerCase()) return null;
  return {id, number: n, title, url: targetUrl(owner, n), public: p.public, closed: p.closed};
};
const requestGraphql = async (query: string, variables: Rec, request: Request) => {
  try { return await request('/graphql', {method: 'POST', jsonBody: {query, variables}}); }
  catch { return null; }
};
const unwrap = (response: GitHubJsonResponse | null, kind: 'user' | 'organization', owner: Owner) => {
  if (!response || !response.ok || response.status !== 200) return {error: 'GITHUB_REQUEST_FAILED'} as const;
  const body = obj(response.json);
  if (!body || (body.errors != null && !(Array.isArray(body.errors) && body.errors.length === 0))) return {error: 'GRAPHQL_REJECTED'} as const;
  const data = obj(body.data), viewer = str(obj(data?.viewer)?.login);
  if (!viewer) return {error: 'VIEWER_UNVERIFIED'} as const;
  if (owner === 'Patricked-code' && viewer.toLowerCase() !== owner.toLowerCase()) {
    return {error: 'GITHUB_PRINCIPAL_MISMATCH'} as const;
  }
  const principal = obj(data?.[kind]);
  if (!principal || str(principal.login)?.toLowerCase() !== owner.toLowerCase()) {
    return {error: 'OWNER_UNAVAILABLE_OR_UNAUTHORIZED'} as const;
  }
  return {principal, viewer} as const;
};

export type ProjectsDiscoveryPage = {
  owner: Owner; noMutation: true;
  status: 'SUCCESS_READ_ONLY' | 'BLOCKED' | 'UNVERIFIED';
  reasonCode?: string;
  authenticatedLogin?: string;
  totalCount?: number;
  projects?: Project[];
  hasNextPage?: boolean;
  nextCursor?: string | null;
};
export async function discoverProjects(
  owner: Owner, first = 50, after: string | null = null,
  request: Request = githubJsonRequestWithPersonalProjectsCredential
): Promise<ProjectsDiscoveryPage> {
  const base = {owner, noMutation: true as const};
  const kind = OWNER_KINDS[owner];
  if (!kind || !Number.isSafeInteger(first) || first < 1 || first > 100 ||
      (after !== null && (!str(after) || after.length > 1024))) {
    return {...base, status: 'BLOCKED', reasonCode: 'INVALID_INPUT'};
  }
  const result = unwrap(await requestGraphql(DISCOVER_QUERIES[kind], {owner, first, after}, request), kind, owner);
  if ('error' in result) return {...base, status: 'UNVERIFIED', reasonCode: result.error};
  const connection = obj(result.principal.projectsV2), page = obj(connection?.pageInfo);
  const totalCount = num(connection?.totalCount);
  if (!connection || !page || totalCount === null || typeof page.hasNextPage !== 'boolean' ||
      (page.hasNextPage && !str(page.endCursor))) {
    return {...base, status: 'UNVERIFIED', reasonCode: 'INVALID_PROJECT_PAGE'};
  }
  if (!Array.isArray(connection.nodes)) return {...base, status: 'UNVERIFIED', reasonCode: 'INVALID_PROJECT_PAGE'};
  const listed = connection.nodes.length;
  // A later page cannot be checked against the total alone: inventoryProjects does it.
  if (listed > first || listed > totalCount || (page.hasNextPage && (listed === 0 || listed === totalCount)) ||
      (!page.hasNextPage && after === null && listed !== totalCount)) {
    return {...base, status: 'UNVERIFIED', reasonCode: 'PROJECT_TOTAL_MISMATCH'};
  }
  const parsed = connection.nodes.map(v => normalizeProject(v, owner));
  if (parsed.some(v => !v) || new Set(parsed.map(v => v!.id)).size !== parsed.length ||
      new Set(parsed.map(v => v!.number)).size !== parsed.length) {
    return {...base, status: 'UNVERIFIED', reasonCode: 'PROJECT_IDENTITY_INVALID'};
  }
  return {...base, status: 'SUCCESS_READ_ONLY', authenticatedLogin: result.viewer, totalCount,
    projects: parsed as Project[], hasNextPage: page.hasNextPage,
    nextCursor: page.hasNextPage ? str(page.endCursor) : null};
}

export async function inventoryProjects(
  owner: Owner, maxPages = 5,
  request: Request = githubJsonRequestWithPersonalProjectsCredential
) {
  const base = {owner, noMutation: true as const, projects: [] as Project[], complete: false,
    completenessScope: 'CREDENTIAL_VISIBLE_ONLY' as const};
  if (!Number.isSafeInteger(maxPages) || maxPages < 1 || maxPages > 20) {
    return {...base, status: 'BLOCKED', reasonCode: 'INVALID_PAGE_LIMIT'};
  }
  const projects: Project[] = [], ids = new Set<string>(), numbers = new Set<number>(), cursors = new Set<string>();
  let cursor: string | null = null, count: number | null = null, login: string | undefined;
  for (let i = 0; i < maxPages; i++) {
    const page = await discoverProjects(owner, 100, cursor, request);
    if (page.status !== 'SUCCESS_READ_ONLY' || !page.projects || page.totalCount === undefined) {
      return {...base, status: 'UNVERIFIED', authenticatedLogin: login, projects, discovered: projects.length,
        pagesRead: i, reasonCode: page.reasonCode ?? 'PROJECT_PAGE_FAILED'};
    }
    login ??= page.authenticatedLogin;
    if (!login || page.authenticatedLogin !== login) {
      return {...base, status: 'UNVERIFIED', authenticatedLogin: login, projects, discovered: projects.length,
        pagesRead: i + 1, reasonCode: 'PRINCIPAL_DRIFT'};
    }
    count ??= page.totalCount;
    if (count !== page.totalCount || page.projects.some(p => ids.has(p.id) || numbers.has(p.number))) {
      return {...base, status: 'UNVERIFIED', authenticatedLogin: login, projects, discovered: projects.length,
        pagesRead: i + 1, reasonCode: 'PAGINATION_DRIFT'};
    }
    for (const p of page.projects) { ids.add(p.id); numbers.add(p.number); projects.push(p); }
    if (!page.hasNextPage) {
      if (projects.length !== count) return {...base, status: 'UNVERIFIED', authenticatedLogin: login, projects,
        discovered: projects.length, pagesRead: i + 1, reasonCode: 'PROJECT_TOTAL_MISMATCH'};
      return {...base, status: 'SUCCESS_READ_ONLY', authenticatedLogin: login, projects, discovered: projects.length,
        counted: count, pagesRead: i + 1, complete: true, nextCursor: null};
    }
    if (!page.nextCursor || cursors.has(page.nextCursor)) return {...base, status: 'UNVERIFIED', authenticatedLogin: login,
      projects, discovered: projects.length, pagesRead: i + 1, reasonCode: 'CURSOR_STALLED'};
    cursors.add(page.nextCursor);
    cursor = page.nextCursor;
  }
  return {...base, status: 'PARTIAL', authenticatedLogin: login, projects, discovered: projects.length,
    counted: count, pagesRead: maxPages, nextCursor: cursor};
}

/** One bounded page: unique IDs, and a count that agrees with the pagination. */
const consistentList = (connection: Rec, items: ({id: string} | null)[], total: number): boolean => {
  const page = obj(connection.pageInfo);
  return new Set(items.map(x => x?.id)).size === items.length &&
    (page?.hasNextPage === true ? items.length < total && str(page.endCursor) !== null : items.length === total);
};
const completeness = <K extends 'fields' | 'views'>(connection: Rec, key: K) => {
  const more = obj(connection.pageInfo)?.hasNextPage === true;
  return {[key + 'Complete']: !more, [key + 'NextCursor']: more ? str(obj(connection.pageInfo)?.endCursor) : null} as
    Record<`${K}Complete`, boolean> & Record<`${K}NextCursor`, string | null>;
};

export async function inspectProject(
  owner: Owner, number: number,
  request: Request = githubJsonRequestWithPersonalProjectsCredential
) {
  const base = {owner, number, noMutation: true as const};
  const kind = OWNER_KINDS[owner];
  if (!kind || !Number.isSafeInteger(number) || number < 1 || number > 1000000) {
    return {...base, status: 'BLOCKED', reasonCode: 'INVALID_INPUT'};
  }
  const result = unwrap(await requestGraphql(INSPECT_QUERIES[kind], {owner, number}, request), kind, owner);
  if ('error' in result) return {...base, status: 'UNVERIFIED', reasonCode: result.error};
  const p = obj(result.principal.projectV2), project = normalizeProject(p, owner);
  if (!project || project.number !== number) return {...base, status: 'BLOCKED',
    reasonCode: 'PROJECT_UNAVAILABLE_OR_IDENTITY_MISMATCH'};
  const fc = obj(p?.fields), vc = obj(p?.views), wc = obj(p?.workflows),
    count = num(obj(p?.items)?.totalCount), workflowCount = num(wc?.totalCount),
    fieldCount = num(fc?.totalCount), viewCount = num(vc?.totalCount);
  if (!fc || !vc || !wc || !Array.isArray(fc.nodes) || !Array.isArray(vc.nodes) ||
      !Array.isArray(wc.nodes) || count === null || workflowCount === null ||
      fieldCount === null || viewCount === null ||
      typeof obj(fc.pageInfo)?.hasNextPage !== 'boolean' ||
      typeof obj(vc.pageInfo)?.hasNextPage !== 'boolean' ||
      typeof obj(wc.pageInfo)?.hasNextPage !== 'boolean') {
    return {...base, status: 'UNVERIFIED', reasonCode: 'INVALID_PROJECT_STRUCTURE'};
  }
  const fields = fc.nodes.map(x => {
    const v = obj(x); return str(v?.id) && str(v?.name) ? {id: str(v?.id)!, name: str(v?.name)!} : null;
  });
  const views = vc.nodes.map(x => {
    const v = obj(x);
    return str(v?.id) && str(v?.name) && str(v?.layout)
      ? {id: str(v?.id)!, name: str(v?.name)!, layout: str(v?.layout)!} : null;
  });
  const workflows = wc.nodes.map(x => {
    const v = obj(x), number = num(v?.number);
    return str(v?.id) && str(v?.name) && number !== null && number > 0 &&
      typeof v?.enabled === 'boolean' && str(v.createdAt) && str(v.updatedAt)
      ? {id: str(v.id)!, number, name: str(v.name)!, enabled: v.enabled,
          createdAt: str(v.createdAt)!, updatedAt: str(v.updatedAt)!}
      : null;
  });
  if (fields.some(x => !x) || views.some(x => !x) || workflows.some(x => !x) ||
      new Set(workflows.map(x => x!.id)).size !== workflows.length ||
      !consistentList(fc, fields, fieldCount) || !consistentList(vc, views, viewCount) ||
      (!obj(wc.pageInfo)?.hasNextPage && workflows.length !== workflowCount) ||
      (obj(wc.pageInfo)?.hasNextPage === true &&
        (workflows.length >= workflowCount || !str(obj(wc.pageInfo)?.endCursor)))) {
    return {...base, status: 'UNVERIFIED', reasonCode: 'INVALID_PROJECT_STRUCTURE'};
  }
  const partial = obj(fc.pageInfo)?.hasNextPage === true ||
    obj(vc.pageInfo)?.hasNextPage === true || obj(wc.pageInfo)?.hasNextPage === true;
  return {...base, status: partial ? 'PARTIAL' : 'SUCCESS_READ_ONLY', authenticatedLogin: result.viewer, project,
    itemCount: count, viewerCanUpdate: p?.viewerCanUpdate === true,
    workflowCount, workflows, workflowsComplete: obj(wc.pageInfo)?.hasNextPage === false,
    workflowsNextCursor: obj(wc.pageInfo)?.hasNextPage === true
      ? str(obj(wc.pageInfo)?.endCursor) : null,
    fieldCount, fields, ...completeness(fc, 'fields'), viewCount, views, ...completeness(vc, 'views')};
}

export async function reconcileProjects(
  owner: Owner, maxPages = 5,
  request: Request = githubJsonRequestWithPersonalProjectsCredential
) {
  return reconcileInventory(owner, await inventoryProjects(owner, maxPages, request));
}

function reconcileInventory(
  owner: Owner, inventory: Pick<Awaited<ReturnType<typeof inventoryProjects>>, 'projects' | 'complete' | 'completenessScope'> & {status: string} & {privateProjectsWithheld?: true}
) {
  const workersProject = owner === 'Patricked-code'
    ? inventory.projects.find(p => p.number === 4) ?? null : null;
  return {owner, status: inventory.status, noMutation: true,
    inventoryComplete: inventory.complete, discovered: inventory.projects.length,
    knownWorkersProject4: workersProject,
    completenessScope: inventory.completenessScope,
    // GitHub hides an unauthorized Project exactly like a missing one: never claim absence.
    knownWorkersProject4Observation: owner !== 'Patricked-code' ? null
      : workersProject ? 'VISIBLE' as const
      : inventory.complete ? 'NOT_VISIBLE_TO_CREDENTIAL' as const : 'UNVERIFIED' as const,
    joinCandidates: inventory.projects.map(p => ({id: p.id, number: p.number, url: p.url})),
    registrationApplied: false, requiresExistingGitRegistryJoin: true,
    requiresApproval: true, reasonCode: 'READ_ONLY_PREVIEW_NOT_PERSISTED',
    ...(inventory.privateProjectsWithheld === undefined ? {} : {
      privateProjectsWithheld: inventory.privateProjectsWithheld, withheldReason: PRIVATE_PROJECT_NOT_AUTHORIZED})};
}

const READ_ONLY_TOOL = { readOnlyHint: true, destructiveHint: false } as const;
export function registerGithubProjectsDiscoveryReadTools(
  server: McpServer, request: Request = githubJsonRequestWithPersonalProjectsCredential,
  admit: PrivateProjectsAdmission = admitPrivateProjects
): void {
  const pageSize = z.number().int().min(1).max(100).default(50);
  const maxPages = z.number().int().min(1).max(20).default(5);
  const after = z.string().min(1).max(1024).optional();
  server.tool('github_projects_discover',
    'Découvre une page de Projects V2 accessibles à un compte configuré, sans écriture.',
    {owner: OwnerSchema, pageSize, after}, READ_ONLY_TOOL,
    async ({owner, pageSize, after}, extra) => asText(JSON.stringify(
      await withholdPrivateProjects(await discoverProjects(owner, pageSize, after ?? null, request), extra, admit), null, 2)));
  server.tool('github_projects_inventory',
    'Inventorie les Projects V2 par pages avec preuve de complétude.',
    {owner: OwnerSchema, maxPages}, READ_ONLY_TOOL,
    async ({owner, maxPages}, extra) => asText(JSON.stringify(
      await withholdPrivateProjects(await inventoryProjects(owner, maxPages, request), extra, admit), null, 2)));
  server.tool('github_project_inspect',
    'Inspecte un Project V2 sélectionné par propriétaire et numéro, en lecture seule.',
    {owner: OwnerSchema, number: z.number().int().min(1).max(1000000)}, READ_ONLY_TOOL,
    async ({owner, number}, extra) => {
      const result = await inspectProject(owner, number, request);
      const refusal = await privateProjectRefusal({owner,
        public: 'project' in result ? result.project?.public : undefined,
        authenticatedLogin: 'authenticatedLogin' in result ? result.authenticatedLogin : null}, extra, admit);
      return asText(JSON.stringify(refusal ? {owner, number, ...refusal} : result, null, 2));
    });
  server.tool('github_projects_reconcile',
    'Prépare les jointures GitRegistry existantes sans rien créer ou modifier.',
    {owner: OwnerSchema, maxPages}, READ_ONLY_TOOL,
    async ({owner, maxPages}, extra) => asText(JSON.stringify(reconcileInventory(owner,
      await withholdPrivateProjects(await inventoryProjects(owner, maxPages, request), extra, admit)), null, 2)));
}
