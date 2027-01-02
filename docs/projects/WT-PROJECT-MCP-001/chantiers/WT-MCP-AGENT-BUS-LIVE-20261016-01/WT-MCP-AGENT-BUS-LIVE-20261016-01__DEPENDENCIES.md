# Dépendances et collisions

> **Chantier** : `WT-MCP-AGENT-BUS-LIVE-20261016-01` · **Projet parent** : `WT-PROJECT-MCP-001` · **Canal** : [#313](https://github.com/Patricked-code/MCP/issues/313) · **LAB** : `mcp/lab-agent-bus-live-313` · **État** : DOCUMENTED_CANDIDATE, LOT 1 préparatoire.

| Élément | Type | Impact | Règle |
|---|---|---|---|
| #646 / PR #647 (transports, sessions) | Dépendance + collision | `sessionService.ts`, `operationalAudit.ts`, `types.ts`, `config.ts` | Composer ; coordonner avec son responsable avant SP-03 |
| PR #320 (reader replay) | Composant candidat | `eventJournal.ts` (+19), `eventJournalReader.ts` | Intacte (D-10) ; CI à rejouer sur `main` actuel |
| PR #319 (opmem checkpoints) | Collision | `operationalAudit.ts` (aussi dans #647) | Aucune écriture du bus sur ce fichier |
| PR #321 (agents.json) | Identité d'agent | `.mcp/agents.json` | Lecture seule |
| PR #305 (H-01) | Périmètre réservé | traçabilité | Aucun changement |
| PR #207 (OAuth) | Périmètre réservé | OAuth/WRITE gate | Aucun changement |
| PR #88–#90 (stack GitHub) | Périmètre réservé | outils GitHub | Aucun changement |
| Chantier REJOIN-CONTINUITY | Indexation | résolveur | Correction générique hors de ce chantier |
| BUS-03 `STOP_WRITE` | Gate | tout code | Non levé |

## Contrôle des collisions au HEAD (2027-01-02T06:45Z, lecture seule)
`main` = `686717e88a042e229bab3574317bfc96c45b1957`. Parmi toutes les PR ouvertes, seules deux touchent les fichiers visés par BUS-02/BUS-03 :
| PR | Fichiers en commun | Conséquence |
|---|---|---|
| #647 | `src/operationalMemory/config.ts`, `src/operationalMemory/types.ts` | ne pas modifier ces deux fichiers en BUS-03 ; placer la configuration et les types du bus dans `agentBus.ts` (ou un fichier dédié) tant que #647 n'est pas fusionnée |
| #320 | `eventJournal.ts`, `eventJournalReader.ts` | reprendre le diff de #320 tel quel sur la branche technique (compatibilité C6), sans fusionner #320 |
Aucune autre PR ouverte ne touche `atomicStore.ts`, `lockService.ts`, `tests/agentBusLive*`.
