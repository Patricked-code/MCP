import { createTraceContext, startSpan, endSpan, getTraceContextSummary, type TraceContext, type TraceSpanKind } from './boundedTraceContext.js';

export type JournalTracePhase =
  | 'CLIENT_REQUEST'
  | 'AUTH_CHECK'
  | 'MCP_DISPATCH'
  | 'TOOL_EXECUTION'
  | 'GOVERNANCE_CHECK'
  | 'SERVICE_CALL'
  | 'UPSTREAM_REQUEST'
  | 'RESPONSE';

const PHASE_TO_SPAN_KIND: Record<JournalTracePhase, TraceSpanKind> = {
  CLIENT_REQUEST: 'HTTP_REQUEST',
  AUTH_CHECK: 'GOVERNANCE_CHECK',
  MCP_DISPATCH: 'TOOL_CALL',
  TOOL_EXECUTION: 'TOOL_CALL',
  GOVERNANCE_CHECK: 'GOVERNANCE_CHECK',
  SERVICE_CALL: 'HTTP_REQUEST',
  UPSTREAM_REQUEST: 'HTTP_REQUEST',
  RESPONSE: 'HTTP_REQUEST'
};

export type JournalTraceEntry = {
  traceId: string;
  phase: JournalTracePhase;
  spanId: string;
  operation: string;
  attributes: Record<string, string | number | boolean>;
  startedAt: string;
  endedAt: string | null;
  status: 'OK' | 'ERROR' | 'CANCELLED';
};

export type JournalTraceCorrelation = {
  traceId: string;
  provenance: string;
  phases: JournalTraceEntry[];
  summary: ReturnType<typeof getTraceContextSummary>;
  completedAt: string | null;
};

const activeJournalTraces = new Map<string, { ctx: TraceContext; entries: JournalTraceEntry[] }>();

export function startJournalTrace(provenance: string): string {
  const ctx = createTraceContext(provenance);
  activeJournalTraces.set(ctx.traceId, { ctx, entries: [] });
  return ctx.traceId;
}

export function recordJournalPhase(
  traceId: string,
  phase: JournalTracePhase,
  operation: string,
  attributes: Record<string, string | number | boolean> = {},
  status: 'OK' | 'ERROR' | 'CANCELLED' = 'OK'
): JournalTraceEntry | null {
  const record = activeJournalTraces.get(traceId);
  if (!record) return null;

  const kind = PHASE_TO_SPAN_KIND[phase];
  const span = startSpan(record.ctx, kind, operation, attributes);
  endSpan(record.ctx, span, status);

  const entry: JournalTraceEntry = {
    traceId,
    phase,
    spanId: span.spanId,
    operation,
    attributes: span.attributes,
    startedAt: span.startedAt,
    endedAt: span.endedAt,
    status
  };
  record.entries.push(entry);
  return entry;
}

export function completeJournalTrace(traceId: string): JournalTraceCorrelation | null {
  const record = activeJournalTraces.get(traceId);
  if (!record) return null;

  const summary = getTraceContextSummary(record.ctx);
  const correlation: JournalTraceCorrelation = {
    traceId,
    provenance: record.ctx.provenance,
    phases: record.entries,
    summary,
    completedAt: new Date().toISOString()
  };

  activeJournalTraces.delete(traceId);
  return correlation;
}

export function getJournalTrace(traceId: string): JournalTraceCorrelation | null {
  const record = activeJournalTraces.get(traceId);
  if (!record) return null;

  return {
    traceId,
    provenance: record.ctx.provenance,
    phases: record.entries,
    summary: getTraceContextSummary(record.ctx),
    completedAt: null
  };
}
