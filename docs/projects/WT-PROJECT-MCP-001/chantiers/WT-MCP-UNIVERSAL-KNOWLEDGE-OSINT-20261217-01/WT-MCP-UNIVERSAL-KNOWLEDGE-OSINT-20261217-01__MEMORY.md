# WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 — MEMORY

> Project UID documentaire : WT-PROJECT-MCP-001. Continuité : WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01. État au 19/12/2026 ; aucun droit runtime implicite.

## Observations clés

- Le resolver de continuité (`src/tools/missionContinuity.ts`) scanne `markdown-inventory.json` sur main pour les patterns `docs/projects/<uid>/chantiers/<id>/<id>__<TYPE>.md`.
- Le routing des checkpoints vers l'issue #529 (au lieu de #430) est conditionnel sur le continuityId exact (PR #537, ligne 368).
- La fonction `qualifyWorkContext()` (query.mjs:75) compare `sourceCommit` entre GITHUB_WORK_INDEX et WORK_CONTEXT ; un mismatch produit STALE_OR_MISSING.
- Le publisher (`scripts/knowledge-projection.mjs`) ne gère que les index canoniques (7 fichiers) ; le contenu discovery est ajouté par PR directe sur `mcp/state/current`.
- L'isolation OSINT est testée : le test `missionContinuityTool.test.ts:473` vérifie que les checkpoints OSINT lisent #529 exclusivement.
- `EXPERIENCE_PATHS.json` est le registre du framework avec 19 méthodes, 142 issues, 24 dimensions, 40 familles, 20 lots.
