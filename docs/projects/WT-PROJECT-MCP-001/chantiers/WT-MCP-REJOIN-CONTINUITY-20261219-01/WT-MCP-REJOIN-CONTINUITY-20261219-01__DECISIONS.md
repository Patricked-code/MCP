# Decisions Log — Rejoin Continuity 2

**Continuity ID:** WT-MCP-REJOIN-CONTINUITY-20261219-01

## D-001 — Journal override via HTML marker (2026-12-22)
**Decision:** Use `MCP_CONTINUITY_JOURNAL_V1` HTML comment marker to route checkpoint reads to a different GitHub issue than the default.
**Rationale:** PR #430 is closed but serves as the historical communication journal; checkpoints must be readable from it.
**Source:** Supervision 7945478228

## D-002 — Alias resolution with safety guards (2026-12-22)
**Decision:** Alias resolution limited to depth 1, with self-alias skip, ambiguity detection, and budget cap (50 CONTINUITY files).
**Rationale:** Prevents infinite recursion, detects conflicting alias declarations, bounds scan cost.
**Source:** Supervision unit 10 (7945478228)

## D-003 — SESSION_BOUND polling for communication (2026-12-22)
**Decision:** Use `send_later` (session-bound) for #430 polling rather than persistent triggers.
**Rationale:** Native Claude Code mechanism; acknowledges session-bound limitation explicitly.
**Source:** Owner instruction 7945038342
