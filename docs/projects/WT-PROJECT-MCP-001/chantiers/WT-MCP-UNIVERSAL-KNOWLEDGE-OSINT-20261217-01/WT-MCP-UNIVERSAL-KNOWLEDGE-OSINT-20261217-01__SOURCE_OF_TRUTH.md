# WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 — SOURCE_OF_TRUTH

> WT-PROJECT-MCP-001 · [#529](https://github.com/Patricked-code/MCP/issues/529) · Réconciliation du 30/12/2026 · [Orientation](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__DOCUMENT_AUTHORITIES.md) · [État de reprise](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__SUIVI.md)

## Architecture du mécanisme

Le framework construit une mémoire technique consultable à partir de versions et d’observations qualifiées. Le moteur de publication lit les sources du dépôt. Le lecteur Node fonctionne sur la projection publiée. Le cockpit consulte une synthèse documentaire de main. Une variation entre ces révisions impose une réconciliation.

```mermaid
flowchart TD
  A["Git main et métadonnées GitHub"] --> B["Projection et contrôle des sources"]
  C["Instantanés historiques UTL et MCPWork"] --> B
  B --> D["knowledge sur mcp/state/current"]
  D --> E["Discovery et modèle relationnel"]
  E --> F["Recherche et préparation"]
  G["Inventaire MCP autorisé"] --> F
  H["Journal 529 et dossier chantier"] --> I["Rejoin"]
  H --> J["Cockpit authentifié"]
  F --> K["Intervention gouvernée"]
  I --> K
  K --> L["CI et déploiement admissible"]
  L --> G
  L --> H
```

| Couche | Fichiers et comportement | Contrôle |
|---|---|---|
| Collecte | [Publication](https://github.com/Patricked-code/MCP/blob/025dd1f9c0576dca11796c31996a9b7e33518ff8/.github/workflows/mcp-knowledge-publication.yml), [générateur](https://github.com/Patricked-code/MCP/blob/025dd1f9c0576dca11796c31996a9b7e33518ff8/scripts/knowledge-projection.mjs) | push sur main, planification aux minutes 17 et 47 et déclenchement manuel. Vérifier résultat et sourceCommit |
| Provenance | [Sept sources](https://github.com/Patricked-code/MCP/blob/025dd1f9c0576dca11796c31996a9b7e33518ff8/scripts/knowledge-osint-snapshot.mjs), [maintenance](https://github.com/Patricked-code/MCP/blob/025dd1f9c0576dca11796c31996a9b7e33518ff8/scripts/knowledge-osint-maintenance.mjs), [intégrité](https://github.com/Patricked-code/MCP/blob/025dd1f9c0576dca11796c31996a9b7e33518ff8/scripts/knowledge-publication-integrity.mjs) | Filiation des blobs, détection de doublons et de références absentes. Aucune exécution des brouillons importés |
| Projection | [Entrée](https://github.com/Patricked-code/MCP/blob/ec9f83c3e35b2692c2fb00a8c250f57f6f118e21/knowledge/START_HERE.md), [état](https://github.com/Patricked-code/MCP/blob/ec9f83c3e35b2692c2fb00a8c250f57f6f118e21/knowledge/CURRENT_STATE.json), [sources](https://github.com/Patricked-code/MCP/blob/ec9f83c3e35b2692c2fb00a8c250f57f6f118e21/knowledge/SOURCE_INDEX.json), [capacités](https://github.com/Patricked-code/MCP/blob/ec9f83c3e35b2692c2fb00a8c250f57f6f118e21/knowledge/CAPABILITY_INDEX.json) | 025dd1f9c0576dca11796c31996a9b7e33518ff8 → ec9f83c3e35b2692c2fb00a8c250f57f6f118e21. 1 167 fichiers sur 1 167, 271 sources, 312 tests, 19 820 symboles, 53 095 appels candidats. Métadonnées paginées non atomiques, couverture sémantique non attestée |
| Capacités | Profils distincts de la même projection | 245 standalone et 246 HTTP. Différence observée mcp_issue_plesk_web_pairing_proof. Vérifier l’exposition réelle par client |
| Exploitation | [Guide](https://github.com/Patricked-code/MCP/blob/ec9f83c3e35b2692c2fb00a8c250f57f6f118e21/knowledge/discovery/README.md), [lecteur](https://github.com/Patricked-code/MCP/blob/ec9f83c3e35b2692c2fb00a8c250f57f6f118e21/knowledge/discovery/query.mjs), [graphe](https://github.com/Patricked-code/MCP/blob/ec9f83c3e35b2692c2fb00a8c250f57f6f118e21/knowledge/discovery/OSINT_RELATIONS.mmd), [modèle](https://github.com/Patricked-code/MCP/blob/ec9f83c3e35b2692c2fb00a8c250f57f6f118e21/knowledge/discovery/EXPERIENCE_PATHS.json) | Recherche, préparation, impact, relations, delta. Branche d’exposition non déployable |
| Reprise | [Adaptateur initial](https://github.com/Patricked-code/MCP/blob/025dd1f9c0576dca11796c31996a9b7e33518ff8/src/tools/missionContinuity.ts), [modifications #650](https://github.com/Patricked-code/MCP/pull/650/files), [SUIVI](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__SUIVI.md) | Dépôt public vérifié et SHA fixe. Journal #529 distinct de #430. Contrôler séparément les permissions |
| Interface | src/web/cockpitRoutes.ts, cockpitShell.ts, cockpitOsint.ts, consoleUi.ts, escapeHtml.ts | GET /cockpit/osint, garde de connexion et limitation du cockpit. Lecture du fichier TASKS sur main, filtrage côté serveur. Si source incohérente, réponse 503 sans compteur inventé |
| Tests | [Projection](https://github.com/Patricked-code/MCP/blob/025dd1f9c0576dca11796c31996a9b7e33518ff8/tests/knowledge-projection.test.mjs), tests/missionContinuityTool.test.ts et tests/cockpitOsint.test.ts | Rejouer avant publication et après changement de modèle. [Recette réelle](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__TODO.md) |

## Dictionnaire et compatibilité avec UTL

42 tables logiques, 190 champs et 55 références recomptés. Astérisque pour clé primaire, flèche vers table cible, ? pour champ nullable. La colonne SQL indique les candidats déclarés dans le modèle, sans promotion automatique. Les rapprochements ponctuels de PR, commit, issue et preuve figurent dans [CP-073](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8155739683). Seul le même identifiant dans le même espace avec cardinalité contrôlée peut établir une équivalence.

| Table | Stockage | Champs et relations | Candidat UTL |
|---|---|---|---|
| PROJECT | framework.identityAndTracking.identity.projectId | project_id* text, identity_status text | utl_mandates |
| CHANTIER | framework.identityAndTracking.identity | chantier_id* text, project_id reference → PROJECT, name text, classification text, issue_number reference → ISSUE, repository_id text, branch text, created_at datetime, runtime_admission text | utl_continuities |
| OBJECTIVE | relationalModel.objectives | objective_id* text, chantier_id reference → CHANTIER, title text, purpose text, status text, authority_issue reference → ISSUE | Non attesté |
| DECISION | relationalModel.decisions | decision_id* text, chantier_id reference → CHANTIER, title text, status text, supersedes? reference → DECISION, evidence_url? text?, recorded_at? datetime?, provenance text | Non attesté |
| INSTRUCTION | relationalModel.instructions | instruction_id* text, decision_id reference → DECISION, lot_id reference → LOT, title text, status text, acceptance text | Non attesté |
| MESSAGE | relationalModel.messages | message_id* text, chantier_id reference → CHANTIER, sequence int, previous? reference → MESSAGE, decision_id reference → DECISION, summary text, evidence_url? text?, timestamp_utc? datetime?, exact_transcript bool, privacy text, status text | Non attesté |
| AXIS | framework.identityAndTracking.logicalSubworkstreams | axis_id* text, chantier_id reference → CHANTIER, title text, kind text | Non attesté |
| LOT | framework.identityAndTracking.logicalLots | lot_id* text, axis_id reference → AXIS, title text, status text, kind text | Non attesté |
| STATE | framework.identityAndTracking.logicalStates | state_id* text, chantier_id reference → CHANTIER, name text, coverage text | Non attesté |
| FAMILY | framework.identityAndTracking.interventionTaxonomy.families | family_id* text, chantier_id reference → CHANTIER, name text | Non attesté |
| METHOD | methods | method_id* text, title text, status text, steps json, limits text | utl_circuits |
| ISSUE | issues | issue_number* int, title text, state text, updated_at datetime, url text, kind text | Non attesté |
| PULL_REQUEST | derived references from methods and relatedAuthorityRefs | pr_number* int, url text, observed_state? text? | utl_pr_links |
| SOURCE | framework.sources + identityAndTracking.sourceAuthorities, dedup by path | source_path* text, blob_sha text, url text | utl_source_documents |
| ENTRY_POINT | framework.identityAndTracking.entryPoints | path* text, url text | Non attesté |
| PLAN | relationalModel.lotPlans | plan_id* text, lot_id reference → LOT, action text, acceptance text, status text, source_issue reference → ISSUE, execution_order? int, prerequisite_lot_ids? json, evidence_refs? json | Non attesté |
| WORK | relationalModel.work | work_id* text, lot_id reference → LOT, checkpoint_id? reference → CHECKPOINT, title text, status text, acceptance text, next_action text, kind text | utl_work_items, utl_item_continuities, utl_item_circuits |
| CHECKPOINT | framework.continuity.initialCheckpoints | checkpoint_id* text, chantier_id reference → CHANTIER, previous? reference → CHECKPOINT, source_commit text, branch_after text, evidence text, recorded_at? datetime?, event text | Non attesté |
| COMMIT | framework.identityAndTracking.checkpointCommitGroups | sha* text, checkpoint_id reference → CHECKPOINT, url text | Non attesté |
| EVIDENCE | derived provenance links from methods, decisions, messages and checkpoints | url* text, kind text, verification_status text | Non attesté |
| RISK | relationalModel.risks | risk_id* text, lot_id reference → LOT, title text, status text, mitigation text | Non attesté |
| PROMPT | framework.identityAndTracking.resume | prompt_id* text, chantier_id reference → CHANTIER, prompt text, next_checkpoint text, latest_evidence text | Non attesté |
| OBJECTIVE_LOT | objectives[].lotIds | objective_id* reference → OBJECTIVE, lot_id* reference → LOT | Non attesté |
| OBJECTIVE_STATE | objectives[].stateIds | objective_id* reference → OBJECTIVE, state_id* reference → STATE | Non attesté |
| DECISION_OBJECTIVE | decisions[].goalIds | decision_id* reference → DECISION, objective_id* reference → OBJECTIVE | Non attesté |
| METHOD_ISSUE | methods[].issueNumbers | method_id* reference → METHOD, issue_number* reference → ISSUE | Non attesté |
| METHOD_PR | methods[].prNumbers | method_id* reference → METHOD, pr_number* reference → PULL_REQUEST | Non attesté |
| METHOD_EVIDENCE | methods[].provenance | method_id* reference → METHOD, url* reference → EVIDENCE | Non attesté |
| ISSUE_REFERENCE | issues[].explicitReferences | from_issue* reference → ISSUE, target_kind* text, target_number* int, relation text, resolution_status text | Non attesté |
| DIRECTION | relationalModel.directions | direction_id* text, objective_id reference → OBJECTIVE, title text, status text | Non attesté |
| DIRECTION_DECISION | directions[].decisionIds | direction_id* reference → DIRECTION, decision_id* reference → DECISION | Non attesté |
| DELIVERABLE | relationalModel.deliverables | deliverable_id* text, work_id reference → WORK, checkpoint_id? reference → CHECKPOINT, title text, status text, reference? text? | Non attesté |
| VALIDATION | relationalModel.validationRecords | validation_id* text, checkpoint_id? reference → CHECKPOINT, title text, scope text, status text | utl_reconciliation_runs |
| METHOD_LOT | methodRelations[].lotIds | method_id* reference → METHOD, lot_id* reference → LOT | Non attesté |
| METHOD_STATE | methodRelations[].stateIds | method_id* reference → METHOD, state_id* reference → STATE | Non attesté |
| METHOD_FAMILY | methodRelations[].familyIds | method_id* reference → METHOD, family_id* reference → FAMILY | Non attesté |
| RELATION_TYPE | relationalModel.meshContract.relationTypes | type* text, meaning text | Non attesté |
| MESH_ENTITY | derived mesh.nodes | entity_id* text, kind text, label text, source_revision text, provenance text, status? text?, metadata json | Non attesté |
| MESH_RELATION | derived mesh.edges | from_id* reference → MESH_ENTITY, to_id* reference → MESH_ENTITY, predicate* text, provenance* text, type reference → RELATION_TYPE, source_revision text | Non attesté |
| OBSERVATION | relationalModel.meshContract.observations | observation_id* text, checkpoint_id reference → CHECKPOINT, scope text, status text, evidence text, source_revision text | utl_runtime_observations |
| CHANGE | relationalModel.meshContract.changes | change_id* text, checkpoint_id reference → CHECKPOINT, operation text, scope text, before_ref? text?, after_ref? text?, status text | Non attesté |
| UNRESOLVED_REFERENCE | derived mesh unresolved references | entity_id* reference → MESH_ENTITY, reason text, next_action text, status text | Non attesté |

Le [SQL examiné](https://github.com/Patricked-code/MCP/blob/6516b4ab6d320739016f0229e75afbf51de324c5/docs/audits/utl-reconciliation/utl_reconciliation_schema.sql) distingue mandate_id et project_id, continuity_id et chantier_id, work_item_id et WORK logique. utl_pr_links a pour clé composée pr_number, work_item_id et relation. Une correspondance sur le numéro de PR seul ne donne donc pas une relation 1:1. Les ponts item_continuities et item_circuits se testent par paire. Un snapshot_id de réconciliation ou un observation_id local ne suffit pas à identifier une validation ou un événement global. Conserver les références externes et toutes les non-correspondances.

## Historique conservé avant la réconciliation du 30 décembre

> Project UID documentaire : WT-PROJECT-MCP-001. Continuité : WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01.

- Autorité du chantier : [issue #529](https://github.com/Patricked-code/MCP/issues/529).
- Connaissance permanente : branche `mcp/state/current`, fichiers `knowledge/`.
- Manifeste courant : `knowledge/CURRENT_STATE.json`.
- Index de découverte : `knowledge/discovery/README.md`.
- Registre d'expérience : `knowledge/discovery/EXPERIENCE_PATHS.json`.
- Relations OSINT : `knowledge/discovery/OSINT_RELATIONS.md` et `.mmd`.
- Moteur de requête : `knowledge/discovery/query.mjs` et tests `query.test.mjs`.

## Architecture de publication et de reprise

Le workflow `.github/workflows/mcp-knowledge-publication.yml` prévisualise une proposition et génère la projection depuis la révision de main. Le générateur `scripts/knowledge-projection.mjs` produit les index du dépôt, de ses capacités, des relations et de l’historique. `scripts/knowledge-publication-integrity.mjs` contrôle les liens d’outils précédents et recalcule le manifeste sur les octets enrichis. Une lecture incomplète de l’arbre antérieur interdit leur remplacement.

La [PR #627](https://github.com/Patricked-code/MCP/pull/627) complète le flux existant. Les identifiants historiques publics de `scripts/knowledge-osint-snapshot.mjs` sont reliés aux plans par `scripts/knowledge-osint-maintenance.mjs`. Le modèle de `EXPERIENCE_PATHS.json` conserve les validations antérieures et distingue les travaux logiques des tâches attribuées. Les relations et le lecteur autonome sont dérivés du même modèle. Les positions dans les branches historiques restent documentaires. Une correspondance SQL candidate ne déclenche aucune écriture.

Pour reprendre, comparer `CURRENT_STATE.json` à main, contrôler les dix empreintes avec `node knowledge/discovery/query.mjs integrity`, puis lire la dernière preuve de [#529](https://github.com/Patricked-code/MCP/issues/529). La projection seule ne donne ni accès privé ni preuve de présence sur S1 ou S2. La reprise opérationnelle doit relire l’inventaire MCP et les autorités de session et de tâche.
