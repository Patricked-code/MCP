/**
 * Private GitHub Projects must not be described to a caller without an
 * individual identity. The shared MCP credential also carries `mcp:read`, and
 * `readOnlyHint` is an annotation, not an access control. Identity is the one
 * already established by the gateway (`src/auth.ts`); nothing is granted here.
 */
export const PRIVATE_PROJECT_IDENTITY_REQUIRED = 'PRIVATE_PROJECT_IDENTITY_REQUIRED';

export function hasIndividualIdentity(extra: unknown): boolean {
  const auth = (extra as { authInfo?: { extra?: Record<string, unknown> } } | undefined)?.authInfo?.extra;
  return auth?.identityAssurance === 'oauth_subject' && typeof auth.governedPrincipalId === 'string'
    && /^oauth:./.test(auth.governedPrincipalId);
}

/** Public Projects stay listed; the withheld ones are counted, never described. */
export function withholdPrivateProjects<T extends {
  status: string; projects?: { public: boolean }[]; complete?: boolean; reasonCode?: string;
}>(page: T, extra: unknown): T & { privateProjectsWithheld?: number } {
  if (hasIndividualIdentity(extra) || !page.projects) return page;
  const projects = page.projects.filter(project => project.public === true);
  const withheld = page.projects.length - projects.length;
  if (withheld === 0) return page;
  return { ...page, projects, privateProjectsWithheld: withheld,
    ...(page.complete === undefined ? {} : { complete: false }),
    ...(page.status === 'SUCCESS_READ_ONLY'
      ? { status: 'PARTIAL', reasonCode: PRIVATE_PROJECT_IDENTITY_REQUIRED }
      : { reasonCode: page.reasonCode ?? PRIVATE_PROJECT_IDENTITY_REQUIRED }) };
}

/** Result to return instead of a single private Project, or null when it may be described. */
export function privateProjectRefusal(visibility: boolean | undefined, extra: unknown):
  { status: 'BLOCKED'; reasonCode: string; noMutation: true } | null {
  return visibility === false && !hasIndividualIdentity(extra)
    ? { status: 'BLOCKED', reasonCode: PRIVATE_PROJECT_IDENTITY_REQUIRED, noMutation: true } : null;
}
