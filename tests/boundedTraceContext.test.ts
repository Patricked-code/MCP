import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  createTraceContext,
  startSpan,
  endSpan,
  getTraceContextSummary
} from '../src/governance/boundedTraceContext.js';

describe('boundedTraceContext', () => {
  it('creates trace context with provenance', () => {
    const ctx = createTraceContext('test-provenance');
    assert.ok(ctx.traceId);
    assert.ok(ctx.rootSpanId);
    assert.equal(ctx.provenance, 'test-provenance');
    assert.equal(ctx.spans.length, 0);
    assert.equal(ctx.redactedFields.length, 0);
  });

  it('adds and ends spans', () => {
    const ctx = createTraceContext('test');
    const span = startSpan(ctx, 'TOOL_CALL', 'mcp_ping', { tool: 'ping' });
    assert.ok(span.spanId);
    assert.equal(span.kind, 'TOOL_CALL');
    assert.equal(span.name, 'mcp_ping');
    assert.equal(span.parentSpanId, ctx.rootSpanId);

    endSpan(ctx, span, 'OK');
    assert.ok(span.endedAt);
    assert.ok(span.durationMs !== null);
    assert.equal(span.status, 'OK');
  });

  it('redacts secret attributes', () => {
    const ctx = createTraceContext('test');
    const span = startSpan(ctx, 'HTTP_REQUEST', 'oauth_callback', {
      url: 'https://example.com',
      authorization: 'Bearer secret123',
      session_id: 'sess-abc',
      method: 'POST'
    });
    assert.equal(span.attributes.url, 'https://example.com');
    assert.equal(span.attributes.authorization, '[REDACTED]');
    assert.equal(span.attributes.session_id, '[REDACTED]');
    assert.equal(span.attributes.method, 'POST');
    assert.ok(ctx.redactedFields.includes('authorization'));
    assert.ok(ctx.redactedFields.includes('session_id'));
    endSpan(ctx, span);
  });

  it('summary reports correct counts', () => {
    const ctx = createTraceContext('test');
    const s1 = startSpan(ctx, 'TOOL_CALL', 'tool1');
    endSpan(ctx, s1, 'OK');
    const s2 = startSpan(ctx, 'GOVERNANCE_CHECK', 'check1', { token: 'secret' });
    endSpan(ctx, s2, 'ERROR');

    const summary = getTraceContextSummary(ctx);
    assert.equal(summary.totalSpans, 2);
    assert.equal(summary.errorSpans, 1);
    assert.equal(summary.redactedFieldCount, 1);
    assert.ok(summary.durationMs !== null);
  });

  it('restores parent span after end', () => {
    const ctx = createTraceContext('test');
    const parent = startSpan(ctx, 'DEPLOY_STEP', 'deploy');
    const child = startSpan(ctx, 'SESSION_EVENT', 'sync');
    assert.equal(child.parentSpanId, parent.spanId);
    endSpan(ctx, child);
    assert.equal(ctx.currentSpanId, parent.spanId);
    endSpan(ctx, parent);
    assert.equal(ctx.currentSpanId, ctx.rootSpanId);
  });
});
