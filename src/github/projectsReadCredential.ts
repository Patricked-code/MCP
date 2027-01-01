/**
 * GitHub Projects V2 reads: the only GraphQL documents allowed on this route
 * and the selection of their credential from the existing IAM account registry
 * (WT-IAM-20261205-01). No I/O, no secret value, no second registry.
 */
import { projectGithubCredentialAccess, resolveDeclaredGithubAccountCredentialSlot } from './credentialAccessProjection.js';

export const WORKERS_PROJECT4_QUERY = `query WorkersProject4Read($owner: String!, $number: Int!) {
  viewer { login }
  user(login: $owner) {
    projectV2(number: $number) {
      id
      number
      title
      public
      url
      viewerCanUpdate
    }
  }
}`;

export const WORKERS_STRUCTURE_QUERY = `query WorkersProject4Structure($owner: String!, $number: Int!) {
  viewer { login }
  user(login: $owner) {
    projectV2(number: $number) {
      id number public url
      fields(first: 50) {
        pageInfo { hasNextPage }
        nodes { ... on ProjectV2FieldCommon { id name } }
      }
      views(first: 50) {
        pageInfo { hasNextPage }
        nodes { id name layout }
      }
      items(first: 1) { totalCount }
    }
  }
}`;

/** Named queries are deliberately static. User input is sent only as GraphQL variables. */
export const DISCOVER_QUERIES = {
  user: 'query WorkersProjectsDiscoverUser($owner: String!, $first: Int!, $after: String) { viewer { login } user(login: $owner) { login projectsV2(first: $first, after: $after) { totalCount pageInfo { hasNextPage endCursor } nodes { id number title url public closed } } } }',
  organization: 'query WorkersProjectsDiscoverOrganization($owner: String!, $first: Int!, $after: String) { viewer { login } organization(login: $owner) { login projectsV2(first: $first, after: $after) { totalCount pageInfo { hasNextPage endCursor } nodes { id number title url public closed } } } }'
} as const;
export const INSPECT_QUERIES = {
  user: 'query WorkersProjectsInspectUser($owner: String!, $number: Int!) { viewer { login } user(login: $owner) { login projectV2(number: $number) { id number title url public closed viewerCanUpdate fields(first: 50) { totalCount pageInfo { hasNextPage endCursor } nodes { ... on ProjectV2FieldCommon { id name } } } views(first: 50) { totalCount pageInfo { hasNextPage endCursor } nodes { id name layout } } workflows(first: 50) { totalCount pageInfo { hasNextPage endCursor } nodes { id number name enabled createdAt updatedAt } } items(first: 1) { totalCount } } } }',
  organization: 'query WorkersProjectsInspectOrganization($owner: String!, $number: Int!) { viewer { login } organization(login: $owner) { login projectV2(number: $number) { id number title url public closed viewerCanUpdate fields(first: 50) { totalCount pageInfo { hasNextPage endCursor } nodes { ... on ProjectV2FieldCommon { id name } } } views(first: 50) { totalCount pageInfo { hasNextPage endCursor } nodes { id name layout } } workflows(first: 50) { totalCount pageInfo { hasNextPage endCursor } nodes { id number name enabled createdAt updatedAt } } items(first: 1) { totalCount } } } }'
} as const;

export const PROJECTS_READ_DOCUMENTS: ReadonlySet<string> = new Set([
  WORKERS_PROJECT4_QUERY, WORKERS_STRUCTURE_QUERY,
  ...Object.values(DISCOVER_QUERIES), ...Object.values(INSPECT_QUERIES)
]);

const record = (value: unknown): Record<string, unknown> | null =>
  value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown> : null;

/**
 * The whole document is compared, not its beginning: a second operation, an
 * altered selection or an `operationName` can never travel with a read.
 */
export function isAllowedProjectsRead(endpoint: string, method: string | undefined, jsonBody: unknown): boolean {
  const body = record(jsonBody);
  return endpoint === '/graphql' && method === 'POST' && body !== null
    && Object.keys(body).every(key => key === 'query' || key === 'variables')
    && typeof body.query === 'string' && PROJECTS_READ_DOCUMENTS.has(body.query)
    && (body.variables === undefined || record(body.variables) !== null);
}

/** Declared, when needed, in `additionalAccountCredentials` of its GitHub account. */
export const PROJECTS_READ_CREDENTIAL_REF = 'WT-CRED-GITHUB-S1-PROJECTS-READ';
const PROJECTS_READ_ACCOUNT = 'patricked-code';

export type ProjectsReadCredentialSelection =
  | { state: 'UNDECLARED' }
  | { state: 'BLOCKED' }
  | { state: 'DECLARED'; tokenFile: string };

export function selectProjectsReadCredential(registry: unknown, observedAt: string): ProjectsReadCredentialSelection {
  const accounts = record(registry)?.accounts;
  if (!Array.isArray(accounts) || accounts.some(row => record(row) === null)
    || projectGithubCredentialAccess(accounts, [], observedAt).status === 'CONFLICT') return { state: 'BLOCKED' };
  const matches = accounts.filter(row => String(row.owner).toLowerCase() === PROJECTS_READ_ACCOUNT);
  const account = matches[0];
  if (matches.length !== 1 || account.type !== 'user' || account.status !== 'active') return { state: 'BLOCKED' };
  const slot = resolveDeclaredGithubAccountCredentialSlot(account, PROJECTS_READ_CREDENTIAL_REF);
  if (slot) return { state: 'DECLARED', tokenFile: slot.tokenFile };
  // Declared on another account or in another slot: an error, not an absence.
  const misplaced = accounts.some(row => row.credentialRef === PROJECTS_READ_CREDENTIAL_REF
    || row.e2JournalCredentialRef === PROJECTS_READ_CREDENTIAL_REF
    || (Array.isArray(row.additionalAccountCredentials) && row.additionalAccountCredentials
      .some((entry: unknown) => record(entry)?.credentialRef === PROJECTS_READ_CREDENTIAL_REF)));
  return { state: misplaced ? 'BLOCKED' : 'UNDECLARED' };
}
