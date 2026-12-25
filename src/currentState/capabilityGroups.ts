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
  | 'git.sync'
  | 'git.branch-commit'
  | 'mcp.tracing'
  | 'mcp.retention'
  | 'mcp.domain-binding'
  | 'mcp.provisioning'
  | 'mcp.monitoring'
  | 'mcp.executor'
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
  ['github_get_branch_protection', 'github.control-plane.repository-branch'],
  ['github_get_repository_topics', 'github.control-plane.repository-branch'],
  ['github_delete_branch', 'github.control-plane.repository-branch'],

  ['github_get_commit_state', 'github.control-plane.commit-file'],
  ['github_get_commit_diff', 'github.control-plane.commit-file'],
  ['github_delete_file', 'github.control-plane.commit-file'],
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
  ['github_request_review', 'github.control-plane.pr-review'],
  ['github_create_review', 'github.control-plane.pr-review'],
  ['github_update_pr_metadata', 'github.control-plane.pr-review'],
  ['github_update_pull_request', 'github.control-plane.pr-review'],
  ['github_get_mergeability', 'github.control-plane.pr-review'],
  ['github_pr_authorization_diagnostic', 'github.control-plane.pr-review'],

  ['github_get_commit_checks', 'github.control-plane.actions'],
  ['github_get_required_checks', 'github.control-plane.actions'],
  ['github_get_workflow_runs', 'github.control-plane.actions'],
  ['github_get_workflow_run_detail', 'github.control-plane.actions'],
  ['github_get_job_logs', 'github.control-plane.actions'],
  ['github_dispatch_workflow', 'github.control-plane.actions'],

  ['github_get_rulesets', 'github.control-plane.rulesets'],
  ['github_get_ruleset_detail', 'github.control-plane.rulesets'],

  ['github_get_webhooks', 'github.control-plane.webhooks'],
  ['github_get_webhook_detail', 'github.control-plane.webhooks'],
  ['github_get_webhook_deliveries', 'github.control-plane.webhooks'],

  ['github_get_releases', 'github.control-plane.releases-deployments'],
  ['github_get_release_detail', 'github.control-plane.releases-deployments'],
  ['github_get_deployments', 'github.control-plane.releases-deployments'],
  ['github_create_deployment_status', 'github.control-plane.releases-deployments'],
  ['github_create_release', 'github.control-plane.releases-deployments'],
  ['github_remove_labels', 'github.control-plane.issues-projects'],
  ['github_lock_issue', 'github.control-plane.issues-projects'],
  ['github_set_topics', 'github.control-plane.repository-branch'],

  ['github_get_environments', 'github.control-plane.env-vars-secrets'],
  ['github_get_environment_variables', 'github.control-plane.env-vars-secrets'],
  ['github_get_environment_secrets_names', 'github.control-plane.env-vars-secrets'],
  ['github_get_repository_variables', 'github.control-plane.env-vars-secrets'],
  ['github_get_repository_secrets_names', 'github.control-plane.env-vars-secrets'],
  ['github_set_environment_variable', 'github.control-plane.env-vars-secrets'],
  ['github_set_repository_variable', 'github.control-plane.env-vars-secrets'],
  ['github_convert_pr_to_draft', 'github.control-plane.pr-review'],

  ['mcp_get_live_state', 'mcp.lifecycle'],
  ['mcp_get_current_state_inventory', 'mcp.lifecycle'],
  ['mcp_reconcile_live_state', 'mcp.lifecycle'],
  ['mcp_rejoin_continuity', 'mcp.lifecycle'],
  ['mcp_sync_from_github_s1', 'mcp.lifecycle'],
  ['mcp_reconcile_s1_to_main', 'mcp.lifecycle'],
  ['mcp_reconcile_s1_approved_registry_to_main', 'mcp.lifecycle'],
  ['mcp_bridge', 'mcp.lifecycle'],
  ['mcp_build_s1', 'mcp.lifecycle'],
  ['mcp_typecheck_s1', 'mcp.lifecycle'],
  ['mcp_container_logs_s1', 'mcp.lifecycle'],
  ['mcp_git_diff_s1', 'mcp.lifecycle'],
  ['mcp_git_status_s1', 'mcp.lifecycle'],
  ['mcp_infrastructure_lifecycle', 'mcp.lifecycle'],
  ['mcp_runtime_image_attestation_s1', 'mcp.lifecycle'],
  ['mcp_issue_plesk_web_pairing_proof', 'mcp.lifecycle'],

  ['mcp_ggcc_get_group_coverage', 'mcp.governance'],
  ['mcp_ggcc_get_full_coverage', 'mcp.governance'],
  ['mcp_oauth_correlation_summary', 'mcp.governance'],
  ['mcp_oauth_correlation_lookup', 'mcp.governance'],
  ['mcp_oauth_token_scope_inventory', 'mcp.governance'],
  ['mcp_oauth_write_scope_check', 'mcp.governance'],
  ['mcp_trace_create', 'mcp.governance'],
  ['mcp_trace_summary', 'mcp.governance'],
  ['mcp_trace_add_span', 'mcp.governance'],
  ['mcp_classify_resource', 'mcp.governance'],
  ['mcp_resource_classification_summary', 'mcp.governance'],

  ['mcp_resource_observability', 'mcp.lifecycle'],
  ['mcp_git_observation', 'mcp.lifecycle'],
  ['mcp_git_log_bounded', 'mcp.lifecycle'],
  ['mcp_git_diff_bounded', 'mcp.lifecycle'],
  ['mcp_git_file_at_ref', 'mcp.lifecycle'],
  ['mcp_git_compare_refs', 'mcp.lifecycle'],

  ['mcp_git_fetch_compare', 'git.sync'],
  ['mcp_git_fast_forward', 'git.sync'],
  ['mcp_git_remote_verify', 'git.sync'],

  ['mcp_git_branch_list', 'git.branch-commit'],
  ['mcp_git_stash_list', 'git.branch-commit'],
  ['mcp_git_tag_list', 'git.branch-commit'],
  ['mcp_git_commit_detail', 'git.branch-commit'],
  ['mcp_git_merge_base', 'git.branch-commit'],
  ['mcp_acknowledge_governed_context', 'mcp.governance'],
  ['mcp_acquire_governed_lock', 'mcp.governance'],
  ['mcp_attest_client_tool_surface', 'mcp.governance'],
  ['mcp_claim_next_governed_task', 'mcp.governance'],
  ['mcp_close_governed_session', 'mcp.governance'],
  ['mcp_create_governed_checkpoint', 'mcp.governance'],
  ['mcp_get_governed_context', 'mcp.governance'],
  ['mcp_get_governed_session', 'mcp.governance'],
  ['mcp_get_governed_task', 'mcp.governance'],
  ['mcp_get_work_queue', 'mcp.governance'],
  ['mcp_governed_session_heartbeat', 'mcp.governance'],
  ['mcp_list_governed_sessions', 'mcp.governance'],
  ['mcp_materialize_program_blueprint', 'mcp.governance'],
  ['mcp_open_governed_session', 'mcp.governance'],
  ['mcp_pause_governed_session', 'mcp.governance'],
  ['mcp_read_governed_request_checkpoint', 'mcp.governance'],
  ['mcp_reconcile_agent_intent', 'mcp.governance'],
  ['mcp_reconcile_governed_context', 'mcp.governance'],
  ['mcp_release_governed_lock', 'mcp.governance'],
  ['mcp_resume_governed_session', 'mcp.governance'],
  ['mcp_resume_grt_repository_creation', 'mcp.governance'],
  ['mcp_start_governed_request_auth', 'mcp.governance'],
  ['mcp_transition_governed_task', 'mcp.governance'],
  ['mcp_discover_capabilities', 'mcp.governance'],
  ['mcp_diagnose_missing_capability', 'mcp.governance'],
  ['mcp_get_capability_catalogue', 'mcp.governance'],
  ['mcp_get_capability_contract', 'mcp.governance'],
  ['mcp_get_capability_coverage', 'mcp.governance'],
  ['mcp_get_capability_version', 'mcp.governance'],
  ['mcp_get_tool_schema', 'mcp.governance'],
  ['mcp_search_capabilities', 'mcp.governance'],
  ['mcp_validate_capability_contract', 'mcp.governance'],
  ['mcp_validate_tool_schema', 'mcp.governance'],
  ['mcp_verify_capability_release', 'mcp.governance'],
  ['mcp_e2_activate', 'mcp.governance'],
  ['mcp_e2_list_continuities', 'mcp.governance'],
  ['mcp_e2_reconcile_preflight', 'mcp.governance'],
  ['mcp_e2_recover_continuity', 'mcp.governance'],
  ['mcp_e2_select_chantier', 'mcp.governance'],

  ['github_get_issues', 'github.control-plane.issues-projects'],
  ['github_get_issue_detail', 'github.control-plane.issues-projects'],
  ['github_get_labels', 'github.control-plane.issues-projects'],
  ['github_get_milestones', 'github.control-plane.issues-projects'],
  ['github_get_issue_comments', 'github.control-plane.issues-projects'],
  ['github_create_issue', 'github.control-plane.issues-projects'],
  ['github_update_issue', 'github.control-plane.issues-projects'],
  ['github_create_issue_comment', 'github.control-plane.issues-projects'],
  ['github_add_labels', 'github.control-plane.issues-projects'],
  ['github_get_pull_request_files', 'github.control-plane.pr-review'],
  ['github_get_collaborators', 'github.control-plane.repository-branch'],
  ['github_get_teams', 'github.control-plane.org'],
  ['github_project_v2_inventory', 'github.control-plane.issues-projects'],
  ['github_project_v2_workflow_catalogue', 'github.control-plane.issues-projects'],
  ['github_project_v2_workflow_preflight', 'github.control-plane.issues-projects'],
  ['github_project_v2_workflow_run_readonly', 'github.control-plane.issues-projects'],
  ['github_project_access_preflight', 'github.control-plane.issues-projects'],

  ['github_get_organization_state', 'github.control-plane.org'],
  ['github_org_inventory', 'github.control-plane.org'],
  ['github_account_inventory', 'github.control-plane.org'],
  ['github_durable_accounts_inventory', 'github.control-plane.org'],
  ['github_durable_accounts_status', 'github.control-plane.org'],
  ['github_registry_v2_dry_run', 'github.control-plane.org'],

  ['mcp_iam_get_capability_state', 'iam.capability'],
  ['mcp_iam_get_credential_inventory', 'iam.capability'],
  ['mcp_iam_get_identity_resolution_state', 'iam.capability'],

  ['ping', 'mcp.lifecycle'],
  ['get_project_context', 'mcp.lifecycle'],
  ['get_write_tools_context', 'mcp.lifecycle'],
  ['read_mcp_code_file_s1', 'infrastructure.s1'],
  ['search_mcp_code_s1', 'infrastructure.s1'],
  ['list_mcp_code_files_s1', 'infrastructure.s1'],
  ['patch_mcp_code_file_s1', 'infrastructure.s1'],
  ['scan_mcp_secrets_s1', 'infrastructure.s1'],
  ['check_disk_s1', 'infrastructure.s1'],
  ['docker_status_s1', 'infrastructure.s1'],
  ['pm2_status_s1', 'infrastructure.s1'],
  ['list_backups_s1', 'infrastructure.s1'],
  ['list_domains_s1', 'infrastructure.s1'],
  ['list_large_files_s1', 'infrastructure.s1'],
  ['cleanup_plan_s1', 'infrastructure.s1'],
  ['restart_mcp_bridge_s1', 'infrastructure.s1'],
  ['deploy_sadiaaf_s1', 'infrastructure.s1'],
  ['inspect_sadiaaf_s1', 'infrastructure.s1'],
  ['rollback_sadiaaf_s1', 'infrastructure.s1'],
  ['sadiaaf_commit_push_s1', 'infrastructure.s1'],
  ['sadiaaf_deploy_s1', 'infrastructure.s1'],
  ['sadiaaf_git_diff_s1', 'infrastructure.s1'],
  ['sadiaaf_git_status_s1', 'infrastructure.s1'],
  ['sadiaaf_list_files_s1', 'infrastructure.s1'],
  ['sadiaaf_patch_file_s1', 'infrastructure.s1'],
  ['sadiaaf_prepare_branch_s1', 'infrastructure.s1'],
  ['sadiaaf_projects_context_s1', 'infrastructure.s1'],
  ['sadiaaf_quality_s1', 'infrastructure.s1'],
  ['sadiaaf_quarantine_contents_s1', 'infrastructure.s1'],
  ['sadiaaf_read_file_s1', 'infrastructure.s1'],
  ['sadiaaf_restore_quarantine_s1', 'infrastructure.s1'],
  ['sadiaaf_search_code_s1', 'infrastructure.s1'],
  ['sadiaaf_status_s1', 'infrastructure.s1'],
  ['legacy_vhost_commit_push_s1', 'infrastructure.s1'],
  ['legacy_vhost_delete_path_s1', 'infrastructure.s1'],
  ['legacy_vhost_deploy_s1', 'infrastructure.s1'],
  ['legacy_vhost_git_init_s1', 'infrastructure.s1'],
  ['legacy_vhost_git_status_s1', 'infrastructure.s1'],
  ['legacy_vhost_inventory_s1', 'infrastructure.s1'],
  ['legacy_vhost_purge_s1', 'infrastructure.s1'],
  ['legacy_vhost_quality_s1', 'infrastructure.s1'],
  ['legacy_vhost_read_file_s1', 'infrastructure.s1'],
  ['legacy_vhost_search_s1', 'infrastructure.s1'],
  ['legacy_vhost_write_file_s1', 'infrastructure.s1'],
  ['legacy_vhosts_context_s1', 'infrastructure.s1'],
  ['curl_domain', 'infrastructure.s1'],
  ['plesk_subdomain_preview_s1s2', 'infrastructure.s1'],
  ['amf_registry_native_chunk', 'infrastructure.s1'],
  ['amf_registry_native_export', 'infrastructure.s1'],
  ['amf_registry_native_info', 'infrastructure.s1'],
  ['amf_registry_publish_download', 'infrastructure.s1'],

  ['check_disk_s2', 'infrastructure.s2'],
  ['docker_status_s2', 'infrastructure.s2'],
  ['pm2_status_s2', 'infrastructure.s2'],
  ['list_backups_s2', 'infrastructure.s2'],
  ['list_domains_s2', 'infrastructure.s2'],
  ['list_large_files_s2', 'infrastructure.s2'],
  ['cleanup_plan_s2', 'infrastructure.s2'],
  ['cleanup_cache_preflight_funds_s2', 'infrastructure.s2'],
  ['cleanup_s2_leaf_preflight', 'infrastructure.s2'],
  ['cleanup_s2_leaf_quarantine', 'infrastructure.s2'],
  ['deploy_brvm_s2', 'infrastructure.s2'],
  ['deploy_project_s2', 'infrastructure.s2'],
  ['exec_repo_script_s2', 'infrastructure.s2'],
  ['git_pull_project_s2', 'infrastructure.s2'],
  ['git_status_project_s2', 'infrastructure.s2'],
  ['brvm_container_logs_s2', 'infrastructure.s2'],
  ['brvm_run_sql_readonly_s2', 'infrastructure.s2'],
  ['run_sql_readonly_s2', 'infrastructure.s2'],
  ['legacy_funds_api_status_s2', 'infrastructure.s2'],
  ['legacy_funds_api_test_s2', 'infrastructure.s2'],
  ['legacy_funds_frontend_build_s2', 'infrastructure.s2'],
  ['legacy_funds_frontend_status_s2', 'infrastructure.s2'],
  ['logs_legacy_funds_api_s2', 'infrastructure.s2'],
  ['logs_legacy_funds_frontend_s2', 'infrastructure.s2'],
  ['restart_legacy_funds_api_s2', 'infrastructure.s2'],
  ['restart_legacy_funds_frontend_s2', 'infrastructure.s2'],
  ['nigeria_bootstrap_s2', 'infrastructure.s2'],
  ['nigeria_commit_push_s2', 'infrastructure.s2'],
  ['nigeria_deploy_s2', 'infrastructure.s2'],
  ['nigeria_patch_file_s2', 'infrastructure.s2'],
  ['nigeria_project_status_s2', 'infrastructure.s2'],

  ['mcp_journal_trace_start', 'mcp.tracing'],
  ['mcp_journal_trace_phase', 'mcp.tracing'],
  ['mcp_journal_trace_complete', 'mcp.tracing'],
  ['mcp_journal_trace_get', 'mcp.tracing'],

  ['mcp_evaluate_retention', 'mcp.retention'],
  ['mcp_retention_policy_summary', 'mcp.retention'],

  ['mcp_domain_binding_get', 'mcp.domain-binding'],
  ['mcp_domain_binding_list', 'mcp.domain-binding'],
  ['mcp_domain_binding_evaluate', 'mcp.domain-binding'],
  ['mcp_domain_binding_apply', 'mcp.domain-binding'],
  ['mcp_repo_provisioning_evaluate', 'mcp.provisioning'],
  ['mcp_repo_provisioning_get', 'mcp.provisioning'],
  ['mcp_repo_provisioning_list', 'mcp.provisioning'],
  ['mcp_repo_provisioning_profiles', 'mcp.provisioning'],
  ['mcp_repo_provisioning_apply', 'mcp.provisioning'],
  ['mcp_repo_provisioning_decommission', 'mcp.provisioning'],
  ['mcp_monitor_summary', 'mcp.monitoring'],
  ['mcp_monitor_probe_get', 'mcp.monitoring'],
  ['mcp_monitor_probe_list', 'mcp.monitoring'],
  ['mcp_monitor_probe_history', 'mcp.monitoring'],
  ['mcp_monitor_probe_health', 'mcp.monitoring'],
  ['mcp_monitor_probe_register', 'mcp.monitoring'],
  ['mcp_monitor_probe_record', 'mcp.monitoring'],
  ['mcp_monitor_probe_remove', 'mcp.monitoring'],
  ['mcp_executor_machine_get', 'mcp.executor'],
  ['mcp_executor_machine_list', 'mcp.executor'],
  ['mcp_executor_get', 'mcp.executor'],
  ['mcp_executor_list', 'mcp.executor'],
  ['mcp_executor_attest', 'mcp.executor'],
  ['mcp_executor_machine_register', 'mcp.executor'],
  ['mcp_executor_machine_heartbeat', 'mcp.executor'],
  ['mcp_executor_create', 'mcp.executor'],
  ['mcp_executor_suspend', 'mcp.executor'],
  ['mcp_executor_terminate', 'mcp.executor'],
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
  ['git.sync', 'Git Sync / Fetch / Fast-Forward'],
  ['git.branch-commit', 'Git Branch / Commit / State'],
  ['mcp.tracing', 'MCP Tracing / Journal'],
  ['mcp.retention', 'MCP Retention Policy'],
  ['mcp.domain-binding', 'MCP Domain Binding'],
  ['mcp.provisioning', 'MCP Repository Provisioning'],
  ['mcp.monitoring', 'MCP Synthetic Monitoring'],
  ['mcp.executor', 'MCP Bounded Executor'],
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
