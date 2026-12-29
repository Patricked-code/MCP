# Multi-client transport continuity — #646

## Existing authorities to preserve

- `operationalMemory/clientPresence.ts`: OAuth-only observed presence, two clocks, non-authoritative projection. Never infer ownership or connection liveness.
- `operationalMemory/transportBindings.ts`: volatile binding from transport session to governed session, domain-separated SHA-256 fingerprint, revision. Never restore a live binding from disk.
- `operationalMemory/atomicStore.ts`: validated atomic JSON persistence, optional interprocess exclusion and durable writes.
- Governed session service and store: existing session authority; do not introduce a competing session store.

## Integration contract

Transport history is evidence, not authentication. Persist sanitized fingerprints and lifecycle observations only; never raw session identifiers, tokens, sockets or payloads. An observation after restart does not prove a live connection. Reconnection requires fresh admission and explicit governed-session selection under existing policy.

Client presence, transport lifecycle and work-session hierarchy are separate projections. Client presence cannot grant a lock, claim or ownership. A work session is an independent work point, not an agent identity.

## Status

S1 targeted search for TransportRegistry returned no match; this is not an exhaustive inventory. Existing client presence and bindings were read from the development branch. Durable transport projection and session hierarchy remain implementation work. WebSocket and gRPC channels require real host integration and authenticated network recipes.
