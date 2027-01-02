# Index des sources et preuves

> **Chantier** : `WT-MCP-AGENT-BUS-LIVE-20261016-01` · **Projet parent** : `WT-PROJECT-MCP-001` · **Canal** : [#313](https://github.com/Patricked-code/MCP/issues/313) · **Programme maître (parent, distinct)** : [#235](https://github.com/Patricked-code/MCP/issues/235) · **LAB** : branche `mcp/lab-agent-bus-live-313` (base `e0658f296afec3928ddd5647bd7784c0156358e0`).
> **État** : DOCUMENTED_CANDIDATE · LOT 1 préparatoire approuvé par le propriétaire (2027-01-02) · BUS-03 `STOP_WRITE` non levé · NO_RUNTIME_ADMISSION · `BUS_LIVE_OPERATIONAL` non déclaré.

## Couverture des sources
| Source | Statut | Remarque |
|---|---|---|
| #313 corps + commentaires jusqu'à 8297408258 | LU | curseur : dernier lu 8297408258 |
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
| Issues/PR MCP (toutes) | EN COURS | recherche titres bus/journal/replay/agent faite ; inventaire complet : curseur page=1 |

## Preuves
| Preuve | Référence |
|---|---|
| ACK v0.1 | #313/8296899071 |
| Création LAB | #313/8296991025 |
