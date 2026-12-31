import { escapeHtml } from './escapeHtml.js';

export type ResourceMetric = {
  name: string;
  current: number;
  unit: string;
  threshold: number | null;
  status: 'OK' | 'WARNING' | 'CRITICAL' | 'UNKNOWN';
  observedAt: string;
};

export type ResourceForecast = {
  metric: string;
  currentUsage: number;
  growthRatePerDay: number;
  projectedExhaustionDays: number | null;
  unit: string;
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
};

export type ObservabilitySnapshot = {
  observedAt: string;
  metrics: ResourceMetric[];
  forecasts: ResourceForecast[];
  alerts: string[];
};

export function collectResourceMetrics(
  diskUsedBytes: number,
  diskTotalBytes: number,
  memUsedBytes: number,
  memTotalBytes: number,
  cpuPercent: number,
  inodeUsedPercent: number
): ResourceMetric[] {
  const now = new Date().toISOString();
  const diskPercent = diskTotalBytes > 0 ? (diskUsedBytes / diskTotalBytes) * 100 : 0;
  const memPercent = memTotalBytes > 0 ? (memUsedBytes / memTotalBytes) * 100 : 0;

  return [
    {
      name: 'disk_usage_percent',
      current: Math.round(diskPercent * 100) / 100,
      unit: '%',
      threshold: 90,
      status: diskPercent >= 95 ? 'CRITICAL' : diskPercent >= 90 ? 'WARNING' : 'OK',
      observedAt: now
    },
    {
      name: 'memory_usage_percent',
      current: Math.round(memPercent * 100) / 100,
      unit: '%',
      threshold: 85,
      status: memPercent >= 95 ? 'CRITICAL' : memPercent >= 85 ? 'WARNING' : 'OK',
      observedAt: now
    },
    {
      name: 'cpu_usage_percent',
      current: Math.round(cpuPercent * 100) / 100,
      unit: '%',
      threshold: 80,
      status: cpuPercent >= 95 ? 'CRITICAL' : cpuPercent >= 80 ? 'WARNING' : 'OK',
      observedAt: now
    },
    {
      name: 'inode_usage_percent',
      current: Math.round(inodeUsedPercent * 100) / 100,
      unit: '%',
      threshold: 90,
      status: inodeUsedPercent >= 95 ? 'CRITICAL' : inodeUsedPercent >= 90 ? 'WARNING' : 'OK',
      observedAt: now
    }
  ];
}

export function projectResourceExhaustion(
  currentUsagePercent: number,
  dailyGrowthPercent: number,
  metricName: string
): ResourceForecast {
  const remaining = 100 - currentUsagePercent;
  const exhaustionDays = dailyGrowthPercent > 0
    ? Math.ceil(remaining / dailyGrowthPercent)
    : null;

  return {
    metric: metricName,
    currentUsage: currentUsagePercent,
    growthRatePerDay: dailyGrowthPercent,
    projectedExhaustionDays: exhaustionDays,
    unit: '%',
    confidence: dailyGrowthPercent > 0 ? 'MEDIUM' : 'LOW'
  };
}

export function deriveAlerts(metrics: ResourceMetric[]): string[] {
  const alerts: string[] = [];
  for (const m of metrics) {
    if (m.status === 'CRITICAL') {
      alerts.push(`CRITICAL: ${m.name} at ${m.current}${m.unit} (threshold: ${m.threshold}${m.unit})`);
    } else if (m.status === 'WARNING') {
      alerts.push(`WARNING: ${m.name} at ${m.current}${m.unit} (threshold: ${m.threshold}${m.unit})`);
    }
  }
  return alerts;
}

function statusBadge(status: string): string {
  const colors: Record<string, string> = {
    OK: '#22c55e', WARNING: '#f59e0b', CRITICAL: '#ef4444', UNKNOWN: '#6b7280'
  };
  const color = colors[status] ?? colors.UNKNOWN;
  return `<span style="display:inline-block;padding:2px 8px;border-radius:4px;background:${color};color:#fff;font-size:12px">${escapeHtml(status)}</span>`;
}

export function renderObservabilityPanel(snapshot: ObservabilitySnapshot): string {
  const metricsRows = snapshot.metrics.map(m =>
    `<tr>
      <td>${escapeHtml(m.name)}</td>
      <td>${m.current}${escapeHtml(m.unit)}</td>
      <td>${m.threshold !== null ? `${m.threshold}${escapeHtml(m.unit)}` : '-'}</td>
      <td>${statusBadge(m.status)}</td>
      <td style="font-size:11px;color:#888">${escapeHtml(m.observedAt)}</td>
    </tr>`
  ).join('');

  const forecastRows = snapshot.forecasts.map(f =>
    `<tr>
      <td>${escapeHtml(f.metric)}</td>
      <td>${f.currentUsage}${escapeHtml(f.unit)}</td>
      <td>${f.growthRatePerDay > 0 ? `+${f.growthRatePerDay}/day` : 'stable'}</td>
      <td>${f.projectedExhaustionDays !== null ? `${f.projectedExhaustionDays} days` : 'N/A'}</td>
      <td>${escapeHtml(f.confidence)}</td>
    </tr>`
  ).join('');

  const alertsHtml = snapshot.alerts.length > 0
    ? `<div style="margin-top:12px"><h4 style="margin:0 0 6px">Active Alerts</h4><ul style="margin:0;padding-left:20px">${snapshot.alerts.map(a =>
        `<li style="color:${a.startsWith('CRITICAL') ? '#ef4444' : '#f59e0b'}">${escapeHtml(a)}</li>`
      ).join('')}</ul></div>`
    : '';

  return `
    <section id="observability">
      <h3>Resource Observability</h3>
      <p style="font-size:11px;color:#888">Observed: ${escapeHtml(snapshot.observedAt)}</p>
      <table style="width:100%;border-collapse:collapse;font-size:13px">
        <thead><tr style="text-align:left;border-bottom:1px solid #333">
          <th>Metric</th><th>Current</th><th>Threshold</th><th>Status</th><th>At</th>
        </tr></thead>
        <tbody>${metricsRows}</tbody>
      </table>
      ${forecastRows ? `
      <h4 style="margin:16px 0 6px">Resource Forecasts</h4>
      <table style="width:100%;border-collapse:collapse;font-size:13px">
        <thead><tr style="text-align:left;border-bottom:1px solid #333">
          <th>Metric</th><th>Current</th><th>Growth</th><th>Exhaustion</th><th>Confidence</th>
        </tr></thead>
        <tbody>${forecastRows}</tbody>
      </table>` : ''}
      ${alertsHtml}
    </section>`;
}
