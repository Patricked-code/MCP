import { loadGithubIdentityPolicy } from '../github/identityPolicy.js';
import { selectGithubIdentityBinding } from '../github/identityResolution.js';

/**
 * Who may be told what a private GitHub Project contains. The server reads it
 * with its own credential, so being an identified caller is not enough: the
 * existing IAM policy must bind that OAuth subject to the Project's owner
 * (`context.owner`) and to the GitHub account actually observed. Nothing is
 * granted here and no second registry exists. A binding covers an owner, not
 * one Project. `readOnlyHint` is an annotation, not an access control.
 */
export const PRIVATE_PROJECT_NOT_AUTHORIZED = 'PRIVATE_PROJECT_NOT_AUTHORIZED';

export type PrivateProjectsAdmission = (owner: string, authenticatedLogin: string | null | undefined, extra: unknown) => Promise<boolean>;

export function createPrivateProjectsAdmission(
  dependencies: { loadPolicy?: typeof loadGithubIdentityPolicy } = {}
): PrivateProjectsAdmission {
  return async (owner, authenticatedLogin, extra) => {
    const auth = (extra as { authInfo?: { extra?: Record<string, unknown> } } | undefined)?.authInfo?.extra;
    if (auth?.identityAssurance !== 'oauth_subject' || typeof auth.governedPrincipalId !== 'string'
      || !/^oauth:./.test(auth.governedPrincipalId) || !authenticatedLogin) return false;
    const { parse } = await (dependencies.loadPolicy ?? loadGithubIdentityPolicy)();
    const selection = selectGithubIdentityBinding({ oauthPrincipalId: auth.governedPrincipalId,
      ownerContext: owner, repositoryContext: null,
      policy: parse.ok ? parse.policy : null, policyValid: parse.ok });
    // A binding without `context.owner` is a legacy global one: never inferred as a Project scope.
    return selection.status === 'MATCHED'
      && selection.binding.context?.owner?.toLowerCase() === owner.toLowerCase()
      && selection.binding.expectedAuthenticatedLogin.toLowerCase() === authenticatedLogin.toLowerCase();
  };
}

export const admitPrivateProjects = createPrivateProjectsAdmission();

type ProjectsPage = {
  owner: string; status: string; projects?: { public: boolean }[]; authenticatedLogin?: string;
  complete?: boolean; reasonCode?: string; totalCount?: number; counted?: number | null; discovered?: number;
};

/** Public Projects stay listed. The result says some were withheld, not how many. */
export async function withholdPrivateProjects<T extends ProjectsPage>(
  page: T, extra: unknown, admit: PrivateProjectsAdmission
): Promise<Omit<T, 'totalCount' | 'counted'> & ProjectsPage & { privateProjectsWithheld?: true }> {
  const projects = page.projects?.filter(project => project.public === true) as T['projects'];
  if (!page.projects || !projects || projects.length === page.projects.length
    || await admit(page.owner, page.authenticatedLogin, extra)) return page;
  const { totalCount: _total, counted: _counted, ...rest } = page;
  return { ...rest, projects, privateProjectsWithheld: true,
    ...(page.discovered === undefined ? {} : { discovered: projects.length }),
    ...(page.complete === undefined ? {} : { complete: false }),
    ...(page.status === 'SUCCESS_READ_ONLY'
      ? { status: 'PARTIAL', reasonCode: PRIVATE_PROJECT_NOT_AUTHORIZED }
      : { reasonCode: page.reasonCode ?? PRIVATE_PROJECT_NOT_AUTHORIZED }) };
}

/** Result to return instead of a single private Project, or null when it may be described. */
export async function privateProjectRefusal(
  project: { owner: string; public: boolean | undefined; authenticatedLogin: string | null | undefined },
  extra: unknown, admit: PrivateProjectsAdmission
): Promise<{ status: 'BLOCKED'; reasonCode: string; noMutation: true } | null> {
  return project.public === false && !await admit(project.owner, project.authenticatedLogin, extra)
    ? { status: 'BLOCKED', reasonCode: PRIVATE_PROJECT_NOT_AUTHORIZED, noMutation: true } : null;
}
