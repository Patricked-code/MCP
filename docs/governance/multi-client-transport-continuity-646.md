# Multi-client transport continuity — #646

[Dossier #646](../projects/WT-PROJECT-MCP-001/chantiers/WT-MCP-MULTI-CLIENT-TRANSPORT-SESSION-20261229-01/WT-MCP-MULTI-CLIENT-TRANSPORT-SESSION-20261229-01__MISSION.md) · [Preuves et 80 commits](../projects/WT-PROJECT-MCP-001/chantiers/WT-MCP-MULTI-CLIENT-TRANSPORT-SESSION-20261229-01/WT-MCP-MULTI-CLIENT-TRANSPORT-SESSION-20261229-01__EVIDENCE_INDEX.md) · [Audit des sessions](../projects/WT-PROJECT-MCP-001/chantiers/WT-MCP-MULTI-CLIENT-TRANSPORT-SESSION-20261229-01/WT-MCP-MULTI-CLIENT-TRANSPORT-SESSION-20261229-01__IMPLEMENTATION_PLAN.md)

## Existing authorities to preserve

- `operationalMemory/clientPresence.ts`: OAuth-only observed presence, two clocks, non-authoritative projection. Never infer ownership or connection liveness.
- `operationalMemory/transportBindings.ts`: volatile binding from transport session to governed session, domain-separated SHA-256 fingerprint, revision. Never restore a live binding from disk.
- `operationalMemory/atomicStore.ts`: validated atomic JSON persistence, optional interprocess exclusion and durable writes.
- Governed session service and store: existing session authority; do not introduce a competing session store.

## Integration contract

Transport history is evidence, not authentication. Persist sanitized fingerprints and lifecycle observations only; never raw session identifiers, tokens, sockets or payloads. An observation after restart does not prove a live connection. Reconnection requires fresh admission and explicit governed-session selection under existing policy.

Client presence, transport lifecycle and work-session hierarchy are separate projections. Client presence cannot grant a lock, claim or ownership. A work session is an independent work point, not an agent identity.

## Status (historical, superseded by CP040)

S1 targeted search for TransportRegistry returned no match; this is not an exhaustive inventory. Existing client presence and bindings were read from the development branch. Durable transport projection and session hierarchy remain implementation work. WebSocket and gRPC channels require real host integration and authenticated network recipes.


## CP-038 — Programme directeur permanent (2026-12-30)

Continuity ID: WT-MCP-MULTI-CLIENT-TRANSPORT-SESSION-20261229-01. Parent: WT-PROJECT-MCP-001 (declared; native binding not attested). Authority [#646](https://github.com/Patricked-code/MCP/issues/646), [PR #647](https://github.com/Patricked-code/MCP/pull/647). Baseline 4f0f692bf33e5ed3ba880f8b194846614bdc4f9d, 78 commits, 55 files, CI 52528630233, 2478/2478. The earlier Status paragraph is historical, not current.

This is the existing chantier document extended as a versioned planning projection, not a new task queue or permission authority. Stable local operation IDs are not runtime task IDs. Update the same rows after every intervention; append evidence to #646, preserve prior revisions in Git. Check only verified acceptance criteria. UI checkboxes in chat are not proof. Distinguish implemented, tested, deployed, certified. No new axis without reconciliation of existing rows.

### Axis A — Documentation and continuity

| ID | Done | Operation / acceptance | Evidence or remaining |
|---|---|---|---|
| A01 | [x] | Read existing governance entry and planning conventions | docs/governance/README.md; CP038 |
| A02 | [x] | Map all 78 commits to checkpoints | 80/80 through CP039 · EVIDENCE_INDEX |
| A03 | [ ] | Reconstruct original decisions and requirements | #646 mandate; conversation evidence incomplete |
| A04 | [ ] | Reconcile authorities, dependencies, session and ownership | DOCUMENT_AUTHORITIES · native project binding pending |
| A05 | [x] | Complete canonical documentary dossier using existing templates | 14 documents on PR #647 · CP040 |
| A06 | [x] | Consolidate remaining work into persistent plan | axes A/B below; update in place |
| A07 | [ ] | Exhaustive test/evidence matrix | Changed test files indexed · requirement coverage pending |
| A08 | [x] | Refresh PR description and technical documentation | CP040 · PR title/body verified, dossier and programme linked |
| A09 | [x] | Index continuity ID in existing canonical index | markdown-inventory.json on branch only · main pending |
| A10 | [ ] | Attest parent binding | PROJECT_BINDING_NOT_ATTESTED |
| A11 | [x] | Connect checkpoint history to native reader | CP041 · CI 52901881265 test 1708, isolated journal · live A12–A16 pending |
| A12 | [ ] | Expose dossier via native entry | pending |
| A13 | [ ] | Resolve by ID only | live NOT_FOUND |
| A14 | [ ] | Resolve documents | live empty |
| A15 | [ ] | Resolve latest checkpoint and next action | live null |
| A16 | [ ] | Independent authorized agent cold rejoin | pending |

### Axis B — Technical completion (existing L01–L12)

| ID | Done | Acceptance / remaining | Evidence |
|---|---|---|---|
| L01 | [ ] | Exact final HEAD CI and independent regression review | CP037 green on prior baseline |
| L02 | [ ] | HTTP production authenticated recipe, lifecycle | CP016–037 branch tested |
| L03 | [ ] | STDIO/SSE/IPC activation and Windows recipe | CP008–014,037 local tests |
| L04 | [ ] | WS/gRPC admitted network hosts, security and real recipes; assess SSH/QUIC/async scope | CP023–024 adapters only |
| L05 | [ ] | Durable registers, archive capacity and production restoration | CP026–036 synthetic tests |
| L06 | [ ] | Multi-client identity, capabilities, SDK profiles and isolation | CP037 two HTTP clients; broader catalogue pending |
| L07 | [ ] | GitHub REST/GraphQL/Apps/Projects/Actions/webhooks and other authorized apps | original mandate #646; inventory/reuse first |
| L08 | [ ] | Autonomous permanent recursive sessions, own registry, no constitutive agent identity, intertransport resume | CP028–030 partial |
| L09 | [ ] | IAM/OAuth security and negative tests | preserve #518/#207; production recipe pending |
| L10 | [ ] | Documentation, cartography, integration and cross-tests | Axis A; #395/#518/#207 reconciliation |
| L11 | [ ] | Exact-head review, governed merge/deploy, G1 | draft PR; no deployment |
| L12 | [ ] | Real recipes, evidence, certification and closure | not certified |

Dependencies: A09–A12 require discovery of existing index/reader contracts; A13–A16 require A09–A12 and canonical publication. L11 requires exact-head CI/review and collision reconciliation; L12 requires L11 and real acceptance evidence. Independent compatible work may proceed in parallel. Historical action: discover native continuity index and dossier templates, map commits and prepare A09–A12 without bypassing governance.

### Checkpoint index (source journal #646, observed 2026-12-30)

- [CP-001 — Intervention GitHub-first](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8172762570)
- [CP-002 — Constat E2 et CLI, 2026-12-29 03:20 UTC](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8172831725)
- [CP-003 — Reproduction réelle session_unbound](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8172878332)
- [CP-004 — PCTG constat et coordination](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8172982792)
- [CP-005 — Premier développement matériel multitransport](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8173074537)
- [CP-006 — extension du socle multitransport](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8173099991)
- [CP-007 — durcissement et point d'entrée STDIO restreint](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8173122919)
- [CP-008 — CI initiale verte et adaptateurs](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8173141971)
- [CP-009 — tests HTTP et compatibilité SSE](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8173158710)
- [CP-010 — recette SSE préparée](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8173181772)
- [CP-011 — CI intermédiaires vertes et IPC](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8173206242)
- [CP-012 — catalogue de capacités](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8173227956)
- [CP-013 — correction CI HTTP](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8173253248)
- [CP-014 — recette positive IPC](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8173266230)
- [CP-015 — pont registre HTTP](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8173283777)
- [CP-016 — intégration HTTP effective dans la branche](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8173306580)
- [CP-017 — régression syntaxique corrigée](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8173333709)
- [CP-018 — capacité HTTP configurable](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8173351578)
- [CP-019 — réservation concurrente HTTP](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8173368950)
- [CP-020 — non-régression et performance](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8173387244)
- [CP-021 — CI verte et socle duplex](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8173544377)
- [CP-022 — raccordement duplex au serveur MCP](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8173562683)
- [CP-023 — canal WebSocket](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8173579931)
- [CP-024 — canal gRPC et contrat protobuf](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8173600085)
- [CP-025 — réconciliation S1 et autorités de persistance](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8173622167)
- [CP-026 — persistance et correction documentaire](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8173652493)
- [CP-027 — raccordement HTTP historique durable](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8173679417)
- [CP-028 — hiérarchie dans autorité session existante](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8173707990)
- [CP-029 — reprise permanente explicite et intégrité hiérarchique](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8173746654)
- [CP-030 — correction cartographie et préparation livraison incrémentale](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8173797418)
- [CP-031 — bounded history queue](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8173821018)
- [CP-032 — HTTP shutdown lifecycle](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8173994115)
- [CP-033 — configuration et coordination livraison](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8174034855)
- [CP-034 — segment archival, bounded verification and native checkpoint](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8174491686)
- [CP-034 verification append (no new mandate): exact HEAD a4ed6b9e8210b7d494eb893bfc3e17a6032ecab4, CI 52450418789 SUCCESS](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8174524591)
- [CP-035 — coordinated background shutdown](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8174866175)
- [CP-035 verification and correction: exact CI 52452876310 on 76fb25e43bec272d285228bd3322e50472a38a55 was RED, 2469 PASS ](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8174922355)
- [CP-035 GREEN: exact HEAD afdb782b2ad217e7c02941a50467f08507cd7394, CI 52453276351 SUCCESS (validate job 162264273044). S](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8174965258)
- [Checkpoint CP-36 — Historique et restauration vérifiée](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8186739896)
- [Checkpoint CP-037 — Arrêt HTTP avec deux clients et recette du processus STDIO](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8186827558)


## CP-039 — Décomposition cumulative L08

Chaque ID est un descendant documentaire de L08, rattaché à WT-MCP-MULTI-CLIENT-TRANSPORT-SESSION-20261229-01, non une nouvelle tâche runtime. Cases ouvertes jusqu'à acceptation complète.

| ID | Done | Exigence / opération |
|---|---|---|
| L08-01 | [ ] | Audit schémas, outils, consommateurs et données existants  — 10 fichiers relus dans IMPLEMENTATION_PLAN · inventaire des données à vérifier  · formes synthétiques vérifiées CP044, données réelles L08-13 ouvertes |
| L08-02 | [ ] | Identifiant unique immuable et création/résolution idempotente |
| L08-03 | [x] | Indépendance constitutive agentIdentity sur branche, compatibilité des schémas et reçus · CP044 |
| L08-04 | [ ] | Séparation principal IAM, client, agent facultatif, transport et session |
| L08-05 | [ ] | Session projet racine et descendants récursifs; parentSessionId/permanent CP028 |
| L08-06 | [ ] | Intégrité parent/enfant, cycles, doublons, périmètres et accès CP029–030 |
| L08-07 | [ ] | Permanence, expiration, pause, fermeture, reprise explicite; rétention |
| L08-08 | [ ] | Registre individuel: identité, origine, configuration, hiérarchie, ressources et documents |
| L08-09 | [ ] | Registre individuel: instructions, décisions, tâches, activités, événements, résultats et preuves |
| L08-10 | [ ] | Admission conditionnelle BIRTH→LIVE, contexte et attestation client; réutiliser CUG/IAM |
| L08-11 | [ ] | Reprise interclient/intertransport, preuve stable, isolation; jamais restaurer socket |
| L08-12 | [ ] | Historique connexions, révisions, checkpoints attendus/réels et audit CP026–037 |
| L08-13 | [ ] | Migration non destructive, sauvegarde/restauration, quotas et rétention sessions |
| L08-14 | [ ] | Tests positifs/négatifs, concurrence, droits, anciens clients et régression |
| L08-15 | [ ] | Documentation, cartographie, revue, deploy et recette réelle |

L04: qualifier SSH tunnel, QUIC/WebTransport et asynchrone (Redis Streams, NATS, AMQP, Kafka, MQTT, webhooks, PostgreSQL notifications, IPC fichiers/queues, callbacks) via bus existant; aucun broker implicitement autorisé. L06: ChatGPT, Claude, Codex, Cursor, VS Code et autres clients autorisés; SDK CLI, Python, TypeScript, web, serveur, diagnostic, workspace, session; négociation de capacités. L07: GitHub REST/GraphQL, Apps, OAuth Apps, Projects V2, Actions, webhooks, Git; Google Workspace, Plesk, Docker, données, cloud, communication, automation et apps WealthTech selon droits. Inventaire avant intégration.

A05/A09/A11: native reader src/tools/missionContinuity.ts uses docs/governance/markdown-inventory.json and docs/projects/WT-PROJECT-MCP-001/chantiers/<continuityId>/<continuityId>__<TYPE>.md. Existing RG004 template has 14 documents; CONTINUITY marker MCP_CONTINUITY_JOURNAL_V1 issue 606. Reuse for #646; no second checklist. Historical action: materialize native dossier and inventory atomically, verify reader, map commits, then L08-01/03. No production attestation.

## CP-040 — Dossier et cartographie du 31 décembre 2026

[CP038](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8228259511) · [CP039](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8228596502) · [Journal courant](https://github.com/Patricked-code/MCP/issues/646). Les cases A05 et A09 concernent la branche de développement. A12–A16 restent ouvertes pour la publication et la vérification effective. Conserver les liens historiques et préciser à chaque ajout si la preuve porte sur du code, un test, un déploiement ou une recette.

Historique CP040 — Vérifier la CI et le raccordement documentaire sur branche, compléter L08-01 puis L08-03. Avant intégration, réconcilier main et #647, notamment le rejet des sessions HTTP et les deux inventaires Markdown.

## CP-042 — Audit des sessions et recette documentaire

[CP040](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8244251403) · [CP041](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8244273932) · [CI de CP041](https://github.com/Patricked-code/MCP/actions/runs/52901881265) · 2 510 tests de sûreté réussis. Le test 1708 vérifie les 14 documents, la sélection du journal #646 simulé et le refus d’autorisation implicite. A11 porte sur ce contrat isolé. A10, A12–A16 exigent des preuves distinctes.

L08-01 reste ouvert pour les données persistées. Une session du périmètre visible dans la liste MCP, active et associée à un agent. Parent et permanence non exposés. Aucune conclusion sur les enregistrements privés. L08-03 doit inclure la visibilité des checkpoints dans currentState et la compatibilité des reçus. Voir les quatre scénarios dans le plan d’implémentation.

Historique CP042 — L08-01, qualifier sur copie autorisée les anciennes formes de session et de reçu. L08-03, tester l’ouverture sans agent et la compatibilité des dix consommateurs avant migration. Recontrôler main, CI, revue et liaison projet avant livraison.

## CP-044 — Autonomie constitutive des sessions

[CP043](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8252215481) : CI 52952854964, 2531/2532, test 1154 échoue sur OPERATIONAL_STORE_INVALID_UPDATE. [CP044](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8252274107) : commit 84724854eb4a50357fbecbd81e05f84158cfc711, [CI 52953337839](https://github.com/Patricked-code/MCP/actions/runs/52953337839), 2533/2533. Tests 1155 et 262–263 : deux sessions sans agent, persistance sur fichier temporaire, conservation du reçu historique avec agent, audit, refus d’un principal étranger, changement de client/transport et projection de coordination. Schéma de stockage et reçu restent en version 1. Pas de migration de données réelles ni recette de production.

La case L08-03 porte sur le contrat testé sur branche. L08-01 reste ouverte pour les données persistées réelles; L08-04 à L08-15 conservent leurs critères propres. Le contrat des agents candidats (candidateContinuity et agentCoordination) conserve une identité d’agent obligatoire lorsqu’un agent participe. Aucun rapprochement entre deux absences d’identité.

NEXT_ACTION_CURRENT: L08-01/L08-13 vérifier une copie autorisée des données historiques et la restauration; L08-04/L08-08–11 compléter registre individuel et reprise réelle intertransport. Revue indépendante et A10 avant toute livraison.
