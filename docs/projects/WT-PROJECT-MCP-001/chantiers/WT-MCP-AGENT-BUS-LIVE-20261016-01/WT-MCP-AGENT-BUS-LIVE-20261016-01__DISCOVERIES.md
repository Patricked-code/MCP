# Découvertes du chantier

> **Chantier** : `WT-MCP-AGENT-BUS-LIVE-20261016-01` · **Canal** : [#313](https://github.com/Patricked-code/MCP/issues/313) · **LAB** : `mcp/lab-agent-bus-live-313` · **État** : DOCUMENTED_CANDIDATE, LOT 1. Demande : [8300498888](https://github.com/Patricked-code/MCP/issues/313#issuecomment-8300498888).

## Pourquoi ce fichier
Aucun chantier natif n'a de fichier de découvertes. `knowledge/discovery/` (branche `mcp/state/current`) est la découverte de code et de connaissance **du projet** (index, requêtes) ; il ne porte pas les découvertes d'un chantier. CCKM #555, OSINT #529, UNIMAP #633 et UEW #621 gardent leurs propres autorités : ce fichier y renvoie sans copier leurs schémas. Aucun nouveau registre ni schéma JSON.

## Ce qui va où
| Nature | Définition | Fichier |
|---|---|---|
| Observation / recherche | ce qui a été lu ou relevé, avec sa source | `__EVIDENCE_INDEX` |
| Expérimentation | essai borné, protocole et résultats | `__EXPERIMENTS` |
| Preuve | référence relisible (SHA, ID de commentaire, run) | `__EVIDENCE_INDEX` |
| **Découverte** | fait nouveau qui change ce que l'on sait ou fait | **ce fichier** |
| Connaissance | découvertes consolidées et reliées | `__ARCHITECTURE`, `__CARTOGRAPHY` |
| Mémoire | généalogie, acquis à conserver | `__MEMORY` |
| Décision | choix sourcé | `__DECISIONS` |
| Open Engineering | recette reproductible | `__ARCHITECTURE` (PR-signal), `__EXPERIMENTS` (banc) |
| Exigence | ce que le bus doit garantir | `__REQUIREMENTS` |

## Contrat candidat d'une découverte
Identifiant local `BL-DISC-NNN` (numérotation de ce dossier, **non canonique**) · nom · type · description · projet/chantier/continuité · activité ou expérience d'origine · sources et preuves · date, auteur, environnement · observation, conditions, limites, reproductibilité · statut (**V** vérifié, **D** déclaré ou rapporté, **H** hypothèse, **C** correction) · validation et certification · impacts (connaissance, exigences, travaux) · réutilisation et relations · prochaine action. Les détails restent dans le fichier cité ; ici, seulement la fiche.

## Découvertes
| ID | Découverte | Statut | Source | Impact | Détail |
|---|---|---|---|---|---|
| BL-DISC-001 | Une session Claude Code cloud est réveillée par un commentaire sur une PR abonnée (PR-signal, BL-EXP-001) | V (3 réveils) ; non certifié | #731, 8297907156 | P0 sens ChatGPT → Claude | `__ARCHITECTURE`, `__EXPERIMENTS` |
| BL-DISC-002 | `subscribe_pr_activity` livre commentaires, CI et revues dans la session tant qu'elle vit | D (outil de l'environnement) | session | RK-06, RK-09 | `__ARCHITECTURE` |
| BL-DISC-003 | Message, signal, livraison, réveil, ACK et autorisation sont des faits distincts | V | #313, #731 | R-04 | `__COMMUNICATION_PROTOCOL` |
| BL-DISC-004 | AUTO-02 ne publie un reçu que pour `[PROGRAM INTAKE]`/`[PROGRAM MANDATE]` sur #235/#313, auteur en écriture | C (corrige 8298265966) ; V (code) | `scripts/mcp-auto-intake-discovery.mjs` | C4 : reçu serveur ≠ ACK destinataire | `__ARCHITECTURE` |
| BL-DISC-005 | Le résolveur ne lit que `main` et des chemins `<ID>/<ID>__<TYPE>.md` (`missionPath()`) | V (code) | `src/tools/missionContinuity.ts` | C2 ; pas de sous-dossiers | `__DOCUMENT_AUTHORITIES` |
| BL-DISC-006 | `ajv` est disponible et valide les JSON du dossier ; reconstruction à froid 8/8 | V en local, D pour tout autre environnement | `__EXPERIMENTS` | absence de validateur JSON natif pour les chantiers | `__EXPERIMENTS` |
| BL-DISC-007 | `processSequence` est volatile (remis à 0 au redémarrage) | V (code) | `eventJournal.ts` l. 208, 247 | Q-E2 : `flowSequence` persistant | `__ARCHITECTURE` |
| BL-DISC-008 | Rotation du journal bornée à 10 archives | V (code) | `eventJournal.ts` l. 211–233 | replay borné, `REPLAY_WINDOW_EXCEEDED` | `__ARCHITECTURE` |
| BL-DISC-009 | #320 s'applique sans conflit sur `main` ; 27/27 tests, `tsc` 0 | V en local ; **ni CI ni certification** | C6 | BUS-03 étape 1 | `__ARCHITECTURE` |
| BL-DISC-010 | #604 (rétention 5 classes) n'a jamais atteint `main` | V (dates de fusion, arbre de `main`) | #603, #604 | Q-E1 : pas de politique native | `__ARCHITECTURE` |
| BL-DISC-011 | Deux sujets OAuth fixes seulement | V (code) | `src/oauth.ts` l. 691–692 | R-07, Q-E4 | `__ARCHITECTURE` |
| BL-DISC-012 | `agentIdentity` de la session gouvernée est une chaîne libre **déclarée** | V (code) | `types.ts` l. 75, `sessionService.ts` l. 55 | l'identité d'agent n'est pas attestée | `__ARCHITECTURE` |
| BL-DISC-013 | #312 ≠ branche du bus ; la branche historique porte #320 | C (corrige le relevé initial) ; V | #312, #320 | D-10 | `__SUIVI` |

Réutilisation pour le futur travail méthodologique : conserver ce contrat et ces fiches ; aucun travail universel n'est lancé ici.
