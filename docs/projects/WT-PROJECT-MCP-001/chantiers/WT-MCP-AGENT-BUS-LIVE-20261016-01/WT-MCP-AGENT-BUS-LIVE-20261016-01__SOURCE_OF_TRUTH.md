# Source de vérité

> **Chantier** : `WT-MCP-AGENT-BUS-LIVE-20261016-01` · **Projet parent** : `WT-PROJECT-MCP-001` · **Canal** : [#313](https://github.com/Patricked-code/MCP/issues/313) · **Programme maître (parent, distinct)** : [#235](https://github.com/Patricked-code/MCP/issues/235) · **LAB** : branche `mcp/lab-agent-bus-live-313` (base `e0658f296afec3928ddd5647bd7784c0156358e0`).
> **État** : DOCUMENTED_CANDIDATE · LOT 1 préparatoire approuvé par le propriétaire (2027-01-02) · BUS-03 `STOP_WRITE` non levé · NO_RUNTIME_ADMISSION · `BUS_LIVE_OPERATIONAL` non déclaré.

| Question | Autorité canonique |
|---|---|
| Besoin, lots BUS-00..04 | Corps de [#313](https://github.com/Patricked-code/MCP/issues/313) |
| Contributions et échanges | Commentaires `[BUS-MSG]` de #313 (append-only) |
| Programme propre, plan, suivi | Ce dossier sur la branche LAB (un seul fichier canonique par fonction, voir `__DOCUMENT_AUTHORITIES.md`) |
| Gouvernance globale MCP | #235, `CLAUDE.md`, `AGENTS.md`, `docs/governance/program-backlog-convergence.json` — non modifiés ici |
| Journal runtime des événements | `src/operationalMemory/eventJournal.ts` (unique) |
| Coordination agents existante | `src/governedContext/agentCoordination.ts` |
| Sessions / Task Queue / locks | Services MCP existants (`src/operationalMemory/*`) |

Découvertes : `__DISCOVERIES`.

## Identifiants
Détail et contrats candidats : `__IDENTIFIERS`.

| Identifiant | État observé |
|---|---|
| CONTINUITY_ID `WT-MCP-AGENT-BUS-LIVE-20261016-01` | Historique (CP16). Non indexé : le résolveur lit `main` seulement (`src/tools/missionContinuity.ts` l.202) et ce dossier n'est que sur le LAB |
| FLOW_ID | `NOT_ASSIGNED` : aucune autorité native d'attribution trouvée (CP16 est un contrat candidat, aucun registre FLOW dans `src/`, `.mcp/` ou `data/`) |
| BUS_ID, CHANNEL_ID, PARTICIPANT_ID | `NOT_ASSIGNED` |

Un fait n'a qu'une source ; les autres fichiers y renvoient.
