# Cartographie des outils MCP dérivés du code

Instantané public du SHA `63b4dcbcda83471a1e1a0d036734194dc72acb13`. Vérifier [CURRENT_STATE.json](../CURRENT_STATE.json) avant utilisation. Si le SHA a changé, régénérer les vues avec `node knowledge/discovery/query.mjs views` ; ne pas assimiler cet instantané à l’état live.

Ces profils sont dérivés du code, pas une attestation du serveur. La comparaison réelle et le Mermaid live sont produits par la commande runtime sur inventaire autorisé.

## standalone 1–40

```mermaid
flowchart TD
root["standalone - 171 outils"]
root --> n0["amf_registry_native_chunk"]
root --> n1["amf_registry_native_export"]
root --> n2["amf_registry_native_info"]
root --> n3["amf_registry_publish_download"]
root --> n4["brvm_container_logs_s2"]
root --> n5["brvm_run_sql_readonly_s2"]
root --> n6["check_disk_s1"]
root --> n7["check_disk_s2"]
root --> n8["cleanup_cache_preflight_funds_s2"]
root --> n9["cleanup_plan_s1"]
root --> n10["cleanup_plan_s2"]
root --> n11["cleanup_s2_leaf_preflight"]
root --> n12["cleanup_s2_leaf_quarantine"]
root --> n13["curl_domain"]
root --> n14["deploy_brvm_s2"]
root --> n15["deploy_project_s2"]
root --> n16["deploy_sadiaaf_s1"]
root --> n17["docker_status_s1"]
root --> n18["docker_status_s2"]
root --> n19["exec_repo_script_s2"]
root --> n20["get_project_context"]
root --> n21["get_write_tools_context"]
root --> n22["git_pull_project_s2"]
root --> n23["git_status_project_s2"]
root --> n24["github_account_inventory"]
root --> n25["github_compare_refs"]
root --> n26["github_create_branch"]
root --> n27["github_create_commit"]
root --> n28["github_create_or_update_file"]
root --> n29["github_create_pull_request"]
root --> n30["github_durable_accounts_inventory"]
root --> n31["github_durable_accounts_status"]
root --> n32["github_get_branch_state"]
root --> n33["github_get_commit_checks"]
root --> n34["github_get_commit_state"]
root --> n35["github_get_commits"]
root --> n36["github_get_deployments"]
root --> n37["github_get_pull_request_reviews"]
root --> n38["github_get_pull_request_state"]
root --> n39["github_get_releases"]
```

## standalone 41–80

```mermaid
flowchart TD
root["standalone - 171 outils"]
root --> n0["github_get_repository_state"]
root --> n1["github_get_required_checks"]
root --> n2["github_get_review_threads"]
root --> n3["github_get_rulesets"]
root --> n4["github_get_tree"]
root --> n5["github_get_webhooks"]
root --> n6["github_get_workflow_runs"]
root --> n7["github_mark_pr_ready"]
root --> n8["github_merge_pull_request"]
root --> n9["github_org_inventory"]
root --> n10["github_pr_authorization_diagnostic"]
root --> n11["github_project_access_preflight"]
root --> n12["github_project_v2_inventory"]
root --> n13["github_project_v2_workflow_catalogue"]
root --> n14["github_project_v2_workflow_preflight"]
root --> n15["github_project_v2_workflow_run_readonly"]
root --> n16["github_registry_v2_dry_run"]
root --> n17["github_reply_review_thread"]
root --> n18["github_resolve_review_thread"]
root --> n19["inspect_sadiaaf_s1"]
root --> n20["legacy_funds_api_status_s2"]
root --> n21["legacy_funds_api_test_s2"]
root --> n22["legacy_funds_frontend_build_s2"]
root --> n23["legacy_funds_frontend_status_s2"]
root --> n24["legacy_vhost_commit_push_s1"]
root --> n25["legacy_vhost_delete_path_s1"]
root --> n26["legacy_vhost_deploy_s1"]
root --> n27["legacy_vhost_git_init_s1"]
root --> n28["legacy_vhost_git_status_s1"]
root --> n29["legacy_vhost_inventory_s1"]
root --> n30["legacy_vhost_purge_s1"]
root --> n31["legacy_vhost_quality_s1"]
root --> n32["legacy_vhost_read_file_s1"]
root --> n33["legacy_vhost_search_s1"]
root --> n34["legacy_vhost_write_file_s1"]
root --> n35["legacy_vhosts_context_s1"]
root --> n36["list_backups_s1"]
root --> n37["list_backups_s2"]
root --> n38["list_domains_s1"]
root --> n39["list_domains_s2"]
```

## standalone 81–120

```mermaid
flowchart TD
root["standalone - 171 outils"]
root --> n0["list_large_files_s1"]
root --> n1["list_large_files_s2"]
root --> n2["list_mcp_code_files_s1"]
root --> n3["logs_legacy_funds_api_s2"]
root --> n4["logs_legacy_funds_frontend_s2"]
root --> n5["mcp_acknowledge_governed_context"]
root --> n6["mcp_acquire_governed_lock"]
root --> n7["mcp_attest_client_tool_surface"]
root --> n8["mcp_bridge"]
root --> n9["mcp_build_s1"]
root --> n10["mcp_claim_next_governed_task"]
root --> n11["mcp_close_governed_session"]
root --> n12["mcp_container_logs_s1"]
root --> n13["mcp_create_governed_checkpoint"]
root --> n14["mcp_diagnose_missing_capability"]
root --> n15["mcp_discover_capabilities"]
root --> n16["mcp_e2_activate"]
root --> n17["mcp_e2_list_continuities"]
root --> n18["mcp_e2_reconcile_preflight"]
root --> n19["mcp_e2_recover_continuity"]
root --> n20["mcp_e2_select_chantier"]
root --> n21["mcp_get_capability_catalogue"]
root --> n22["mcp_get_capability_contract"]
root --> n23["mcp_get_capability_coverage"]
root --> n24["mcp_get_capability_version"]
root --> n25["mcp_get_current_state_inventory"]
root --> n26["mcp_get_governed_context"]
root --> n27["mcp_get_governed_session"]
root --> n28["mcp_get_governed_task"]
root --> n29["mcp_get_live_state"]
root --> n30["mcp_get_tool_schema"]
root --> n31["mcp_get_work_queue"]
root --> n32["mcp_git_diff_s1"]
root --> n33["mcp_git_status_s1"]
root --> n34["mcp_governed_session_heartbeat"]
root --> n35["mcp_infrastructure_lifecycle"]
root --> n36["mcp_list_governed_sessions"]
root --> n37["mcp_materialize_program_blueprint"]
root --> n38["mcp_open_governed_session"]
root --> n39["mcp_pause_governed_session"]
```

## standalone 121–160

```mermaid
flowchart TD
root["standalone - 171 outils"]
root --> n0["mcp_read_governed_request_checkpoint"]
root --> n1["mcp_reconcile_agent_intent"]
root --> n2["mcp_reconcile_governed_context"]
root --> n3["mcp_reconcile_live_state"]
root --> n4["mcp_reconcile_s1_approved_registry_to_main"]
root --> n5["mcp_reconcile_s1_to_main"]
root --> n6["mcp_rejoin_continuity"]
root --> n7["mcp_release_governed_lock"]
root --> n8["mcp_resume_governed_session"]
root --> n9["mcp_resume_grt_repository_creation"]
root --> n10["mcp_runtime_image_attestation_s1"]
root --> n11["mcp_search_capabilities"]
root --> n12["mcp_start_governed_request_auth"]
root --> n13["mcp_sync_from_github_s1"]
root --> n14["mcp_transition_governed_task"]
root --> n15["mcp_typecheck_s1"]
root --> n16["mcp_validate_capability_contract"]
root --> n17["mcp_validate_tool_schema"]
root --> n18["mcp_verify_capability_release"]
root --> n19["nigeria_bootstrap_s2"]
root --> n20["nigeria_commit_push_s2"]
root --> n21["nigeria_deploy_s2"]
root --> n22["nigeria_patch_file_s2"]
root --> n23["nigeria_project_status_s2"]
root --> n24["patch_mcp_code_file_s1"]
root --> n25["ping"]
root --> n26["plesk_subdomain_preview_s1s2"]
root --> n27["pm2_status_s1"]
root --> n28["pm2_status_s2"]
root --> n29["read_mcp_code_file_s1"]
root --> n30["restart_legacy_funds_api_s2"]
root --> n31["restart_legacy_funds_frontend_s2"]
root --> n32["restart_mcp_bridge_s1"]
root --> n33["rollback_sadiaaf_s1"]
root --> n34["run_sql_readonly_s2"]
root --> n35["sadiaaf_commit_push_s1"]
root --> n36["sadiaaf_deploy_s1"]
root --> n37["sadiaaf_git_diff_s1"]
root --> n38["sadiaaf_git_status_s1"]
root --> n39["sadiaaf_list_files_s1"]
```

