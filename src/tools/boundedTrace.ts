import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { asText } from './format.js';
import { createTraceContext, startSpan, endSpan, getTraceContextSummary, type TraceContext } from '../governance/boundedTraceContext.js';

const activeTraces = new Map<string, TraceContext>();

export function registerBoundedTraceTools(server: McpServer): void {
  server.tool(
    'mcp_trace_create',
    'Creates a new bounded trace context with provenance and secret redaction. Returns a traceId for correlation.',
    {
      provenance: z.string().describe('Origin of the trace, e.g. tool name or request identifier')
    },
    async ({ provenance }) => {
      const ctx = createTraceContext(provenance);
      activeTraces.set(ctx.traceId, ctx);
      return asText(JSON.stringify({
        traceId: ctx.traceId,
        rootSpanId: ctx.rootSpanId,
        provenance: ctx.provenance,
        createdAt: ctx.createdAt
      }, null, 2));
    }
  );

  server.tool(
    'mcp_trace_summary',
    'Returns a summary of a bounded trace context: span count, errors, redacted fields count, total duration.',
    {
      traceId: z.string().describe('The trace ID to summarize')
    },
    async ({ traceId }) => {
      const ctx = activeTraces.get(traceId);
      if (!ctx) {
        return asText(JSON.stringify({ error: 'TRACE_NOT_FOUND', traceId }));
      }
      const summary = getTraceContextSummary(ctx);
      return asText(JSON.stringify(summary, null, 2));
    }
  );

  server.tool(
    'mcp_trace_add_span',
    'Adds a span to an active trace. Sensitive attributes are automatically redacted.',
    {
      traceId: z.string().describe('The trace ID to add a span to'),
      kind: z.enum(['TOOL_CALL', 'HTTP_REQUEST', 'GOVERNANCE_CHECK', 'DEPLOY_STEP', 'SESSION_EVENT']),
      name: z.string().describe('Span name'),
      attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional()
    },
    async ({ traceId, kind, name, attributes }) => {
      const ctx = activeTraces.get(traceId);
      if (!ctx) {
        return asText(JSON.stringify({ error: 'TRACE_NOT_FOUND', traceId }));
      }
      const span = startSpan(ctx, kind, name, attributes ?? {});
      endSpan(ctx, span, 'OK');
      return asText(JSON.stringify({
        spanId: span.spanId,
        traceId: span.traceId,
        kind: span.kind,
        name: span.name,
        status: span.status,
        redactedFields: ctx.redactedFields.length
      }, null, 2));
    }
  );
}
