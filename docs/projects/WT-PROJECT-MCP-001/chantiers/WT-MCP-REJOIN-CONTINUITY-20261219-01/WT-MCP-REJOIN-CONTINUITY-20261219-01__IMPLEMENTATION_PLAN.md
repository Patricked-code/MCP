# Implementation Plan — Rejoin Continuity 2

**Continuity ID:** WT-MCP-REJOIN-CONTINUITY-20261219-01

## Architecture

The implementation extends `src/tools/missionContinuity.ts`:

1. **Journal override** — `MCP_CONTINUITY_JOURNAL_V1` marker in CONTINUITY.md routes checkpoint reads
2. **Alias resolution** — `MCP_CONTINUITY_ALIAS_V1` marker with cycle guard (`_aliasDepth`), ambiguity detection, budget cap
3. **Selector routing** — `MCP_CONTINUITY_SELECTOR_V1` for sub-context (e.g. `::COMMUNICATION`)
4. **14-type documentary structure** — required document types validated per chantier

## Files modified
- `src/tools/missionContinuity.ts` — journal override, alias hardening
- `tests/missionContinuityTool.test.ts` — 38 tests including cold restart E2E
- `tests/rejoinCertification.test.ts` — 30 certification scenarios