## standalone 161–171

```mermaid
flowchart TD
root["standalone - 171 outils"]
root --> n0["sadiaaf_patch_file_s1"]
root --> n1["sadiaaf_prepare_branch_s1"]
root --> n2["sadiaaf_projects_context_s1"]
root --> n3["sadiaaf_quality_s1"]
root --> n4["sadiaaf_quarantine_contents_s1"]
root --> n5["sadiaaf_read_file_s1"]
root --> n6["sadiaaf_restore_quarantine_s1"]
root --> n7["sadiaaf_search_code_s1"]
root --> n8["sadiaaf_status_s1"]
root --> n9["scan_mcp_secrets_s1"]
root --> n10["search_mcp_code_s1"]
```

## http 1–40

```mermaid
flowchart TD
root["http - 172 outils"]
root --> n0["amf_registry_native_chunk"]
root --> n1["amf_registry_native_export"]
root --> n2["amf_registry_native_info"]
root --> n3["amf_registry_publish_download"]
root --> n4["brvm_container_logs_s2"]
root --> n5["brvm_run_sql_readonly_s2"]
root --> n6["check_disk_s1"]
root --> n7["check_disk_s2"]
root --> n8["cleanup_cache_preflight_funds_s2"]
root --> n9["cleanup_plan_s1"]
root --> n10["cleanup_plan_s2"]
root --> n11["cleanup_s2_leaf_preflight"]
root --> n12["cleanup_s2_leaf_quarantine"]
root --> n13["curl_domain"]
root --> n14["deploy_brvm_s2"]
root --> n15["deploy_project_s2"]
root --> n16["deploy_sadiaaf_s1"]
root --> n17["docker_status_s1"]
root --> n18["docker_status_s2"]
root --> n19["exec_repo_script_s2"]
root --> n20["get_project_context"]
root --> n21["get_write_tools_context"]
root --> n22["git_pull_project_s2"]
root --> n23["git_status_project_s2"]
root --> n24["github_account_inventory"]
root --> n25["github_compare_refs"]
root --> n26["github_create_branch"]
root --> n27["github_create_commit"]
root --> n28["github_create_or_update_file"]
root --> n29["github_create_pull_request"]
root --> n30["github_durable_accounts_inventory"]
root --> n31["github_durable_accounts_status"]
root --> n32["github_get_branch_state"]
root --> n33["github_get_commit_checks"]
root --> n34["github_get_commit_state"]
root --> n35["github_get_commits"]
root --> n36["github_get_deployments"]
root --> n37["github_get_pull_request_reviews"]
root --> n38["github_get_pull_request_state"]
root --> n39["github_get_releases"]
```

## http 41–80

```mermaid
flowchart TD
root["http - 172 outils"]
root --> n0["github_get_repository_state"]
root --> n1["github_get_required_checks"]
root --> n2["github_get_review_threads"]
root --> n3["github_get_rulesets"]
root --> n4["github_get_tree"]
root --> n5["github_get_webhooks"]
root --> n6["github_get_workflow_runs"]
root --> n7["github_mark_pr_ready"]
root --> n8["github_merge_pull_request"]
root --> n9["github_org_inventory"]
root --> n10["github_pr_authorization_diagnostic"]
root --> n11["github_project_access_preflight"]
root --> n12["github_project_v2_inventory"]
root --> n13["github_project_v2_workflow_catalogue"]
root --> n14["github_project_v2_workflow_preflight"]
root --> n15["github_project_v2_workflow_run_readonly"]
root --> n16["github_registry_v2_dry_run"]
root --> n17["github_reply_review_thread"]
root --> n18["github_resolve_review_thread"]
root --> n19["inspect_sadiaaf_s1"]
root --> n20["legacy_funds_api_status_s2"]
root --> n21["legacy_funds_api_test_s2"]
root --> n22["legacy_funds_frontend_build_s2"]
root --> n23["legacy_funds_frontend_status_s2"]
root --> n24["legacy_vhost_commit_push_s1"]
root --> n25["legacy_vhost_delete_path_s1"]
root --> n26["legacy_vhost_deploy_s1"]
root --> n27["legacy_vhost_git_init_s1"]
root --> n28["legacy_vhost_git_status_s1"]
root --> n29["legacy_vhost_inventory_s1"]
root --> n30["legacy_vhost_purge_s1"]
root --> n31["legacy_vhost_quality_s1"]
root --> n32["legacy_vhost_read_file_s1"]
root --> n33["legacy_vhost_search_s1"]
root --> n34["legacy_vhost_write_file_s1"]
root --> n35["legacy_vhosts_context_s1"]
root --> n36["list_backups_s1"]
root --> n37["list_backups_s2"]
root --> n38["list_domains_s1"]
root --> n39["list_domains_s2"]
```

## http 81–120

```mermaid
flowchart TD
root["http - 172 outils"]
root --> n0["list_large_files_s1"]
root --> n1["list_large_files_s2"]
root --> n2["list_mcp_code_files_s1"]
root --> n3["logs_legacy_funds_api_s2"]
root --> n4["logs_legacy_funds_frontend_s2"]
root --> n5["mcp_acknowledge_governed_context"]
root --> n6["mcp_acquire_governed_lock"]
root --> n7["mcp_attest_client_tool_surface"]
root --> n8["mcp_bridge"]
root --> n9["mcp_build_s1"]
root --> n10["mcp_claim_next_governed_task"]
root --> n11["mcp_close_governed_session"]
root --> n12["mcp_container_logs_s1"]
root --> n13["mcp_create_governed_checkpoint"]
root --> n14["mcp_diagnose_missing_capability"]
root --> n15["mcp_discover_capabilities"]
root --> n16["mcp_e2_activate"]
root --> n17["mcp_e2_list_continuities"]
root --> n18["mcp_e2_reconcile_preflight"]
root --> n19["mcp_e2_recover_continuity"]
root --> n20["mcp_e2_select_chantier"]
root --> n21["mcp_get_capability_catalogue"]
root --> n22["mcp_get_capability_contract"]
root --> n23["mcp_get_capability_coverage"]
root --> n24["mcp_get_capability_version"]
root --> n25["mcp_get_current_state_inventory"]
root --> n26["mcp_get_governed_context"]
root --> n27["mcp_get_governed_session"]
root --> n28["mcp_get_governed_task"]
root --> n29["mcp_get_live_state"]
root --> n30["mcp_get_tool_schema"]
root --> n31["mcp_get_work_queue"]
root --> n32["mcp_git_diff_s1"]
root --> n33["mcp_git_status_s1"]
root --> n34["mcp_governed_session_heartbeat"]
root --> n35["mcp_infrastructure_lifecycle"]
root --> n36["mcp_issue_plesk_web_pairing_proof"]
root --> n37["mcp_list_governed_sessions"]
root --> n38["mcp_materialize_program_blueprint"]
root --> n39["mcp_open_governed_session"]
```

## http 121–160

```mermaid
flowchart TD
root["http - 172 outils"]
root --> n0["mcp_pause_governed_session"]
root --> n1["mcp_read_governed_request_checkpoint"]
root --> n2["mcp_reconcile_agent_intent"]
root --> n3["mcp_reconcile_governed_context"]
root --> n4["mcp_reconcile_live_state"]
root --> n5["mcp_reconcile_s1_approved_registry_to_main"]
root --> n6["mcp_reconcile_s1_to_main"]
root --> n7["mcp_rejoin_continuity"]
root --> n8["mcp_release_governed_lock"]
root --> n9["mcp_resume_governed_session"]
root --> n10["mcp_resume_grt_repository_creation"]
root --> n11["mcp_runtime_image_attestation_s1"]
root --> n12["mcp_search_capabilities"]
root --> n13["mcp_start_governed_request_auth"]
root --> n14["mcp_sync_from_github_s1"]
root --> n15["mcp_transition_governed_task"]
root --> n16["mcp_typecheck_s1"]
root --> n17["mcp_validate_capability_contract"]
root --> n18["mcp_validate_tool_schema"]
root --> n19["mcp_verify_capability_release"]
root --> n20["nigeria_bootstrap_s2"]
root --> n21["nigeria_commit_push_s2"]
root --> n22["nigeria_deploy_s2"]
root --> n23["nigeria_patch_file_s2"]
root --> n24["nigeria_project_status_s2"]
root --> n25["patch_mcp_code_file_s1"]
root --> n26["ping"]
root --> n27["plesk_subdomain_preview_s1s2"]
root --> n28["pm2_status_s1"]
root --> n29["pm2_status_s2"]
root --> n30["read_mcp_code_file_s1"]
root --> n31["restart_legacy_funds_api_s2"]
root --> n32["restart_legacy_funds_frontend_s2"]
root --> n33["restart_mcp_bridge_s1"]
root --> n34["rollback_sadiaaf_s1"]
root --> n35["run_sql_readonly_s2"]
root --> n36["sadiaaf_commit_push_s1"]
root --> n37["sadiaaf_deploy_s1"]
root --> n38["sadiaaf_git_diff_s1"]
root --> n39["sadiaaf_git_status_s1"]
```

