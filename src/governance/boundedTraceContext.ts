import { randomUUID } from 'node:crypto';

export type TraceSpanKind = 'TOOL_CALL' | 'HTTP_REQUEST' | 'GOVERNANCE_CHECK' | 'DEPLOY_STEP' | 'SESSION_EVENT';

export type TraceSpan = {
  spanId: string;
  traceId: string;
  parentSpanId: string | null;
  kind: TraceSpanKind;
  name: string;
  startedAt: string;
  endedAt: string | null;
  durationMs: number | null;
  status: 'OK' | 'ERROR' | 'CANCELLED';
  attributes: Record<string, string | number | boolean>;
};

export type TraceContext = {
  traceId: string;
  rootSpanId: string;
  currentSpanId: string;
  provenance: string;
  createdAt: string;
  spans: TraceSpan[];
  redactedFields: string[];
};

const SECRET_PATTERNS = [
  /token/i, /secret/i, /password/i, /key/i, /credential/i,
  /authorization/i, /cookie/i, /session_id/i
];

function isSecretAttribute(key: string): boolean {
  return SECRET_PATTERNS.some(p => p.test(key));
}

function redactAttributes(
  attrs: Record<string, string | number | boolean>
): { clean: Record<string, string | number | boolean>; redacted: string[] } {
  const clean: Record<string, string | number | boolean> = {};
  const redacted: string[] = [];
  for (const [k, v] of Object.entries(attrs)) {
    if (isSecretAttribute(k)) {
      clean[k] = '[REDACTED]';
      redacted.push(k);
    } else {
      clean[k] = v;
    }
  }
  return { clean, redacted };
}

export function createTraceContext(provenance: string): TraceContext {
  const traceId = randomUUID();
  const rootSpanId = randomUUID();
  return {
    traceId,
    rootSpanId,
    currentSpanId: rootSpanId,
    provenance,
    createdAt: new Date().toISOString(),
    spans: [],
    redactedFields: []
  };
}

export function startSpan(
  ctx: TraceContext,
  kind: TraceSpanKind,
  name: string,
  attributes: Record<string, string | number | boolean> = {}
): TraceSpan {
  const { clean, redacted } = redactAttributes(attributes);
  ctx.redactedFields.push(...redacted);

  const span: TraceSpan = {
    spanId: randomUUID(),
    traceId: ctx.traceId,
    parentSpanId: ctx.currentSpanId,
    kind,
    name,
    startedAt: new Date().toISOString(),
    endedAt: null,
    durationMs: null,
    status: 'OK',
    attributes: clean
  };

  ctx.spans.push(span);
  ctx.currentSpanId = span.spanId;
  return span;
}

export function endSpan(
  ctx: TraceContext,
  span: TraceSpan,
  status: TraceSpan['status'] = 'OK'
): void {
  span.endedAt = new Date().toISOString();
  span.durationMs = new Date(span.endedAt).getTime() - new Date(span.startedAt).getTime();
  span.status = status;
  if (span.parentSpanId) {
    ctx.currentSpanId = span.parentSpanId;
  }
}

export function getTraceContextSummary(ctx: TraceContext): {
  traceId: string;
  provenance: string;
  totalSpans: number;
  errorSpans: number;
  redactedFieldCount: number;
  durationMs: number | null;
} {
  const errorSpans = ctx.spans.filter(s => s.status === 'ERROR').length;
  const ended = ctx.spans.filter(s => s.durationMs !== null);
  const totalDuration = ended.length > 0
    ? ended.reduce((sum, s) => sum + (s.durationMs ?? 0), 0)
    : null;

  return {
    traceId: ctx.traceId,
    provenance: ctx.provenance,
    totalSpans: ctx.spans.length,
    errorSpans,
    redactedFieldCount: ctx.redactedFields.length,
    durationMs: totalDuration
  };
}
