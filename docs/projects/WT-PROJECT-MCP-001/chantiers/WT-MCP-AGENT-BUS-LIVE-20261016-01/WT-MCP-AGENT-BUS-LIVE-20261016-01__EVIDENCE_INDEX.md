# Index des sources et preuves

> **Chantier** : `WT-MCP-AGENT-BUS-LIVE-20261016-01` · **Projet parent** : `WT-PROJECT-MCP-001` · **Canal** : [#313](https://github.com/Patricked-code/MCP/issues/313) · **Programme maître (parent, distinct)** : [#235](https://github.com/Patricked-code/MCP/issues/235) · **LAB** : branche `mcp/lab-agent-bus-live-313` (base `e0658f296afec3928ddd5647bd7784c0156358e0`).
> **État** : DOCUMENTED_CANDIDATE · LOT 1 préparatoire approuvé par le propriétaire (2027-01-02) · BUS-03 `STOP_WRITE` non levé · NO_RUNTIME_ADMISSION · `BUS_LIVE_OPERATIONAL` non déclaré.

## Couverture des sources
| Source | Statut | Remarque |
|---|---|---|
| #313 corps + commentaires jusqu'à 8297906695 | LU | curseur : dernier lu 8297906695 (y compris 8297492137, 8297584535, 8297671934) |
| CP16 7878940406, AILM 8237558308 | LU | |
| `CLAUDE.md`, `AGENTS.md` (entêtes) | LU | |
| `eventJournal.ts`, `agentCoordination.ts`, `transportBindings.ts` | LU partiel | |
| Dossiers GITHUB-CONTROL-ORG-FIX, AUTONOMY-24X7, AILM | LU partiel | modèles |
| PR #312 | LU | **docs** (checkpoint A+B), branche `claude/zealous-volta-jm7jj6`, fermée — **pas** la branche du bus |
| PR #320 | LU (corps) | **ouverte**, BUS-03 reader replay `eventJournalReader.ts` + tests, head `05db818`, branche `mcp/bus-existing-event-journal-replay-20261016` (+14/−1007), état `behind` |
| PR #319 | RECENSÉ | ouverte, opmem checkpoint window (G10 R45/R46) |
| PR #321 | RECENSÉ | ouverte, ancre AUDIT_SUPERVISOR et AUTO-INTAKE/BUS |
| PR #381 | RECENSÉ | fermée, C26/C27 autonomie |
| PR #49, #154, #213, #231 | RECENSÉ | bootstrap, heartbeat, présence, dispatch |
| #235 B1–B9 (6219204801) | LU | écarts B1–B9 : pas de reader/curseur, pas de SSE, pas de message/ACK, taxonomie à étendre |
| GRT #115/#266/#269/#270/#288/#289/#291/#292 | À LIRE | autre dépôt |
| Issues/PR MCP (toutes) | RECENSÉ | 734 éléments (#1 à #731, tri par création, 8 pages) ; 78 pertinents par titre. Lus : #312, #320, #319, #321, #559, #622, #647. Curseur de lecture approfondie : #646 |

## Preuves
| Preuve | Référence |
|---|---|
| ACK v0.1 | #313/8296899071 |
| Création LAB | #313/8296991025 |
| **P0-2 aller-retour** ChatGPT → PR #731 → session Claude | PR #731, commentaire 8297907156 (créé 03:33:12Z) renvoyant à #313/8297906695 ; événement livré à la session Claude à 03:33:15Z, lu à 03:33:20Z. **Prouvé** : livraison de l'événement et reprise observée de la session Claude. **Non attesté** : réception d'un message par ChatGPT sans action de sa part. |
| Résolveur de continuité | `src/tools/missionContinuity.ts` : `missionPath()` l.85 indexe `docs/projects/<UID>/chantiers/<ID>/<ID>__<TYPE>.md` ; lecture de `main` seulement (l.202). Confirme E3 : le dossier du LAB ne sera indexé qu'une fois sur `main`. |
| PR #320 — diff et CI | Fichiers : `eventJournal.ts` +19 (deux gardes de type exportées, sans changement de politique), `eventJournalReader.ts` +307 (replay borné par `eventId`, lecture seule, échec fermé si l'ancre manque), `tests/operationalEventJournalReplay.test.ts` +303. CI `validate` verte au head `05db818` (2026-10-19). `eventJournal.ts` est **inchangé sur `main`** depuis le merge-base `67e17a0` : l'apport s'applique sans conflit sur ce fichier, mais la CI doit être rejouée sur un main actuel. |
| PR #319 | Ouverte, `operationalAudit.ts` + 3 tests. Aucun fichier commun avec #320 : pas de collision. |
| PR #321 | Ouverte, `.mcp/agents.json` : déclare `MCP-AGENT-AUTO-INTAKE-BUS-001` (rôle `auto_intake_bus_integrator`, `clientBinding: UNATTESTED_RESOLVE_PER_REQUEST`, aucun droit d'écriture, `busCanonicalRootBinding: NOT_YET_IMPLEMENTED`, `authorityClaimed: false`). Ce profil n'est **pas** sur `main`. Identité d'agent à rapprocher de SP-AG. |
| PR #647 / issue #646 (`WT-MCP-MULTI-CLIENT-TRANSPORT-SESSION-20261229-01`) | Ouverte, non fusionnée, 80 commits. Construit adaptateurs de transport (HTTP, STDIO, SSE, IPC ; WS/gRPC en adaptateurs seuls), registres durables, hiérarchie de sessions autonomes, historique des transports. Touche `sessionService.ts`, `operationalAudit.ts`, `types.ts`, `config.ts`. **Dépendance et collision domain majeurs** pour le bus. |
| PR #559 | Fusionnée : l'indexation d'un chantier se fait par une PR docs qui ajoute son dossier sur `main`, avec `markdown-inventory.json`. |
| PR #622 | Ouverte, branche `lab/uew-methodology-621` : autre exemple de LAB documentaire avec dossier natif. |

## Sources pertinentes par titre restant à lire (extrait)
#44, #49, #59, #154, #213, #215, #222, #231, #329, #346, #373, #381, #385, #389, #395, #399, #413, #445, #513, #580, #604, #619, #684.
| P0-2 essai 2 | Signal 8297985188 → livraison 03:37:59Z → lecture 03:38:15Z. Procédure dans `__ARCHITECTURE` (adaptateur PR-signal). |

## BUS-00 — lot de lecture 2027-01-02T04:10Z (19 sources ; titre, état, corps lus)
| Source | État | Verdict | Apport au bus |
|---|---|---|---|
| #44 | PR fusionnée | LUE | Governed Session Continuity / Operational Memory V1 : socle du journal et des sessions |
| #49 | PR fusionnée | LUE | Bootstrap d'agent obligatoire : pas de source de vérité parallèle |
| #59 | PR fermée | ÉCARTÉE | Liaison automatique session/conversation non fusionnée ; pas de base |
| #154 | PR fusionnée | LUE | Heartbeat et observabilité des claims généralisés : présence d'agent |
| #222 | issue fermée | LUE | Intake de la boucle de dispatch autonome |
| #231 | PR fusionnée | LUE | DISPATCH-03 : projection du prochain travail par agent connecté ; ne pas confondre message et dispatch (R-09) |
| #329 | PR fusionnée | LUE | Claim par ID exact ; hors bus |
| #346 | issue ouverte | À APPROFONDIR | Codes OAuth en mémoire : l'identité du participant (R-07) dépend de la persistance OAuth |
| #373 | PR ouverte | ÉCARTÉE | Arbre de discussion documentaire ; hors runtime |
| #381 | PR fusionnée | LUE | C26/C27 : continuation idempotente d'agent existant ; modèle d'idempotence |
| #385 | PR fusionnée | LUE | Claim exige une session gouvernée liée au transport OAuth |
| #399 | PR fusionnée | LUE | Transport MCP authentifié sans attachement implicite de session : le bus ne doit pas lier participant et session implicitement |
| #413 | PR ouverte | ÉCARTÉE | Dossier de continuité CUG ; modèle documentaire déjà couvert |
| #445 | PR fusionnée | LUE | Projection de continuité par mission en lecture seule (résolveur, D-01) |
| #513 | PR ouverte | ÉCARTÉE | Catalogue de capacités ; hors bus |
| #580 | PR fusionnée | LUE | Explorateurs Cockpit sessions/tâches/locks : futur point de supervision du bus (PB-K) |
| #604 | PR fusionnée **dans `claude/unblocked-blueprints-603`, pas dans `main`** | À APPROFONDIR | Politique de rétention à 5 classes et trace du journal d'événements : réponse possible à Q-E1 ; absente de `main` (vérifié : aucun `retentionPolicy`) |
| #619 | issue ouverte | LUE | Sous-chantier UEW identités/sessions : à coordonner pour PARTICIPANT_ID |
| #684 | PR ouverte | LUE | Correctif rejoin (`NOT_FOUND` Project5) : même famille de cause que D-01 |

Liste restante de BUS-00 : **vide**. À approfondir : #346, #604.
Curseur #313 : 8298288797.


Voir aussi `__DISCOVERIES` (fiches BL-DISC-001 à 013).

## BUS-02 / BUS-03 — LAB technique (2027-01-02)
| Preuve | Référence | Nature |
|---|---|---|
| Admission | confirmation du propriétaire dans la session Claude Code, 06:53Z ; décision #313/8300587948 ; ACK #313/8300870102 | autorisation LAB seulement |
| Branche technique | `mcp/lab-agent-bus-live-313-impl`, PR brouillon NO-MERGE [#739](https://github.com/Patricked-code/MCP/pull/739), base `main` `686717e` | — |
| Reprise #320 | commit [`bf992ce`](https://github.com/Patricked-code/MCP/commit/bf992ce2) (diff inchangé), 18/18 en local | #320 non fusionnée |
| RED | commit [`7052270`](https://github.com/Patricked-code/MCP/commit/70522700d0fd1d36d6ad4467cf1f2ad36ab83d52) : 0/23 | local |
| GREEN | commit [`57b3293`](https://github.com/Patricked-code/MCP/commit/57b3293c11e3c3220e1898256804d3d5c15c800c) : 23/23 (Node 22 et 20), suite complète 2588/2588, tsc 0, docs:check, secrets | local ; CI exact SHA à observer |
| Relais OSINT | `send_message` → `session_01USXbAW9GudxYVVtdRb9fLz`, `session_01USXbAXAXbhVYRdXxSZHcnh` : `delivered` | livraison, pas lecture |
