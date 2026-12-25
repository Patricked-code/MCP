import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import {
  registerProbe,
  removeProbe,
  recordProbeResult,
  getProbeHistory,
  evaluateProbeHealth,
  getSyntheticMonitorSummary,
  listProbes,
  getProbe,
  probeInputSchema,
} from '../governance/syntheticMonitor.js';

export function registerSyntheticMonitorReadTools(server: McpServer): void {
  server.tool('mcp_monitor_summary', 'Get synthetic monitor summary with all probes and status', {}, async () => ({
    content: [{ type: 'text', text: JSON.stringify(getSyntheticMonitorSummary(), null, 2) }],
  }));

  server.tool('mcp_monitor_probe_get', 'Get a specific monitor probe', {
    probeId: z.string().min(1),
  }, async ({ probeId }) => {
    const probe = getProbe(probeId);
    return { content: [{ type: 'text', text: JSON.stringify(probe ?? { status: 'NOT_FOUND' }, null, 2) }] };
  });

  server.tool('mcp_monitor_probe_list', 'List all monitor probes', {}, async () => ({
    content: [{ type: 'text', text: JSON.stringify(listProbes(), null, 2) }],
  }));

  server.tool('mcp_monitor_probe_history', 'Get probe result history', {
    probeId: z.string().min(1),
    limit: z.number().int().min(1).max(100).optional(),
  }, async ({ probeId, limit }) => ({
    content: [{ type: 'text', text: JSON.stringify(getProbeHistory(probeId, limit ?? 20), null, 2) }],
  }));

  server.tool('mcp_monitor_probe_health', 'Evaluate probe health from recent results', {
    probeId: z.string().min(1),
    windowSize: z.number().int().min(1).max(100).optional(),
  }, async ({ probeId, windowSize }) => ({
    content: [{ type: 'text', text: JSON.stringify(evaluateProbeHealth(probeId, windowSize ?? 10), null, 2) }],
  }));
}

export function registerSyntheticMonitorWriteTools(server: McpServer): void {
  server.tool('mcp_monitor_probe_register', 'Register a new synthetic monitor probe', {
    id: z.string().min(1).max(100),
    name: z.string().min(1).max(200),
    target: z.string().min(1).max(500),
    type: z.enum(['HTTP', 'TCP', 'MCP_TOOL', 'PROCESS']),
    intervalSeconds: z.number().int().min(10).max(3600),
    timeoutMs: z.number().int().min(100).max(30000),
    expectedStatus: z.number().int().optional(),
    expectedPattern: z.string().optional(),
    enabled: z.boolean(),
  }, async (args) => {
    registerProbe(args);
    return { content: [{ type: 'text', text: JSON.stringify({ registered: true, probe: args }, null, 2) }] };
  });

  server.tool('mcp_monitor_probe_record', 'Record a probe result', {
    probeId: z.string().min(1),
    status: z.enum(['UP', 'DOWN', 'DEGRADED', 'TIMEOUT', 'UNKNOWN']),
    responseTimeMs: z.number().min(0),
    statusCode: z.number().int().optional(),
    message: z.string().optional(),
  }, async (args) => {
    const result = { ...args, timestamp: new Date().toISOString() };
    recordProbeResult(result);
    return { content: [{ type: 'text', text: JSON.stringify({ recorded: true, result }, null, 2) }] };
  });

  server.tool('mcp_monitor_probe_remove', 'Remove a monitor probe', {
    probeId: z.string().min(1),
  }, async ({ probeId }) => ({
    content: [{ type: 'text', text: JSON.stringify({ removed: removeProbe(probeId) }, null, 2) }],
  }));
}
