/**
 * TB-W4-H-01 — Trace Evidence Inventory
 *
 * Maps existing request/audit/correlation identifiers and their gaps
 * without creating a second tracing store.
 */

export type TraceIdentifierKind =
  | 'event_journal'
  | 'session_correlation'
  | 'transport_fingerprint'
  | 'task_correlation'
  | 'lock_correlation'
  | 'checkpoint_correlation'
  | 'github_request'
  | 'evidence_request'
  | 'client_attestation'
  | 'http_correlation';

export type TraceIdentifier = {
  kind: TraceIdentifierKind;
  field: string;
  source: string;
  present: boolean;
  scope: 'per_event' | 'per_session' | 'per_request' | 'per_transport' | 'per_task' | 'per_lock';
  correlatable: boolean;
  description: string;
};

export type TraceGap = {
  id: string;
  severity: 'high' | 'medium' | 'low';
  description: string;
  affectedScope: string;
  existingMitigation: string | null;
};

export type TraceEvidenceInventory = {
  schemaVersion: 1;
  observedAt: string;
  identifiers: TraceIdentifier[];
  gaps: TraceGap[];
  coverage: {
    total: number;
    present: number;
    absent: number;
    correlatable: number;
  };
};

const KNOWN_IDENTIFIERS: TraceIdentifier[] = [
  {
    kind: 'event_journal',
    field: 'eventId',
    source: 'operationalMemory/eventJournal.ts',
    present: true,
    scope: 'per_event',
    correlatable: true,
    description: 'UUID generated per operational event (randomUUID)'
  },
  {
    kind: 'event_journal',
    field: 'processSequence',
    source: 'operationalMemory/eventJournal.ts',
    present: true,
    scope: 'per_event',
    correlatable: true,
    description: 'Monotonic counter across all events in the journal'
  },
  {
    kind: 'event_journal',
    field: 'occurredAt',
    source: 'operationalMemory/eventJournal.ts',
    present: true,
    scope: 'per_event',
    correlatable: false,
    description: 'ISO timestamp of event occurrence'
  },
  {
    kind: 'session_correlation',
    field: 'governedSessionId',
    source: 'operationalMemory/sessionService.ts',
    present: true,
    scope: 'per_session',
    correlatable: true,
    description: 'Session-level correlation across all governed operations'
  },
  {
    kind: 'session_correlation',
    field: 'sessionRevision',
    source: 'operationalMemory/sessionService.ts',
    present: true,
    scope: 'per_session',
    correlatable: true,
    description: 'Monotonic revision counter per session'
  },
  {
    kind: 'transport_fingerprint',
    field: 'fingerprint',
    source: 'operationalMemory/transportBindings.ts',
    present: true,
    scope: 'per_transport',
    correlatable: true,
    description: 'SHA-256 fingerprint identifying a transport/client binding'
  },
  {
    kind: 'task_correlation',
    field: 'taskId',
    source: 'operationalMemory/taskQueue.ts',
    present: true,
    scope: 'per_task',
    correlatable: true,
    description: 'Deterministic task identifier within the governed task queue'
  },
  {
    kind: 'task_correlation',
    field: 'storeRevision',
    source: 'operationalMemory/taskQueue.ts',
    present: true,
    scope: 'per_task',
    correlatable: true,
    description: 'Monotonic revision of the task store document'
  },
  {
    kind: 'lock_correlation',
    field: 'lockId',
    source: 'operationalMemory/lockService.ts',
    present: true,
    scope: 'per_lock',
    correlatable: true,
    description: 'Unique identifier per governed lock acquisition'
  },
  {
    kind: 'checkpoint_correlation',
    field: 'checkpointId',
    source: 'operationalMemory/sessionService.ts',
    present: true,
    scope: 'per_session',
    correlatable: true,
    description: 'Checkpoint identifier within a governed session'
  },
  {
    kind: 'github_request',
    field: 'x-github-request-id',
    source: 'github/authorizationDiagnostics.ts',
    present: true,
    scope: 'per_request',
    correlatable: true,
    description: 'GitHub API request ID from response headers'
  },
  {
    kind: 'evidence_request',
    field: 'requestId',
    source: 'evidence/githubReadonlyRoutes.ts',
    present: true,
    scope: 'per_request',
    correlatable: true,
    description: 'Request identifier for evidence collection probes'
  },
  {
    kind: 'client_attestation',
    field: 'attestationId',
    source: 'operationalMemory/sessionService.ts',
    present: true,
    scope: 'per_session',
    correlatable: true,
    description: 'Client tool surface attestation identifier'
  },
  {
    kind: 'http_correlation',
    field: 'x-request-id',
    source: 'server.ts (Express middleware)',
    present: false,
    scope: 'per_request',
    correlatable: false,
    description: 'HTTP-level request correlation header (not yet implemented)'
  },
  {
    kind: 'http_correlation',
    field: 'x-correlation-id',
    source: 'server.ts (Express middleware)',
    present: false,
    scope: 'per_request',
    correlatable: false,
    description: 'End-to-end correlation header propagated across middleware (not yet implemented)'
  }
];

const KNOWN_GAPS: TraceGap[] = [
  {
    id: 'GAP-H1-01',
    severity: 'high',
    description: 'No HTTP-level request correlation: Express requests lack a unique identifier linking logs, audit events and responses',
    affectedScope: 'All HTTP endpoints (MCP, cockpit, evidence, OAuth)',
    existingMitigation: 'governedSessionId provides session-level correlation for authenticated MCP requests'
  },
  {
    id: 'GAP-H1-02',
    severity: 'medium',
    description: 'No end-to-end trace propagation: upstream client correlation IDs are not captured or forwarded',
    affectedScope: 'Multi-hop observability across MCP clients and GitHub API calls',
    existingMitigation: 'GitHub x-github-request-id is captured per diagnostic probe but not propagated back to the caller'
  },
  {
    id: 'GAP-H1-03',
    severity: 'medium',
    description: 'Event journal eventId is not referenced in HTTP responses: a client cannot correlate its request to the resulting operational events',
    affectedScope: 'Client-side observability and debugging',
    existingMitigation: 'processSequence provides ordering but requires journal access to correlate'
  },
  {
    id: 'GAP-H1-04',
    severity: 'low',
    description: 'Checkpoint eventIds (checkpointEventIds) are computed but not exposed in the current state inventory',
    affectedScope: 'Checkpoint audit trail completeness in the cockpit',
    existingMitigation: 'Checkpoints carry their own metadata and are linked to governed sessions'
  },
  {
    id: 'GAP-H1-05',
    severity: 'low',
    description: 'Transport fingerprint changes are journaled but not surfaced in the cockpit for real-time observability',
    affectedScope: 'Transport binding audit visibility',
    existingMitigation: 'Event journal records transport.bound/unbound with fingerprint metadata'
  }
];

export function projectTraceEvidenceInventory(): TraceEvidenceInventory {
  const identifiers = KNOWN_IDENTIFIERS;
  const present = identifiers.filter(i => i.present).length;
  const absent = identifiers.filter(i => !i.present).length;
  const correlatable = identifiers.filter(i => i.correlatable).length;

  return {
    schemaVersion: 1,
    observedAt: new Date().toISOString(),
    identifiers,
    gaps: KNOWN_GAPS,
    coverage: {
      total: identifiers.length,
      present,
      absent,
      correlatable
    }
  };
}
