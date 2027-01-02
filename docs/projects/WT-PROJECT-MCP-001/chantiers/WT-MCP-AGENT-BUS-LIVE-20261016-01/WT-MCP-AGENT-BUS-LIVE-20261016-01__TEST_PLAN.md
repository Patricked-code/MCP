# Plan de tests, LAB de recette et certification

> **Chantier** : `WT-MCP-AGENT-BUS-LIVE-20261016-01` · **Projet parent** : `WT-PROJECT-MCP-001` · **Canal** : [#313](https://github.com/Patricked-code/MCP/issues/313) · **LAB** : `mcp/lab-agent-bus-live-313` · **État** : DOCUMENTED_CANDIDATE, LOT 1 préparatoire.

Distinguer : **T-*** = tests automatisés (BUS-02, RED d'abord) ; **R-*** = recettes avec participants techniques synthétiques ; **C-*** = certifications avec clients réels (ChatGPT, Claude Code, autres), séparées.

| ID | Scénario | Type |
|---|---|---|
| T-01 | Zéro participant métier : le bus démarre et journalise | T |
| T-02 | Deux clients indépendants : publication et réception | T |
| T-03 | Trois participants ou plus, multicast sur un FLOW | T |
| T-04 | Ajout et retrait dynamique d'un participant | T |
| T-05 | Plusieurs FLOW isolés : aucune fuite | T |
| T-06 | ACK par destinataire et par étape | T |
| T-07 | Déconnexion puis replay par curseur | T |
| T-08 | Redémarrage serveur, rétention | T |
| T-09 | Accès refusé, révocation, filtrage avant replay | T |
| T-10 | Usurpation d'identité ou de FLOW_ID refusée | T |
| T-11 | Contenu sensible : redaction, contenu par référence seulement | T |
| T-12 | Un message ne crée aucun claim, Task ou lock | T |
| T-13 | Non-régression : interfaces MCP existantes inchangées | T |
| T-14 | Ordre, déduplication, idempotence, concurrence | T |
| T-15 | Quotas, backpressure, erreurs explicites | T |
| R-01 | Recette LAB, 3 participants synthétiques, scénario N:N complet | R |
| C-01 | Client ChatGPT réel | C |
| C-02 | Client Claude Code réel | C |

## Adaptateur PR-signal (tests restants, documentaires)
Session fermée puis rouverte ; PR fermée ; auteur sans droit d'écriture ; rafale de signaux ; signal pendant un tour en cours.

## Critères de promotion
Tous les T-* verts en CI au SHA exact ; R-01 réussi avec preuves ; revue indépendante ; déploiement gouverné ; puis seulement C-*. `BUS_LIVE_OPERATIONAL` exige C-01 et C-02 sur le transport déployé.
