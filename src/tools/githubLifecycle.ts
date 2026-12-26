import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

import { env } from '../config/env.js';
import {
  githubJsonRequestWithServerCredential,
  type GitHubJsonRequestOptions,
  type GitHubJsonResponse
} from '../github/connection.js';
import {
  getDefaultScopedWriteGateDependencies,
  type ScopedWriteGateDependencies,
  type ShadowWriteDecision
} from '../governance/scopedWriteGate.js';
import { assertScopedWriteToolsEnabled } from '../ssh/writeSafety.js';
import { asText } from './format.js';
import { bindGithubControlTarget, type GithubControlTargetResolver } from '../github/controlOwner.js';
import { resolveDurableGithubControlTarget } from './durableAccounts.js';

const OrganizationSchema = z.string().min(1).max(120).regex(/^[A-Za-z0-9_.-]+$/);
const RepositorySchema = z.string().min(1).max(100).regex(/^[A-Za-z0-9_.-]+$/);
const RefSchema = z.string().min(1).max(240).regex(/^[A-Za-z0-9._\/-]+$/);
const ShaSchema = z.string().length(40).regex(/^[0-9a-fA-F]{40}$/);
const PullRequestSchema = z.number().int().min(1);
const NodeIdSchema = z.string().min(1).max(240).regex(/^[A-Za-z0-9_:\-]+$/);
const MessageSchema = z.string().min(1).max(10_000);
const BodySchema = z.string().max(65_000);
const PathSchema = z.string().min(1).max(500);
const Base64Schema = z.string().min(1).max(2_000_000);

type GovernanceExtra = Parameters<ScopedWriteGateDependencies['evaluate']>[0];

export type GithubLifecycleDependencies = {
  configuredOrg: string;
  resolveTarget?: GithubControlTargetResolver;
  request(endpoint: string, options?: GitHubJsonRequestOptions): Promise<GitHubJsonResponse>;
  writeEnabled?: () => boolean;
  evaluateGovernance?: (extra: GovernanceExtra) => Promise<ShadowWriteDecision>;
};

function readDefaults(): GithubLifecycleDependencies {
  return {
    configuredOrg: env.GITHUB_ORG,
    resolveTarget: resolveDurableGithubControlTarget,
    request: githubJsonRequestWithServerCredential
  };
}

function writeDefaults(): Required<GithubLifecycleDependencies> {
  const gate = getDefaultScopedWriteGateDependencies();
  return {
    configuredOrg: env.GITHUB_ORG,
    resolveTarget: resolveDurableGithubControlTarget,
    request: githubJsonRequestWithServerCredential,
    writeEnabled: () => env.ENABLE_WRITE_TOOLS,
    evaluateGovernance: (extra) => gate.evaluate(extra)
  };
}

