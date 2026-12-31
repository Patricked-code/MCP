import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

import { env } from '../config/env.js';
import {
  githubJsonRequestWithServerCredential,
  type GitHubJsonRequestOptions,
  type GitHubJsonResponse
} from '../github/connection.js';
import {
  aggregateRulesets,
  applyRequiredChecks,
  parseChecks,
  parseRulesetDetail,
  parseRulesetSummaries,
  type ParsedRuleset
} from '../governedContext/github.js';
import { asText } from './format.js';
import { bindGithubControlTarget, type GithubControlTargetResolver } from '../github/controlOwner.js';
import { resolveDurableGithubControlTarget } from './durableAccounts.js';

const OrganizationSchema = z.string().min(1).max(120).regex(/^[A-Za-z0-9_.-]+$/);
const RepositorySchema = z.string().min(1).max(100).regex(/^[A-Za-z0-9_.-]+$/);
const RefSchema = z.string().min(1).max(240).regex(/^[A-Za-z0-9._\/-]+$/);
const PullRequestSchema = z.number().int().min(1);
const CommitReadLimitSchema = z.number().int().min(1).max(300).optional();
const TreeReadLimitSchema = z.number().int().min(1).max(1000).optional();

export type GithubControlPlaneReadDependencies = {
  configuredOrg: string;
  resolveTarget?: GithubControlTargetResolver;
  request(endpoint: string, options?: GitHubJsonRequestOptions): Promise<GitHubJsonResponse>;
};

function defaults(): GithubControlPlaneReadDependencies {
  return {
    configuredOrg: env.GITHUB_ORG,
    resolveTarget: resolveDurableGithubControlTarget,
    request: githubJsonRequestWithServerCredential
  };
}

function assertSafeRef(value: string): string {
  const ref = value.trim();
  if (!ref || ref.includes('..') || ref.startsWith('/') || ref.endsWith('/') || ref.includes('//')) {
    throw new Error('GITHUB_CONTROL_REF_INVALID');
  }
  return ref;
}

