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

### Contrôle des 42 tables sur les données publiées

[scripts/osint-dictionary-audit.mjs](../../../../../scripts/osint-dictionary-audit.mjs) lit la [projection a74a1d57](https://github.com/Patricked-code/MCP/tree/a74a1d5709c466b0656304de76421c308170ddb9/knowledge), source 5ce34e55, sans réseau ni écriture. Il construit en mémoire les lignes de chaque table et vérifie clé unique, type, champ obligatoire et existence de chaque référence.

- 161 605 lignes contrôlées. 41 tables cohérentes, aucun doublon, aucun orphelin, aucun champ obligatoire vide, aucun type inattendu.
- UNRESOLVED_REFERENCE est vide car le maillage publie zéro référence non résolue. S’il en publiait, la table deviendrait NOT_MATERIALIZED, car seul leur nombre est publié.
- 73 contre-exemples injectés, un doublon par table non vide et un orphelin par table portant une référence. Tous détectés.

Lignes par table : PROJECT 1 · CHANTIER 1 · OBJECTIVE 6 · DECISION 18 · INSTRUCTION 18 · MESSAGE 13 · AXIS 12 · LOT 20 · STATE 24 · FAMILY 40 · METHOD 19 · ISSUE 142 · PULL_REQUEST 37 · SOURCE 30 · ENTRY_POINT 18 · PLAN 20 · WORK 32 · CHECKPOINT 14 · COMMIT 46 · EVIDENCE 137 · RISK 9 · PROMPT 1 · OBJECTIVE_LOT 20 · OBJECTIVE_STATE 43 · DECISION_OBJECTIVE 39 · METHOD_ISSUE 26 · METHOD_PR 40 · METHOD_EVIDENCE 108 · ISSUE_REFERENCE 41 · DIRECTION 6 · DIRECTION_DECISION 39 · DELIVERABLE 8 · VALIDATION 5 · METHOD_LOT 61 · METHOD_STATE 92 · METHOD_FAMILY 78 · RELATION_TYPE 16 · MESH_ENTITY 77 700 · MESH_RELATION 82 590 · OBSERVATION 27 · CHANGE 8 · UNRESOLVED_REFERENCE 0.

Relevé du 1er janvier 2027 : l’ajout des checkpoints du journal (#677) avait mis `CHECKPOINT` en écart. `source_commit` et `branch_after` sont désormais facultatifs pour cette table. Résultat après correction : 41 cohérentes, 1 vide, 165 236 lignes. Les tests de publication vérifient maintenant ce contrôle. Détail : [preuves URHKD](./subchantiers/WT-MCP-URHKD-20261231-01/WT-MCP-URHKD-20261231-01__EVIDENCE_INDEX.md).

```sh
node scripts/osint-dictionary-audit.mjs <copie locale de knowledge>
```

Ce contrôle prouve la cohérence interne du modèle, pas son équivalence avec UTL ni l’exhaustivité des sources.

### État des correspondances UTL

La colonne « Candidat UTL » du tableau conserve les candidats déclarés. Les verdicts viennent de [CP-073](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8155739683), fait sur l’archive #372. Les 38 tables non rapprochées ont été réexaminées le 30 décembre, voir la fiche ci-dessous.

| Verdict | Tables | Portée |
|---|---|---|
| Rapprochées sur leur clé | PULL_REQUEST, COMMIT, ISSUE, EVIDENCE | 186 PR et 309 commits de l’archive. ISSUE seulement pour #349 et #359, EVIDENCE pour sept témoins |
| Candidat écarté, aucune identité de clé | PROJECT, CHANTIER, METHOD, SOURCE, WORK, VALIDATION, OBSERVATION | Un mandat n’est pas un projet, un instantané n’est pas une validation |
| Aucune correspondance démontrée | Les 31 autres | Non-correspondance motivée ci-dessous, à confirmer par l’autorité UTL. Ne pas créer d’équivalence par ressemblance de nom |

#### Fiche de rapprochement des 38 tables

**Autorité UTL.** Le [registre des registres](https://github.com/Patricked-code/MCP/blob/23337610a33300e395bd869388c3bbb0f1a1e37c/docs/governance/canonical-project/01-authorities/REGISTRY_OF_REGISTRIES.md) (#389, brouillon) désigne la [PR #372](https://github.com/Patricked-code/MCP/pull/372), ouverte et en brouillon. Son seul auteur observé est le compte Patricked-code. Aucun autre responsable UTL n’est attesté. Ses documents se déclarent préparatoires.

**Méthode.** Base UTL reconstruite en local par les quatre scripts de #372 au commit 6516b4ab, 32 tables et 10 vues, intégrité correcte, aucune clé étrangère cassée. Clés des 42 tables OSINT extraites de la projection de b840d29d par le script d’audit. Valeurs comparées à chaque colonne UTL, puis sens des objets relu. Une égalité entre petits entiers, par exemple un numéro d’issue et un rang, n’est pas une correspondance.

**Résultat.** Aucune valeur de clé commune pour les 7 candidats écartés. Parmi les 31 autres, seules METHOD_PR, METHOD_EVIDENCE et METHOD_ISSUE offrent une jointure partielle sur une de leurs deux clés. L’archive UTL s’arrête au 31 octobre 2026, avant la création de #529. Une absence prouve donc l’état de l’archive, pas une impossibilité.

| Table OSINT | Clé | Lignes | Candidat UTL | Constat | Preuve qui changerait le verdict |
|---|---|---|---|---|---|
| PROJECT | project_id | 1 | utl_mandates | 2 mandats, GD-U #349 et pilote E2 #359. Le projet MCP les contient, il n’est pas l’un d’eux | Un champ projet dans UTL |
| CHANTIER | chantier_id | 1 | utl_continuities | 1 continuité, celle du pilote E2. #529 n’y est pas enregistré | Une ligne UTL pour la continuité #529 |
| METHOD | method_id | 19 | utl_circuits | 1 circuit d’entrée E2. Un circuit décrit un parcours, pas une méthode | Une méthode déclarée comme circuit par l’autorité UTL |
| SOURCE | source_path | 30 | utl_source_documents | 5 extraits de #370 et #371. Aucun chemin commun avec les 30 sources OSINT | Une source partagée, même chemin et même blob |
| WORK | work_id | 32 | utl_work_items et ses deux tables de liaison | 3 travaux, TB-W3-F-03, GD-U-01 et PILOT-E2-01. Aucun ne relève de #529 | Un identifiant de travail UTL attribué à une opération de #529 |
| VALIDATION | validation_id | 5 | utl_reconciliation_runs | 1 passage d’import daté. Un passage n’est pas une validation de périmètre | Une validation UTL avec périmètre et point de reprise |
| OBSERVATION | observation_id | 27 | utl_runtime_observations | 1 relevé d’alignement. Les 27 observations OSINT portent sur le maillage | Une observation commune, même révision et même périmètre |
| OBJECTIVE | objective_id | 6 | Aucun | Clé propre au programme #529. Aucune colonne UTL ne porte ce type d’objet | Un identifiant UTL déclaré par son autorité pour le même objet |
| DECISION | decision_id | 18 | Aucun | Clé propre au programme #529. Aucune colonne UTL ne porte ce type d’objet | Un identifiant UTL déclaré par son autorité pour le même objet |
| INSTRUCTION | instruction_id | 18 | Aucun | Clé propre au programme #529. Aucune colonne UTL ne porte ce type d’objet | Un identifiant UTL déclaré par son autorité pour le même objet |
| MESSAGE | message_id | 13 | Aucun | Clé propre au programme #529. Aucune colonne UTL ne porte ce type d’objet | Un identifiant UTL déclaré par son autorité pour le même objet |
| AXIS | axis_id | 12 | Aucun | Clé propre au programme #529. Aucune colonne UTL ne porte ce type d’objet | Un identifiant UTL déclaré par son autorité pour le même objet |
| LOT | lot_id | 20 | Aucun | Clé propre au programme #529. Aucune colonne UTL ne porte ce type d’objet | Un identifiant UTL déclaré par son autorité pour le même objet |
| STATE | state_id | 24 | Aucun | Clé propre au programme #529. Aucune colonne UTL ne porte ce type d’objet | Un identifiant UTL déclaré par son autorité pour le même objet |
| FAMILY | family_id | 40 | Aucun | Clé propre au programme #529. Aucune colonne UTL ne porte ce type d’objet | Un identifiant UTL déclaré par son autorité pour le même objet |
| ENTRY_POINT | path | 18 | Aucun | Chemins de fichiers d’entrée de #529. Aucune valeur commune | Une source partagée, même chemin |
| PLAN | plan_id | 20 | Aucun | Clé propre au programme #529. Aucune colonne UTL ne porte ce type d’objet | Un identifiant UTL déclaré par son autorité pour le même objet |
| CHECKPOINT | checkpoint_id | 14 | Aucun | Clé propre au programme #529. Aucune colonne UTL ne porte ce type d’objet | Un identifiant UTL déclaré par son autorité pour le même objet |
| RISK | risk_id | 9 | Aucun | Clé propre au programme #529. Aucune colonne UTL ne porte ce type d’objet | Un identifiant UTL déclaré par son autorité pour le même objet |
| PROMPT | prompt_id | 1 | Aucun | Clé propre au programme #529. Aucune colonne UTL ne porte ce type d’objet | Un identifiant UTL déclaré par son autorité pour le même objet |
| OBJECTIVE_LOT | objective_id, lot_id | 20 | Aucun | Association dont les deux clés sont propres à #529 | Dépend du verdict des deux tables reliées |
| OBJECTIVE_STATE | objective_id, state_id | 43 | Aucun | Association dont les deux clés sont propres à #529 | Dépend du verdict des deux tables reliées |
| DECISION_OBJECTIVE | decision_id, objective_id | 39 | Aucun | Association dont les deux clés sont propres à #529 | Dépend du verdict des deux tables reliées |
| METHOD_ISSUE | method_id, issue_number | 26 | Aucun | Association. Seules #349 et #359 existent comme issues canoniques dans UTL. METHOD n’a pas d’équivalent | Un équivalent UTL de METHOD. La jointure par issue reste utilisable sans lui |
| METHOD_PR | method_id, pr_number | 40 | Aucun | Association. Seule la clé pr_number peut se joindre, 20 de ses 36 valeurs figurent dans l’archive. METHOD n’a pas d’équivalent | Un équivalent UTL de METHOD. La jointure par PR reste utilisable sans lui |
| METHOD_EVIDENCE | method_id, url | 108 | Aucun | Association. Seule la clé url peut se joindre, 21 de ses 99 valeurs figurent dans l’archive. METHOD n’a pas d’équivalent. Ces URL sont des PR | Un équivalent UTL de METHOD. La jointure par URL reste utilisable sans lui |
| ISSUE_REFERENCE | from_issue, target_kind, target_number | 41 | Aucun | Lien issue vers issue ou PR. UTL ne stocke pas les références entre issues. Une égalité de numéro ne prouve pas le lien | Une table UTL de références entre issues |
| DIRECTION | direction_id | 6 | Aucun | Clé propre au programme #529. Aucune colonne UTL ne porte ce type d’objet | Un identifiant UTL déclaré par son autorité pour le même objet |
| DIRECTION_DECISION | direction_id, decision_id | 39 | Aucun | Association dont les deux clés sont propres à #529 | Dépend du verdict des deux tables reliées |
| DELIVERABLE | deliverable_id | 8 | Aucun | Clé propre au programme #529. Aucune colonne UTL ne porte ce type d’objet | Un identifiant UTL déclaré par son autorité pour le même objet |
| METHOD_LOT | method_id, lot_id | 61 | Aucun | Association dont les deux clés sont propres à #529 | Dépend du verdict des deux tables reliées |
| METHOD_STATE | method_id, state_id | 92 | Aucun | Association dont les deux clés sont propres à #529 | Dépend du verdict des deux tables reliées |
| METHOD_FAMILY | method_id, family_id | 78 | Aucun | Association dont les deux clés sont propres à #529 | Dépend du verdict des deux tables reliées |
| RELATION_TYPE | type | 16 | Aucun | Vocabulaire du maillage. UTL encode ses relations dans ses tables | Un vocabulaire de relations publié par UTL |
| MESH_ENTITY | entity_id | 77806 | Aucun | Nœuds calculés à chaque publication. Aucune clé commune | Sans objet, table dérivée. Comparer les tables sources |
| MESH_RELATION | from_id, to_id, predicate, provenance | 82717 | Aucun | Arêtes calculées à chaque publication | Sans objet, table dérivée. Comparer les tables sources |
| CHANGE | change_id | 8 | Aucun | Clé propre au programme #529. Aucune colonne UTL ne porte ce type d’objet | Un identifiant UTL déclaré par son autorité pour le même objet |
| UNRESOLVED_REFERENCE | entity_id | 0 | Aucun | Table vide à cette révision | Sans objet tant que la table est vide |

Rejoué aussi pour les 4 tables rapprochées. PULL_REQUEST a 20 valeurs sur 37 dans l’archive, EVIDENCE 21 sur 137 en URL de PR, ISSUE 2 sur 142, #349 et #359. COMMIT en a 0 sur 46. La clé est la même, mais les commits de #529 sont postérieurs à l’archive ou restés sur des branches. Les 309 commits de CP-073 viennent d’un autre périmètre.

### Couverture des 24 dimensions

Lecture de la projection de b840d29d. Elle déclare chaque dimension INDIVIDUAL_SEMANTIC_COVERAGE_NOT_CERTIFIED. Cette table ne relève pas ce niveau. Elle indique où chercher et ce qui manque.

| Dimension | Nom dans le modèle | Source principale | Méthodes reliées | Limite ou lacune |
|---|---|---|---|---|
| STATE-01 | source code | SOURCE_INDEX | 2 | Dépôt MCP seulement |
| STATE-02 | architecture | ARCHITECTURE_INDEX | 3 | Appels candidats, analyse statique |
| STATE-03 | capabilities | CAPABILITY_INDEX | 4 | Un nom exposé ne prouve pas son contrat |
| STATE-04 | dependencies | ARCHITECTURE_INDEX | 4 | Analyse statique |
| STATE-05 | GitHub repository | GITHUB_WORK_INDEX | 3 | Lecture non atomique |
| STATE-06 | servers | Lecture live autorisée | 6 | Rien n’est publié, volontaire |
| STATE-07 | runtime | Lecture live autorisée | 4 | Rien n’est publié, volontaire |
| STATE-08 | integrations | EXPERIENCE_PATHS | 8 | Raccordement privé à #555 ouvert |
| STATE-09 | programs | WORK_CONTEXT | 1 | Correspondances sémantiques, lot 09 |
| STATE-10 | work | WORK_CONTEXT | 4 | Lot 09 |
| STATE-11 | candidate developments | GITHUB_WORK_INDEX | 3 | Existence prouvée, pas la valeur |
| STATE-12 | historical developments | HISTORY_INDEX | 2 | Archives hors échantillon non qualifiées |
| STATE-13 | discovery | query.mjs | 3 | Aucun signalé |
| STATE-14 | understanding | EXPERIENCE_PATHS | 0 | Aucune méthode reliée |
| STATE-15 | positioning | query.mjs | 5 | Attestations du lot 15 |
| STATE-16 | intervention | INTERVENTION_FLOW | 1 | Une seule méthode reliée |
| STATE-17 | audit | EXPERIENCE_PATHS | 4 | Rapports Actions expirables |
| STATE-18 | alignment | CURRENT_STATE | 5 | Valable à une date seulement |
| STATE-19 | tests | ARCHITECTURE_INDEX | 6 | Imports, pas la couverture exécutée |
| STATE-20 | delivery | GITHUB_WORK_INDEX | 6 | Lot 13 pour l’historique ancien |
| STATE-21 | governance | CURRENT_STATE | 5 | Obligations de deux autres chantiers |
| STATE-22 | continuity | CONTINUITY_INDEX | 6 | 29 sujets sans liste source |
| STATE-23 | incidents and resolutions | EXPERIENCE_PATHS | 5 | Incidents hors échantillon |
| STATE-24 | knowledge coverage | EXPERIENCE_PATHS | 2 | Couverture sémantique non certifiée |

## Rapprochement du lot 09

[Catalogue HTTP](https://github.com/Patricked-code/MCP/blob/ec9f83c3e35b2692c2fb00a8c250f57f6f118e21/knowledge/CAPABILITY_INDEX.json) confronté au [référentiel de #514](https://github.com/Patricked-code/MCP/blob/1368c1399476324595a030bc794f88009eca24de/docs/governance/mcp-capability-requirements-index-20261202.json) par égalité exacte du nom. Sur 246 outils HTTP, 120 noms se retrouvent dans les 120 natifs initiaux, 60 dans les 967 candidats et 66 sont hors de cet index. La colonne vide de correspondance est représentée par un tiret. Un nom ne prouve ni équivalence du contrat ni installation privée. Par exemple, mcp_rejoin_continuity est déjà exposé alors que sa clé historique est MCP-CAP-0718.

Le programme observé compte 42 travaux et 107 propositions. La définition #514 contient 37 lots et 159 sous-lots. Ces totaux sont indépendants du programme #529. [Raccordement #235](https://github.com/Patricked-code/MCP/issues/235#issuecomment-8112902494) et [transmission #555](https://github.com/Patricked-code/MCP/issues/555#issuecomment-8109507389) à confronter à la lecture privée autorisée.

### Comparaison des contrats du 31 décembre 2026

Comparaison par empreinte de contrat, plus stricte que le nom. Sources : [définition de #514](https://github.com/Patricked-code/MCP/blob/1368c1399476324595a030bc794f88009eca24de/src/capabilityProduction/definition.json), qui porte 172 outils historiques avec leur empreinte, et le catalogue HTTP publié au commit 8d95004edd9aa31072af22f3e1f5b099d8920ad4.

| Périmètre | Nombre | Constat |
|---|---|---|
| Outils historiques de #514 au contrat identique | 170 | Correspondance attestée par nom et empreinte |
| Outils historiques au contrat modifié | 2 | `mcp_rejoin_continuity` et `mcp_issue_plesk_web_pairing_proof`. Même nom, contrat évolué, à actualiser dans #514 par son propriétaire |
| Présents dans l’index de #514 sans empreinte | 8 | Livrés après le relevé de #514 : `github_create_issue`, `github_create_release`, `github_delete_branch`, `github_dispatch_workflow`, `github_get_environments`, `github_get_mergeability`, `github_request_review`, `github_update_issue`. Correspondance nominale seulement |
| Hors index | 66 | Ajoutés entre le 24 et le 29 décembre, après l’index du 2 décembre. Aucune clé MCPWork à inventer |

Origine des 66 outils hors index, établie par le premier commit qui introduit chaque nom dans src : [#580](https://github.com/Patricked-code/MCP/pull/580) 3, [#583](https://github.com/Patricked-code/MCP/pull/583) 2, [#584](https://github.com/Patricked-code/MCP/pull/584) 1, [#586](https://github.com/Patricked-code/MCP/pull/586) 6, [#588](https://github.com/Patricked-code/MCP/pull/588) 7, [#592](https://github.com/Patricked-code/MCP/pull/592) 9, [#593](https://github.com/Patricked-code/MCP/pull/593) 2, [#594](https://github.com/Patricked-code/MCP/pull/594) 3, [#595](https://github.com/Patricked-code/MCP/pull/595) 3, [#596](https://github.com/Patricked-code/MCP/pull/596) 2, [#597](https://github.com/Patricked-code/MCP/pull/597) 1, [#598](https://github.com/Patricked-code/MCP/pull/598) 3, [#599](https://github.com/Patricked-code/MCP/pull/599) 1, [#600](https://github.com/Patricked-code/MCP/pull/600) 3, [#601](https://github.com/Patricked-code/MCP/pull/601) 3, [#606](https://github.com/Patricked-code/MCP/pull/606) 1. Seize autres viennent des commits 49fdbe37 (8) et 22664b26 (8).

Les 2 contrats modifiés et les 74 outils sans empreinte de référence sont la liste exacte à reprendre dans #514. Cette liste ne vaut ni équivalence sémantique, ni raccordement privé à #555.

### Catalogue servi et catalogue publié

Lecture du serveur le 31 décembre 2026 à 00:26 UTC. GitHub, S1 et le service en cours étaient au commit 8d95004edd9aa31072af22f3e1f5b099d8920ad4. Les 246 noms et les 246 empreintes servis sont identiques à la publication du même commit. Empreinte commune du catalogue : e372c8c7c76105637d1381a9f4d8613855699e114aacefdeb849a7a70ee185b5.

<details>
<summary>Consulter les 246 correspondances nominales</summary>

| Outil HTTP | Clé de référence |
|---|---|
| `amf_registry_native_chunk` | MCP-NATIVE-0001 |
| `amf_registry_native_export` | MCP-NATIVE-0002 |
| `amf_registry_native_info` | MCP-NATIVE-0003 |
| `amf_registry_publish_download` | MCP-NATIVE-0004 |
| `brvm_container_logs_s2` | MCP-NATIVE-0005 |
| `brvm_run_sql_readonly_s2` | MCP-NATIVE-0006 |
| `check_disk_s1` | MCP-NATIVE-0007 |
| `check_disk_s2` | MCP-NATIVE-0008 |
| `cleanup_cache_preflight_funds_s2` | MCP-NATIVE-0009 |
| `cleanup_plan_s1` | MCP-NATIVE-0010 |
| `cleanup_plan_s2` | MCP-NATIVE-0011 |
| `cleanup_s2_leaf_preflight` | MCP-NATIVE-0012 |
| `cleanup_s2_leaf_quarantine` | MCP-NATIVE-0013 |
| `curl_domain` | MCP-NATIVE-0014 |
| `deploy_brvm_s2` | MCP-NATIVE-0015 |
| `deploy_project_s2` | MCP-NATIVE-0016 |
| `deploy_sadiaaf_s1` | MCP-NATIVE-0017 |
| `docker_status_s1` | MCP-NATIVE-0018 |
| `docker_status_s2` | MCP-NATIVE-0019 |
| `exec_repo_script_s2` | MCP-NATIVE-0020 |
| `get_project_context` | MCP-NATIVE-0021 |
| `get_write_tools_context` | MCP-NATIVE-0022 |
| `git_pull_project_s2` | MCP-NATIVE-0023 |
| `git_status_project_s2` | MCP-NATIVE-0024 |
| `github_account_inventory` | MCP-CAP-0580 |
| `github_add_labels` | — |
| `github_compare_refs` | MCP-NATIVE-0025 |
| `github_convert_pr_to_draft` | — |
| `github_create_branch` | MCP-CAP-0591 |
| `github_create_commit` | MCP-CAP-0592 |
| `github_create_deployment_status` | — |
| `github_create_issue` | MCP-CAP-0602 |
| `github_create_issue_comment` | — |
| `github_create_or_update_file` | MCP-CAP-0593 |
| `github_create_private_repository` | — |
| `github_create_pull_request` | MCP-CAP-0606 |
| `github_create_release` | MCP-CAP-0783 |
| `github_create_review` | — |
| `github_delete_branch` | MCP-CAP-0766 |
| `github_delete_file` | — |
| `github_dispatch_workflow` | MCP-CAP-0780 |
| `github_durable_accounts_inventory` | MCP-NATIVE-0026 |
| `github_durable_accounts_status` | MCP-NATIVE-0027 |
| `github_get_branch_protection` | — |
| `github_get_branch_state` | MCP-CAP-0584 |
| `github_get_collaborators` | — |
| `github_get_commit_checks` | MCP-NATIVE-0028 |
| `github_get_commit_diff` | — |
| `github_get_commit_state` | MCP-CAP-0585 |
| `github_get_commits` | MCP-NATIVE-0029 |
| `github_get_deployments` | MCP-CAP-0596 |
| `github_get_environment_secrets_names` | — |
| `github_get_environment_variables` | — |
| `github_get_environments` | MCP-CAP-0597 |
| `github_get_issue_comments` | — |
| `github_get_issue_detail` | — |
| `github_get_issues` | — |
| `github_get_job_logs` | — |
| `github_get_labels` | — |
| `github_get_mergeability` | MCP-CAP-0614 |
| `github_get_milestones` | — |
| `github_get_organization_state` | — |
| `github_get_pull_request_files` | — |
| `github_get_pull_request_reviews` | MCP-CAP-0609 |
| `github_get_pull_request_state` | MCP-CAP-0607 |
| `github_get_release_detail` | — |
| `github_get_releases` | MCP-CAP-0595 |
| `github_get_repository_secrets_names` | — |
| `github_get_repository_state` | MCP-CAP-0582 |
| `github_get_repository_topics` | — |
| `github_get_repository_variables` | — |
| `github_get_required_checks` | MCP-CAP-0588 |
| `github_get_review_threads` | MCP-CAP-0610 |
| `github_get_ruleset_detail` | — |
| `github_get_rulesets` | MCP-CAP-0587 |
| `github_get_teams` | — |
| `github_get_tree` | MCP-CAP-0586 |
| `github_get_webhook_deliveries` | — |
| `github_get_webhook_detail` | — |
| `github_get_webhooks` | MCP-CAP-0594 |
| `github_get_workflow_run_detail` | — |
| `github_get_workflow_runs` | MCP-NATIVE-0030 |
| `github_lock_issue` | — |
| `github_mark_pr_ready` | MCP-CAP-0608 |
| `github_merge_pull_request` | MCP-CAP-0616 |
| `github_org_inventory` | MCP-CAP-0581 |
| `github_pr_authorization_diagnostic` | MCP-NATIVE-0031 |
| `github_project_access_preflight` | MCP-NATIVE-0032 |
| `github_project_v2_inventory` | MCP-NATIVE-0033 |
| `github_project_v2_workflow_catalogue` | MCP-NATIVE-0034 |
| `github_project_v2_workflow_preflight` | MCP-NATIVE-0035 |
| `github_project_v2_workflow_run_readonly` | MCP-NATIVE-0036 |
| `github_registry_v2_dry_run` | MCP-NATIVE-0037 |
| `github_remove_labels` | — |
| `github_reply_review_thread` | MCP-CAP-0612 |
| `github_request_review` | MCP-CAP-0611 |
| `github_request_reviewers` | — |
| `github_resolve_review_thread` | MCP-CAP-0613 |
| `github_set_environment_variable` | — |
| `github_set_repository_variable` | — |
| `github_set_topics` | — |
| `github_update_issue` | MCP-CAP-0603 |
| `github_update_pr_metadata` | — |
| `github_update_pull_request` | — |
| `inspect_sadiaaf_s1` | MCP-NATIVE-0038 |
| `legacy_funds_api_status_s2` | MCP-NATIVE-0039 |
| `legacy_funds_api_test_s2` | MCP-NATIVE-0040 |
| `legacy_funds_frontend_build_s2` | MCP-NATIVE-0041 |
| `legacy_funds_frontend_status_s2` | MCP-NATIVE-0042 |
| `legacy_vhost_commit_push_s1` | MCP-NATIVE-0043 |
| `legacy_vhost_delete_path_s1` | MCP-NATIVE-0044 |
| `legacy_vhost_deploy_s1` | MCP-NATIVE-0045 |
| `legacy_vhost_git_init_s1` | MCP-NATIVE-0046 |
| `legacy_vhost_git_status_s1` | MCP-NATIVE-0047 |
| `legacy_vhost_inventory_s1` | MCP-NATIVE-0048 |
| `legacy_vhost_purge_s1` | MCP-NATIVE-0049 |
| `legacy_vhost_quality_s1` | MCP-NATIVE-0050 |
| `legacy_vhost_read_file_s1` | MCP-NATIVE-0051 |
| `legacy_vhost_search_s1` | MCP-NATIVE-0052 |
| `legacy_vhost_write_file_s1` | MCP-NATIVE-0053 |
| `legacy_vhosts_context_s1` | MCP-NATIVE-0054 |
| `list_backups_s1` | MCP-NATIVE-0055 |
| `list_backups_s2` | MCP-NATIVE-0056 |
| `list_domains_s1` | MCP-NATIVE-0057 |
| `list_domains_s2` | MCP-NATIVE-0058 |
| `list_large_files_s1` | MCP-NATIVE-0059 |
| `list_large_files_s2` | MCP-NATIVE-0060 |
| `list_mcp_code_files_s1` | MCP-NATIVE-0061 |
| `logs_legacy_funds_api_s2` | MCP-NATIVE-0062 |
| `logs_legacy_funds_frontend_s2` | MCP-NATIVE-0063 |
| `mcp_acknowledge_governed_context` | MCP-NATIVE-0064 |
| `mcp_acquire_governed_lock` | MCP-CAP-0196 |
| `mcp_attest_client_tool_surface` | MCP-NATIVE-0065 |
| `mcp_bridge` | MCP-NATIVE-0066 |
| `mcp_build_s1` | MCP-NATIVE-0067 |
| `mcp_claim_next_governed_task` | MCP-CAP-0206 |
| `mcp_classify_resource` | — |
| `mcp_close_governed_session` | MCP-CAP-0193 |
| `mcp_container_logs_s1` | MCP-NATIVE-0068 |
| `mcp_create_governed_checkpoint` | MCP-CAP-0722 |
| `mcp_diagnose_missing_capability` | MCP-CAP-0172 |
| `mcp_discover_capabilities` | MCP-CAP-0153 |
| `mcp_e2_activate` | MCP-NATIVE-0069 |
| `mcp_e2_list_continuities` | MCP-NATIVE-0070 |
| `mcp_e2_reconcile_preflight` | MCP-NATIVE-0071 |
| `mcp_e2_recover_continuity` | MCP-NATIVE-0072 |
| `mcp_e2_select_chantier` | MCP-NATIVE-0073 |
| `mcp_get_capability_catalogue` | MCP-CAP-0165 |
| `mcp_get_capability_contract` | MCP-CAP-0155 |
| `mcp_get_capability_coverage` | MCP-CAP-0171 |
| `mcp_get_capability_version` | MCP-CAP-0163 |
| `mcp_get_current_state_inventory` | MCP-CAP-0721 |
| `mcp_get_governed_context` | MCP-NATIVE-0074 |
| `mcp_get_governed_session` | MCP-CAP-0194 |
| `mcp_get_governed_task` | MCP-CAP-0204 |
| `mcp_get_live_state` | MCP-CAP-0719 |
| `mcp_get_tool_schema` | MCP-CAP-0117 |
| `mcp_get_work_queue` | MCP-CAP-0203 |
| `mcp_ggcc_get_full_coverage` | — |
| `mcp_ggcc_get_group_coverage` | — |
| `mcp_git_branch_list` | — |
| `mcp_git_commit_detail` | — |
| `mcp_git_compare_refs` | — |
| `mcp_git_diff_bounded` | — |
| `mcp_git_diff_s1` | MCP-NATIVE-0075 |
| `mcp_git_fast_forward` | — |
| `mcp_git_fetch_compare` | — |
| `mcp_git_file_at_ref` | — |
| `mcp_git_log_bounded` | — |
| `mcp_git_merge_base` | — |
| `mcp_git_observation` | — |
| `mcp_git_remote_verify` | — |
| `mcp_git_stash_list` | — |
| `mcp_git_status_s1` | MCP-NATIVE-0076 |
| `mcp_git_tag_list` | — |
| `mcp_governed_session_heartbeat` | MCP-CAP-0191 |
| `mcp_iam_get_capability_state` | — |
| `mcp_iam_get_credential_inventory` | — |
| `mcp_iam_get_identity_resolution_state` | — |
| `mcp_iam_get_s2_github_cli_evidence` | — |
| `mcp_infrastructure_lifecycle` | MCP-NATIVE-0077 |
| `mcp_issue_plesk_web_pairing_proof` | MCP-NATIVE-0078 |
| `mcp_list_governed_sessions` | MCP-CAP-0195 |
| `mcp_materialize_program_blueprint` | MCP-CAP-0205 |
| `mcp_oauth_correlation_lookup` | — |
| `mcp_oauth_correlation_summary` | — |
| `mcp_oauth_token_scope_inventory` | — |
| `mcp_oauth_write_scope_check` | — |
| `mcp_open_governed_session` | MCP-CAP-0189 |
| `mcp_pause_governed_session` | MCP-CAP-0192 |
| `mcp_read_governed_request_checkpoint` | MCP-NATIVE-0079 |
| `mcp_reconcile_agent_intent` | MCP-NATIVE-0080 |
| `mcp_reconcile_governed_context` | MCP-NATIVE-0081 |
| `mcp_reconcile_live_state` | MCP-CAP-0720 |
| `mcp_reconcile_s1_approved_registry_to_main` | MCP-NATIVE-0082 |
| `mcp_reconcile_s1_to_main` | MCP-NATIVE-0083 |
| `mcp_rejoin_continuity` | MCP-CAP-0718 |
| `mcp_release_governed_lock` | MCP-CAP-0197 |
| `mcp_resource_classification_summary` | — |
| `mcp_resource_observability` | — |
| `mcp_resume_governed_session` | MCP-CAP-0190 |
| `mcp_resume_grt_repository_creation` | MCP-NATIVE-0084 |
| `mcp_runtime_image_attestation_s1` | MCP-NATIVE-0085 |
| `mcp_search_capabilities` | MCP-CAP-0154 |
| `mcp_start_governed_request_auth` | MCP-NATIVE-0086 |
| `mcp_sync_from_github_s1` | MCP-NATIVE-0087 |
| `mcp_trace_add_span` | — |
| `mcp_trace_create` | — |
| `mcp_trace_summary` | — |
| `mcp_transition_governed_task` | MCP-CAP-0207 |
| `mcp_typecheck_s1` | MCP-NATIVE-0088 |
| `mcp_validate_capability_contract` | MCP-CAP-0164 |
| `mcp_validate_tool_schema` | MCP-CAP-0167 |
| `mcp_verify_capability_release` | MCP-CAP-0174 |
| `nigeria_bootstrap_s2` | MCP-NATIVE-0089 |
| `nigeria_commit_push_s2` | MCP-NATIVE-0090 |
| `nigeria_deploy_s2` | MCP-NATIVE-0091 |
| `nigeria_patch_file_s2` | MCP-NATIVE-0092 |
| `nigeria_project_status_s2` | MCP-NATIVE-0093 |
| `patch_mcp_code_file_s1` | MCP-NATIVE-0094 |
| `ping` | MCP-NATIVE-0095 |
| `plesk_subdomain_preview_s1s2` | MCP-NATIVE-0096 |
| `pm2_status_s1` | MCP-NATIVE-0097 |
| `pm2_status_s2` | MCP-NATIVE-0098 |
| `read_mcp_code_file_s1` | MCP-NATIVE-0099 |
| `restart_legacy_funds_api_s2` | MCP-NATIVE-0100 |
| `restart_legacy_funds_frontend_s2` | MCP-NATIVE-0101 |
| `restart_mcp_bridge_s1` | MCP-NATIVE-0102 |
| `rollback_sadiaaf_s1` | MCP-NATIVE-0103 |
| `run_sql_readonly_s2` | MCP-NATIVE-0104 |
| `sadiaaf_commit_push_s1` | MCP-NATIVE-0105 |
| `sadiaaf_deploy_s1` | MCP-NATIVE-0106 |
| `sadiaaf_git_diff_s1` | MCP-NATIVE-0107 |
| `sadiaaf_git_status_s1` | MCP-NATIVE-0108 |
| `sadiaaf_list_files_s1` | MCP-NATIVE-0109 |
| `sadiaaf_patch_file_s1` | MCP-NATIVE-0110 |
| `sadiaaf_prepare_branch_s1` | MCP-NATIVE-0111 |
| `sadiaaf_projects_context_s1` | MCP-NATIVE-0112 |
| `sadiaaf_quality_s1` | MCP-NATIVE-0113 |
| `sadiaaf_quarantine_contents_s1` | MCP-NATIVE-0114 |
| `sadiaaf_read_file_s1` | MCP-NATIVE-0115 |
| `sadiaaf_restore_quarantine_s1` | MCP-NATIVE-0116 |
| `sadiaaf_search_code_s1` | MCP-NATIVE-0117 |
| `sadiaaf_status_s1` | MCP-NATIVE-0118 |
| `scan_mcp_secrets_s1` | MCP-NATIVE-0119 |
| `search_mcp_code_s1` | MCP-NATIVE-0120 |

</details>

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