## http 161–172

```mermaid
flowchart TD
root["http - 172 outils"]
root --> n0["sadiaaf_list_files_s1"]
root --> n1["sadiaaf_patch_file_s1"]
root --> n2["sadiaaf_prepare_branch_s1"]
root --> n3["sadiaaf_projects_context_s1"]
root --> n4["sadiaaf_quality_s1"]
root --> n5["sadiaaf_quarantine_contents_s1"]
root --> n6["sadiaaf_read_file_s1"]
root --> n7["sadiaaf_restore_quarantine_s1"]
root --> n8["sadiaaf_search_code_s1"]
root --> n9["sadiaaf_status_s1"]
root --> n10["scan_mcp_secrets_s1"]
root --> n11["search_mcp_code_s1"]
```

## Contrats — standalone

| Outil | Empreinte de contrat |
|---|---|
| `amf_registry_native_chunk` | `4759f15e1f4e856e48bdce5e555cda5495f3e34d55a46c723808ef5bd15b500b` |
| `amf_registry_native_export` | `9d4eb96ce8e1a52a41d4ef9523da49d820b229e3a12453f24807f415d48dc0ab` |
| `amf_registry_native_info` | `2b15514da5ab86fa9700a7bf3db6b0d0e0fc24f70f868257c7c5f438f2a30b49` |
| `amf_registry_publish_download` | `edbd7f5c8eea033b92ed06cc93d78866fb9ccaf2e8e56ad2ef1efef2e9d42711` |
| `brvm_container_logs_s2` | `a00959af13bfc57e24ce3fb3ac9e9ada1879626086753b15c1625928e414accf` |
| `brvm_run_sql_readonly_s2` | `f4ed020b0f7001b23cd7d294536d10dc1b7d58a7db1d048ad908ac60406b67f7` |
| `check_disk_s1` | `5ecf83b5861f743f436558c334a4c42f9291b7faa42a43c1ab1b30149a142a17` |
| `check_disk_s2` | `49517344893e35b46dad45d2e7d76747a29d20a279b25fb336efee5f39762abe` |
| `cleanup_cache_preflight_funds_s2` | `a3ee3801065419150991810d65d851ec7c3e318412062285a542f0ea1ab0a77b` |
| `cleanup_plan_s1` | `0fca0ebee227f7e1376cb659d34ac16d46cf03fa23efbc8212f663b68f0f0552` |
| `cleanup_plan_s2` | `5a128ac23e61a94de43c2f820a40623ce336d69424a63bd016733f2fda073b35` |
| `cleanup_s2_leaf_preflight` | `483139d06d31c67ff3fdd0ee99ed222b2eb34061b916670c964d3f1a86162f8e` |
| `cleanup_s2_leaf_quarantine` | `1311bf9027de21176f0dcdff6858afb70ccc1adfff66d878b84ebab8b7b583ba` |
| `curl_domain` | `a4ba7935cb3eec6a7ec2037ed1f4bd62353233ebd89810ea73793af4b70f471b` |
| `deploy_brvm_s2` | `dda4328451dce572ac5fe3f321b189c71ed285955dd9a95d2406f4d19219794d` |
| `deploy_project_s2` | `490639b64460ac76bb3ff35154a2550a26cc84db5c8ec16989a94f44cc04ba6b` |
| `deploy_sadiaaf_s1` | `e9c67e7683ec387d054efc4fdf97ee16410b278002bc8dfd4a9de4b927e82856` |
| `docker_status_s1` | `e3a071988ebb22e0ac994b507274bf7367d2968a8e8726f56ae1374518eeb915` |
| `docker_status_s2` | `055ff2107c8ddc55d9d4e03a34f0f0aa623735349e59bd45ae2022d1a3eddc92` |
| `exec_repo_script_s2` | `72a404645caaa43542c5de649d00ea21f387794f46d028a06279e12a55463456` |
| `get_project_context` | `7d5dfe7d5413664de77683dfea7cc457e9be957afc8ea0e9b965c2d33a2c0f80` |
| `get_write_tools_context` | `4e8d5f89b7a0768bf83a46f7e26e4b3729591f650ed318e9d1c4fd5abfcdf355` |
| `git_pull_project_s2` | `9b66c3cd2835225aced191541302d555b3bcf93691eff5561a9898defe680102` |
| `git_status_project_s2` | `186bf89bb76d5f86ffa5c0c2acbd2c43d6600793deb231fa60303863a78715d0` |
| `github_account_inventory` | `472170dd3a2088b679a37a1a17b377da673c49f45e8ebec43666622b3b9a8c51` |
| `github_compare_refs` | `5f9bd7c81628fac37fbc164e2aec1a48098bae94cb8d714805a89bea0917872b` |
| `github_create_branch` | `14cc16b6a62eece3c8db4513951e5d730d3cd92205da0dad2d74811a022f0bd9` |
| `github_create_commit` | `efd3eaee0754beadc90e7ef67907fc32b9bbebb293c091c425ce107dd3652f7d` |
| `github_create_or_update_file` | `28b39f6f610629d018a47301fd2b301821187c0762ca88d23167c54410f7ad69` |
| `github_create_pull_request` | `d79bcb45bfd0d644c956cbd43872dacea085df802346a5ab2f9067a96ca0a7a4` |
| `github_durable_accounts_inventory` | `9731b4be79231898f089f454bbfb321cba83feebaa88671c84613d9d649d70d1` |
| `github_durable_accounts_status` | `318ef624bb42b6a0e1a3dda9e65f4034ee8562ba071efa60d150cf884671d9c6` |
| `github_get_branch_state` | `d037667d5fb4226423dead8d77f8ca2608822f63499e13e058111ccb328a2880` |
| `github_get_commit_checks` | `b00691a419bf5adc92a8fa9933d5ebdbad0a84d13b4dc620ef4bfddce4dd6ffa` |
| `github_get_commit_state` | `534b71960bd1a6e8ac20baa3ae5546ef4edce21dad22b9702d7e0fce41bb0c4c` |
| `github_get_commits` | `66fa9b32a8659109cf14d64ba85ffe26fa6ee75d188296cc7520da68121c1860` |
| `github_get_deployments` | `c1eeb443309f76307bbbe656b26bacc6ae76bcb98fc93138312eebe4bbfe5b26` |
| `github_get_pull_request_reviews` | `ee33d6da8c198c00e9a2dffa954153082508feb4ce90e6ca71ad498cb78668ee` |
| `github_get_pull_request_state` | `7f6ec30bac4b7b554b2ce0bdae6834bcf75bf3dd93d16cad027c795441d76ace` |
| `github_get_releases` | `ea1edfb5f0bc09b0314d370ee223fd644f25b09c4bb6e3578e36e1363c5bb5b8` |
| `github_get_repository_state` | `8cfe824f46c9d6eb9681581990b9acca429fea103ed11af3506b9ad507815236` |
| `github_get_required_checks` | `0401d85c3567ebab052333b3cdebfec02ebc4e55b879706cc384346579212353` |
| `github_get_review_threads` | `4e077701ffb63be57811e6d1e4423528a4900bbe10ed443441f74831f50f9fda` |
| `github_get_rulesets` | `839e51a705ba5118f9fb3731f5f93a6445ecc0fbec87cbe2a8cb2c3358c6bd7b` |
| `github_get_tree` | `66dc3c6aa8cfa5392fe2a3baa44e46f0980d470ddde1627d576ec7407e7eef5a` |
| `github_get_webhooks` | `6fca048b4124bd2f763fea062026da6d8f33c9b987762f7270c1d2ea9f01d0ec` |
| `github_get_workflow_runs` | `fa71a06864d6107b77b60798c9392644519001219fa004e4a9a09bbb44e5fd27` |
| `github_mark_pr_ready` | `c50ea2e2543cb7fb41294a90a6110f903005cf10014ef81be2dca4558c5d8b04` |
| `github_merge_pull_request` | `6bf4b63b7c62143397c0e7aac4ddcd609b9657dc0156ab010a89ac02ac1fe212` |
| `github_org_inventory` | `abe1a1641a631b428597968edc9af5f75dfaf731ea93703a1212343da38e04b7` |
| `github_pr_authorization_diagnostic` | `3468afd62e7acd4cdefff09fe6f2df2904d82baf87c05b82109a341bbb0eeb91` |
| `github_project_access_preflight` | `5436c353e5a4a256f78f8dfa119c066c61c187a76d04a3cd5782d67aff8d8690` |
| `github_project_v2_inventory` | `fcc1c2ce609febaf7603a2a45a811e8af601a3857a93f64555f06e06fc1ec7e2` |
| `github_project_v2_workflow_catalogue` | `455f8f46736194a00ad614281153aefaff61a30f7c30e01b4b0ad60118de81c4` |
| `github_project_v2_workflow_preflight` | `2f053569c88b2696e393a413bad4591d90b92c8e96b13f63402c5f95581b4a07` |
| `github_project_v2_workflow_run_readonly` | `7a187ee97738c815248533416ffecdb30ded7a9649d460d7bb138e8352599186` |
| `github_registry_v2_dry_run` | `b2d16db1477861e712b3aa9386c4f1d6331f68592273c920fb37e2ba4ac67671` |
| `github_reply_review_thread` | `b1d8fdfae09f7fcaa9a723a5dc2d8c93e162b7bc44ee42ef8bd0664517ea9064` |
| `github_resolve_review_thread` | `2ba7fe37f97330db52be16afe35c1c9ac7cd96f3a036c74ca5d5e956fb8810de` |
| `inspect_sadiaaf_s1` | `a956a89c02d023bb5bb4599bb0713818cc4a87f08a71ab66f170f9b0e8b304d8` |
| `legacy_funds_api_status_s2` | `881c675de81713ca89b43be21b11c0e78b2f92185944af3e82a1c567e60f0080` |
| `legacy_funds_api_test_s2` | `268736224d9eac6fb2d079bc86eed3cb6dbb176e5a706c0a98d1088f4c27ee2e` |
| `legacy_funds_frontend_build_s2` | `d5af6bdf16d25aaf44adc2ce12a649cf56af74d827f3d9684782fa820f92e432` |
| `legacy_funds_frontend_status_s2` | `31639fbe89f1c2717bdb591556794a141d75c70b55beb9b4d9dea7cd71f65e03` |
| `legacy_vhost_commit_push_s1` | `1aeaa2b63b172793d2a04ef2a444e4fe2cf1a12d78292493922ec8956f93fd2a` |
| `legacy_vhost_delete_path_s1` | `f22a485fbd5f673e9a9030028e40dba9aff3c90380edeebad564001c902ad0f0` |
| `legacy_vhost_deploy_s1` | `5a93cabe39fca40a075c35afcda6b9b45e43849c0d0c58292451bf9cd2a96b94` |
| `legacy_vhost_git_init_s1` | `0497bc2c0172f138d615bc7798846529554a2237eecc69a8d98a188c38042957` |
| `legacy_vhost_git_status_s1` | `57cde2372523cc1e0b5142a86c3bc9e6b20c505887bcc4b802e7c380559fee93` |
| `legacy_vhost_inventory_s1` | `6b049312c51a4e94f8ba23bdb08feb9d8fcbccc9ef97e16c69d7943496ee7de6` |
| `legacy_vhost_purge_s1` | `baf1042ae25817c2494e596366fed63c16e31dafca999ff63a56bb11eb43d9a1` |
| `legacy_vhost_quality_s1` | `471b45090d5e62d70b18a5a532787724bab2e0d754c72de96e3a54318d040646` |
| `legacy_vhost_read_file_s1` | `c3c0d1289a5ca7298bf6d6a09d608acb4986302b95535f90bca17375b0ec3580` |
| `legacy_vhost_search_s1` | `5e976febcbe3e7fe1e30ef47f67546ffcbecbf61afe678b5eeb5111bc34c6c09` |
| `legacy_vhost_write_file_s1` | `f4e1cb2bc1241bf5aa6aa86b02e2003a075597c1bf206e2801f8ff2ba1636020` |
| `legacy_vhosts_context_s1` | `bd63cb0a27dd34fd298ca09b6827e10c8d703edfa9ce2c75a23ba32f067b43d5` |
| `list_backups_s1` | `d7b9bdab4696a8013e500f3bbfb09845fc07868a32e2e6d56a933ce1b8df6dc5` |
| `list_backups_s2` | `a32eef6060c9b7ca864c87e39011a156761a653fc0ec7378af30ec58b78f8237` |
| `list_domains_s1` | `f05fb209f451777ee44ff71ecbc0f777e1c3508a213aa3cb649ee11d71163202` |
| `list_domains_s2` | `2767bdc7c9fd34cb78b0738fe872cb38d2c53ce2a2188d58edbd877b4931c499` |
| `list_large_files_s1` | `b0ea3f170f980cc8a9790bee515a4110be1c33ed6db060b2f1f282c6df9f850c` |
| `list_large_files_s2` | `7f2e43c789b05518f90e624559abca8930d965ffff74fcd5a8e19cbc06b0f301` |
| `list_mcp_code_files_s1` | `914d3d602ce1f148e9d79e533c2b1d52b7667ea2ffb1033739fbcbda75ce1322` |
| `logs_legacy_funds_api_s2` | `28a8e9f1947e268ac5dcc8dd069d309a0696720ae8e0aea6ed06f5129b0a514e` |
| `logs_legacy_funds_frontend_s2` | `327fb9911f302f175785cf5babf9f1cf1c690baff1b2daf881b6699a225401e5` |
| `mcp_acknowledge_governed_context` | `96e318f8ad42847b9dff14bc42abacc1a06c8c09c606ad9784102f42a1187aba` |
| `mcp_acquire_governed_lock` | `4e930712edcdb441f75d5bd6e9cece9131adc8463590ef80e7ce5a2681ee5eab` |
| `mcp_attest_client_tool_surface` | `54ff12b324b109689cdb026e92c1255cea7d99623b017606252b0733a58aa5c3` |
| `mcp_bridge` | `732cf318f17288c2772b2aea87b5e519d6ca81d646233d5fc39d36431ff4ea78` |
| `mcp_build_s1` | `2d443639439b36402499cc86adc0f871dcb9e19eebd698e578e0e83d77fd1655` |
| `mcp_claim_next_governed_task` | `6d4cf8eb6d245251cedb95ded1feee87c66d7e9bba2bd5067e85f28b15ccb929` |
| `mcp_close_governed_session` | `725bfcb53dd3d6ca06e5fbbc7648642ce104027d906713dc1fa54be8f70b0e96` |
| `mcp_container_logs_s1` | `f768b8a2b3f03c4423139883b1367c55b9dc7d067ccc47a93e9bcc9b8ca7e24b` |
| `mcp_create_governed_checkpoint` | `2ca1f2adf4b1373cec2da0a78a816daab2f4de5484718dec1176c136c71eed18` |
| `mcp_diagnose_missing_capability` | `4706b0b471ed7a2c126502db02b76fa77b968dc84c5ba58f9761e425ef86b577` |
| `mcp_discover_capabilities` | `5a086228eb558e43e94390788eb5557ce1c891e417002d198eaacd338649b507` |
| `mcp_e2_activate` | `a1508c2b51e045f5da9d1a1f90a69b9ec6c0ca523f6b6c56c4888884bdf13fdd` |
| `mcp_e2_list_continuities` | `a30cc34e96b9828764548b14aa8f4d5035eee6f05a1ba29478a13f502b93ea5a` |
| `mcp_e2_reconcile_preflight` | `a48a03d30ca73e6377128df22a29f24033e2c6eec96b2df173d5c5406be048dc` |
| `mcp_e2_recover_continuity` | `649a995aa80144bb97e9cb2e7b46e262ca88ad6f6d20860fa1cba5ee6a293242` |
| `mcp_e2_select_chantier` | `7d00fde37459086327ae7d7673dcf8af71955dae9fd7f5998b674100048290a8` |
| `mcp_get_capability_catalogue` | `9c98aea151437b94bdad4335a9d7a4d98e5b82e6cb4a97b71a3c9212da8bee81` |
| `mcp_get_capability_contract` | `612874093b99e94756c15211e882c54cec10ea153206fe17c281bd200de1fdba` |
| `mcp_get_capability_coverage` | `f72479363403f04a27d4942398143b23d4e3ce839ad444a66eced091f3f90934` |
| `mcp_get_capability_version` | `8763f08c75fb35502a9b483513caca6f1c66a0c6b1b60dd70a82dbf3fa27b5e6` |
| `mcp_get_current_state_inventory` | `20a9861ac28faa311c2365fff7929ce220fafde8dad8d1ea24abedad912e9275` |
| `mcp_get_governed_context` | `01354d532be3d2e2b307b85e247c67c2111aa85b6115279549642d8b372c31f8` |
| `mcp_get_governed_session` | `2d08c0003ad4f6cbc7afedf55b02eda03eee514533e66307f48db011f8bed8c6` |
| `mcp_get_governed_task` | `d3c53df7e2b18cefbd69f4d8231a6b6909b5ba022467bb014c75436f9948a73e` |
| `mcp_get_live_state` | `a6dd9a64fdeb27a57824961717d8267a09f34b1dba70d5170e13bc8665c36edc` |
| `mcp_get_tool_schema` | `c654bd0f434d6ce75cbbe5c3cce5be1bd5cf8e14f765de58e2e344fb330b1ca3` |
| `mcp_get_work_queue` | `3392d3fcc60e11286fe91446e6365b02d1a13ce717a2aebe3bdfd79a059d2193` |
| `mcp_git_diff_s1` | `a9286aac60036af3a34225812cdb9df35c36d8d53a2b86e5bcb5001baddf0a28` |
| `mcp_git_status_s1` | `faadf96a88fa84b7afc09bda1893a7ac7bbfbb1e4f59f1a3e235f1ae3759f3d3` |
| `mcp_governed_session_heartbeat` | `3986770a7c7916b552103a406af5db7b64459b08c30d6e92e90ccb1dc24d2ec6` |
| `mcp_infrastructure_lifecycle` | `b13dc4f851bd5c8f53f1a9a231655dfe7bf66cfa9c1edacd6ad98d2896218980` |
| `mcp_list_governed_sessions` | `24e8acfcf06e5009cc3320a4ef5340839b8974d58f26afd5d809c356df025453` |
| `mcp_materialize_program_blueprint` | `cc1e54e7c6d24dad04f5a49ab2db3a95a3acd7f1bc45854d4489ffc4e3b8b392` |
| `mcp_open_governed_session` | `db141f024faf2267a79eb8205e511b5b1c15aa59ce90941001f933f78fc100ba` |
| `mcp_pause_governed_session` | `2d3b0589561e5e28c53ca4f55a67eb9cd4525c202e25ab21f9ef802785eb71fe` |
| `mcp_read_governed_request_checkpoint` | `75a684617b597c967e98fcd366c300fdf763a1884a8a41275ca034b0d226d109` |
| `mcp_reconcile_agent_intent` | `4e57c2c4ed61b9f31c4ab473971b9349957e8f6627fc4e85ca06471aea4ca2f3` |
| `mcp_reconcile_governed_context` | `b96722d8a2fa3f9e47ae09c4b71cbb9c282a5c402020322a34b6ef9fd1a108d5` |
| `mcp_reconcile_live_state` | `acf015ab4fcc62b805c078154b809f65a728328e1cd9bb38018350921ecc4b54` |
| `mcp_reconcile_s1_approved_registry_to_main` | `d19ef8fdf8d010a464d3e19c7d10772a27ffcddd4c1ccc6967bc6e4800dcbd99` |
| `mcp_reconcile_s1_to_main` | `59246a88e4d6fc81d09b38f3f2750627f4677c9a4072565b962fdc7ba87caf60` |
| `mcp_rejoin_continuity` | `5d5b3f8f8ee68a9e542f50f1c68e0c74865456df8093022f9388606ad6dda114` |
| `mcp_release_governed_lock` | `f2c133b3dbea44fb7c8e5d00a6e44ee8137f812caaaf5d1eef3bdc305317b944` |
| `mcp_resume_governed_session` | `fc027da949a023b992a0992689ee6eff34d4e9027e332ded82ad89033da980d0` |
| `mcp_resume_grt_repository_creation` | `b1ee78a7a1316777603912a064500d3b3e00938eec8abe64ab0f8db168a38d21` |
| `mcp_runtime_image_attestation_s1` | `6acc514dc0f567cb8accd1a8cef87539889e7f71bbde61db8b6e7b1e096116bb` |
| `mcp_search_capabilities` | `6ff1a214d7ab0ecbb8631f8da82e984790fad0e510632dfdea2cbe50390639e2` |
| `mcp_start_governed_request_auth` | `05d12caf9db4db46710e4e9a8e0cb9abe7efd66b799691270894ff9ef5d42868` |
| `mcp_sync_from_github_s1` | `3cf3d2cd8a693fd457561ec8ee51aea64da358fa31dbca2fa6902c95a24d2c11` |
| `mcp_transition_governed_task` | `97a7d5bff92edb0e197dc1762877c14be729d454794cf38c11ce139f17ba6ba6` |
| `mcp_typecheck_s1` | `91c14b53d517c0e7461a010971758156f68b61a3df5bdbf3f7185aa1b0cd0ce6` |
| `mcp_validate_capability_contract` | `2967c2d74219f273b72deebf45d268dfc8d4e2562ad485d458cb8d6c67bde2ac` |
| `mcp_validate_tool_schema` | `3fc7d19a75bd5d319d0200a0b2a9d301e64961f3c2aa7ba7addb0f5d0a07b37f` |
| `mcp_verify_capability_release` | `8fa76a549d5e7a31ee3b6015a423d676deb042239b63ee9b87cd413c688a7de6` |
| `nigeria_bootstrap_s2` | `0a487c9d8b8942a66b101f4c8e88f049b6ab9d10a5bb63705c247c960173f585` |
| `nigeria_commit_push_s2` | `aae617d8b4c8ed642f7c4f1c17515191e79a3ccd49eb9764d6d9a5ddbf8d93b1` |
| `nigeria_deploy_s2` | `308b120bed9a036e013b1bc3e92cd097b8eb188b97f9708822d424b33d19e80a` |
| `nigeria_patch_file_s2` | `1aacad20418c8fb4fd8446aa2ea2af077dbe3b2e0af7b5ecba6d01b6a0aa46f2` |
| `nigeria_project_status_s2` | `fd8a2bcf05e78f9b7039c301f3ce02ab29a8da36bd4233615aa8d0664d4824c5` |
| `patch_mcp_code_file_s1` | `c8f06bcc47898fa800ff14202070681d04bf460ec9202d0ad0fb911feff6adfc` |
| `ping` | `1896e5f6e4998a517bf8cebc31925d30e2d9adc373bc1f2190501be1c56f8dcc` |
| `plesk_subdomain_preview_s1s2` | `390178812be843e92000238201d832012c9d9280828d8f5380d23792927a6a70` |
| `pm2_status_s1` | `81ab1e5ff8adda0d5788ffcf3df34128ed42ade22a18bff31cb7ecff1fbd4b15` |
| `pm2_status_s2` | `85e5a23078a2843def0af3cf233660de8a203fe4ce63a6cc835b9cf0cb4557f0` |
| `read_mcp_code_file_s1` | `7d847ef4ddd1087c09b9db7f24b9c7b0a5d769ea2a2ff1a18b51ef1f26c3f571` |
| `restart_legacy_funds_api_s2` | `7e7f5dab290d2ad962f04816133e1f2f3802eb2aabf003d7610960705571ae9f` |
| `restart_legacy_funds_frontend_s2` | `ac443c8e8f95a801712a49854c0c341fa04718b95116c18b8e04885dbe143c4f` |
| `restart_mcp_bridge_s1` | `09c62c423280cb7f09e6d4f21243cf9d6fc994149f6f82eb5c67314f17e8d623` |
| `rollback_sadiaaf_s1` | `b86853dd83289d2fabf5d605df6ee69feefdacfeb6eee6333ca26f9c4865bc9c` |
| `run_sql_readonly_s2` | `2a7ef1f0744193cd0e1c0cde7eefaa24d97bcc462af0f37113f33f440dc06217` |
| `sadiaaf_commit_push_s1` | `5e6f2c9ac81f0e9565d2dd236da57add987e8db0e18fad962b506e37005de869` |
| `sadiaaf_deploy_s1` | `dc957ee7bc6cb23282721531dd7be750972715aba68087e83a6a2406e7d67868` |
| `sadiaaf_git_diff_s1` | `e10cf66dad8a9636e95a65a4e4c319b61b181c5df33733f22e2de58518553689` |
| `sadiaaf_git_status_s1` | `ecef316aa71f6de39e1d16e3ffb1adcbb140453fd46cc8b1f4cbe894b21919ce` |
| `sadiaaf_list_files_s1` | `f933c2736b1419df100b2dde1af93aa49cf85b34d25516d7ffb761deb39a9062` |
| `sadiaaf_patch_file_s1` | `31b4a38b51af72fe4739aaa5cbf340e12f58b35a503c0ef1346cf319fa9f882e` |
| `sadiaaf_prepare_branch_s1` | `270328570f318e9d2a420068e4f1bba2df2d5265dc6d3906a93c7bfb17acab5a` |
| `sadiaaf_projects_context_s1` | `c59f74959eb7618f34b716c7e0e77ee5aa905d2170a51d39ec174d4b52c136d1` |
| `sadiaaf_quality_s1` | `25c65dbd9b9597a6d3be570c09211fd9792b52c366ed36d85d03c7e9eb3dbbbd` |
| `sadiaaf_quarantine_contents_s1` | `119054d3f7b30370a8d03d4f2224527efab12e1376b85120d291d571da9aa0a6` |
| `sadiaaf_read_file_s1` | `1159d2ba9665d8405fa6578ce4d7c4b7785a4fb371bf5b4a0af51ba602684024` |
| `sadiaaf_restore_quarantine_s1` | `1d8275942b4fadd0b49065f960fcc5e23267d2c5028bf5169a30a394458e6714` |
| `sadiaaf_search_code_s1` | `44dc9f781cec03b27dc6cbbb2a4a6ed655b1783b28366ed0f1615134756a4c7b` |
| `sadiaaf_status_s1` | `279af99e1da6bcce1d65991b7e3ad27d43587ea7e559c2d0682d92e55da90640` |
| `scan_mcp_secrets_s1` | `2dcc53d28a51e82cff871c3c1daefdddf95ed1e58e0b7daeb5ae06deeeef8d13` |
| `search_mcp_code_s1` | `171fc0a4649c4808a912f2c1b5c84803ebfab4f9e14d73b061ae726a31d3e2ff` |

