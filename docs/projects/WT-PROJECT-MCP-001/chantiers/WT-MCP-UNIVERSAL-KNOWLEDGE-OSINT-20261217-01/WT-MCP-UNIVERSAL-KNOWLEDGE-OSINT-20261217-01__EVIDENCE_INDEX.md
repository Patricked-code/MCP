# WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 — EVIDENCE_INDEX

> Project UID documentaire : WT-PROJECT-MCP-001. Continuité : WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01. État au 19/12/2026 ; aucun droit runtime implicite.

## Preuves versionnées

| Référence | Type | Source | Résultat | SHA/Run |
|-----------|------|--------|----------|---------|
| PR #532 | Knowledge discovery merge | mcp/state/current | Merged | 7a0eef0 |
| PR #536 | Documentary structure + inventory | main | Merged, CI green | afcd8cd |
| PR #537 | Checkpoint authority routing | main | Merged, 29/29 tests | afcd8cd |
| PR #538 | Production state reconciliation | main | Merged | afcd8cd |
| PR #539 | WORK_CONTEXT alignment | mcp/state/current | Draft, CI partial | 0063337 |
| CP-005 | Checkpoint issue #529 | GitHub | Posted | 7858720915 |
| CP-006 | Post-merge reconciliation | GitHub | Posted | 7860456454 |
| CP-007 | Autonomy demonstration | GitHub | Posted | 7860547581 |

## Recettes natives

| Suite | Tests | Résultat | Contexte |
|-------|-------|----------|----------|
| knowledge/discovery/query.test.mjs | 29/29 | PASS | Combined mcp/state/current + PR #539 |
| tests/missionContinuityTool.test.ts | 29/29 | PASS | Main afcd8cd, includes OSINT isolation |
| npx tsc --noEmit | — | Clean | Main afcd8cd |
| npm run docs:check | — | No drift | 310 entries, 0 drift |

## Scénarios d'autonomie (mandate §10)

| Scénario | Résultat | Vérifications |
|----------|----------|---------------|
| A — Stabilité | PASS | Sortie identique sur deux appels consécutifs |
| B — Détection de modification | PASS | Alignement sourceCommit après 4 merges |
| C — Résolution dimensionnelle | PARTIAL (66/69) | 64/64 par ID, alias anglais partiels |
| D — Démarrage à froid | PASS (11/13) | Récupération complète sans contexte |
| E — Préservation | PASS (15/15) | Enrichissements historiques préservés |
| F — Échec contrôlé | PASS (4/5) | Rejets corrects, null non gracieux |
| G — Identité et non-acquisition | PASS (8/10) | permissionsGranted=false partout |

## Qualification de la connaissance (mandate §11)

| CAS | Résultat | Vérifications |
|-----|----------|---------------|
| CAS-1 — Ajout de fonctionnalités | PASS (8/8) | modules, tools, import graph, symbols, test imports, PR history, issue #235, FAMILY-01 |
| CAS-2 — Réconciliation globale | PASS (3/3) | issue #441, continuity documents, audit dimension STATE-10 |
| CAS-3 — Intervention chirurgicale | PASS (4/4) | FAMILY-05 par id, STATE-16, E2-RECOVERY, modules |
| CAS-4 — Compréhension et positionnement | PASS (5/5) | architecture index, routes, call candidates, STATE-14, STATE-15 |
| CAS-5 — Reprise par identifiant | PASS (7/7) | continuityId, projectId, authority 529, LOTs, states |
| CAS-6 — Écart repository/serveur | PASS (4/4) | HTTP profile, tools, sourceCommit, reconciliation |

## Certification des registres et du maillage (mandate §13)

| Vérification | Résultat |
|-------------|----------|
| 24 états logiques uniques | PASS |
| 40 familles d'intervention uniques | PASS |
| 20 LOTs uniques | PASS |
| 0 parentIds orphelins | PASS |
| Relations méthodes valides | PASS |
| Provenance correcte | PASS |
| Identité correcte | PASS |

## Audit de reconstruction de continuité (mandate §35)

| Test | Point d'entrée | Résultat |
|------|---------------|----------|
| A | continuityId seul | PASS |
| B | URL issue #529 | PASS |
| C | START_HERE.md | PASS |
| D | Dernier checkpoint | PASS |
| E | Référence PR | PASS |
| F | Référence commit | PASS |
| G | Composant/méthode | PASS |

## Matrice de certification terminale LOT-18 (mandate §18)

**32/35 PASS, 2 PARTIAL, 1 updated → après audit LOT: 20/20 certifiable**

