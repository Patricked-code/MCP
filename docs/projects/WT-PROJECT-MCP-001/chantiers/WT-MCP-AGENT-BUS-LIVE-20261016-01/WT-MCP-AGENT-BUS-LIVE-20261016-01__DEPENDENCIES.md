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
