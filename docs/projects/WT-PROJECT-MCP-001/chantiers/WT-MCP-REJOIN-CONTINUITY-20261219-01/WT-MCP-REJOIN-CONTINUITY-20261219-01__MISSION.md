# Mission — MCP Rejoin Continuity 2

**Continuity ID:** WT-MCP-REJOIN-CONTINUITY-20261219-01
**Authority:** https://github.com/Patricked-code/MCP/issues/430
**Project:** WT-PROJECT-MCP-001

## Objective

Implement the `mcp_rejoin_continuity` tool enabling any authorized agent to recover full mission context from a single continuity ID, with cold restart resolution, alias support, selector-based sub-context routing, checkpoint history, and journal override.

## Scope

- Cold restart resolution by continuity ID
- Alias resolution with cycle/ambiguity guards
- Selector-based communication context (::COMMUNICATION)
- Journal override for cross-issue checkpoint routing
- 14-type documentary structure per chantier
- 30 certification scenarios
- Non-regression path to Governed Deploy
