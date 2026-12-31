import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { asText } from './format.js';
import {
  collectResourceMetrics,
  projectResourceExhaustion,
  deriveAlerts,
  type ObservabilitySnapshot
} from '../web/cockpitObservability.js';

export function registerObservabilityTools(server: McpServer): void {
  server.tool(
    'mcp_resource_observability',
    'Collects current resource metrics (disk, memory, CPU, inodes) with thresholds, alerts and exhaustion forecasts.',
    {
      diskUsedBytes: z.number().describe('Disk space used in bytes'),
      diskTotalBytes: z.number().describe('Total disk space in bytes'),
      memUsedBytes: z.number().describe('Memory used in bytes'),
      memTotalBytes: z.number().describe('Total memory in bytes'),
      cpuPercent: z.number().describe('CPU usage percentage'),
      inodeUsedPercent: z.number().describe('Inode usage percentage'),
      diskDailyGrowthPercent: z.number().optional().describe('Daily disk growth rate in percent')
    },
    async ({ diskUsedBytes, diskTotalBytes, memUsedBytes, memTotalBytes, cpuPercent, inodeUsedPercent, diskDailyGrowthPercent }) => {
      const metrics = collectResourceMetrics(
        diskUsedBytes, diskTotalBytes, memUsedBytes, memTotalBytes, cpuPercent, inodeUsedPercent
      );
      const alerts = deriveAlerts(metrics);
      const diskPercent = diskTotalBytes > 0 ? (diskUsedBytes / diskTotalBytes) * 100 : 0;
      const forecasts = [
        projectResourceExhaustion(diskPercent, diskDailyGrowthPercent ?? 0, 'disk_usage_percent')
      ];

      const snapshot: ObservabilitySnapshot = {
        observedAt: new Date().toISOString(),
        metrics,
        forecasts,
        alerts
      };
      return asText(JSON.stringify(snapshot, null, 2));
    }
  );
}
