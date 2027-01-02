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

## Dossier d'admission technique — BUS-02 (tests RED) — PRÉPARÉ, NON DEMANDÉ
Ce dossier décrit précisément ce qu'une approbation couvrirait. Il **n'est pas** une demande d'autorisation et ne présume d'aucune décision.

| Élément | Contenu proposé |
|---|---|
| Objet | Écrire les tests T-01..T-15 en échec (RED) contre une interface de bus **non implémentée** |
| Fichier ajouté | `tests/agentBusLive.test.ts` (nouveau, additif) ; format aligné sur `tests/operationalEventJournal.test.ts` (runner `tsx --test`) |
| Fichiers modifiés | aucun fichier `src/` ; éventuellement `package.json` pour un script `test:bus` (à confirmer) |
| Fichiers interdits | `src/operationalMemory/*` (BUS-03), `operationalAudit.ts` (collision #319/#647), workflows |
| Branche | à déterminer après contrôle de collision : le LAB (`mcp/lab-agent-bus-live-313`) ou une branche de réalisation distincte ; pas de force-push |
| Attendu CI | le job de tests **échoue** sur ces tests uniquement (RED attendu) ; le reste de la CI reste vert ; `docs:check` vert. Conséquence : la PR #731 affichera une CI rouge tant que BUS-03 n'est pas fait, d'où la préférence pour une branche distincte |
| Prérequis | validation des propositions Q-E1..3 (`__ARCHITECTURE`) ; enveloppe v1 figée |
| Gates à lever | écriture de code de test hors LOT 1 ; `STOP_WRITE` de BUS-03 **non** concerné (aucune écriture `src/`) |
| Réversibilité | suppression du fichier de test ; aucun effet runtime |
| Preuves attendues | SHA exact, run CI avec échecs limités aux T-*, liste des assertions |
| Non-régression | aucun test existant modifié ; `npm test` identique hors `agentBusLive` |

## Scénarios ajoutés par l'exigence centrale (8300555257)
| ID | Scénario | Type |
|---|---|---|
| T-16 | Trois participants indépendants, deux types de clients, un même flow | T |
| T-17 | Une session liée à plusieurs participants et un participant à plusieurs sessions ; révocation d'une liaison sans effet sur les autres | T |
| T-18 | Plusieurs flux simultanés : aucune fuite entre flows, channels, topics | T |
| T-19 | Fanout 1→N et fanin N→1 au-delà des limites : refus explicite | T |
| T-20 | Plusieurs coordinateurs sur un flow : aucun ne gagne de droit du seul fait de son rôle | T |
| T-21 | Message inter-chantier autorisé accepté ; inter-périmètre non autorisé refusé | T |
| T-22 | Chacun des 20 types de message accepté ; type inconnu refusé | T |
| T-23 | Chaîne causale reconstructible par `correlationId`/`causationId` | T |
| T-24 | Routage automatique : un événement publié atteint les seuls abonnés autorisés | T |
| T-25 | Boucle A→B→A et tempête d'événements : arrêt par budget de sauts et déduplication | T |
| R-02 | Recette de bout en bout : découverte → mémoire → architecture → planification → construction → validation → capitalisation, avec références et ACK à chaque étape, par au moins 3 participants synthétiques et 2 clients | R |
| R-03 | Recette de résilience : redémarrage, reconnexion, replay, révocation, doublons | R |
Ces scénarios complètent T-01..T-15 ; le dossier d'admission BUS-02 les couvre tous (T-01..T-25).