| Critère | Statut |
|---------|--------|
| TC-01..03 Identité, branche, alignement | PASS |
| TC-04 Index/empreintes | PARTIAL (PR #539 pending) |
| TC-05..19 Couverture, architecture, fonctions, tests, CI | PASS |
| TC-20 Revues | PARTIAL (PRs #539/#540 pending) |
| TC-21..26 Publisher, cycles, préservation, cold-start | PASS |
| TC-27 Rapprochement runtime | **PASS** (V1794 FULLY_ALIGNED, rejoin PARTIAL) |
| TC-28..33 Données privées, inconnues, non-régression, continuité | PASS |
| TC-34 Critères sortie LOT | **20/20 certifiable** (OSINT-03 unblocked by OAuth reconnect) |
| TC-35 Preuves terminales | CP-008 posted |

## Preuves complémentaires

| Référence | Type | Source | Résultat |
|-----------|------|--------|----------|
| PR #540 | Documentary enrichment | main | Draft, CI green |
| CP-008 | Terminal certification | GitHub #529 | Posted, ID 7860767726 |
| MCP ping | Runtime verification | V1794 CURRENT | FULLY_ALIGNED, healthy |
| mcp_reconcile_governed_context | Runtime reconciliation | V1794 | CURRENT FULLY_ALIGNED |
| mcp_rejoin_continuity | Continuity resolution | PARTIAL | 14 docs VERIFIED, 6 checkpoints, 2 decisions |
| CP-009 | Pre-delivery status | GitHub #529 | Posted, ID 7860842719 |
| Publisher analysis | Cold-start path | scripts/knowledge-projection.mjs | 5 OSINT docs match CONTINUITY_INDEX pattern |

## Cartographie des compléments du 27 décembre 2026

[Instruction](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109562750) et [recette CP-070](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8132053515). Chaque suffixe NN ci-dessous identifie le plan `PLAN-NN` et le travail logique `WORK-529-20261227-NN` sous le préfixe du chantier. Les plans 10 et 11 restent inchangés.

| Plans | Source | Contrôle et limites |
| --- | --- | --- |
| 00, 01, 02 | [Registres](https://github.com/Patricked-code/MCP/blob/23337610a33300e395bd869388c3bbb0f1a1e37c/docs/governance/canonical-project/01-authorities/REGISTRY_OF_REGISTRIES.md), [schéma UTL](https://github.com/Patricked-code/MCP/blob/6516b4ab6d320739016f0229e75afbf51de324c5/docs/audits/utl-reconciliation/utl_reconciliation_schema.sql), [arbre](https://github.com/Patricked-code/MCP/blob/7e5b6a2c623684cdecdd7a917d6c4b7871f97674/docs/governance/conversation-continuity/canonical-tree.json) | 30 familles, 42 tables logiques, 10 tables SQL candidates, 133 nœuds, 109 feuilles et 184 références |
| 03, 15, 16 | #617, #618, #619 et #555 | Distinguer parent documentaire, identité, session et preuve de persistance |
| 04, 05, 06 | Contributions de #529 et révisions épinglées | Préserver le lien au commentaire et au blob historique sans fusionner les brouillons |
| 07, 08, 14 | [Témoins historiques](https://github.com/Patricked-code/MCP/blob/6516b4ab6d320739016f0229e75afbf51de324c5/docs/audits/utl-reconciliation/utl_v03_historical_witnesses.json) et lecteur Discovery | Rechercher par identifiant exact. Les deux témoins ont une référence UTL canonique nulle |
| 09 | [Programme](https://github.com/Patricked-code/MCP/blob/aec69a5f4f8b972392566f2e12fb4bdd034115b2/docs/governance/program-backlog-convergence.json), [MCPWork](https://github.com/Patricked-code/MCP/blob/1368c1399476324595a030bc794f88009eca24de/src/capabilityProduction/definition.json), [GWC](https://github.com/Patricked-code/MCP/blob/95c5c0562bfeb23a60d78971392322113c4fc5b8/docs/governance/global-work-continuity-discovery-v2.json) | Comparer les 42 travaux et 107 propositions de tâches au périmètre des 37 lots et 159 sous-lots sans assimiler les décomptes |
| 12, 13, 17, 18, 19 | [Publication de référence](https://github.com/Patricked-code/MCP/actions/runs/52180703786) et [PR #627](https://github.com/Patricked-code/MCP/pull/627) | Comparer deux ingestions, les empreintes, le rendu des relations et le delta du maillage. Contrôler séparément CI, intégration et déploiement |

Après publication, interroger par exemple `node knowledge/discovery/query.mjs prepare MCP-CONV-CONT-20261104-ROOT-01/NODE/1.B` puis vérifier la provenance dans `frameworkContinuity.historicalMatch`. Pour le schéma, utiliser `TABLE:WORK`. Les correspondances sont des pistes à vérifier.
