# Capability Production — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: use superpowers:executing-plans or subagent-driven-development, test-driven-development and verification-before-completion.

**Goal:** Implement the 00–10 production method as a reusable module, without introducing another operational authority.

**Architecture:** Start with a pure read-only definition and projection; consume canonical identity index rather than duplicate it. Future adapters must consume existing Current State, Operational Event Journal, Governed Task Queue and GitHub-first receipts through their legitimate authority, never auto-claim or synthesize proof.

**Tech Stack:** Existing TypeScript/NodeNext, Node test runner, GitHub CI.

**Spec:** #235 checkpoint 7336832683, parent 7336370526 and source references in definition.ts.

## Tranche A — static relation model and read projections
- [x] Reobserve main/S1/runtime V1723 FULLY_ALIGNED on f6129da2fce517efef9817ee080ff378010f2185; examine 45 open PR file listings (each under 100 files), no exact collision with additive module paths; preserve #510 and #513.
- [x] Isolated scratch outside production: clone unavailable due to DNS. No Git worktree falsely attested. External GitHub branch based on exact main as transport alternative, no direct main write.
- [x] Local RED 6 failures NOT_IMPLEMENTED; GREEN 6/6 synthetic fixture tests; strict isolated typecheck and compile passed on model.ts. Not whole-repo tests.
- [ ] Verify uploaded blobs equal tested source (expected model Git blob 8654609897dd5ae0bb076ee77116800c9748bd6b; fixture tests 2b24aff20b7e750bd74a9542c8ea2a1681a452d0).
- [ ] Run repository CI on exact PR SHA, including tests/capabilityProductionDefinition.test.ts against real 1087 index and real definition; independent review and protected merge as applicable.
- [ ] Integration/certification not inferred from PR or CI.

## Next independently testable tranches
B: typed input/output bindings for actual producer results; start with existing Current State inventory and exact index, verify stale/contradictory inputs and profile handling. No arbitrary function execution.
C: actual evidence and chronology adapter to existing journal/checkpoint authority, versioned stage-attempt/receipt projections; prove idempotency, exact source and lineage. No new canonical database or unverified caller-provided proof promotion.
D: derive logical readiness and transition views from verified receipts, preserve RED milestone and joint 07/08 closure, handle blocked independent scope and reopening; never create claims or tasks from view.
E: connect action execution to existing Superpowers host and governed GitHub/MCP operations per applicable capability and permissions, starting with demonstrably available read-only producers; no invented subagents, no generic shell.
F: integrate read-only dossier and action queries with existing MCP registration/catalogue and cockpit only after ownership/architecture review. Validate schemas, CI, deployment and real client invocation; use existing Governed Deploy. Update shared cartography/docs only at convergence with #510/#513.

## Boundary
This candidate implements only Tranche A. It includes all 11 stages, 357 fields, 61 action groups and criteria, 37 lot routes, 159 sublots, 50 producers, 89 targets and historical 172-tool origins from verified source comments. Definition-level coverage is not operational completeness. Data are a derived snapshot; no independent task queue, execution engine, database, authority or registration. No source on S1/S2 changed.
