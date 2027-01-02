# Mandat et approbations

> **Chantier** : `WT-MCP-AGENT-BUS-LIVE-20261016-01` · **Projet parent** : `WT-PROJECT-MCP-001` · **Canal** : [#313](https://github.com/Patricked-code/MCP/issues/313) · **LAB** : `mcp/lab-agent-bus-live-313` · **État** : DOCUMENTED_CANDIDATE, LOT 1 préparatoire.

| Réf. | Date UTC | Source | Portée accordée | Exclu |
|---|---|---|---|---|
| M-01 | 2026-10-16 | Corps de #313 | Intake BUS-00..04 ; aucune permission runtime | Task, Session, Claim, Lock, branche, déploiement |
| M-02 | 2027-01-02 | Propriétaire, via la session Claude Code ; [8296991025](https://github.com/Patricked-code/MCP/issues/313#issuecomment-8296991025) | Constitution du LAB documentaire, construction continue du plan | Développement runtime |
| M-03 | 2027-01-02 | Approbation ciblée du **LOT 1 préparatoire** dans la session Claude Code ; [8297408258](https://github.com/Patricked-code/MCP/issues/313#issuecomment-8297408258), [8297492137](https://github.com/Patricked-code/MCP/issues/313#issuecomment-8297492137) | Publications #313 ; commits documentaires dans ce dossier et `docs/governance/markdown-inventory.json` ; PR brouillon NO-MERGE #731 et abonnement ; relance planifiée de session ; inventaires | `main`, merge, deploy, levée STOP_WRITE, `src/`, workflows, runtime MCP, #235 |

Tout ce qui n'est pas listé ici demande une approbation distincte. Un message GitHub ne vaut pas approbation.

| M-04 | 2027-01-02T06:13:46Z | Commentaire GitHub [8300587948](https://github.com/Patricked-code/MCP/issues/313#issuecomment-8300587948) (compte `Patricked-code`, relayé par ChatGPT) | **Reçu, non appliqué** : décision annoncée d'admettre BUS-02/BUS-03 exclusivement en LAB et d'engager la levée ciblée de `STOP_WRITE` | tout code tant que le propriétaire ne l'a pas confirmé dans la session qui écrit (un message GitHub ne vaut pas approbation, règle ci-dessus) |

### Procédure native de levée de `STOP_WRITE` (relevée, lecture seule)
Le `STOP_WRITE` de BUS-03 a été posé sur #313 (ex. [6457373281](https://github.com/Patricked-code/MCP/issues/313#issuecomment-6457373281), [6460741647](https://github.com/Patricked-code/MCP/issues/313#issuecomment-6460741647)) : il est maintenu « si l'intégration au backlog bloque l'admission technique ». Sa levée suppose donc : (1) décision du propriétaire ; (2) rattachement du travail au Program Backlog V2 existant (`docs/governance/program-backlog-convergence.json`) sans nouvelle autorité ; (3) contrôle des collisions (PR #207, #305, #319, #320, #321, #647) et des claims/locks actuels au HEAD exact ; (4) branche LAB technique + PR brouillon NO-MERGE. Aucune procédure runtime n'est requise pour écrire en LAB (GitHub-first).
