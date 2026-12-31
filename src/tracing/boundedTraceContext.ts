import { randomUUID } from 'node:crypto';

export type TraceSpan = {
  traceId: string;
  spanId: string;
  parentSpanId?: string;
  operation: string;
  startedAt: string;
  endedAt?: string;
  status: 'in_progress' | 'completed' | 'failed' | 'cancelled';
  attributes: Record<string, string | number | boolean>;
};

export type BoundedTraceContext = {
  traceId: string;
  rootSpanId: string;
  spans: TraceSpan[];
  maxSpans: number;
  createdAt: string;
};

const DEFAULT_MAX_SPANS = 128;

export function createTraceContext(maxSpans = DEFAULT_MAX_SPANS): BoundedTraceContext {
  const traceId = randomUUID();
  const rootSpanId = randomUUID();
  const now = new Date().toISOString();
  return {
    traceId,
    rootSpanId,
    spans: [{
      traceId,
      spanId: rootSpanId,
      operation: 'root',
      startedAt: now,
      status: 'in_progress',
      attributes: {}
    }],
    maxSpans,
    createdAt: now
  };
}

export function startSpan(ctx: BoundedTraceContext, operation: string, parentSpanId?: string, attributes: Record<string, string | number | boolean> = {}): TraceSpan | null {
  if (ctx.spans.length >= ctx.maxSpans) return null;
  const span: TraceSpan = {
    traceId: ctx.traceId,
    spanId: randomUUID(),
    parentSpanId: parentSpanId ?? ctx.rootSpanId,
    operation,
    startedAt: new Date().toISOString(),
    status: 'in_progress',
    attributes
  };
  ctx.spans.push(span);
  return span;
}

export function endSpan(ctx: BoundedTraceContext, spanId: string, status: 'completed' | 'failed' | 'cancelled' = 'completed'): boolean {
  const span = ctx.spans.find(s => s.spanId === spanId);
  if (!span || span.status !== 'in_progress') return false;
  span.endedAt = new Date().toISOString();
  span.status = status;
  return true;
}

export function getActiveSpans(ctx: BoundedTraceContext): TraceSpan[] {
  return ctx.spans.filter(s => s.status === 'in_progress');
}

export function getSpansByOperation(ctx: BoundedTraceContext, operation: string): TraceSpan[] {
  return ctx.spans.filter(s => s.operation === operation);
}

export function traceContextSummary(ctx: BoundedTraceContext): {
  traceId: string;
  totalSpans: number;
  activeSpans: number;
  completedSpans: number;
  failedSpans: number;
  capacityUsed: number;
} {
  return {
    traceId: ctx.traceId,
    totalSpans: ctx.spans.length,
    activeSpans: ctx.spans.filter(s => s.status === 'in_progress').length,
    completedSpans: ctx.spans.filter(s => s.status === 'completed').length,
    failedSpans: ctx.spans.filter(s => s.status === 'failed').length,
    capacityUsed: Math.round((ctx.spans.length / ctx.maxSpans) * 100)
  };
}
