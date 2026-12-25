import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { asText } from './format.js';
import {
  startJournalTrace,
  recordJournalPhase,
  completeJournalTrace,
  getJournalTrace
} from '../governance/eventJournalTraceIntegration.js';

export function registerEventJournalTraceTools(server: McpServer): void {
  server.tool(
    'mcp_journal_trace_start',
    'Start a new journal trace spanning client→auth→MCP→tool→governance→service→upstream→response.',
    {
      provenance: z.string().describe('Origin of the trace (e.g., tool name, request ID)')
    },
    async ({ provenance }) => {
      const traceId = startJournalTrace(provenance);
      return asText(JSON.stringify({ traceId, provenance, startedAt: new Date().toISOString() }, null, 2));
    }
  );

  server.tool(
    'mcp_journal_trace_phase',
    'Record a phase in an active journal trace with automatic secret redaction.',
    {
      traceId: z.string().describe('The trace ID'),
      phase: z.enum(['CLIENT_REQUEST', 'AUTH_CHECK', 'MCP_DISPATCH', 'TOOL_EXECUTION', 'GOVERNANCE_CHECK', 'SERVICE_CALL', 'UPSTREAM_REQUEST', 'RESPONSE']),
      operation: z.string().describe('Operation name'),
      attributes: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
      status: z.enum(['OK', 'ERROR', 'CANCELLED']).optional()
    },
    async ({ traceId, phase, operation, attributes, status }) => {
      const entry = recordJournalPhase(traceId, phase, operation, attributes ?? {}, status ?? 'OK');
      if (!entry) return asText(JSON.stringify({ error: 'TRACE_NOT_FOUND', traceId }));
      return asText(JSON.stringify(entry, null, 2));
    }
  );

  server.tool(
    'mcp_journal_trace_complete',
    'Complete and finalize a journal trace, returning the full correlation with all phases and summary.',
    {
      traceId: z.string().describe('The trace ID to complete')
    },
    async ({ traceId }) => {
      const correlation = completeJournalTrace(traceId);
      if (!correlation) return asText(JSON.stringify({ error: 'TRACE_NOT_FOUND', traceId }));
      return asText(JSON.stringify(correlation, null, 2));
    }
  );

  server.tool(
    'mcp_journal_trace_get',
    'Get the current state of an active journal trace without completing it.',
    {
      traceId: z.string().describe('The trace ID to inspect')
    },
    async ({ traceId }) => {
      const trace = getJournalTrace(traceId);
      if (!trace) return asText(JSON.stringify({ error: 'TRACE_NOT_FOUND', traceId }));
      return asText(JSON.stringify(trace, null, 2));
    }
  );
}
