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