function object(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

function array(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function string(value: unknown): string | null {
  return typeof value === 'string' ? value : null;
}

function number(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function boolean(value: unknown): boolean | null {
  return typeof value === 'boolean' ? value : null;
}

function safeRef(value: string): string {
  const ref = value.trim();
  if (
    !ref
    || ref.includes('..')
    || ref.startsWith('/')
    || ref.endsWith('/')
    || ref.includes('//')
  ) {
    throw new Error('GITHUB_CONTROL_REF_INVALID');
  }
  return ref;
}

function safePath(value: string): string {
  const path = value.trim();
  if (
    !path
    || path.startsWith('/')
    || path.endsWith('/')
    || path.includes('..')
    || path.includes('//')
    || !/^[A-Za-z0-9._/@+\-\/ ]+$/.test(path)
  ) {
    throw new Error('GITHUB_CONTROL_PATH_INVALID');
  }
  return path;
}

function repoEndpoint(org: string, repo: string): string {
  return `/repos/${encodeURIComponent(org)}/${encodeURIComponent(repo)}`;
}

async function expect(
  deps: GithubLifecycleDependencies,
  endpoint: string,
  options: GitHubJsonRequestOptions = {},
  allowedStatuses: number[] = [200, 201]
): Promise<unknown> {
  const response = await deps.request(endpoint, options);
  if (!response.ok || !allowedStatuses.includes(response.status ?? -1)) {
    throw new Error(`GITHUB_CONTROL_REQUEST_FAILED:${response.status ?? 'NETWORK'}`);
  }
  return response.json;
}

async function requireWrite(
  deps: GithubLifecycleDependencies,
  extra: GovernanceExtra
): Promise<void> {
  assertScopedWriteToolsEnabled(deps.writeEnabled?.() ?? false);
  if (!deps.evaluateGovernance) {
    throw new Error('GITHUB_CONTROL_GOVERNANCE_BLOCKED:unavailable');
  }
  const decision = await deps.evaluateGovernance(extra);
  if (
    decision.mode !== 'shadow'
    || decision.verdict !== 'shadow_ready'
    || decision.wouldBlock
  ) {
    throw new Error(`GITHUB_CONTROL_GOVERNANCE_BLOCKED:${decision.verdict}`);
  }
}

function respond(value: unknown) {
  return asText(JSON.stringify(value, null, 2));
}

function pullRequestProjection(raw: unknown) {
  const root = object(raw);
  const head = object(root?.head);
  const base = object(root?.base);
  return {
    number: number(root?.number),
    nodeId: string(root?.node_id),
    draft: boolean(root?.draft),
    merged: boolean(root?.merged),
    mergeable: boolean(root?.mergeable),
    mergeableState: string(root?.mergeable_state),
    headRef: string(head?.ref),
    headSha: string(head?.sha),
    baseRef: string(base?.ref),
    baseSha: string(base?.sha),
    htmlUrl: string(root?.html_url),
    state: string(root?.state)
  };
}

async function readBranchSha(
  deps: GithubLifecycleDependencies,
  org: string,
  repo: string,
  branch: string
): Promise<string> {
  const raw = object(await expect(
    deps,
    `${repoEndpoint(org, repo)}/branches/${encodeURIComponent(branch)}`
  ));
  const sha = string(object(raw?.commit)?.sha)?.toLowerCase() ?? null;
  if (!sha || !/^[0-9a-f]{40}$/.test(sha)) {
    throw new Error('GITHUB_BRANCH_SHA_INVALID');
  }
  return sha;
}

async function readPullRequest(
  deps: GithubLifecycleDependencies,
  org: string,
  repo: string,
  pullRequestNumber: number
) {
  return pullRequestProjection(await expect(
    deps,
    `${repoEndpoint(org, repo)}/pulls/${pullRequestNumber}`
  ));
}

function assertExpectedPrHead(
  projection: ReturnType<typeof pullRequestProjection>,
  expectedHeadSha: string
): string {
  const expected = expectedHeadSha.toLowerCase();
  const observed = projection.headSha?.toLowerCase() ?? null;
  if (!observed || observed !== expected) throw new Error('GITHUB_PR_HEAD_STALE');
  return expected;
}

async function graphql(
  deps: GithubLifecycleDependencies,
  query: string,
  variables: Record<string, unknown>
): Promise<Record<string, unknown>> {
  const raw = object(await expect(deps, '/graphql', {
    method: 'POST',
    jsonBody: { query, variables }
  }));
  if (!raw) throw new Error('GITHUB_GRAPHQL_RESPONSE_INVALID');
  const errors = array(raw.errors);
  if (errors.length > 0) throw new Error('GITHUB_GRAPHQL_FAILED');
  const data = object(raw.data);
  if (!data) throw new Error('GITHUB_GRAPHQL_RESPONSE_INVALID');
  return data;
}

/** A caller-provided GraphQL node ID must belong to the attested PR. */
async function assertReviewThreadTarget(
  deps: GithubLifecycleDependencies, owner: string, repository: string, pullRequestNumber: number, threadId: string
): Promise<void> {
  const data = await graphql(deps,
    'query($owner:String!,$repo:String!,$number:Int!){repository(owner:$owner,name:$repo){pullRequest(number:$number){reviewThreads(first:100){nodes{id}}}}}',
    { owner, repo: repository, number: pullRequestNumber });
  const threads = array(object(object(object(data.repository)?.pullRequest)?.reviewThreads)?.nodes);
  if (!threads.some(thread => string(object(thread)?.id) === threadId)) {
    throw new Error('GITHUB_CONTROL_REVIEW_THREAD_NOT_ALLOWED');
  }
}

async function createCommitInternal(
  deps: GithubLifecycleDependencies,
  input: {
    org: string;
    repo: string;
    branch: string;
    expectedHeadSha: string;
    message: string;
    files: Array<{ path: string; contentBase64: string }>;
  }
) {
  const branch = safeRef(input.branch);
  const expectedHead = input.expectedHeadSha.toLowerCase();
  const observedHead = await readBranchSha(deps, input.org, input.repo, branch);
  if (observedHead !== expectedHead) throw new Error('GITHUB_BRANCH_HEAD_STALE');

  const baseCommit = object(await expect(
    deps,
    `${repoEndpoint(input.org, input.repo)}/git/commits/${expectedHead}`
  ));
  const baseTreeSha = string(object(baseCommit?.tree)?.sha)?.toLowerCase() ?? null;
  if (!baseTreeSha || !/^[0-9a-f]{40}$/.test(baseTreeSha)) {
    throw new Error('GITHUB_BASE_TREE_INVALID');
  }

  const baseTree = object(await expect(
    deps,
    `${repoEndpoint(input.org, input.repo)}/git/trees/${baseTreeSha}?recursive=1`
  ));
  if (boolean(baseTree?.truncated) === true) {
    throw new Error('GITHUB_BASE_TREE_TRUNCATED');
  }

  const existingEntries = new Map<string, { mode: string | null; type: string | null }>();
  for (const rawEntry of array(baseTree?.tree)) {
    const entry = object(rawEntry);
    const path = string(entry?.path);
    if (!path) continue;
    existingEntries.set(path, {
      mode: string(entry?.mode),
      type: string(entry?.type)
    });
  }

  type ReplaceableBlobMode = '100644' | '100755' | '120000';
  const replaceableBlobModes = new Set<ReplaceableBlobMode>(['100644', '100755', '120000']);
  const treeEntries: Array<{
    path: string;
    mode: ReplaceableBlobMode;
    type: 'blob';
    sha: string;
  }> = [];

  for (const file of input.files) {
    const path = safePath(file.path);
    const existing = existingEntries.get(path);
    let mode: ReplaceableBlobMode = '100644';
    if (existing) {
      if (
        existing.type !== 'blob'
        || !existing.mode
        || !replaceableBlobModes.has(existing.mode as ReplaceableBlobMode)
      ) {
        throw new Error('GITHUB_EXISTING_PATH_NOT_REPLACEABLE_BLOB');
      }
      mode = existing.mode as ReplaceableBlobMode;
    }

    const blob = object(await expect(
      deps,
      `${repoEndpoint(input.org, input.repo)}/git/blobs`,
      {
        method: 'POST',
        jsonBody: { content: file.contentBase64, encoding: 'base64' }
      }
    ));
    const blobSha = string(blob?.sha)?.toLowerCase() ?? null;
    if (!blobSha || !/^[0-9a-f]{40}$/.test(blobSha)) {
      throw new Error('GITHUB_BLOB_SHA_INVALID');
    }
    treeEntries.push({ path, mode, type: 'blob', sha: blobSha });
  }

  const tree = object(await expect(
    deps,
    `${repoEndpoint(input.org, input.repo)}/git/trees`,
    {
      method: 'POST',
      jsonBody: { base_tree: baseTreeSha, tree: treeEntries }
    }
  ));
  const treeSha = string(tree?.sha)?.toLowerCase() ?? null;
  if (!treeSha || !/^[0-9a-f]{40}$/.test(treeSha)) {
    throw new Error('GITHUB_TREE_SHA_INVALID');
  }

  const commit = object(await expect(
    deps,
    `${repoEndpoint(input.org, input.repo)}/git/commits`,
    {
      method: 'POST',
      jsonBody: {
        message: input.message,
        tree: treeSha,
        parents: [expectedHead]
      }
    }
  ));
  const commitSha = string(commit?.sha)?.toLowerCase() ?? null;
  if (!commitSha || !/^[0-9a-f]{40}$/.test(commitSha)) {
    throw new Error('GITHUB_COMMIT_SHA_INVALID');
  }

  await expect(
    deps,
    `${repoEndpoint(input.org, input.repo)}/git/refs/heads/${encodeURIComponent(branch)}`,
    { method: 'PATCH', jsonBody: { sha: commitSha, force: false } }
  );

  return {
    branch,
    previousHeadSha: expectedHead,
    commitSha,
    files: treeEntries.map((entry) => entry.path)
  };
}

export function registerGithubLifecycleReadTools(
  server: McpServer,
  dependencies: GithubLifecycleDependencies = readDefaults()
): void {
  server.tool(
    'github_get_review_threads',
    'Retourne en lecture les review threads bornés d’une pull request sans payload GraphQL brut.',
    {
      organization: OrganizationSchema,
      repository: RepositorySchema,
      pullRequestNumber: PullRequestSchema
    },
    async ({ organization, repository, pullRequestNumber }, extra) => {
      const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
      const org = target.owner;
      const scoped = { ...dependencies, request: target.request };
      const data = await graphql(
        scoped,
        'query($owner:String!,$repo:String!,$number:Int!){repository(owner:$owner,name:$repo){pullRequest(number:$number){reviewThreads(first:100){nodes{id isResolved comments(first:100){nodes{id databaseId author{login} path line createdAt}}}}}}}',
        { owner: org, repo: repository, number: pullRequestNumber }
      );
      const threads = array(
        object(object(object(data.repository)?.pullRequest)?.reviewThreads)?.nodes
      ).slice(0, 100).map((entry) => {
        const thread = object(entry);
        return {
          id: string(thread?.id),
          isResolved: boolean(thread?.isResolved),
          comments: array(object(thread?.comments)?.nodes).slice(0, 100).map((comment) => {
            const item = object(comment);
            return {
              id: string(item?.id),
              databaseId: number(item?.databaseId),
              author: string(object(item?.author)?.login),
              path: string(item?.path),
              line: number(item?.line),
              createdAt: string(item?.createdAt)
            };
          })
        };
      });
      return respond({ pullRequestNumber, threads });
    }
  );

  server.tool(
    'github_get_commit_diff',
    'Returns the diff (patch) of a single commit.',
    {
      organization: OrganizationSchema,
      repository: RepositorySchema,
      commitSha: ShaSchema
    },
    async ({ organization, repository, commitSha }, extra) => {
      const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
      const org = target.owner;
      const scoped = { ...dependencies, request: target.request };
      const result = object(await expect(
        scoped,
        `${repoEndpoint(org, repository)}/commits/${commitSha.toLowerCase()}`
      ));
      return respond({
        sha: string(result?.sha),
        message: string(object(result?.commit)?.message),
        stats: object(result?.stats),
        files: array(result?.files).slice(0, 300).map((f) => {
          const file = object(f);
          return {
            filename: string(file?.filename),
            status: string(file?.status),
            additions: number(file?.additions),
            deletions: number(file?.deletions),
            changes: number(file?.changes),
            patch: string(file?.patch)
          };
        })
      });
    }
  );

  server.tool(
    'github_get_mergeability',
    'Returns the mergeability status of a pull request.',
    {
      organization: OrganizationSchema,
      repository: RepositorySchema,
      pullRequestNumber: PullRequestSchema
    },
    async ({ organization, repository, pullRequestNumber }, extra) => {
      const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
      const org = target.owner;
      const scoped = { ...dependencies, request: target.request };
      const pr = await readPullRequest(scoped, org, repository, pullRequestNumber);
      const result = object(await expect(
        scoped,
        `${repoEndpoint(org, repository)}/commits/${pr.headSha}/check-runs`
      ));
      const checkRuns = array(result?.check_runs).map((cr) => {
        const run = object(cr);
        return {
          name: string(run?.name),
          status: string(run?.status),
          conclusion: string(run?.conclusion)
        };
      });
      return respond({
        pullRequestNumber: pr.number,
        draft: pr.draft,
        merged: pr.merged,
        mergeable: pr.mergeable,
        mergeableState: pr.mergeableState,
        headSha: pr.headSha,
        baseSha: pr.baseSha,
        state: pr.state,
        checkRuns
      });
    }
  );
}

export function registerGithubLifecycleWriteTools(
  server: McpServer,
  dependencies: GithubLifecycleDependencies = writeDefaults()
): void {
  server.tool(
    'github_create_branch',
    'Crée une branche GitHub gouvernée depuis un SHA exact.',
    {
      organization: OrganizationSchema,
      repository: RepositorySchema,
      branch: RefSchema,
      baseSha: ShaSchema
    },
    async ({ organization, repository, branch, baseSha }, extra) => {
      await requireWrite(dependencies, extra as GovernanceExtra);
      const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
      const org = target.owner;
      const scoped = { ...dependencies, request: target.request };
      const safeBranch = safeRef(branch);
      const raw = object(await expect(
        scoped,
        `${repoEndpoint(org, repository)}/git/refs`,
        {
          method: 'POST',
          jsonBody: {
            ref: `refs/heads/${safeBranch}`,
            sha: baseSha.toLowerCase()
          }
        }
      ));
      return respond({
        branch: safeBranch,
        sha: string(object(raw?.object)?.sha),
        ref: string(raw?.ref)
      });
    }
  );

  server.tool(
    'github_create_commit',
    'Crée un commit multi-fichiers et avance la branche en non-force uniquement depuis le head exact attendu.',
    {
      organization: OrganizationSchema,
      repository: RepositorySchema,
      branch: RefSchema,
      expectedHeadSha: ShaSchema,
      message: MessageSchema,
      files: z.array(z.object({
        path: PathSchema,
        contentBase64: Base64Schema
      }).strict()).min(1).max(100)
    },
    async ({ organization, repository, branch, expectedHeadSha, message, files }, extra) => {
      await requireWrite(dependencies, extra as GovernanceExtra);
      const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
      const org = target.owner;
      const scoped = { ...dependencies, request: target.request };
      return respond(await createCommitInternal(scoped, {
        org,
        repo: repository,
        branch,
        expectedHeadSha,
        message,
        files
      }));
    }
  );

  server.tool(
    'github_create_or_update_file',
    'Crée ou met à jour un fichier via un commit gouverné lié au head exact.',
    {
      organization: OrganizationSchema,
      repository: RepositorySchema,
      branch: RefSchema,
      expectedHeadSha: ShaSchema,
      message: MessageSchema,
      path: PathSchema,
      contentBase64: Base64Schema
    },
    async ({
      organization, repository, branch, expectedHeadSha, message, path, contentBase64
    }, extra) => {
      await requireWrite(dependencies, extra as GovernanceExtra);
      const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
      const org = target.owner;
      const scoped = { ...dependencies, request: target.request };
      return respond(await createCommitInternal(scoped, {
        org,
        repo: repository,
        branch,
        expectedHeadSha,
        message,
        files: [{ path, contentBase64 }]
      }));
    }
  );

  server.tool(
    'github_create_pull_request',
    'Crée une pull request gouvernée après relecture du SHA exact de sa branche head.',
    {
      organization: OrganizationSchema,
      repository: RepositorySchema,
      title: z.string().min(1).max(256),
      head: RefSchema,
      targetBase: RefSchema,
      expectedHeadSha: ShaSchema,
      body: BodySchema.default(''),
      draft: z.boolean().default(true)
    },
    async ({
      organization, repository, title, head, targetBase, expectedHeadSha, body, draft
    }, extra) => {
      await requireWrite(dependencies, extra as GovernanceExtra);
      const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
      const org = target.owner;
      const scoped = { ...dependencies, request: target.request };
      const safeHead = safeRef(head);
      const safeBase = safeRef(targetBase);
      if (safeHead === safeBase) throw new Error('GITHUB_PR_HEAD_BASE_EQUAL');
      const observedHead = await readBranchSha(scoped, org, repository, safeHead);
      if (observedHead !== expectedHeadSha.toLowerCase()) {
        throw new Error('GITHUB_PR_HEAD_STALE');
      }
      const raw = await expect(
        scoped,
        `${repoEndpoint(org, repository)}/pulls`,
        {
          method: 'POST',
          jsonBody: { title, head: safeHead, base: safeBase, body, draft }
        }
      );
      return respond(pullRequestProjection(raw));
    }
  );

  server.tool(
    'github_mark_pr_ready',
    'Marque une pull request Draft comme ready uniquement si son head exact correspond encore à l’attendu.',
    {
      organization: OrganizationSchema,
      repository: RepositorySchema,
      pullRequestNumber: PullRequestSchema,
      expectedHeadSha: ShaSchema
    },
    async ({ organization, repository, pullRequestNumber, expectedHeadSha }, extra) => {
      await requireWrite(dependencies, extra as GovernanceExtra);
      const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
      const org = target.owner;
      const scoped = { ...dependencies, request: target.request };
      const projection = await readPullRequest(
        scoped, org, repository, pullRequestNumber
      );
      const expected = assertExpectedPrHead(projection, expectedHeadSha);
      if (projection.draft === false) {
        return respond({
          pullRequestNumber,
          headSha: expected,
          draft: false,
          alreadyReady: true
        });
      }
      const nodeId = projection.nodeId;
      if (!nodeId) throw new Error('GITHUB_PR_NODE_ID_MISSING');
      const data = await graphql(
        scoped,
        'mutation($id:ID!){markPullRequestReadyForReview(input:{pullRequestId:$id}){pullRequest{number isDraft}}}',
        { id: nodeId }
      );
      const out = object(object(data.markPullRequestReadyForReview)?.pullRequest);
      return respond({
        pullRequestNumber: number(out?.number) ?? pullRequestNumber,
        headSha: expected,
        draft: boolean(out?.isDraft)
      });
    }
  );

  server.tool(
    'github_reply_review_thread',
    'Répond à un review thread précis après validation du head exact de la pull request.',
    {
      organization: OrganizationSchema,
      repository: RepositorySchema,
      pullRequestNumber: PullRequestSchema,
      expectedHeadSha: ShaSchema,
      threadId: NodeIdSchema,
      body: z.string().min(1).max(10_000)
    },
    async ({
      organization, repository, pullRequestNumber, expectedHeadSha, threadId, body
    }, extra) => {
      await requireWrite(dependencies, extra as GovernanceExtra);
      const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
      const org = target.owner;
      const scoped = { ...dependencies, request: target.request };
      const projection = await readPullRequest(
        scoped, org, repository, pullRequestNumber
      );
      const expected = assertExpectedPrHead(projection, expectedHeadSha);
      if (scoped.resolveTarget) await assertReviewThreadTarget(scoped, org, repository, pullRequestNumber, threadId);
      const data = await graphql(
        scoped,
        'mutation($thread:ID!,$body:String!){addPullRequestReviewThreadReply(input:{pullRequestReviewThreadId:$thread,body:$body}){comment{id databaseId}}}',
        { thread: threadId, body }
      );
      const comment = object(object(data.addPullRequestReviewThreadReply)?.comment);
      return respond({
        pullRequestNumber,
        headSha: expected,
        threadId,
        commentId: string(comment?.id),
        databaseId: number(comment?.databaseId)
      });
    }
  );

  server.tool(
    'github_resolve_review_thread',
    'Résout un review thread précis après validation du head exact de la pull request.',
    {
      organization: OrganizationSchema,
      repository: RepositorySchema,
      pullRequestNumber: PullRequestSchema,
      expectedHeadSha: ShaSchema,
      threadId: NodeIdSchema
    },
    async ({
      organization, repository, pullRequestNumber, expectedHeadSha, threadId
    }, extra) => {
      await requireWrite(dependencies, extra as GovernanceExtra);
      const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
      const org = target.owner;
      const scoped = { ...dependencies, request: target.request };
      const projection = await readPullRequest(
        scoped, org, repository, pullRequestNumber
      );
      const expected = assertExpectedPrHead(projection, expectedHeadSha);
      if (scoped.resolveTarget) await assertReviewThreadTarget(scoped, org, repository, pullRequestNumber, threadId);
      const data = await graphql(
        scoped,
        'mutation($thread:ID!){resolveReviewThread(input:{threadId:$thread}){thread{id isResolved}}}',
        { thread: threadId }
      );
      const thread = object(object(data.resolveReviewThread)?.thread);
      return respond({
        pullRequestNumber,
        headSha: expected,
        threadId: string(thread?.id) ?? threadId,
        isResolved: boolean(thread?.isResolved)
      });
    }
  );

  server.tool(
    'github_merge_pull_request',
    'Fusionne une pull request uniquement au head exact attendu, non Draft et avec check-runs observés verts.',
    {
      organization: OrganizationSchema,
      repository: RepositorySchema,
      pullRequestNumber: PullRequestSchema,
      expectedHeadSha: ShaSchema,
      mergeMethod: z.enum(['merge', 'squash', 'rebase'])
    },
    async ({
      organization, repository, pullRequestNumber, expectedHeadSha, mergeMethod
    }, extra) => {
      await requireWrite(dependencies, extra as GovernanceExtra);
      const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
      const org = target.owner;
      const scoped = { ...dependencies, request: target.request };
      const projection = await readPullRequest(
        scoped, org, repository, pullRequestNumber
      );
      const expected = assertExpectedPrHead(projection, expectedHeadSha);
      if (projection.draft) throw new Error('GITHUB_PR_DRAFT');
      if (projection.merged) throw new Error('GITHUB_PR_ALREADY_MERGED');
      if (projection.mergeable === false) throw new Error('GITHUB_PR_NOT_MERGEABLE');

      const checksRaw = object(await expect(
        scoped,
        `${repoEndpoint(org, repository)}/commits/${expected}/check-runs?per_page=100`
      ));
      const checks = array(checksRaw?.check_runs);
      if (checks.length === 0) throw new Error('GITHUB_PR_CHECKS_UNAVAILABLE');
      const notGreen = checks.filter((entry) => {
        const check = object(entry);
        return (
          string(check?.status) !== 'completed'
          || !['success', 'neutral', 'skipped'].includes(string(check?.conclusion) ?? '')
        );
      });
      if (notGreen.length > 0) throw new Error('GITHUB_PR_CHECKS_NOT_GREEN');

      const merged = object(await expect(
        scoped,
        `${repoEndpoint(org, repository)}/pulls/${pullRequestNumber}/merge`,
        {
          method: 'PUT',
          jsonBody: { sha: expected, merge_method: mergeMethod }
        }
      ));
      return respond({
        merged: boolean(merged?.merged),
        message: string(merged?.message),
        sha: string(merged?.sha),
        expectedHeadSha: expected
      });
    }
  );

  server.tool(
    'github_request_reviewers',
    'Demande une review sur une pull request au head exact attendu, avec cibles explicites.',
    {
      organization: OrganizationSchema,
      repository: RepositorySchema,
      pullRequestNumber: PullRequestSchema,
      expectedHeadSha: ShaSchema,
      reviewers: z.array(z.string().min(1).max(120).regex(/^[A-Za-z0-9_.-]+$/)).min(1).max(15),
      teamReviewers: z.array(z.string().min(1).max(120).regex(/^[A-Za-z0-9_.-]+$/)).max(10).optional()
    },
    async ({
      organization, repository, pullRequestNumber, expectedHeadSha,
      reviewers, teamReviewers
    }, extra) => {
      await requireWrite(dependencies, extra as GovernanceExtra);
      const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
      const org = target.owner;
      const scoped = { ...dependencies, request: target.request };
      const projection = await readPullRequest(
        scoped, org, repository, pullRequestNumber
      );
      const expected = assertExpectedPrHead(projection, expectedHeadSha);
      if (projection.merged) throw new Error('GITHUB_PR_ALREADY_MERGED');
      if (projection.state === 'closed') throw new Error('GITHUB_PR_CLOSED');

      const body: Record<string, string[]> = { reviewers };
      if (teamReviewers?.length) body.team_reviewers = teamReviewers;

      const result = object(await expect(
        scoped,
        `${repoEndpoint(org, repository)}/pulls/${pullRequestNumber}/requested_reviewers`,
        { method: 'POST', jsonBody: body }
      ));
      const requested = array(result?.requested_reviewers).map(r => string(object(r)?.login)).filter(Boolean);
      const teams = array(result?.requested_teams).map(t => string(object(t)?.slug)).filter(Boolean);
      return respond({
        pullRequestNumber,
        headSha: expected,
        requestedReviewers: requested,
        requestedTeams: teams
      });
    }
  );

  server.tool(
    'github_update_pr_metadata',
    'Met a jour le titre et/ou le body d\'une pull request au head exact attendu, sans toucher base/state/lifecycle.',
    {
      organization: OrganizationSchema,
      repository: RepositorySchema,
      pullRequestNumber: PullRequestSchema,
      expectedHeadSha: ShaSchema,
      title: z.string().min(1).max(256).optional(),
      body: BodySchema.optional()
    },
    async ({
      organization, repository, pullRequestNumber, expectedHeadSha,
      title, body
    }, extra) => {
      if (!title && !body) throw new Error('GITHUB_PR_METADATA_NO_CHANGE');
      await requireWrite(dependencies, extra as GovernanceExtra);
      const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
      const org = target.owner;
      const scoped = { ...dependencies, request: target.request };
      const projection = await readPullRequest(
        scoped, org, repository, pullRequestNumber
      );
      const expected = assertExpectedPrHead(projection, expectedHeadSha);
      if (projection.merged) throw new Error('GITHUB_PR_ALREADY_MERGED');
      if (projection.state === 'closed') throw new Error('GITHUB_PR_CLOSED');

      const patch: Record<string, string> = {};
      if (title) patch.title = title;
      if (body) patch.body = body;

      const result = object(await expect(
        scoped,
        `${repoEndpoint(org, repository)}/pulls/${pullRequestNumber}`,
        { method: 'PATCH', jsonBody: patch }
      ));
      return respond({
        pullRequestNumber,
        headSha: expected,
        title: string(result?.title),
        state: string(result?.state),
        draft: boolean(result?.draft)
      });
    }
  );

  server.tool(
    'github_create_issue',
    'Creates an issue in the governed repository.',
    {
      organization: OrganizationSchema,
      repository: RepositorySchema,
      title: z.string().min(1).max(256),
      body: BodySchema.optional(),
      labels: z.array(z.string().min(1).max(50)).max(10).optional(),
      assignees: z.array(z.string().min(1).max(39)).max(10).optional(),
      milestone: z.number().int().min(1).optional()
    },
    async ({ organization, repository, title, body, labels, assignees, milestone }, extra) => {
      await requireWrite(dependencies, extra as GovernanceExtra);
      const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
      const org = target.owner;
      const scoped = { ...dependencies, request: target.request };
      const result = object(await expect(
        scoped,
        `${repoEndpoint(org, repository)}/issues`,
        {
          method: 'POST',
          jsonBody: {
            title,
            ...(body ? { body } : {}),
            ...(labels?.length ? { labels } : {}),
            ...(assignees?.length ? { assignees } : {}),
            ...(milestone ? { milestone } : {})
          }
        }
      ));
      return respond({
        number: number(result?.number),
        title: string(result?.title),
        state: string(result?.state),
        htmlUrl: string(result?.html_url),
        createdAt: string(result?.created_at)
      });
    }
  );

  server.tool(
    'github_update_issue',
    'Updates an existing issue (title, body, state, labels, assignees, milestone).',
    {
      organization: OrganizationSchema,
      repository: RepositorySchema,
      issueNumber: z.number().int().min(1),
      title: z.string().min(1).max(256).optional(),
      body: BodySchema.optional(),
      state: z.enum(['open', 'closed']).optional(),
      labels: z.array(z.string().min(1).max(50)).max(30).optional(),
      assignees: z.array(z.string().min(1).max(39)).max(10).optional(),
      milestone: z.number().int().min(0).optional()
    },
    async ({ organization, repository, issueNumber, title, body, state, labels, assignees, milestone }, extra) => {
      await requireWrite(dependencies, extra as GovernanceExtra);
      const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
      const org = target.owner;
      const scoped = { ...dependencies, request: target.request };
      const patch: Record<string, unknown> = {};
      if (title) patch.title = title;
      if (body !== undefined) patch.body = body;
      if (state) patch.state = state;
      if (labels) patch.labels = labels;
      if (assignees) patch.assignees = assignees;
      if (milestone !== undefined) patch.milestone = milestone === 0 ? null : milestone;
      const result = object(await expect(
        scoped,
        `${repoEndpoint(org, repository)}/issues/${issueNumber}`,
        { method: 'PATCH', jsonBody: patch }
      ));
      return respond({
        number: number(result?.number),
        title: string(result?.title),
        state: string(result?.state),
        htmlUrl: string(result?.html_url),
        updatedAt: string(result?.updated_at)
      });
    }
  );

  server.tool(
    'github_create_issue_comment',
    'Adds a comment to an issue or pull request.',
    {
      organization: OrganizationSchema,
      repository: RepositorySchema,
      issueNumber: z.number().int().min(1),
      body: z.string().min(1).max(65000)
    },
    async ({ organization, repository, issueNumber, body }, extra) => {
      await requireWrite(dependencies, extra as GovernanceExtra);
      const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
      const org = target.owner;
      const scoped = { ...dependencies, request: target.request };
      const result = object(await expect(
        scoped,
        `${repoEndpoint(org, repository)}/issues/${issueNumber}/comments`,
        { method: 'POST', jsonBody: { body } }
      ));
      return respond({
        id: number(result?.id),
        htmlUrl: string(result?.html_url),
        createdAt: string(result?.created_at)
      });
    }
  );

  server.tool(
    'github_add_labels',
    'Adds labels to an issue or pull request without removing existing ones.',
    {
      organization: OrganizationSchema,
      repository: RepositorySchema,
      issueNumber: z.number().int().min(1),
      labels: z.array(z.string().min(1).max(50)).min(1).max(20)
    },
    async ({ organization, repository, issueNumber, labels }, extra) => {
      await requireWrite(dependencies, extra as GovernanceExtra);
      const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
      const org = target.owner;
      const scoped = { ...dependencies, request: target.request };
      const result = array(await expect(
        scoped,
        `${repoEndpoint(org, repository)}/issues/${issueNumber}/labels`,
        { method: 'POST', jsonBody: { labels } }
      ));
      return respond(result.map((entry) => {
        const l = object(entry);
        return { name: string(l?.name), color: string(l?.color) };
      }));
    }
  );

  server.tool(
    'github_remove_labels',
    'Removes specified labels from an issue or pull request.',
    {
      organization: OrganizationSchema,
      repository: RepositorySchema,
      issueNumber: z.number().int().min(1),
      labels: z.array(z.string().min(1).max(50)).min(1).max(20)
    },
    async ({ organization, repository, issueNumber, labels }, extra) => {
      await requireWrite(dependencies, extra as GovernanceExtra);
      const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
      const org = target.owner;
      const scoped = { ...dependencies, request: target.request };
      const results: Array<{ name: string; removed: boolean }> = [];
      for (const label of labels) {
        try {
          await expect(
            scoped,
            `${repoEndpoint(org, repository)}/issues/${issueNumber}/labels/${encodeURIComponent(label)}`,
            { method: 'DELETE' }
          );
          results.push({ name: label, removed: true });
        } catch {
          results.push({ name: label, removed: false });
        }
      }
      return respond(results);
    }
  );

  server.tool(
    'github_set_topics',
    'Replaces all repository topics. Existing topics are overwritten.',
    {
      organization: OrganizationSchema,
      repository: RepositorySchema,
      topics: z.array(z.string().min(1).max(50).regex(/^[a-z0-9][a-z0-9-]*$/)).max(20)
    },
    async ({ organization, repository, topics }, extra) => {
      await requireWrite(dependencies, extra as GovernanceExtra);
      const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
      const org = target.owner;
      const scoped = { ...dependencies, request: target.request };
      const result = object(await expect(
        scoped,
        `${repoEndpoint(org, repository)}/topics`,
        { method: 'PUT', jsonBody: { names: topics } }
      ));
      return respond({ names: array(result?.names).map(t => string(t)) });
    }
  );

  server.tool(
    'github_lock_issue',
    'Locks an issue or pull request conversation.',
    {
      organization: OrganizationSchema,
      repository: RepositorySchema,
      issueNumber: z.number().int().min(1),
      lockReason: z.enum(['off-topic', 'too heated', 'resolved', 'spam']).optional()
    },
    async ({ organization, repository, issueNumber, lockReason }, extra) => {
      await requireWrite(dependencies, extra as GovernanceExtra);
      const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
      const org = target.owner;
      const scoped = { ...dependencies, request: target.request };
      await expect(
        scoped,
        `${repoEndpoint(org, repository)}/issues/${issueNumber}/lock`,
        { method: 'PUT', jsonBody: lockReason ? { lock_reason: lockReason } : {} }
      );
      return respond({ issueNumber, locked: true, lockReason: lockReason ?? null });
    }
  );

  server.tool(
    'github_create_deployment_status',
    'Creates a deployment status for a deployment. Used for CI/CD reporting.',
    {
      organization: OrganizationSchema,
      repository: RepositorySchema,
      deploymentId: z.number().int().min(1),
      state: z.enum(['error', 'failure', 'inactive', 'in_progress', 'queued', 'pending', 'success']),
      description: z.string().max(140).optional(),
      environment: z.string().max(50).optional(),
      environmentUrl: z.string().url().max(500).optional(),
      logUrl: z.string().url().max(500).optional()
    },
    async ({ organization, repository, deploymentId, state, description, environment, environmentUrl, logUrl }, extra) => {
      await requireWrite(dependencies, extra as GovernanceExtra);
      const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
      const org = target.owner;
      const scoped = { ...dependencies, request: target.request };
      const result = object(await expect(
        scoped,
        `${repoEndpoint(org, repository)}/deployments/${deploymentId}/statuses`,
        {
          method: 'POST',
          jsonBody: {
            state,
            ...(description ? { description } : {}),
            ...(environment ? { environment } : {}),
            ...(environmentUrl ? { environment_url: environmentUrl } : {}),
            ...(logUrl ? { log_url: logUrl } : {})
          }
        }
      ));
      return respond({
        id: number(result?.id),
        state: string(result?.state),
        description: string(result?.description),
        createdAt: string(result?.created_at)
      });
    }
  );

  server.tool(
    'github_create_release',
    'Creates a release from an existing tag.',
    {
      organization: OrganizationSchema,
      repository: RepositorySchema,
      tagName: z.string().min(1).max(100),
      name: z.string().min(1).max(256).optional(),
      body: BodySchema.optional(),
      draft: z.boolean().optional(),
      prerelease: z.boolean().optional(),
      targetCommitish: z.string().max(240).optional()
    },
    async ({ organization, repository, tagName, name, body, draft, prerelease, targetCommitish }, extra) => {
      await requireWrite(dependencies, extra as GovernanceExtra);
      const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
      const org = target.owner;
      const scoped = { ...dependencies, request: target.request };
      const result = object(await expect(
        scoped,
        `${repoEndpoint(org, repository)}/releases`,
        {
          method: 'POST',
          jsonBody: {
            tag_name: tagName,
            ...(name ? { name } : {}),
            ...(body ? { body } : {}),
            ...(draft !== undefined ? { draft } : {}),
            ...(prerelease !== undefined ? { prerelease } : {}),
            ...(targetCommitish ? { target_commitish: targetCommitish } : {})
          }
        }
      ));
      return respond({
        id: number(result?.id),
        tagName: string(result?.tag_name),
        name: string(result?.name),
        draft: boolean(result?.draft),
        prerelease: boolean(result?.prerelease),
        htmlUrl: string(result?.html_url),
        createdAt: string(result?.created_at)
      });
    }
  );

  server.tool(
    'github_dispatch_workflow',
    'Triggers a workflow_dispatch event for a GitHub Actions workflow.',
    {
      organization: OrganizationSchema,
      repository: RepositorySchema,
      workflowId: z.union([z.string().min(1).max(200), z.number().int().min(1)]),
      ref: RefSchema,
      inputs: z.record(z.string(), z.string().max(500)).optional()
    },
    async ({ organization, repository, workflowId, ref, inputs }, extra) => {
      await requireWrite(dependencies, extra as GovernanceExtra);
      const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
      const org = target.owner;
      const scoped = { ...dependencies, request: target.request };
      await expect(
        scoped,
        `${repoEndpoint(org, repository)}/actions/workflows/${encodeURIComponent(String(workflowId))}/dispatches`,
        { method: 'POST', jsonBody: { ref, ...(inputs ? { inputs } : {}) } }
      );
      return respond({ dispatched: true, workflowId: String(workflowId), ref });
    }
  );

  server.tool(
    'github_create_review',
    'Creates a pull request review (approve, request changes, or comment).',
    {
      organization: OrganizationSchema,
      repository: RepositorySchema,
      pullRequestNumber: PullRequestSchema,
      event: z.enum(['APPROVE', 'REQUEST_CHANGES', 'COMMENT']),
      body: BodySchema.optional()
    },
    async ({ organization, repository, pullRequestNumber, event, body }, extra) => {
      await requireWrite(dependencies, extra as GovernanceExtra);
      const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
      const org = target.owner;
      const scoped = { ...dependencies, request: target.request };
      const result = object(await expect(
        scoped,
        `${repoEndpoint(org, repository)}/pulls/${pullRequestNumber}/reviews`,
        { method: 'POST', jsonBody: { event, ...(body ? { body } : {}) } }
      ));
      return respond({
        id: number(result?.id),
        state: string(result?.state),
        htmlUrl: string(result?.html_url),
        submittedAt: string(result?.submitted_at)
      });
    }
  );

  server.tool(
    'github_delete_branch',
    'Deletes a branch by its ref name. Cannot delete the default branch.',
    {
      organization: OrganizationSchema,
      repository: RepositorySchema,
      branch: RefSchema
    },
    async ({ organization, repository, branch }, extra) => {
      await requireWrite(dependencies, extra as GovernanceExtra);
      const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
      const org = target.owner;
      const scoped = { ...dependencies, request: target.request };
      await expect(
        scoped,
        `${repoEndpoint(org, repository)}/git/refs/heads/${encodeURIComponent(branch)}`,
        { method: 'DELETE' }
      );
      return respond({ branch, deleted: true });
    }
  );

  server.tool(
    'github_set_environment_variable',
    'Creates or updates an environment variable (not a secret). Value is visible.',
    {
      organization: OrganizationSchema,
      repository: RepositorySchema,
      environmentName: z.string().min(1).max(100),
      name: z.string().min(1).max(100).regex(/^[A-Za-z_][A-Za-z0-9_]*$/),
      value: z.string().max(10_000)
    },
    async ({ organization, repository, environmentName, name, value }, extra) => {
      await requireWrite(dependencies, extra as GovernanceExtra);
      const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
      const org = target.owner;
      const scoped = { ...dependencies, request: target.request };
      const repoId = number(object(await expect(scoped, repoEndpoint(org, repository)))?.id);
      try {
        await expect(
          scoped,
          `/repositories/${repoId}/environments/${encodeURIComponent(environmentName)}/variables/${encodeURIComponent(name)}`,
          { method: 'PATCH', jsonBody: { name, value } }
        );
        return respond({ name, action: 'updated' });
      } catch {
        await expect(
          scoped,
          `/repositories/${repoId}/environments/${encodeURIComponent(environmentName)}/variables`,
          { method: 'POST', jsonBody: { name, value } }
        );
        return respond({ name, action: 'created' });
      }
    }
  );

  server.tool(
    'github_set_repository_variable',
    'Creates or updates a repository variable (not a secret). Value is visible.',
    {
      organization: OrganizationSchema,
      repository: RepositorySchema,
      name: z.string().min(1).max(100).regex(/^[A-Za-z_][A-Za-z0-9_]*$/),
      value: z.string().max(10_000)
    },
    async ({ organization, repository, name, value }, extra) => {
      await requireWrite(dependencies, extra as GovernanceExtra);
      const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
      const org = target.owner;
      const scoped = { ...dependencies, request: target.request };
      try {
        await expect(
          scoped,
          `${repoEndpoint(org, repository)}/actions/variables/${encodeURIComponent(name)}`,
          { method: 'PATCH', jsonBody: { name, value } }
        );
        return respond({ name, action: 'updated' });
      } catch {
        await expect(
          scoped,
          `${repoEndpoint(org, repository)}/actions/variables`,
          { method: 'POST', jsonBody: { name, value } }
        );
        return respond({ name, action: 'created' });
      }
    }
  );

  server.tool(
    'github_convert_pr_to_draft',
    'Converts a pull request back to draft state.',
    {
      organization: OrganizationSchema,
      repository: RepositorySchema,
      pullRequestNumber: PullRequestSchema
    },
    async ({ organization, repository, pullRequestNumber }, extra) => {
      await requireWrite(dependencies, extra as GovernanceExtra);
      const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
      const org = target.owner;
      const scoped = { ...dependencies, request: target.request };
      await expect(
        scoped,
        `${repoEndpoint(org, repository)}/pulls/${pullRequestNumber}/ccr/convert_to_draft`,
        { method: 'PUT' }
      );
      return respond({ pullRequestNumber, draft: true });
    }
  );

  server.tool(
    'github_create_private_repository',
    'Crée un dépôt privé dans l\'organisation gouvernée. Privé uniquement, idempotent, sans effets de bord implicites.',
    {
      organization: OrganizationSchema,
      name: z.string().min(1).max(100).regex(/^[A-Za-z0-9_.-]+$/),
      description: z.string().max(350).optional()
    },
    async ({ organization, name, description }, extra) => {
      await requireWrite(dependencies, extra as GovernanceExtra);
      const target = await bindGithubControlTarget(dependencies, organization, name, extra, true);
      const org = target.owner;
      const scoped = { ...dependencies, request: target.request };

      const existing = await scoped.request(
        `/repos/${encodeURIComponent(org)}/${encodeURIComponent(name)}`
      );
      if (existing.ok && existing.status === 200) {
        const repo = object(existing.json);
        if (boolean(repo?.private) !== true) {
          throw new Error('GITHUB_CONTROL_REPO_EXISTS_NOT_PRIVATE');
        }
        return respond({
          created: false,
          idempotent: true,
          name: string(repo?.name),
          fullName: string(repo?.full_name),
          private: true,
          defaultBranch: string(repo?.default_branch),
          htmlUrl: string(repo?.html_url)
        });
      }

      if (existing.status !== 404) throw new Error(`GITHUB_CONTROL_REQUEST_FAILED:${existing.status ?? 'NETWORK'}`);
      const result = object(await expect(
        scoped,
        `/orgs/${encodeURIComponent(org)}/repos`,
        {
          method: 'POST',
          jsonBody: {
            name,
            private: true,
            visibility: 'private',
            auto_init: false,
            ...(description ? { description } : {})
          }
        }
      ));
      return respond({
        created: true,
        idempotent: false,
        name: string(result?.name),
        fullName: string(result?.full_name),
        private: boolean(result?.private),
        defaultBranch: string(result?.default_branch),
        htmlUrl: string(result?.html_url)
      });
    }
  );

  server.tool(
    'github_delete_file',
    'Deletes a file from a repository branch via the GitHub Contents API.',
    {
      organization: OrganizationSchema,
      repository: RepositorySchema,
      path: PathSchema,
      branch: RefSchema,
      expectedFileSha: ShaSchema,
      message: MessageSchema
    },
    async ({ organization, repository, path, branch, expectedFileSha, message }, extra) => {
      await requireWrite(dependencies, extra as GovernanceExtra);
      const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
      const org = target.owner;
      const scoped = { ...dependencies, request: target.request };
      const safeBranch = safeRef(branch);
      const safeFilePath = safePath(path);
      const result = object(await expect(
        scoped,
        `${repoEndpoint(org, repository)}/contents/${safeFilePath}`,
        {
          method: 'DELETE',
          jsonBody: {
            message,
            sha: expectedFileSha.toLowerCase(),
            branch: safeBranch
          }
        }
      ));
      const commit = object(result?.commit);
      return respond({
        deleted: true,
        path: safeFilePath,
        commitSha: string(commit?.sha),
        commitMessage: string(commit?.message)
      });
    }
  );

  server.tool(
    'github_request_review',
    'Requests review from individual users on a pull request.',
    {
      organization: OrganizationSchema,
      repository: RepositorySchema,
      pullRequestNumber: PullRequestSchema,
      reviewers: z.array(z.string().min(1).max(100)).min(1).max(15)
    },
    async ({ organization, repository, pullRequestNumber, reviewers }, extra) => {
      await requireWrite(dependencies, extra as GovernanceExtra);
      const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
      const org = target.owner;
      const scoped = { ...dependencies, request: target.request };
      const result = object(await expect(
        scoped,
        `${repoEndpoint(org, repository)}/pulls/${pullRequestNumber}/requested_reviewers`,
        {
          method: 'POST',
          jsonBody: { reviewers }
        }
      ));
      return respond({
        pullRequestNumber,
        requestedReviewers: array(result?.requested_reviewers).map((r) => string(object(r)?.login)),
        requestedTeams: array(result?.requested_teams).map((t) => string(object(t)?.slug))
      });
    }
  );

  server.tool(
    'github_update_pull_request',
    'Updates pull request title, body, state or base branch.',
    {
      organization: OrganizationSchema,
      repository: RepositorySchema,
      pullRequestNumber: PullRequestSchema,
      expectedHeadSha: ShaSchema,
      title: z.string().min(1).max(256).optional(),
      body: BodySchema.optional(),
      state: z.enum(['open', 'closed']).optional(),
      base: RefSchema.optional()
    },
    async ({ organization, repository, pullRequestNumber, expectedHeadSha, title, body, state, base }, extra) => {
      await requireWrite(dependencies, extra as GovernanceExtra);
      const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
      const org = target.owner;
      const scoped = { ...dependencies, request: target.request };
      const pr = await readPullRequest(scoped, org, repository, pullRequestNumber);
      assertExpectedPrHead(pr, expectedHeadSha);
      const patch: Record<string, unknown> = {};
      if (title !== undefined) patch.title = title;
      if (body !== undefined) patch.body = body;
      if (state !== undefined) patch.state = state;
      if (base !== undefined) patch.base = safeRef(base);
      if (Object.keys(patch).length === 0) {
        return respond({ pullRequestNumber: pr.number, updated: false, reason: 'no_fields_provided' });
      }
      const result = object(await expect(
        scoped,
        `${repoEndpoint(org, repository)}/pulls/${pullRequestNumber}`,
        { method: 'PATCH', jsonBody: patch }
      ));
      return respond({
        pullRequestNumber: number(result?.number),
        updated: true,
        title: string(result?.title),
        state: string(result?.state),
        headSha: string(object(result?.head)?.sha),
        htmlUrl: string(result?.html_url)
      });
    }
  );
}
