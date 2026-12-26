import type { GitHubJsonRequestOptions, GitHubJsonResponse } from './connection.js';

export type GithubControlRequest = (endpoint: string, options?: GitHubJsonRequestOptions) => Promise<GitHubJsonResponse>;
export type GithubControlTarget = { owner: string; type: 'user' | 'organization'; request: GithubControlRequest };
export type GithubControlTargetResolver = (owner: string, repository: string | null, extra: unknown) => Promise<GithubControlTarget>;
export type GithubControlTargetDependencies = {
  configuredOrg: string;
  request: GithubControlRequest;
  resolveTarget?: GithubControlTargetResolver;
};

/** Resolve once per tool invocation; never mutate shared dependencies or retry with another credential. */
export async function bindGithubControlTarget(
  deps: GithubControlTargetDependencies, requestedOwner: string, repository: string | null,
  extra: unknown, organizationOnly = false
): Promise<GithubControlTarget> {
  const owner = requestedOwner.trim();
  if (!/^[A-Za-z0-9][A-Za-z0-9-]{0,38}$/.test(owner)) throw new Error('GITHUB_CONTROL_ORG_NOT_ALLOWED');
  if (repository !== null && (!/^[A-Za-z0-9_.-]{1,100}$/.test(repository) || repository === '.' || repository === '..')) {
    throw new Error('GITHUB_CONTROL_REPOSITORY_NOT_ALLOWED');
  }
  let target: GithubControlTarget;
  if (deps.resolveTarget) {
    target = await deps.resolveTarget(owner, repository, extra);
  } else {
    if (owner.toLowerCase() !== deps.configuredOrg.trim().toLowerCase()) throw new Error('GITHUB_CONTROL_ORG_NOT_ALLOWED');
    target = { owner, type: 'organization', request: deps.request };
  }
  if (target.owner.toLowerCase() !== owner.toLowerCase()) throw new Error('GITHUB_CONTROL_ORG_NOT_ALLOWED');
  if (organizationOnly && target.type !== 'organization') throw new Error('GITHUB_CONTROL_OWNER_TYPE_NOT_ALLOWED');
  return target;
}
