import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  createTraceContext,
  startSpan,
  endSpan,
  getActiveSpans,
  getSpansByOperation,
  traceContextSummary
} from '../src/tracing/boundedTraceContext.js';

describe('boundedTraceContext', () => {
  it('creates context with root span', () => {
    const ctx = createTraceContext();
    assert.equal(ctx.spans.length, 1);
    assert.equal(ctx.spans[0].operation, 'root');
    assert.equal(ctx.spans[0].status, 'in_progress');
    assert.ok(ctx.traceId);
    assert.ok(ctx.rootSpanId);
  });

  it('starts and ends child spans', () => {
    const ctx = createTraceContext();
    const span = startSpan(ctx, 'mcp.tool.ping');
    assert.ok(span);
    assert.equal(span!.parentSpanId, ctx.rootSpanId);
    assert.equal(ctx.spans.length, 2);

    const ended = endSpan(ctx, span!.spanId, 'completed');
    assert.ok(ended);
    assert.equal(ctx.spans[1].status, 'completed');
    assert.ok(ctx.spans[1].endedAt);
  });

  it('respects max spans bound', () => {
    const ctx = createTraceContext(3);
    startSpan(ctx, 'a');
    startSpan(ctx, 'b');
    const overflow = startSpan(ctx, 'c');
    assert.equal(overflow, null);
    assert.equal(ctx.spans.length, 3);
  });

  it('tracks active spans', () => {
    const ctx = createTraceContext();
    const s1 = startSpan(ctx, 'op1');
    startSpan(ctx, 'op2');
    endSpan(ctx, s1!.spanId);
    const active = getActiveSpans(ctx);
    assert.equal(active.length, 2); // root + op2
  });

  it('filters by operation', () => {
    const ctx = createTraceContext();
    startSpan(ctx, 'mcp.ping');
    startSpan(ctx, 'mcp.ping');
    startSpan(ctx, 'mcp.reconcile');
    const pings = getSpansByOperation(ctx, 'mcp.ping');
    assert.equal(pings.length, 2);
  });

  it('provides summary', () => {
    const ctx = createTraceContext(10);
    const s = startSpan(ctx, 'op');
    endSpan(ctx, s!.spanId, 'failed');
    const summary = traceContextSummary(ctx);
    assert.equal(summary.totalSpans, 2);
    assert.equal(summary.activeSpans, 1);
    assert.equal(summary.failedSpans, 1);
    assert.equal(summary.capacityUsed, 20);
  });

  it('refuses to end already-ended span', () => {
    const ctx = createTraceContext();
    const s = startSpan(ctx, 'x');
    endSpan(ctx, s!.spanId);
    const again = endSpan(ctx, s!.spanId);
    assert.equal(again, false);
  });

  it('supports custom attributes', () => {
    const ctx = createTraceContext();
    const s = startSpan(ctx, 'tool.call', undefined, { toolName: 'ping', duration: 42 });
    assert.equal(s!.attributes.toolName, 'ping');
    assert.equal(s!.attributes.duration, 42);
  });
});
