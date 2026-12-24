export type CapabilityGroupId =
  | 'github.control-plane.repository-branch'
  | 'github.control-plane.commit-file'
  | 'github.control-plane.pr-review'
  | 'github.control-plane.actions'
  | 'github.control-plane.rulesets'
  | 'github.control-plane.webhooks'
  | 'github.control-plane.env-vars-secrets'
  | 'github.control-plane.releases-deployments'
  | 'github.control-plane.issues-projects'
  | 'github.control-plane.org'
  | 'iam.capability'
  | 'mcp.lifecycle'
  | 'mcp.governance'
  | 'infrastructure.s1'
  | 'infrastructure.s2'
  | 'uncategorized';

export type CapabilityGroup = {
  id: CapabilityGroupId;
  title: string;
  scope: 'read' | 'write' | 'mixed';
  toolCount: number;
};

const TOOL_GROUP_REGISTRY: ReadonlyMap<string, CapabilityGroupId> = new Map([
  ['github_get_repository_state', 'github.control-plane.repository-branch'],
  ['github_get_branch_state', 'github.control-plane.repository-branch'],
  ['github_create_branch', 'github.control-plane.repository-branch'],
  ['github_create_private_repository', 'github.control-plane.repository-branch'],

  ['github_get_commit_state', 'github.control-plane.commit-file'],
  ['github_get_commits', 'github.control-plane.commit-file'],
  ['github_get_tree', 'github.control-plane.commit-file'],
  ['github_compare_refs', 'github.control-plane.commit-file'],
  ['github_create_commit', 'github.control-plane.commit-file'],
  ['github_create_or_update_file', 'github.control-plane.commit-file'],

  ['github_get_pull_request_state', 'github.control-plane.pr-review'],
  ['github_get_pull_request_reviews', 'github.control-plane.pr-review'],
  ['github_get_review_threads', 'github.control-plane.pr-review'],
  ['github_create_pull_request', 'github.control-plane.pr-review'],
  ['github_mark_pr_ready', 'github.control-plane.pr-review'],
  ['github_merge_pull_request', 'github.control-plane.pr-review'],
  ['github_reply_review_thread', 'github.control-plane.pr-review'],
  ['github_resolve_review_thread', 'github.control-plane.pr-review'],
  ['github_request_reviewers', 'github.control-plane.pr-review'],
  ['github_update_pr_metadata', 'github.control-plane.pr-review'],
  ['github_pr_authorization_diagnostic', 'github.control-plane.pr-review'],

  ['github_get_commit_checks', 'github.control-plane.actions'],
  ['github_get_required_checks', 'github.control-plane.actions'],
  ['github_get_workflow_runs', 'github.control-plane.actions'],

  ['github_get_rulesets', 'github.control-plane.rulesets'],

  ['github_get_webhooks', 'github.control-plane.webhooks'],

  ['github_get_releases', 'github.control-plane.releases-deployments'],
  ['github_get_deployments', 'github.control-plane.releases-deployments'],

  ['github_get_environments', 'github.control-plane.env-vars-secrets'],
  ['github_get_environment_variables', 'github.control-plane.env-vars-secrets'],
  ['github_get_environment_secrets_names', 'github.control-plane.env-vars-secrets'],
  ['github_get_repository_variables', 'github.control-plane.env-vars-secrets'],
  ['github_get_repository_secrets_names', 'github.control-plane.env-vars-secrets'],

  ['mcp_ggcc_get_group_coverage', 'mcp.governance'],
  ['mcp_ggcc_get_full_coverage', 'mcp.governance'],

  ['github_project_v2_inventory', 'github.control-plane.issues-projects'],
  ['github_project_v2_workflow_catalogue', 'github.control-plane.issues-projects'],
  ['github_project_v2_workflow_preflight', 'github.control-plane.issues-projects'],
  ['github_project_v2_workflow_run_readonly', 'github.control-plane.issues-projects'],
  ['github_project_access_preflight', 'github.control-plane.issues-projects'],

  ['github_org_inventory', 'github.control-plane.org'],
  ['github_account_inventory', 'github.control-plane.org'],
  ['github_durable_accounts_inventory', 'github.control-plane.org'],
  ['github_durable_accounts_status', 'github.control-plane.org'],
  ['github_registry_v2_dry_run', 'github.control-plane.org'],

  ['mcp_iam_get_capability_state', 'iam.capability'],
  ['mcp_iam_get_credential_inventory', 'iam.capability'],
  ['mcp_iam_get_identity_resolution_state', 'iam.capability'],
]);

const GROUP_TITLES: ReadonlyMap<CapabilityGroupId, string> = new Map([
  ['github.control-plane.repository-branch', 'GitHub Repository / Branch'],
  ['github.control-plane.commit-file', 'GitHub Commit / File / Tree'],
  ['github.control-plane.pr-review', 'GitHub PR / Review'],
  ['github.control-plane.actions', 'GitHub Actions / Checks'],
  ['github.control-plane.rulesets', 'GitHub Rulesets / Protections'],
  ['github.control-plane.webhooks', 'GitHub Webhooks'],
  ['github.control-plane.env-vars-secrets', 'GitHub Environments / Variables / Secrets'],
  ['github.control-plane.releases-deployments', 'GitHub Releases / Deployments'],
  ['github.control-plane.issues-projects', 'GitHub Issues / Projects'],
  ['github.control-plane.org', 'GitHub Organization'],
  ['iam.capability', 'IAM Capabilities'],
  ['mcp.lifecycle', 'MCP Lifecycle'],
  ['mcp.governance', 'MCP Governance'],
  ['infrastructure.s1', 'Infrastructure S1'],
  ['infrastructure.s2', 'Infrastructure S2'],
  ['uncategorized', 'Uncategorized'],
]);

export function resolveCapabilityGroup(toolName: string): CapabilityGroupId {
  return TOOL_GROUP_REGISTRY.get(toolName) ?? 'uncategorized';
}

export function projectCapabilityGroups(
  toolNames: readonly string[]
): CapabilityGroup[] {
  const counts = new Map<CapabilityGroupId, number>();
  const scopes = new Map<CapabilityGroupId, Set<string>>();

  for (const name of toolNames) {
    const group = resolveCapabilityGroup(name);
    counts.set(group, (counts.get(group) ?? 0) + 1);
    if (!scopes.has(group)) scopes.set(group, new Set());
    const entry = TOOL_GROUP_REGISTRY.get(name);
    if (entry) {
      const isWrite = name.startsWith('github_create')
        || name.startsWith('github_merge')
        || name.startsWith('github_mark')
        || name.startsWith('github_reply')
        || name.startsWith('github_resolve')
        || name.startsWith('github_request')
        || name.startsWith('github_update');
      scopes.get(group)!.add(isWrite ? 'write' : 'read');
    }
  }

  const groups: CapabilityGroup[] = [];
  for (const [id, count] of counts) {
    const scopeSet = scopes.get(id);
    const scope: 'read' | 'write' | 'mixed' =
      scopeSet && scopeSet.has('read') && scopeSet.has('write') ? 'mixed'
        : scopeSet?.has('write') ? 'write'
        : 'read';
    groups.push({
      id,
      title: GROUP_TITLES.get(id) ?? id,
      scope,
      toolCount: count,
    });
  }

  return groups.sort((a, b) => a.id.localeCompare(b.id));
}
