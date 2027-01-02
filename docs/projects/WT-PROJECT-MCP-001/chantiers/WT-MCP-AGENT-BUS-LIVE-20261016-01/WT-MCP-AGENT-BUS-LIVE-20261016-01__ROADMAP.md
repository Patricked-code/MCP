# Programme propre du chantier et feuille de route

> **Chantier** : `WT-MCP-AGENT-BUS-LIVE-20261016-01` · **Projet parent** : `WT-PROJECT-MCP-001` · **Canal** : [#313](https://github.com/Patricked-code/MCP/issues/313) · **Programme maître (parent, distinct)** : [#235](https://github.com/Patricked-code/MCP/issues/235) · **LAB** : branche `mcp/lab-agent-bus-live-313` (base `e0658f296afec3928ddd5647bd7784c0156358e0`).
> **État** : DOCUMENTED_CANDIDATE · LOT 1 préparatoire approuvé par le propriétaire (2027-01-02) · BUS-03 `STOP_WRITE` non levé · NO_RUNTIME_ADMISSION · `BUS_LIVE_OPERATIONAL` non déclaré.

Rattaché au programme maître #235 **sans** en être une partie exécutable : aucune dépendance d'exécution globale artificielle.

## Sous-programmes
| SP | Objet | Lots | État |
|---|---|---|---|
| SP-P0 | Communication bidirectionnelle et réveil | P0-1 canal documentaire `[BUS-MSG]` ; P0-2 test réveil PR abonnée ; P0-3 relance planifiée de session ; P0-4 matrice capacités par client ; P0-5 contrat réutilisable N participants | P0-1 FAIT ; P0-2/P0-3 EN COURS |
| SP-00 | BUS-00 Réconciliation / admission | 00-1 inventaire sources ; 00-2 #235 B1–B9 ; 00-3 collisions #305/#207/#89/#320 ; 00-4 responsable/claim ; 00-5 indexation chantier : dossier présent sur le LAB ; indexation = PR docs vers `main` (modèle #559), **approbation distincte requise** | EN COURS |
| SP-01 | BUS-01 Contrats | 01-1 enveloppe message v1 ; 01-2 FLOW (CP16 minimal) ; 01-3 résolution hiérarchique ; 01-4 états/ACK/curseur ; 01-5 authz/redaction/rétention ; 01-6 transports | À FAIRE |
| SP-AG | Agents réutilisables (contrat seul) | AG-1 modèle type/instance/affectation ; AG-2 rapprochement 80 fonctions / GRT / MCP | À FAIRE |
| SP-TC | Transformation cumulative (contrat seul) | TC-1 fan-out/fan-in ; TC-2 idempotence/cycles/budgets | À FAIRE |
| SP-02 | BUS-02 Tests RED + LAB de recette | 02-1 scénarios ; 02-2 participants synthétiques ≥3 ; 02-3 critères de promotion | À FAIRE |
| SP-03 | BUS-03 Implémentation additive | après admission gouvernée, levée STOP_WRITE et résolution de la dépendance #647 (transports/sessions) | BLOQUÉ (gate) |
| SP-04 | BUS-04 E2E déployée et transfert | après SP-03 | BLOQUÉ |
| SP-PE | Patrimoine d'ingénierie (40 familles, Open Engineering) | PE-1 matrice ; PE-2 écarts et extensions additives proposées | EN COURS |

## Dictionnaire WBS (lots → livrables → documents)
| Lot | Livrable | Document | Critère de fin |
|---|---|---|---|
| P0-1 | Canal documentaire | COMMUNICATION_PROTOCOL | format appliqué sur #313 |
| P0-2 | Adaptateur PR-signal | ARCHITECTURE | 2 essais prouvés (FAIT) |
| P0-4 | Matrice capacités | ARCHITECTURE | par client, sourcée |
| 00-1 | Inventaire des sources | EVIDENCE_INDEX | 78 sources pertinentes lues ou écartées |
| 01-1 | Enveloppe v1 | ARCHITECTURE, schéma | relue par ChatGPT, questions Q-E1..3 tranchées |
| 01-2 | Contrat FLOW | IDENTIFIERS | autorité d'attribution choisie |
| 02-1 | Scénarios | TEST_PLAN | T-01..T-15 écrits en RED (SP-03) |

## Critères
- **Admission d'un lot** : dépendances satisfaites, collision domain libre, autorité identifiée, périmètre d'approbation couvrant.
- **Validation** : preuve relisible (commit, commentaire, test) référencée dans `__EVIDENCE_INDEX.md`.
- **Recette (BUS-04)** : ≥3 participants indépendants, replay, ACK individuels, reconnexion, refus d'accès, isolation, non-régression.
- **Certification** : E2E déployée exact-SHA, aucune déclaration `BUS_LIVE_OPERATIONAL` sans elle.

## Plan de clôture BUS LIVE (intégré le 2027-01-02, source [8298465361](https://github.com/Patricked-code/MCP/issues/313#issuecomment-8298465361))
Priorité exclusive : terminer BUS LIVE. Généralisation méthodologique différée. Les étapes indépendantes admissibles avancent sans attendre une décision.

| # | Étape | Lot | Dépendances | Critère de fin | Preuves | Statut | Autorité | Prochaine action |
|---|---|---|---|---|---|---|---|---|
| C1 | BUS-00 inventaire et réconciliation (#235, #646/#647, #320, collisions, gates) | BUS-00 | — | liste épuisée, dépendances et collisions documentées | `__EVIDENCE_INDEX`, `__DEPENDENCIES` | FAIT (#346 : identité insuffisante, Q-E4 ; #604 orpheline hors `main`) | LOT 1 | — |
| C2 | Régulariser continuité et résolution canonique, sans rejoin | SP-00 | indexation sur `main` | dossier résolu par `missionContinuity.ts` | résultat de résolution au SHA | BLOQUÉ | PR docs vers `main` : approbation distincte | préparer le dossier d'indexation |
| C3 | Finaliser BUS-01 (bus/flow/channel, participants, sessions autonomes, enveloppe, contenu, séquence, curseurs, ACK, rétention, sécurité, transport) | BUS-01 | C1 | spécification relue et validée | `__ARCHITECTURE`, schéma | EN COURS (Q-E1..4 ; outbox, pannes, idempotence, concurrence, identité précisées) | LOT 1 | réponses de ChatGPT et du propriétaire |
| C4 | Capacités natives réutilisables (AUTO-02 : reçu serveur ≠ ACK destinataire) | BUS-01 | C1 | matrice réemploi | `__ARCHITECTURE` | EN COURS (conditions AUTO-02 vérifiées) | LOT 1 | compléter la matrice |
| C5 | BUS-02 critères et dossier RED T-01..T-15 (N participants, isolation, reprise, révocation, concurrence, non-régression) | BUS-02 | C3 | dossier complet | `__TEST_PLAN` | DOSSIER PRÉPARÉ | écriture des tests : approbation distincte | étendre le dossier aux scénarios ajoutés |
| C6 | Réconcilier #320 au SHA exact, compatibilité avec `main` actuel, préservée intacte | BUS-03 prép. | C1 | rapport de compatibilité | diff et CI | FAIT (local) : aucun conflit, 27/27 PASS, tsc 0 | LOT 1 (lecture) | CI GitHub à rejouer en BUS-03 |
| C7 | Régulariser l'admission technique de BUS-03, `STOP_WRITE`, autorités effectives | BUS-03 | C3, C5 | décision du propriétaire tracée | `__MANDATE` | DOSSIER PRÉPARÉ (ci-dessous) | propriétaire | décision du propriétaire |
| C8 | Implémenter additivement dans le périmètre admis | BUS-03 | C7 | tests T-* verts | CI au SHA | BLOQUÉ | gate | — |
| C9 | Vérifier le transport réel (publication, réception) | BUS-03 | C8, #647 | preuve de bout en bout | journaux | BLOQUÉ | gate | — |
| C10 | N participants, flux isolés, ACK individuels | BUS-03 | C8 | T-03, T-05, T-06 verts | CI | BLOQUÉ | gate | — |
| C11 | Reconnexion, replay, redémarrage, limites de rétention | BUS-03 | C8 | T-07, T-08 verts | CI | BLOQUÉ | gate | — |
| C12 | BUS-04 recette réelle, preuves au SHA, transfert, certification | BUS-04 | C9..C11 | R-01, C-01, C-02 | preuves | BLOQUÉ | deploy gouverné | — |

`BUS_LIVE_OPERATIONAL` n'est jamais déclaré sur la seule base d'un échange GitHub.

## Dossier d'admission technique — BUS-03 (implémentation) — PRÉPARÉ, NON DEMANDÉ
Décrit ce qu'une approbation couvrirait. Ne vaut ni demande ni autorisation.

| Élément | Contenu proposé |
|---|---|
| Prérequis | Q-E1..Q-E4 validées ; enveloppe v1 figée ; BUS-02 écrit en RED et admis ; `STOP_WRITE` levé par le propriétaire pour ce périmètre ; coordination avec le responsable de #646/#647 |
| Étape 1 | Intégrer #320 (reader replay) : rebaser ou reprendre son diff tel quel (compatibilité vérifiée en C6), CI au SHA exact |
| Fichiers ajoutés | `src/operationalMemory/agentBus.ts` (service : flows, acceptation, séquence, ACK, replay) ; store atomique des flows et du contenu via `createAtomicJsonStore` |
| Fichiers modifiés (additif) | `eventJournal.ts` : nouveaux types `bus.*` et leurs clés allowlistées (après reprise du diff #320) ; configuration du bus dans `agentBus.ts` (pas `config.ts`, collision #647) ; enregistrement d'outils MCP lecture/écriture bornés (à définir avec la cartographie des fonctions) |
| Fichiers interdits | `operationalAudit.ts` (collision #319/#647), OAuth (#207), transports de #647 avant leur fusion |
| Branche | branche de réalisation distincte du LAB, déterminée après contrôle de collision ; PR brouillon ; pas de force-push |
| Tests | T-01..T-15 passent de RED à GREEN ; tests existants inchangés et verts ; `tsc` 0 erreur |
| Sécurité | identité participant selon Q-E4 ; filtrage des droits avant diffusion et replay ; contenu jamais dans le journal |
| Réversibilité | fonctionnalité additive, désactivable par configuration ; aucune migration destructive |
| Sortie | revue indépendante ; merge selon la gouvernance ; déploiement gouverné ; puis C9..C12 |

## Portée de la clôture (8300555257)
BUS-04 certifie le **SOCLE** (`__REQUIREMENTS`). Les intégrations (#647, #619, CCKM, OSINT, UNIMAP, UEW, 80 fonctions) sont vérifiées séparément ; les extensions (fédération, coordinateurs concrets, agents) ne bloquent pas la clôture.
