import { z } from 'zod';

export type MonitorProbe = {
  id: string;
  name: string;
  target: string;
  type: 'HTTP' | 'TCP' | 'MCP_TOOL' | 'PROCESS';
  intervalSeconds: number;
  timeoutMs: number;
  expectedStatus?: number;
  expectedPattern?: string;
  enabled: boolean;
};

export type ProbeResult = {
  probeId: string;
  timestamp: string;
  status: 'UP' | 'DOWN' | 'DEGRADED' | 'TIMEOUT' | 'UNKNOWN';
  responseTimeMs: number;
  statusCode?: number;
  message?: string;
};

export type MonitorSummary = {
  observedAt: string;
  totalProbes: number;
  up: number;
  down: number;
  degraded: number;
  unknown: number;
  uptimePercent: number;
  probes: Array<MonitorProbe & { lastResult: ProbeResult | null }>;
};

const probeRegistry = new Map<string, MonitorProbe>();
const probeHistory = new Map<string, ProbeResult[]>();
const MAX_HISTORY = 100;

export function registerProbe(probe: MonitorProbe): void {
  probeRegistry.set(probe.id, probe);
  if (!probeHistory.has(probe.id)) {
    probeHistory.set(probe.id, []);
  }
}

export function removeProbe(probeId: string): boolean {
  probeHistory.delete(probeId);
  return probeRegistry.delete(probeId);
}

export function recordProbeResult(result: ProbeResult): void {
  const history = probeHistory.get(result.probeId);
  if (!history) return;
  history.push(result);
  if (history.length > MAX_HISTORY) {
    history.splice(0, history.length - MAX_HISTORY);
  }
}

export function getProbeHistory(probeId: string, limit = 20): ProbeResult[] {
  const history = probeHistory.get(probeId) ?? [];
  return history.slice(-limit);
}

export function evaluateProbeHealth(probeId: string, windowSize = 10): {
  status: 'HEALTHY' | 'DEGRADED' | 'DOWN' | 'UNKNOWN';
  uptimePercent: number;
  avgResponseMs: number;
} {
  const history = getProbeHistory(probeId, windowSize);
  if (history.length === 0) {
    return { status: 'UNKNOWN', uptimePercent: 0, avgResponseMs: 0 };
  }

  const upCount = history.filter(r => r.status === 'UP').length;
  const uptimePercent = (upCount / history.length) * 100;
  const avgResponseMs = history.reduce((s, r) => s + r.responseTimeMs, 0) / history.length;

  let status: 'HEALTHY' | 'DEGRADED' | 'DOWN' | 'UNKNOWN';
  if (uptimePercent >= 95) status = 'HEALTHY';
  else if (uptimePercent >= 50) status = 'DEGRADED';
  else if (history.length > 0) status = 'DOWN';
  else status = 'UNKNOWN';

  return { status, uptimePercent: Math.round(uptimePercent * 100) / 100, avgResponseMs: Math.round(avgResponseMs) };
}

export function getSyntheticMonitorSummary(): MonitorSummary {
  const probes = Array.from(probeRegistry.values());
  let up = 0, down = 0, degraded = 0, unknown = 0;

  const probeDetails = probes.map(p => {
    const history = probeHistory.get(p.id) ?? [];
    const lastResult: ProbeResult | null = history.length > 0 ? history[history.length - 1]! : null;
    if (!lastResult) { unknown++; }
    else if (lastResult.status === 'UP') { up++; }
    else if (lastResult.status === 'DOWN') { down++; }
    else if (lastResult.status === 'DEGRADED') { degraded++; }
    else { unknown++; }
    return { ...p, lastResult };
  });

  const total = probes.length;
  const uptimePercent = total > 0 ? Math.round((up / total) * 10000) / 100 : 0;

  return {
    observedAt: new Date().toISOString(),
    totalProbes: total,
    up, down, degraded, unknown,
    uptimePercent,
    probes: probeDetails,
  };
}

export function listProbes(): MonitorProbe[] {
  return Array.from(probeRegistry.values());
}

export function getProbe(probeId: string): MonitorProbe | null {
  return probeRegistry.get(probeId) ?? null;
}

export const probeInputSchema = z.object({
  id: z.string().min(1).max(100),
  name: z.string().min(1).max(200),
  target: z.string().min(1).max(500),
  type: z.enum(['HTTP', 'TCP', 'MCP_TOOL', 'PROCESS']),
  intervalSeconds: z.number().int().min(10).max(3600),
  timeoutMs: z.number().int().min(100).max(30000),
  expectedStatus: z.number().int().optional(),
  expectedPattern: z.string().optional(),
  enabled: z.boolean(),
});
