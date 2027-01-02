# Architecture et capacités

> **Chantier** : `WT-MCP-AGENT-BUS-LIVE-20261016-01` · **Projet parent** : `WT-PROJECT-MCP-001` · **Canal** : [#313](https://github.com/Patricked-code/MCP/issues/313) · **Programme maître (parent, distinct)** : [#235](https://github.com/Patricked-code/MCP/issues/235) · **LAB** : branche `mcp/lab-agent-bus-live-313` (base `e0658f296afec3928ddd5647bd7784c0156358e0`).
> **État** : DOCUMENTED_CANDIDATE · LOT 1 préparatoire approuvé par le propriétaire (2027-01-02) · BUS-03 `STOP_WRITE` non levé · NO_RUNTIME_ADMISSION · `BUS_LIVE_OPERATIONAL` non déclaré.

## Réemploi de l'existant
`eventJournal.ts` (journal unique), `agentCoordination.ts`, `transportBindings.ts` (empreinte transport → session gouvernée), `clientPresence.ts`, `sessionService.ts`, `lockService.ts`, `taskQueue.ts`, `resumeProof.ts`. Aucun FLOW_ID ni outil bus dans `src/` au SHA `e0658f2…`.

## Composant de replay candidat
PR #320 (ouverte, non fusionnée) : `eventJournalReader.ts`, replay borné par `eventId` pour une session gouvernée, lecture seule, sans ACK ni livraison. Il ne fait aucune autorisation : l'appelant doit revalider OAuth, la session, le dépôt et le destinataire. Candidat de réemploi pour le curseur du BUS-01, sous réserve d'une CI rejouée sur `main` actuel et d'une admission BUS-03.

## Dépendance transport : #646 / PR #647
Le chantier `WT-MCP-MULTI-CLIENT-TRANSPORT-SESSION-20261229-01` (#646, PR #647, non fusionnée) porte déjà les transports multi-clients, les registres durables et la hiérarchie de sessions autonomes. Règle : le bus **compose** sur ces transports et sessions, il n'en crée pas de nouveaux. Collision domain commun : `sessionService.ts`, `operationalAudit.ts` (aussi touché par #319), `types.ts`, `config.ts`. Toute PR technique du bus attend la résolution de #647 ou une coordination explicite avec son responsable.

## Matrice des capacités de communication (observées)
| Capacité | Claude Code (session cloud) | ChatGPT | MCP WealthTech |
|---|---|---|---|
| Lire/écrire #313 | Oui (`gh api`) | Oui (connecteur GitHub) | Outils GitHub du bridge |
| Réveil sur événement | **Prouvé** sur #731 (8297907156) — lié à la session | Non attesté | Non (aucune primitive bus) |
| Commenter une PR | Oui | Oui (prouvé : 8297907156) | Outils GitHub du bridge |
| Reprise planifiée | Oui, relance de session planifiée — liée à la session | Tentative échouée (8296941985) | Non |
| Livraison live MCP (notifications/SSE) | Non testé | Non attesté | Non exposé |

Ces adaptateurs sont **transitoires** : la continuité du chantier ne dépend d'aucun d'eux.