function endpointRepo(org: string, repo: string): string {
  return `/repos/${encodeURIComponent(org)}/${encodeURIComponent(repo)}`;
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

function actor(value: unknown): string | null {
  return string(object(value)?.login);
}

async function get(
  deps: GithubControlPlaneReadDependencies,
  endpoint: string
): Promise<unknown> {
  const response = await deps.request(endpoint);
  if (!response.ok) throw new Error(`GITHUB_CONTROL_READ_FAILED:${response.status ?? 'NETWORK'}`);
  return response.json;
}

function repositoryState(raw: unknown) {
  const r = object(raw);
  if (!r) throw new Error('GITHUB_CONTROL_RESPONSE_INVALID');
  return {
    id: number(r.id),
    name: string(r.name),
    fullName: string(r.full_name),
    private: boolean(r.private),
    archived: boolean(r.archived),
    disabled: boolean(r.disabled),
    defaultBranch: string(r.default_branch),
    visibility: string(r.visibility),
    pushedAt: string(r.pushed_at),
    updatedAt: string(r.updated_at),
    owner: actor(r.owner),
    htmlUrl: string(r.html_url)
  };
}

function branchState(raw: unknown) {
  const r = object(raw);
  const commit = object(r?.commit);
  return {
    name: string(r?.name),
    protected: boolean(r?.protected),
    commitSha: string(commit?.sha)
  };
}

function commitState(raw: unknown) {
  const r = object(raw);
  const commit = object(r?.commit);
  const author = object(commit?.author);
  const committer = object(commit?.committer);
  return {
    sha: string(r?.sha),
    htmlUrl: string(r?.html_url),
    message: string(commit?.message),
    authoredAt: string(author?.date),
    committedAt: string(committer?.date),
    author: actor(r?.author),
    committer: actor(r?.committer),
    parents: array(r?.parents).map((entry) => string(object(entry)?.sha)).filter(Boolean)
  };
}

function pullRequestState(raw: unknown) {
  const r = object(raw);
  const head = object(r?.head);
  const base = object(r?.base);
  return {
    number: number(r?.number),
    state: string(r?.state),
    draft: boolean(r?.draft),
    title: string(r?.title),
    user: actor(r?.user),
    headRef: string(head?.ref),
    headSha: string(head?.sha),
    baseRef: string(base?.ref),
    baseSha: string(base?.sha),
    mergeable: boolean(r?.mergeable),
    mergeableState: string(r?.mergeable_state),
    merged: boolean(r?.merged),
    htmlUrl: string(r?.html_url),
    updatedAt: string(r?.updated_at)
  };
}

function compareState(raw: unknown) {
  const r = object(raw);
  return {
    status: string(r?.status),
    aheadBy: number(r?.ahead_by),
    behindBy: number(r?.behind_by),
    totalCommits: number(r?.total_commits),
    mergeBaseSha: string(object(r?.merge_base_commit)?.sha),
    commits: array(r?.commits).slice(0, 100).map((entry) => ({
      sha: string(object(entry)?.sha),
      htmlUrl: string(object(entry)?.html_url)
    })),
    files: array(r?.files).slice(0, 300).map((entry) => {
      const f = object(entry);
      return {
        filename: string(f?.filename),
        status: string(f?.status),
        additions: number(f?.additions),
        deletions: number(f?.deletions),
        changes: number(f?.changes)
      };
    })
  };
}

function listProjection(raw: unknown, projector: (entry: unknown) => unknown): unknown[] {
  return array(raw).slice(0, 300).map(projector);
}

function respond(value: unknown) {
  return asText(JSON.stringify(value, null, 2));
}

export function registerGithubControlPlaneReadTools(
  server: McpServer,
  dependencies: GithubControlPlaneReadDependencies = defaults()
): void {
  const repoSchema = { organization: OrganizationSchema, repository: RepositorySchema };

  server.tool('github_get_repository_state', 'Lecture bornée de l’état d’un repository GitHub configuré.', repoSchema, async ({ organization, repository }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    return respond(repositoryState(await get(scoped, endpointRepo(org, repository))));
  });

  server.tool('github_get_branch_state', 'Lecture bornée de l’état d’une branche GitHub et de son SHA exact.', {
    ...repoSchema,
    branch: RefSchema
  }, async ({ organization, repository, branch }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const safeBranch = assertSafeRef(branch);
    return respond(branchState(await get(scoped, `${endpointRepo(org, repository)}/branches/${encodeURIComponent(safeBranch)}`)));
  });

  server.tool('github_get_commit_state', 'Lecture bornée d’un commit GitHub.', {
    ...repoSchema,
    ref: RefSchema
  }, async ({ organization, repository, ref }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const safeRef = assertSafeRef(ref);
    return respond(commitState(await get(scoped, `${endpointRepo(org, repository)}/commits/${encodeURIComponent(safeRef)}`)));
  });

  server.tool('github_compare_refs', 'Compare en lecture deux références GitHub et retourne les écarts sans patch brut.', {
    ...repoSchema,
    base: RefSchema,
    head: RefSchema
  }, async ({ organization, repository, base, head }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const safeBase = assertSafeRef(base);
    const safeHead = assertSafeRef(head);
    return respond(compareState(await get(scoped, `${endpointRepo(org, repository)}/compare/${encodeURIComponent(safeBase)}...${encodeURIComponent(safeHead)}`)));
  });

  server.tool('github_get_pull_request_state', 'Lecture bornée de l’état d’une pull request GitHub.', {
    ...repoSchema,
    pullRequestNumber: PullRequestSchema
  }, async ({ organization, repository, pullRequestNumber }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    return respond(pullRequestState(await get(scoped, `${endpointRepo(org, repository)}/pulls/${pullRequestNumber}`)));
  });

  server.tool('github_get_pull_request_reviews', 'Retourne en lecture les reviews d’une pull request sans corps libre.', {
    ...repoSchema,
    pullRequestNumber: PullRequestSchema
  }, async ({ organization, repository, pullRequestNumber }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const raw = await get(scoped, `${endpointRepo(org, repository)}/pulls/${pullRequestNumber}/reviews?per_page=100`);
    return respond(listProjection(raw, (entry) => {
      const r = object(entry);
      return {
        id: number(r?.id),
        user: actor(r?.user),
        state: string(r?.state),
        commitId: string(r?.commit_id),
        submittedAt: string(r?.submitted_at)
      };
    }));
  });

  server.tool('github_get_commit_checks', 'Retourne en lecture les check-runs bornés d’un commit.', {
    ...repoSchema,
    ref: RefSchema
  }, async ({ organization, repository, ref }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const safeRef = assertSafeRef(ref);
    const raw = object(await get(scoped, `${endpointRepo(org, repository)}/commits/${encodeURIComponent(safeRef)}/check-runs?per_page=100`));
    const checks = array(raw?.check_runs).slice(0, 200).map((entry) => {
      const c = object(entry);
      return {
        id: number(c?.id),
        name: string(c?.name),
        status: string(c?.status),
        conclusion: string(c?.conclusion),
        detailsUrl: string(c?.details_url),
        startedAt: string(c?.started_at),
        completedAt: string(c?.completed_at)
      };
    });
    return respond({ totalCount: number(raw?.total_count), checks });
  });

  server.tool('github_get_commits', 'Retourne un historique de commits borné avec pagination interne explicite.', {
    ...repoSchema,
    ref: RefSchema.optional(),
    limit: CommitReadLimitSchema
  }, async ({ organization, repository, ref, limit }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const safeRef = ref ? assertSafeRef(ref) : null;
    const requestedLimit = limit ?? 100;
    const commits: ReturnType<typeof commitState>[] = [];
    let page = 1;
    let pagesFetched = 0;
    let truncated = false;

    while (commits.length < requestedLimit && page <= 3) {
      const params = new URLSearchParams({
        per_page: '100',
        page: String(page)
      });
      if (safeRef) params.set('sha', safeRef);
      const raw = await get(
        scoped,
        `${endpointRepo(org, repository)}/commits?${params.toString()}`
      );
      if (!Array.isArray(raw)) throw new Error('GITHUB_CONTROL_RESPONSE_INVALID');
      pagesFetched += 1;
      const projected = raw.map(commitState);
      const remaining = requestedLimit - commits.length;
      commits.push(...projected.slice(0, remaining));

      if (projected.length > remaining) {
        truncated = true;
        break;
      }
      if (raw.length < 100) {
        truncated = false;
        break;
      }
      if (commits.length >= requestedLimit) {
        truncated = true;
        break;
      }
      page += 1;
    }

    return respond({
      ref: safeRef,
      limit: requestedLimit,
      pagesFetched,
      returnedCount: commits.length,
      truncated,
      commits
    });
  });

  server.tool('github_get_tree', 'Retourne un arbre GitHub borné sans développer le contenu des blobs.', {
    ...repoSchema,
    ref: RefSchema,
    recursive: z.boolean().optional(),
    limit: TreeReadLimitSchema
  }, async ({ organization, repository, ref, recursive, limit }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const safeRef = assertSafeRef(ref);
    const requestedLimit = limit ?? 300;
    const commitRaw = object(await get(
      scoped,
      `${endpointRepo(org, repository)}/commits/${encodeURIComponent(safeRef)}`
    ));
    const commitSha = string(commitRaw?.sha);
    const commitObject = object(commitRaw?.commit);
    const treeObject = object(commitObject?.tree);
    const treeSha = string(treeObject?.sha);
    if (!commitSha || !treeSha) throw new Error('GITHUB_CONTROL_RESPONSE_INVALID');

    const isRecursive = recursive === true;
    const treeRaw = object(await get(
      scoped,
      `${endpointRepo(org, repository)}/git/trees/${encodeURIComponent(treeSha)}${isRecursive ? '?recursive=1' : ''}`
    ));
    if (!treeRaw || !Array.isArray(treeRaw.tree)) {
      throw new Error('GITHUB_CONTROL_RESPONSE_INVALID');
    }
    const rawEntries = treeRaw.tree;
    const upstreamTruncated = treeRaw.truncated === true;
    const localTruncated = rawEntries.length > requestedLimit;
    const entries = rawEntries.slice(0, requestedLimit).map((entry) => {
      const item = object(entry);
      return {
        path: string(item?.path),
        mode: string(item?.mode),
        type: string(item?.type),
        sha: string(item?.sha),
        size: number(item?.size)
      };
    });

    return respond({
      ref: safeRef,
      commitSha,
      treeSha,
      recursive: isRecursive,
      limit: requestedLimit,
      returnedCount: entries.length,
      upstreamTruncated,
      localTruncated,
      truncated: upstreamTruncated || localTruncated,
      entries
    });
  });

  server.tool('github_get_required_checks', 'Résout les required checks actifs pour une branche et les lie à son HEAD exact.', {
    ...repoSchema,
    branch: RefSchema
  }, async ({ organization, repository, branch }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const safeBranch = assertSafeRef(branch);
    const repoEndpoint = endpointRepo(org, repository);

    const repositoryRaw = object(await get(scoped, repoEndpoint));
    const defaultBranch = string(repositoryRaw?.default_branch);
    if (!defaultBranch) throw new Error('GITHUB_CONTROL_RESPONSE_INVALID');

    const branchRaw = branchState(await get(
      scoped,
      `${repoEndpoint}/branches/${encodeURIComponent(safeBranch)}`
    ));
    const headSha = branchRaw.commitSha;
    if (!headSha) throw new Error('GITHUB_CONTROL_RESPONSE_INVALID');

    const summaries = parseRulesetSummaries(await get(
      scoped,
      `${repoEndpoint}/rulesets?includes_parents=true&per_page=100`
    ));
    if (!summaries) throw new Error('GITHUB_CONTROL_RESPONSE_INVALID');
    const activeSummaries = summaries.filter((summary) => summary.enforcement === 'active');
    const parsedRulesets: ParsedRuleset[] = [];
    for (const summary of activeSummaries) {
      const detail = await get(scoped, `${repoEndpoint}/rulesets/${summary.id}`);
      const parsed = parseRulesetDetail(
        detail,
        summary,
        `refs/heads/${safeBranch}`,
        `refs/heads/${defaultBranch}`
      );
      if (!parsed) throw new Error('GITHUB_CONTROL_RESPONSE_INVALID');
      parsedRulesets.push(parsed);
    }
    const ruleset = aggregateRulesets(parsedRulesets);

    const parsedChecks = parseChecks(await get(
      scoped,
      `${repoEndpoint}/commits/${encodeURIComponent(headSha)}/check-runs?per_page=100`
    ), headSha);
    if (!parsedChecks) throw new Error('GITHUB_CONTROL_RESPONSE_INVALID');
    const checks = applyRequiredChecks(
      parsedChecks.summary,
      parsedChecks.runs,
      ruleset.requiredStatusChecks
    );

    return respond({
      branch: safeBranch,
      headSha,
      defaultBranch,
      ruleset,
      checks
    });
  });

  server.tool('github_get_workflow_runs', 'Retourne en lecture les exécutions GitHub Actions d’un repository, filtrables par SHA.', {
    ...repoSchema,
    headSha: z.string().length(40).regex(/^[0-9a-fA-F]{40}$/).optional()
  }, async ({ organization, repository, headSha }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const suffix = headSha ? `?per_page=100&head_sha=${headSha.toLowerCase()}` : '?per_page=100';
    const raw = object(await get(scoped, `${endpointRepo(org, repository)}/actions/runs${suffix}`));
    const runs = array(raw?.workflow_runs).slice(0, 200).map((entry) => {
      const w = object(entry);
      return {
        id: number(w?.id),
        name: string(w?.name),
        event: string(w?.event),
        status: string(w?.status),
        conclusion: string(w?.conclusion),
        headBranch: string(w?.head_branch),
        headSha: string(w?.head_sha),
        runNumber: number(w?.run_number),
        htmlUrl: string(w?.html_url),
        createdAt: string(w?.created_at),
        updatedAt: string(w?.updated_at)
      };
    });
    return respond({ totalCount: number(raw?.total_count), runs });
  });

  server.tool('github_get_rulesets', 'Retourne en lecture les rulesets du repository sans mutation.', repoSchema, async ({ organization, repository }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const raw = await get(scoped, `${endpointRepo(org, repository)}/rulesets?includes_parents=true&per_page=100`);
    return respond(listProjection(raw, (entry) => {
      const r = object(entry);
      return {
        id: number(r?.id),
        name: string(r?.name),
        target: string(r?.target),
        sourceType: string(r?.source_type),
        source: string(r?.source),
        enforcement: string(r?.enforcement),
        createdAt: string(r?.created_at),
        updatedAt: string(r?.updated_at)
      };
    }));
  });

  server.tool('github_get_ruleset_detail', 'Returns a single ruleset with its conditions and rules.', {
    ...repoSchema,
    rulesetId: z.number().int().min(1).describe('Ruleset ID')
  }, async ({ organization, repository, rulesetId }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const raw = object(await get(scoped, `${endpointRepo(org, repository)}/rulesets/${rulesetId}`));
    return respond({
      id: number(raw?.id),
      name: string(raw?.name),
      target: string(raw?.target),
      sourceType: string(raw?.source_type),
      source: string(raw?.source),
      enforcement: string(raw?.enforcement),
      conditions: raw?.conditions ?? null,
      rules: array(raw?.rules).slice(0, 50).map((rule) => {
        const r = object(rule);
        return { type: string(r?.type), parameters: r?.parameters ?? null };
      }),
      createdAt: string(raw?.created_at),
      updatedAt: string(raw?.updated_at)
    });
  });

  server.tool('github_get_webhooks', 'Retourne en lecture les webhooks du repository sans config secrète.', repoSchema, async ({ organization, repository }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const raw = await get(scoped, `${endpointRepo(org, repository)}/hooks?per_page=100`);
    return respond(listProjection(raw, (entry) => {
      const h = object(entry);
      return {
        id: number(h?.id),
        type: string(h?.type),
        name: string(h?.name),
        active: boolean(h?.active),
        events: array(h?.events).filter((event) => typeof event === 'string'),
        updatedAt: string(h?.updated_at)
      };
    }));
  });

  server.tool('github_get_webhook_detail', 'Returns a single webhook configuration without its secret.', {
    organization: OrganizationSchema,
    repository: RepositorySchema,
    hookId: z.number().int().min(1)
  }, async ({ organization, repository, hookId }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const raw = object(await get(scoped, `${endpointRepo(org, repository)}/hooks/${hookId}`));
    const config = object(raw?.config);
    return respond({
      id: number(raw?.id),
      type: string(raw?.type),
      name: string(raw?.name),
      active: boolean(raw?.active),
      events: array(raw?.events).filter((e) => typeof e === 'string'),
      config: config ? {
        url: string(config.url),
        contentType: string(config.content_type),
        insecureSsl: string(config.insecure_ssl)
      } : null,
      updatedAt: string(raw?.updated_at),
      createdAt: string(raw?.created_at),
      lastResponse: (() => {
        const lr = object(raw?.last_response);
        return lr ? { code: number(lr.code), status: string(lr.status), message: string(lr.message) } : null;
      })()
    });
  });

  server.tool('github_get_webhook_deliveries', 'Returns recent deliveries for a webhook, bounded to 50.', {
    organization: OrganizationSchema,
    repository: RepositorySchema,
    hookId: z.number().int().min(1)
  }, async ({ organization, repository, hookId }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const raw = await get(scoped, `${endpointRepo(org, repository)}/hooks/${hookId}/deliveries?per_page=50`);
    return respond(listProjection(raw, (entry) => {
      const d = object(entry);
      return {
        id: number(d?.id),
        guid: string(d?.guid),
        deliveredAt: string(d?.delivered_at),
        redelivery: boolean(d?.redelivery),
        duration: number(d?.duration),
        status: string(d?.status),
        statusCode: number(d?.status_code),
        event: string(d?.event),
        action: string(d?.action)
      };
    }));
  });

  server.tool('github_get_releases', 'Retourne en lecture les releases du repository sans assets binaires.', repoSchema, async ({ organization, repository }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const raw = await get(scoped, `${endpointRepo(org, repository)}/releases?per_page=100`);
    return respond(listProjection(raw, (entry) => {
      const r = object(entry);
      return {
        id: number(r?.id),
        tagName: string(r?.tag_name),
        targetCommitish: string(r?.target_commitish),
        name: string(r?.name),
        draft: boolean(r?.draft),
        prerelease: boolean(r?.prerelease),
        publishedAt: string(r?.published_at),
        htmlUrl: string(r?.html_url)
      };
    }));
  });

  server.tool('github_get_release_detail', 'Returns full detail of a single release with assets.', {
    ...repoSchema,
    releaseId: z.number().int().min(1).describe('Release ID')
  }, async ({ organization, repository, releaseId }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const raw = object(await get(scoped, `${endpointRepo(org, repository)}/releases/${releaseId}`));
    return respond({
      id: number(raw?.id),
      tagName: string(raw?.tag_name),
      targetCommitish: string(raw?.target_commitish),
      name: string(raw?.name),
      body: (string(raw?.body) ?? '').slice(0, 16384),
      draft: boolean(raw?.draft),
      prerelease: boolean(raw?.prerelease),
      publishedAt: string(raw?.published_at),
      htmlUrl: string(raw?.html_url),
      author: string(object(raw?.author)?.login),
      assets: array(raw?.assets).slice(0, 50).map((asset) => {
        const a = object(asset);
        return {
          name: string(a?.name),
          size: number(a?.size),
          downloadCount: number(a?.download_count),
          contentType: string(a?.content_type),
          createdAt: string(a?.created_at)
        };
      })
    });
  });

  server.tool('github_get_deployments', 'Retourne en lecture les deployments du repository.', repoSchema, async ({ organization, repository }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const raw = await get(scoped, `${endpointRepo(org, repository)}/deployments?per_page=100`);
    return respond(listProjection(raw, (entry) => {
      const d = object(entry);
      return {
        id: number(d?.id),
        sha: string(d?.sha),
        ref: string(d?.ref),
        environment: string(d?.environment),
        transientEnvironment: boolean(d?.transient_environment),
        productionEnvironment: boolean(d?.production_environment),
        createdAt: string(d?.created_at),
        updatedAt: string(d?.updated_at)
      };
    }));
  });

  server.tool('github_get_environments', 'Retourne en lecture les environments configurees du repository sans secrets.', repoSchema, async ({ organization, repository }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const raw = await get(scoped, `${endpointRepo(org, repository)}/environments?per_page=100`);
    const data = object(raw);
    const environments = Array.isArray(data?.environments) ? data.environments : [];
    return respond(environments.slice(0, 100).map((entry: unknown) => {
      const e = object(entry);
      return {
        id: number(e?.id),
        name: string(e?.name),
        htmlUrl: string(e?.html_url),
        createdAt: string(e?.created_at),
        updatedAt: string(e?.updated_at),
        protectionRulesCount: Array.isArray(e?.protection_rules) ? e.protection_rules.length : 0,
        deploymentBranchPolicy: e?.deployment_branch_policy ?? null
      };
    }));
  });

  server.tool('github_get_environment_variables', 'Retourne les noms des variables d\'un environment sans exposer leurs valeurs.', {
    ...repoSchema,
    environmentName: z.string().min(1).max(200)
  }, async ({ organization, repository, environmentName }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const safeName = encodeURIComponent(environmentName);
    const raw = await get(scoped, `${endpointRepo(org, repository)}/environments/${safeName}/variables?per_page=100`);
    const data = object(raw);
    const variables = Array.isArray(data?.variables) ? data.variables : [];
    return respond(variables.slice(0, 100).map((entry: unknown) => {
      const v = object(entry);
      return {
        name: string(v?.name),
        createdAt: string(v?.created_at),
        updatedAt: string(v?.updated_at)
      };
    }));
  });

  server.tool('github_get_environment_secrets_names', 'Retourne les noms des secrets d\'un environment sans exposer leurs valeurs.', {
    ...repoSchema,
    environmentName: z.string().min(1).max(200)
  }, async ({ organization, repository, environmentName }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const safeName = encodeURIComponent(environmentName);
    const raw = await get(scoped, `${endpointRepo(org, repository)}/environments/${safeName}/secrets?per_page=100`);
    const data = object(raw);
    const secrets = Array.isArray(data?.secrets) ? data.secrets : [];
    return respond({
      secretsExposed: false,
      names: secrets.slice(0, 100).map((entry: unknown) => {
        const s = object(entry);
        return {
          name: string(s?.name),
          createdAt: string(s?.created_at),
          updatedAt: string(s?.updated_at)
        };
      })
    });
  });

  server.tool('github_get_repository_variables', 'Retourne les noms des variables de repository sans exposer leurs valeurs.', repoSchema, async ({ organization, repository }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const raw = await get(scoped, `${endpointRepo(org, repository)}/actions/variables?per_page=100`);
    const data = object(raw);
    const variables = Array.isArray(data?.variables) ? data.variables : [];
    return respond(variables.slice(0, 100).map((entry: unknown) => {
      const v = object(entry);
      return {
        name: string(v?.name),
        createdAt: string(v?.created_at),
        updatedAt: string(v?.updated_at)
      };
    }));
  });

  server.tool('github_get_repository_secrets_names', 'Retourne les noms des secrets de repository sans exposer leurs valeurs.', repoSchema, async ({ organization, repository }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const raw = await get(scoped, `${endpointRepo(org, repository)}/actions/secrets?per_page=100`);
    const data = object(raw);
    const secrets = Array.isArray(data?.secrets) ? data.secrets : [];
    return respond({
      secretsExposed: false,
      names: secrets.slice(0, 100).map((entry: unknown) => {
        const s = object(entry);
        return {
          name: string(s?.name),
          createdAt: string(s?.created_at),
          updatedAt: string(s?.updated_at)
        };
      })
    });
  });

  server.tool('github_get_workflow_run_detail', 'Returns the detail of a single workflow run including its jobs and steps.', {
    ...repoSchema,
    runId: z.number().int().min(1).describe('Workflow run ID')
  }, async ({ organization, repository, runId }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const repo = endpointRepo(org, repository);
    const runRaw = object(await get(scoped, `${repo}/actions/runs/${runId}`));
    const jobsRaw = object(await get(scoped, `${repo}/actions/runs/${runId}/jobs?per_page=100`));
    const jobs = array(jobsRaw?.jobs).slice(0, 100).map((entry) => {
      const j = object(entry);
      const steps = array(j?.steps).slice(0, 50).map((step) => {
        const s = object(step);
        return {
          name: string(s?.name),
          status: string(s?.status),
          conclusion: string(s?.conclusion),
          number: number(s?.number),
          startedAt: string(s?.started_at),
          completedAt: string(s?.completed_at)
        };
      });
      return {
        id: number(j?.id),
        name: string(j?.name),
        status: string(j?.status),
        conclusion: string(j?.conclusion),
        startedAt: string(j?.started_at),
        completedAt: string(j?.completed_at),
        steps
      };
    });
    return respond({
      id: number(runRaw?.id),
      name: string(runRaw?.name),
      event: string(runRaw?.event),
      status: string(runRaw?.status),
      conclusion: string(runRaw?.conclusion),
      headBranch: string(runRaw?.head_branch),
      headSha: string(runRaw?.head_sha),
      runNumber: number(runRaw?.run_number),
      htmlUrl: string(runRaw?.html_url),
      createdAt: string(runRaw?.created_at),
      updatedAt: string(runRaw?.updated_at),
      jobs
    });
  });

  server.tool('github_get_job_logs', 'Returns the steps and their status for a workflow job. For logs content, use run detail steps.', {
    ...repoSchema,
    jobId: z.number().int().min(1).describe('Job ID from workflow run detail')
  }, async ({ organization, repository, jobId }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const raw = object(await get(scoped, `${endpointRepo(org, repository)}/actions/jobs/${jobId}`));
    const steps = array(raw?.steps).slice(0, 100).map((step) => {
      const s = object(step);
      return {
        name: string(s?.name),
        status: string(s?.status),
        conclusion: string(s?.conclusion),
        number: number(s?.number),
        startedAt: string(s?.started_at),
        completedAt: string(s?.completed_at)
      };
    });
    return respond({
      jobId: number(raw?.id),
      name: string(raw?.name),
      status: string(raw?.status),
      conclusion: string(raw?.conclusion),
      startedAt: string(raw?.started_at),
      completedAt: string(raw?.completed_at),
      steps
    });
  });

  server.tool('github_get_branch_protection', 'Returns branch protection rules for a branch. Read-only.', {
    ...repoSchema,
    branch: RefSchema.describe('Branch name')
  }, async ({ organization, repository, branch }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const raw = await get(scoped, `${endpointRepo(org, repository)}/branches/${encodeURIComponent(branch)}/protection`);
    const p = object(raw);
    return respond({
      branch,
      requiredStatusChecks: object(p?.required_status_checks) ?? null,
      enforceAdmins: object(p?.enforce_admins) ?? null,
      requiredPullRequestReviews: (() => {
        const r = object(p?.required_pull_request_reviews);
        if (!r) return null;
        return {
          requiredApprovingReviewCount: number(r?.required_approving_review_count),
          dismissStaleReviews: boolean(r?.dismiss_stale_reviews),
          requireCodeOwnerReviews: boolean(r?.require_code_owner_reviews)
        };
      })(),
      requiredLinearHistory: object(p?.required_linear_history) ?? null,
      allowForcePushes: object(p?.allow_force_pushes) ?? null,
      allowDeletions: object(p?.allow_deletions) ?? null
    });
  });

  server.tool('github_get_repository_topics', 'Returns the topics of a repository.', repoSchema, async ({ organization, repository }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const raw = object(await get(scoped, `${endpointRepo(org, repository)}/topics`));
    return respond({
      names: Array.isArray(raw?.names) ? raw.names.filter((n: unknown) => typeof n === 'string').slice(0, 50) : []
    });
  });

  server.tool('github_get_issues', 'Returns bounded issue list for a repository. Read-only.', {
    ...repoSchema,
    state: z.enum(['open', 'closed', 'all']).default('open').describe('Issue state filter'),
    perPage: z.number().int().min(1).max(100).default(30).optional()
  }, async ({ organization, repository, state, perPage }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const limit = perPage ?? 30;
    const raw = await get(scoped, `${endpointRepo(org, repository)}/issues?state=${state}&per_page=${limit}&sort=updated&direction=desc`);
    return respond(listProjection(raw, (entry) => {
      const i = object(entry);
      return {
        number: number(i?.number),
        title: string(i?.title),
        state: string(i?.state),
        user: string(object(i?.user)?.login),
        labels: array(i?.labels).map((l) => string(object(l)?.name)).filter(Boolean),
        createdAt: string(i?.created_at),
        updatedAt: string(i?.updated_at),
        pullRequest: i?.pull_request != null
      };
    }));
  });

  server.tool('github_get_issue_detail', 'Returns full detail of a single issue including body and assignees.', {
    ...repoSchema,
    issueNumber: z.number().int().min(1).describe('Issue number')
  }, async ({ organization, repository, issueNumber }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const raw = object(await get(scoped, `${endpointRepo(org, repository)}/issues/${issueNumber}`));
    return respond({
      number: number(raw?.number),
      title: string(raw?.title),
      state: string(raw?.state),
      body: (string(raw?.body) ?? '').slice(0, 32768),
      user: string(object(raw?.user)?.login),
      assignees: array(raw?.assignees).map((a) => string(object(a)?.login)).filter(Boolean),
      labels: array(raw?.labels).map((l) => string(object(l)?.name)).filter(Boolean),
      milestone: raw?.milestone ? string(object(raw.milestone)?.title) : null,
      createdAt: string(raw?.created_at),
      updatedAt: string(raw?.updated_at),
      closedAt: raw?.closed_at ? string(raw.closed_at) : null,
      comments: number(raw?.comments),
      pullRequest: raw?.pull_request != null
    });
  });

  server.tool('github_get_issue_comments', 'Returns comments on an issue or pull request, bounded to 100.', {
    ...repoSchema,
    issueNumber: z.number().int().min(1)
  }, async ({ organization, repository, issueNumber }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const raw = await get(scoped, `${endpointRepo(org, repository)}/issues/${issueNumber}/comments?per_page=100`);
    return respond(listProjection(raw, (entry) => {
      const c = object(entry);
      return {
        id: number(c?.id),
        user: actor(c?.user),
        body: (string(c?.body) ?? '').slice(0, 8192),
        createdAt: string(c?.created_at),
        updatedAt: string(c?.updated_at)
      };
    }));
  });

  server.tool('github_get_pull_request_files', 'Returns the list of files changed in a pull request, bounded to 300.', {
    ...repoSchema,
    pullRequestNumber: PullRequestSchema
  }, async ({ organization, repository, pullRequestNumber }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const raw = await get(scoped, `${endpointRepo(org, repository)}/pulls/${pullRequestNumber}/files?per_page=100`);
    return respond(listProjection(raw, (entry) => {
      const f = object(entry);
      return {
        sha: string(f?.sha),
        filename: string(f?.filename),
        status: string(f?.status),
        additions: number(f?.additions),
        deletions: number(f?.deletions),
        changes: number(f?.changes)
      };
    }));
  });

  server.tool('github_get_teams', 'Returns the teams in the configured organization, bounded to 100.', {
    organization: OrganizationSchema.optional()
  }, async ({ organization }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization ?? dependencies.configuredOrg, null, extra, true);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const raw = await get(scoped, `/orgs/${encodeURIComponent(org)}/teams?per_page=100`);
    return respond(listProjection(raw, (entry) => {
      const t = object(entry);
      return {
        id: number(t?.id),
        name: string(t?.name),
        slug: string(t?.slug),
        description: (string(t?.description) ?? '').slice(0, 500),
        privacy: string(t?.privacy),
        permission: string(t?.permission),
        membersCount: number(t?.members_count),
        reposCount: number(t?.repos_count)
      };
    }));
  });

  server.tool('github_get_labels', 'Returns the labels of a repository. Read-only.', repoSchema, async ({ organization, repository }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const raw = await get(scoped, `${endpointRepo(org, repository)}/labels?per_page=100`);
    return respond(listProjection(raw, (entry) => {
      const l = object(entry);
      return {
        id: number(l?.id),
        name: string(l?.name),
        color: string(l?.color),
        description: (string(l?.description) ?? '').slice(0, 500),
        isDefault: boolean(l?.default)
      };
    }));
  });

  server.tool('github_get_milestones', 'Returns the milestones of a repository. Read-only.', {
    ...repoSchema,
    state: z.enum(['open', 'closed', 'all']).default('open')
  }, async ({ organization, repository, state }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const raw = await get(scoped, `${endpointRepo(org, repository)}/milestones?state=${state}&per_page=100&sort=due_on&direction=asc`);
    return respond(listProjection(raw, (entry) => {
      const m = object(entry);
      return {
        number: number(m?.number),
        title: string(m?.title),
        state: string(m?.state),
        description: (string(m?.description) ?? '').slice(0, 2000),
        openIssues: number(m?.open_issues),
        closedIssues: number(m?.closed_issues),
        dueOn: m?.due_on ? string(m.due_on) : null,
        createdAt: string(m?.created_at),
        updatedAt: string(m?.updated_at),
        closedAt: m?.closed_at ? string(m.closed_at) : null
      };
    }));
  });

  server.tool('github_get_collaborators', 'Returns repository collaborators with their permission levels. Read-only.', repoSchema, async ({ organization, repository }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization, repository, extra);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const raw = await get(scoped, `${endpointRepo(org, repository)}/collaborators?per_page=100`);
    return respond(listProjection(raw, (entry) => {
      const c = object(entry);
      const perms = object(c?.permissions);
      return {
        login: string(c?.login),
        id: number(c?.id),
        type: string(c?.type),
        siteAdmin: boolean(c?.site_admin),
        permissions: perms ? {
          admin: boolean(perms.admin),
          maintain: boolean(perms.maintain),
          push: boolean(perms.push),
          triage: boolean(perms.triage),
          pull: boolean(perms.pull)
        } : null
      };
    }));
  });

  server.tool('github_get_organization_state', 'Returns the organization profile and key settings. Read-only.', {
    organization: OrganizationSchema.optional()
  }, async ({ organization }, extra) => {
    const target = await bindGithubControlTarget(dependencies, organization ?? dependencies.configuredOrg, null, extra, true);
    const org = target.owner;
    const scoped = { ...dependencies, request: target.request };
    const raw = object(await get(scoped, `/orgs/${encodeURIComponent(org)}`));
    return respond({
      login: string(raw?.login),
      name: string(raw?.name),
      description: (string(raw?.description) ?? '').slice(0, 4096),
      blog: string(raw?.blog),
      company: string(raw?.company),
      location: string(raw?.location),
      email: string(raw?.email),
      isVerified: boolean(raw?.is_verified),
      hasOrganizationProjects: boolean(raw?.has_organization_projects),
      hasRepositoryProjects: boolean(raw?.has_repository_projects),
      publicRepos: number(raw?.public_repos),
      totalPrivateRepos: number(raw?.total_private_repos),
      ownedPrivateRepos: number(raw?.owned_private_repos),
      defaultRepositoryPermission: string(raw?.default_repository_permission),
      membersCanCreateRepositories: boolean(raw?.members_can_create_repositories),
      twoFactorRequirementEnabled: boolean(raw?.two_factor_requirement_enabled),
      plan: (() => {
        const p = object(raw?.plan);
        if (!p) return null;
        return { name: string(p?.name), seats: number(p?.seats), filledSeats: number(p?.filled_seats) };
      })(),
      createdAt: string(raw?.created_at),
      updatedAt: string(raw?.updated_at)
    });
  });
}
