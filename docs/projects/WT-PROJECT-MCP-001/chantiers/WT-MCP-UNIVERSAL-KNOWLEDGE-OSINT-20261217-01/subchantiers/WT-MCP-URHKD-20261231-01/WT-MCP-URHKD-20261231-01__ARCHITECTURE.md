# WT-MCP-URHKD-20261231-01 — ARCHITECTURE

> Sous-chantier méthodologique URHKD, Universal Recursive Historical Knowledge Discovery. Parent : `WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01`. Project UID : `WT-PROJECT-MCP-001`. Autorité : [#529](https://github.com/Patricked-code/MCP/issues/529).
> Projection documentaire : elle ne crée ni tâche, ni session, ni verrou, ni permission.

| Besoin | Composant réutilisé | Limite constatée |
| --- | --- | --- |
| Identité, filiation, alias | `frameworkContinuity`, `lookupHistoricalId`, portée par chemin `subchantiers/` | Un numéro court comme CP-088 reste ambigu |
| Historique et connaissance | `historicalKnowledge`, `prepare`, `resolveKnowledgeDimension` | Lecture seule, titres de checkpoints non certifiés |
| Graphe de pilotage | `osintRelations`, `OSINT_RELATIONS.mmd` | Chantier parent seulement |
| Maillage technique | `osintMesh` | Profondeur 5 et 1 000 nœuds par requête ciblée |
| Différence entre deux états | `osintMeshDelta` | Exige deux projections complètes |
| État des travaux | `qualifyWorkContext` | Instantané, pas une observation en direct |
| Publication | Workflow `mcp-knowledge-publication.yml` | `main`, minutes 17 et 47, ou déclenchement manuel |

Flux : sources GitHub à une révision précise, producteurs, projection sur `mcp/state/current`, lecteur, puis vérification contre la source. Le registre est un modèle logique de 42 tables. Aucune base de données ne le porte.
