# WT-MCP-URHKD-20261231-01 — CARTOGRAPHY

> Sous-chantier méthodologique URHKD, Universal Recursive Historical Knowledge Discovery. Parent : `WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01`. Project UID : `WT-PROJECT-MCP-001`. Autorité : [#529](https://github.com/Patricked-code/MCP/issues/529).
> Projection documentaire : elle ne crée ni tâche, ni session, ni verrou, ni permission.

```mermaid
flowchart TD
  P["WT-PROJECT-MCP-001"] --> O["Chantier OSINT, #529"]
  H["Origine : #441, CP-003 et CP-003-A"] --> O
  O --> U["Sous-chantier URHKD"]
  K["Méthode KNOWLEDGE-RECONCILIATION"] --> U
  U --> Q["query.mjs, existant"]
  S["knowledge-projection.mjs et knowledge-osint-maintenance.mjs"] --> E["EXPERIENCE_PATHS.json, projection"]
  E --> Q
  Q --> R["Recettes et écarts"]
  R --> U
  U -. "compare" .-> J["Rejoin, chantier distinct"]
```

| Relation | Nature | Preuve |
| --- | --- | --- |
| URHKD vers OSINT | Enfant | [8245894388](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8245894388), [8246075918](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8246075918) |
| OSINT vers #441 | Origine historique | [7793686323](https://github.com/Patricked-code/MCP/issues/441#issuecomment-7793686323), [7793741496](https://github.com/Patricked-code/MCP/issues/441#issuecomment-7793741496) |
| URHKD vers KNOWLEDGE-RECONCILIATION | Spécialisation | D02 dans [DECISIONS](./WT-MCP-URHKD-20261231-01__DECISIONS.md) |
| URHKD vers Rejoin | Comparaison, sans dépendance | Étape P15 |