## Contrats — http

| Outil | Empreinte de contrat |
|---|---|
| `amf_registry_native_chunk` | `4759f15e1f4e856e48bdce5e555cda5495f3e34d55a46c723808ef5bd15b500b` |
| `amf_registry_native_export` | `9d4eb96ce8e1a52a41d4ef9523da49d820b229e3a12453f24807f415d48dc0ab` |
| `amf_registry_native_info` | `2b15514da5ab86fa9700a7bf3db6b0d0e0fc24f70f868257c7c5f438f2a30b49` |
| `amf_registry_publish_download` | `edbd7f5c8eea033b92ed06cc93d78866fb9ccaf2e8e56ad2ef1efef2e9d42711` |
| `brvm_container_logs_s2` | `a00959af13bfc57e24ce3fb3ac9e9ada1879626086753b15c1625928e414accf` |
| `brvm_run_sql_readonly_s2` | `f4ed020b0f7001b23cd7d294536d10dc1b7d58a7db1d048ad908ac60406b67f7` |
| `check_disk_s1` | `5ecf83b5861f743f436558c334a4c42f9291b7faa42a43c1ab1b30149a142a17` |
| `check_disk_s2` | `49517344893e35b46dad45d2e7d76747a29d20a279b25fb336efee5f39762abe` |
| `cleanup_cache_preflight_funds_s2` | `a3ee3801065419150991810d65d851ec7c3e318412062285a542f0ea1ab0a77b` |
| `cleanup_plan_s1` | `0fca0ebee227f7e1376cb659d34ac16d46cf03fa23efbc8212f663b68f0f0552` |
| `cleanup_plan_s2` | `5a128ac23e61a94de43c2f820a40623ce336d69424a63bd016733f2fda073b35` |
| `cleanup_s2_leaf_preflight` | `483139d06d31c67ff3fdd0ee99ed222b2eb34061b916670c964d3f1a86162f8e` |
| `cleanup_s2_leaf_quarantine` | `1311bf9027de21176f0dcdff6858afb70ccc1adfff66d878b84ebab8b7b583ba` |
| `curl_domain` | `a4ba7935cb3eec6a7ec2037ed1f4bd62353233ebd89810ea73793af4b70f471b` |
| `deploy_brvm_s2` | `dda4328451dce572ac5fe3f321b189c71ed285955dd9a95d2406f4d19219794d` |
| `deploy_project_s2` | `490639b64460ac76bb3ff35154a2550a26cc84db5c8ec16989a94f44cc04ba6b` |
| `deploy_sadiaaf_s1` | `e9c67e7683ec387d054efc4fdf97ee16410b278002bc8dfd4a9de4b927e82856` |
| `docker_status_s1` | `e3a071988ebb22e0ac994b507274bf7367d2968a8e8726f56ae1374518eeb915` |
| `docker_status_s2` | `055ff2107c8ddc55d9d4e03a34f0f0aa623735349e59bd45ae2022d1a3eddc92` |
| `exec_repo_script_s2` | `72a404645caaa43542c5de649d00ea21f387794f46d028a06279e12a55463456` |
| `get_project_context` | `7d5dfe7d5413664de77683dfea7cc457e9be957afc8ea0e9b965c2d33a2c0f80` |
| `get_write_tools_context` | `4e8d5f89b7a0768bf83a46f7e26e4b3729591f650ed318e9d1c4fd5abfcdf355` |
| `git_pull_project_s2` | `9b66c3cd2835225aced191541302d555b3bcf93691eff5561a9898defe680102` |
| `git_status_project_s2` | `186bf89bb76d5f86ffa5c0c2acbd2c43d6600793deb231fa60303863a78715d0` |
| `github_account_inventory` | `472170dd3a2088b679a37a1a17b377da673c49f45e8ebec43666622b3b9a8c51` |
| `github_compare_refs` | `5f9bd7c81628fac37fbc164e2aec1a48098bae94cb8d714805a89bea0917872b` |
| `github_create_branch` | `14cc16b6a62eece3c8db4513951e5d730d3cd92205da0dad2d74811a022f0bd9` |
| `github_create_commit` | `efd3eaee0754beadc90e7ef67907fc32b9bbebb293c091c425ce107dd3652f7d` |
| `github_create_or_update_file` | `28b39f6f610629d018a47301fd2b301821187c0762ca88d23167c54410f7ad69` |
| `github_create_pull_request` | `d79bcb45bfd0d644c956cbd43872dacea085df802346a5ab2f9067a96ca0a7a4` |
| `github_durable_accounts_inventory` | `9731b4be79231898f089f454bbfb321cba83feebaa88671c84613d9d649d70d1` |
| `github_durable_accounts_status` | `318ef624bb42b6a0e1a3dda9e65f4034ee8562ba071efa60d150cf884671d9c6` |
| `github_get_branch_state` | `d037667d5fb4226423dead8d77f8ca2608822f63499e13e058111ccb328a2880` |
| `github_get_commit_checks` | `b00691a419bf5adc92a8fa9933d5ebdbad0a84d13b4dc620ef4bfddce4dd6ffa` |
| `github_get_commit_state` | `534b71960bd1a6e8ac20baa3ae5546ef4edce21dad22b9702d7e0fce41bb0c4c` |
| `github_get_commits` | `66fa9b32a8659109cf14d64ba85ffe26fa6ee75d188296cc7520da68121c1860` |
| `github_get_deployments` | `c1eeb443309f76307bbbe656b26bacc6ae76bcb98fc93138312eebe4bbfe5b26` |
| `github_get_pull_request_reviews` | `ee33d6da8c198c00e9a2dffa954153082508feb4ce90e6ca71ad498cb78668ee` |
| `github_get_pull_request_state` | `7f6ec30bac4b7b554b2ce0bdae6834bcf75bf3dd93d16cad027c795441d76ace` |
| `github_get_releases` | `ea1edfb5f0bc09b0314d370ee223fd644f25b09c4bb6e3578e36e1363c5bb5b8` |
| `github_get_repository_state` | `8cfe824f46c9d6eb9681581990b9acca429fea103ed11af3506b9ad507815236` |
| `github_get_required_checks` | `0401d85c3567ebab052333b3cdebfec02ebc4e55b879706cc384346579212353` |
| `github_get_review_threads` | `4e077701ffb63be57811e6d1e4423528a4900bbe10ed443441f74831f50f9fda` |
| `github_get_rulesets` | `839e51a705ba5118f9fb3731f5f93a6445ecc0fbec87cbe2a8cb2c3358c6bd7b` |
| `github_get_tree` | `66dc3c6aa8cfa5392fe2a3baa44e46f0980d470ddde1627d576ec7407e7eef5a` |
| `github_get_webhooks` | `6fca048b4124bd2f763fea062026da6d8f33c9b987762f7270c1d2ea9f01d0ec` |
| `github_get_workflow_runs` | `fa71a06864d6107b77b60798c9392644519001219fa004e4a9a09bbb44e5fd27` |
| `github_mark_pr_ready` | `c50ea2e2543cb7fb41294a90a6110f903005cf10014ef81be2dca4558c5d8b04` |
| `github_merge_pull_request` | `6bf4b63b7c62143397c0e7aac4ddcd609b9657dc0156ab010a89ac02ac1fe212` |
| `github_org_inventory` | `abe1a1641a631b428597968edc9af5f75dfaf731ea93703a1212343da38e04b7` |
| `github_pr_authorization_diagnostic` | `3468afd62e7acd4cdefff09fe6f2df2904d82baf87c05b82109a341bbb0eeb91` |
| `github_project_access_preflight` | `5436c353e5a4a256f78f8dfa119c066c61c187a76d04a3cd5782d67aff8d8690` |
| `github_project_v2_inventory` | `fcc1c2ce609febaf7603a2a45a811e8af601a3857a93f64555f06e06fc1ec7e2` |
| `github_project_v2_workflow_catalogue` | `455f8f46736194a00ad614281153aefaff61a30f7c30e01b4b0ad60118de81c4` |
| `github_project_v2_workflow_preflight` | `2f053569c88b2696e393a413bad4591d90b92c8e96b13f63402c5f95581b4a07` |
| `github_project_v2_workflow_run_readonly` | `7a187ee97738c815248533416ffecdb30ded7a9649d460d7bb138e8352599186` |
| `github_registry_v2_dry_run` | `b2d16db1477861e712b3aa9386c4f1d6331f68592273c920fb37e2ba4ac67671` |
| `github_reply_review_thread` | `b1d8fdfae09f7fcaa9a723a5dc2d8c93e162b7bc44ee42ef8bd0664517ea9064` |
| `github_resolve_review_thread` | `2ba7fe37f97330db52be16afe35c1c9ac7cd96f3a036c74ca5d5e956fb8810de` |
| `inspect_sadiaaf_s1` | `a956a89c02d023bb5bb4599bb0713818cc4a87f08a71ab66f170f9b0e8b304d8` |
| `legacy_funds_api_status_s2` | `881c675de81713ca89b43be21b11c0e78b2f92185944af3e82a1c567e60f0080` |
| `legacy_funds_api_test_s2` | `268736224d9eac6fb2d079bc86eed3cb6dbb176e5a706c0a98d1088f4c27ee2e` |
| `legacy_funds_frontend_build_s2` | `d5af6bdf16d25aaf44adc2ce12a649cf56af74d827f3d9684782fa820f92e432` |
| `legacy_funds_frontend_status_s2` | `31639fbe89f1c2717bdb591556794a141d75c70b55beb9b4d9dea7cd71f65e03` |
| `legacy_vhost_commit_push_s1` | `1aeaa2b63b172793d2a04ef2a444e4fe2cf1a12d78292493922ec8956f93fd2a` |
| `legacy_vhost_delete_path_s1` | `f22a485fbd5f673e9a9030028e40dba9aff3c90380edeebad564001c902ad0f0` |
| `legacy_vhost_deploy_s1` | `5a93cabe39fca40a075c35afcda6b9b45e43849c0d0c58292451bf9cd2a96b94` |
| `legacy_vhost_git_init_s1` | `0497bc2c0172f138d615bc7798846529554a2237eecc69a8d98a188c38042957` |
| `legacy_vhost_git_status_s1` | `57cde2372523cc1e0b5142a86c3bc9e6b20c505887bcc4b802e7c380559fee93` |
| `legacy_vhost_inventory_s1` | `6b049312c51a4e94f8ba23bdb08feb9d8fcbccc9ef97e16c69d7943496ee7de6` |
| `legacy_vhost_purge_s1` | `baf1042ae25817c2494e596366fed63c16e31dafca999ff63a56bb11eb43d9a1` |
| `legacy_vhost_quality_s1` | `471b45090d5e62d70b18a5a532787724bab2e0d754c72de96e3a54318d040646` |
| `legacy_vhost_read_file_s1` | `c3c0d1289a5ca7298bf6d6a09d608acb4986302b95535f90bca17375b0ec3580` |
| `legacy_vhost_search_s1` | `5e976febcbe3e7fe1e30ef47f67546ffcbecbf61afe678b5eeb5111bc34c6c09` |
| `legacy_vhost_write_file_s1` | `f4e1cb2bc1241bf5aa6aa86b02e2003a075597c1bf206e2801f8ff2ba1636020` |
| `legacy_vhosts_context_s1` | `bd63cb0a27dd34fd298ca09b6827e10c8d703edfa9ce2c75a23ba32f067b43d5` |
| `list_backups_s1` | `d7b9bdab4696a8013e500f3bbfb09845fc07868a32e2e6d56a933ce1b8df6dc5` |
| `list_backups_s2` | `a32eef6060c9b7ca864c87e39011a156761a653fc0ec7378af30ec58b78f8237` |
| `list_domains_s1` | `f05fb209f451777ee44ff71ecbc0f777e1c3508a213aa3cb649ee11d71163202` |
| `list_domains_s2` | `2767bdc7c9fd34cb78b0738fe872cb38d2c53ce2a2188d58edbd877b4931c499` |
| `list_large_files_s1` | `b0ea3f170f980cc8a9790bee515a4110be1c33ed6db060b2f1f282c6df9f850c` |
| `list_large_files_s2` | `7f2e43c789b05518f90e624559abca8930d965ffff74fcd5a8e19cbc06b0f301` |
| `list_mcp_code_files_s1` | `914d3d602ce1f148e9d79e533c2b1d52b7667ea2ffb1033739fbcbda75ce1322` |
| `logs_legacy_funds_api_s2` | `28a8e9f1947e268ac5dcc8dd069d309a0696720ae8e0aea6ed06f5129b0a514e` |
| `logs_legacy_funds_frontend_s2` | `327fb9911f302f175785cf5babf9f1cf1c690baff1b2daf881b6699a225401e5` |
| `mcp_acknowledge_governed_context` | `96e318f8ad42847b9dff14bc42abacc1a06c8c09c606ad9784102f42a1187aba` |
| `mcp_acquire_governed_lock` | `4e930712edcdb441f75d5bd6e9cece9131adc8463590ef80e7ce5a2681ee5eab` |
| `mcp_attest_client_tool_surface` | `54ff12b324b109689cdb026e92c1255cea7d99623b017606252b0733a58aa5c3` |
| `mcp_bridge` | `732cf318f17288c2772b2aea87b5e519d6ca81d646233d5fc39d36431ff4ea78` |
| `mcp_build_s1` | `2d443639439b36402499cc86adc0f871dcb9e19eebd698e578e0e83d77fd1655` |
| `mcp_claim_next_governed_task` | `6d4cf8eb6d245251cedb95ded1feee87c66d7e9bba2bd5067e85f28b15ccb929` |
| `mcp_close_governed_session` | `725bfcb53dd3d6ca06e5fbbc7648642ce104027d906713dc1fa54be8f70b0e96` |
| `mcp_container_logs_s1` | `f768b8a2b3f03c4423139883b1367c55b9dc7d067ccc47a93e9bcc9b8ca7e24b` |
| `mcp_create_governed_checkpoint` | `2ca1f2adf4b1373cec2da0a78a816daab2f4de5484718dec1176c136c71eed18` |
| `mcp_diagnose_missing_capability` | `4706b0b471ed7a2c126502db02b76fa77b968dc84c5ba58f9761e425ef86b577` |
| `mcp_discover_capabilities` | `5a086228eb558e43e94390788eb5557ce1c891e417002d198eaacd338649b507` |
| `mcp_e2_activate` | `a1508c2b51e045f5da9d1a1f90a69b9ec6c0ca523f6b6c56c4888884bdf13fdd` |
| `mcp_e2_list_continuities` | `a30cc34e96b9828764548b14aa8f4d5035eee6f05a1ba29478a13f502b93ea5a` |
| `mcp_e2_reconcile_preflight` | `a48a03d30ca73e6377128df22a29f24033e2c6eec96b2df173d5c5406be048dc` |
| `mcp_e2_recover_continuity` | `649a995aa80144bb97e9cb2e7b46e262ca88ad6f6d20860fa1cba5ee6a293242` |
| `mcp_e2_select_chantier` | `7d00fde37459086327ae7d7673dcf8af71955dae9fd7f5998b674100048290a8` |
| `mcp_get_capability_catalogue` | `9c98aea151437b94bdad4335a9d7a4d98e5b82e6cb4a97b71a3c9212da8bee81` |
| `mcp_get_capability_contract` | `612874093b99e94756c15211e882c54cec10ea153206fe17c281bd200de1fdba` |
| `mcp_get_capability_coverage` | `f72479363403f04a27d4942398143b23d4e3ce839ad444a66eced091f3f90934` |
| `mcp_get_capability_version` | `8763f08c75fb35502a9b483513caca6f1c66a0c6b1b60dd70a82dbf3fa27b5e6` |
| `mcp_get_current_state_inventory` | `20a9861ac28faa311c2365fff7929ce220fafde8dad8d1ea24abedad912e9275` |
| `mcp_get_governed_context` | `01354d532be3d2e2b307b85e247c67c2111aa85b6115279549642d8b372c31f8` |
| `mcp_get_governed_session` | `2d08c0003ad4f6cbc7afedf55b02eda03eee514533e66307f48db011f8bed8c6` |
| `mcp_get_governed_task` | `d3c53df7e2b18cefbd69f4d8231a6b6909b5ba022467bb014c75436f9948a73e` |
| `mcp_get_live_state` | `a6dd9a64fdeb27a57824961717d8267a09f34b1dba70d5170e13bc8665c36edc` |
| `mcp_get_tool_schema` | `c654bd0f434d6ce75cbbe5c3cce5be1bd5cf8e14f765de58e2e344fb330b1ca3` |
| `mcp_get_work_queue` | `3392d3fcc60e11286fe91446e6365b02d1a13ce717a2aebe3bdfd79a059d2193` |
| `mcp_git_diff_s1` | `a9286aac60036af3a34225812cdb9df35c36d8d53a2b86e5bcb5001baddf0a28` |
| `mcp_git_status_s1` | `faadf96a88fa84b7afc09bda1893a7ac7bbfbb1e4f59f1a3e235f1ae3759f3d3` |
| `mcp_governed_session_heartbeat` | `3986770a7c7916b552103a406af5db7b64459b08c30d6e92e90ccb1dc24d2ec6` |
| `mcp_infrastructure_lifecycle` | `b13dc4f851bd5c8f53f1a9a231655dfe7bf66cfa9c1edacd6ad98d2896218980` |
| `mcp_issue_plesk_web_pairing_proof` | `918f50c9b19229a40dc151d59df986c65e28db0adf81e7bdec111c6e71c4e627` |
| `mcp_list_governed_sessions` | `24e8acfcf06e5009cc3320a4ef5340839b8974d58f26afd5d809c356df025453` |
| `mcp_materialize_program_blueprint` | `cc1e54e7c6d24dad04f5a49ab2db3a95a3acd7f1bc45854d4489ffc4e3b8b392` |
| `mcp_open_governed_session` | `db141f024faf2267a79eb8205e511b5b1c15aa59ce90941001f933f78fc100ba` |
| `mcp_pause_governed_session` | `2d3b0589561e5e28c53ca4f55a67eb9cd4525c202e25ab21f9ef802785eb71fe` |
| `mcp_read_governed_request_checkpoint` | `75a684617b597c967e98fcd366c300fdf763a1884a8a41275ca034b0d226d109` |
| `mcp_reconcile_agent_intent` | `4e57c2c4ed61b9f31c4ab473971b9349957e8f6627fc4e85ca06471aea4ca2f3` |
| `mcp_reconcile_governed_context` | `b96722d8a2fa3f9e47ae09c4b71cbb9c282a5c402020322a34b6ef9fd1a108d5` |
| `mcp_reconcile_live_state` | `acf015ab4fcc62b805c078154b809f65a728328e1cd9bb38018350921ecc4b54` |
| `mcp_reconcile_s1_approved_registry_to_main` | `d19ef8fdf8d010a464d3e19c7d10772a27ffcddd4c1ccc6967bc6e4800dcbd99` |
| `mcp_reconcile_s1_to_main` | `59246a88e4d6fc81d09b38f3f2750627f4677c9a4072565b962fdc7ba87caf60` |
| `mcp_rejoin_continuity` | `5d5b3f8f8ee68a9e542f50f1c68e0c74865456df8093022f9388606ad6dda114` |
| `mcp_release_governed_lock` | `f2c133b3dbea44fb7c8e5d00a6e44ee8137f812caaaf5d1eef3bdc305317b944` |
| `mcp_resume_governed_session` | `fc027da949a023b992a0992689ee6eff34d4e9027e332ded82ad89033da980d0` |
| `mcp_resume_grt_repository_creation` | `b1ee78a7a1316777603912a064500d3b3e00938eec8abe64ab0f8db168a38d21` |
| `mcp_runtime_image_attestation_s1` | `6acc514dc0f567cb8accd1a8cef87539889e7f71bbde61db8b6e7b1e096116bb` |
| `mcp_search_capabilities` | `6ff1a214d7ab0ecbb8631f8da82e984790fad0e510632dfdea2cbe50390639e2` |
| `mcp_start_governed_request_auth` | `05d12caf9db4db46710e4e9a8e0cb9abe7efd66b799691270894ff9ef5d42868` |
| `mcp_sync_from_github_s1` | `3cf3d2cd8a693fd457561ec8ee51aea64da358fa31dbca2fa6902c95a24d2c11` |
| `mcp_transition_governed_task` | `97a7d5bff92edb0e197dc1762877c14be729d454794cf38c11ce139f17ba6ba6` |
| `mcp_typecheck_s1` | `91c14b53d517c0e7461a010971758156f68b61a3df5bdbf3f7185aa1b0cd0ce6` |
| `mcp_validate_capability_contract` | `2967c2d74219f273b72deebf45d268dfc8d4e2562ad485d458cb8d6c67bde2ac` |
| `mcp_validate_tool_schema` | `3fc7d19a75bd5d319d0200a0b2a9d301e64961f3c2aa7ba7addb0f5d0a07b37f` |
| `mcp_verify_capability_release` | `8fa76a549d5e7a31ee3b6015a423d676deb042239b63ee9b87cd413c688a7de6` |
| `nigeria_bootstrap_s2` | `0a487c9d8b8942a66b101f4c8e88f049b6ab9d10a5bb63705c247c960173f585` |
| `nigeria_commit_push_s2` | `aae617d8b4c8ed642f7c4f1c17515191e79a3ccd49eb9764d6d9a5ddbf8d93b1` |
| `nigeria_deploy_s2` | `308b120bed9a036e013b1bc3e92cd097b8eb188b97f9708822d424b33d19e80a` |
| `nigeria_patch_file_s2` | `1aacad20418c8fb4fd8446aa2ea2af077dbe3b2e0af7b5ecba6d01b6a0aa46f2` |
| `nigeria_project_status_s2` | `fd8a2bcf05e78f9b7039c301f3ce02ab29a8da36bd4233615aa8d0664d4824c5` |
| `patch_mcp_code_file_s1` | `c8f06bcc47898fa800ff14202070681d04bf460ec9202d0ad0fb911feff6adfc` |
| `ping` | `1896e5f6e4998a517bf8cebc31925d30e2d9adc373bc1f2190501be1c56f8dcc` |
| `plesk_subdomain_preview_s1s2` | `390178812be843e92000238201d832012c9d9280828d8f5380d23792927a6a70` |
| `pm2_status_s1` | `81ab1e5ff8adda0d5788ffcf3df34128ed42ade22a18bff31cb7ecff1fbd4b15` |
| `pm2_status_s2` | `85e5a23078a2843def0af3cf233660de8a203fe4ce63a6cc835b9cf0cb4557f0` |
| `read_mcp_code_file_s1` | `7d847ef4ddd1087c09b9db7f24b9c7b0a5d769ea2a2ff1a18b51ef1f26c3f571` |
| `restart_legacy_funds_api_s2` | `7e7f5dab290d2ad962f04816133e1f2f3802eb2aabf003d7610960705571ae9f` |
| `restart_legacy_funds_frontend_s2` | `ac443c8e8f95a801712a49854c0c341fa04718b95116c18b8e04885dbe143c4f` |
| `restart_mcp_bridge_s1` | `09c62c423280cb7f09e6d4f21243cf9d6fc994149f6f82eb5c67314f17e8d623` |
| `rollback_sadiaaf_s1` | `b86853dd83289d2fabf5d605df6ee69feefdacfeb6eee6333ca26f9c4865bc9c` |
| `run_sql_readonly_s2` | `2a7ef1f0744193cd0e1c0cde7eefaa24d97bcc462af0f37113f33f440dc06217` |
| `sadiaaf_commit_push_s1` | `5e6f2c9ac81f0e9565d2dd236da57add987e8db0e18fad962b506e37005de869` |
| `sadiaaf_deploy_s1` | `dc957ee7bc6cb23282721531dd7be750972715aba68087e83a6a2406e7d67868` |
| `sadiaaf_git_diff_s1` | `e10cf66dad8a9636e95a65a4e4c319b61b181c5df33733f22e2de58518553689` |
| `sadiaaf_git_status_s1` | `ecef316aa71f6de39e1d16e3ffb1adcbb140453fd46cc8b1f4cbe894b21919ce` |
| `sadiaaf_list_files_s1` | `f933c2736b1419df100b2dde1af93aa49cf85b34d25516d7ffb761deb39a9062` |
| `sadiaaf_patch_file_s1` | `31b4a38b51af72fe4739aaa5cbf340e12f58b35a503c0ef1346cf319fa9f882e` |
| `sadiaaf_prepare_branch_s1` | `270328570f318e9d2a420068e4f1bba2df2d5265dc6d3906a93c7bfb17acab5a` |
| `sadiaaf_projects_context_s1` | `c59f74959eb7618f34b716c7e0e77ee5aa905d2170a51d39ec174d4b52c136d1` |
| `sadiaaf_quality_s1` | `25c65dbd9b9597a6d3be570c09211fd9792b52c366ed36d85d03c7e9eb3dbbbd` |
| `sadiaaf_quarantine_contents_s1` | `119054d3f7b30370a8d03d4f2224527efab12e1376b85120d291d571da9aa0a6` |
| `sadiaaf_read_file_s1` | `1159d2ba9665d8405fa6578ce4d7c4b7785a4fb371bf5b4a0af51ba602684024` |
| `sadiaaf_restore_quarantine_s1` | `1d8275942b4fadd0b49065f960fcc5e23267d2c5028bf5169a30a394458e6714` |
| `sadiaaf_search_code_s1` | `44dc9f781cec03b27dc6cbbb2a4a6ed655b1783b28366ed0f1615134756a4c7b` |
| `sadiaaf_status_s1` | `279af99e1da6bcce1d65991b7e3ad27d43587ea7e559c2d0682d92e55da90640` |
| `scan_mcp_secrets_s1` | `2dcc53d28a51e82cff871c3c1daefdddf95ed1e58e0b7daeb5ae06deeeef8d13` |
| `search_mcp_code_s1` | `171fc0a4649c4808a912f2c1b5c84803ebfab4f9e14d73b061ae726a31d3e2ff` |
