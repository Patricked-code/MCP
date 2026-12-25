import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { asText } from './format.js';
import { evaluateRetention, summarizeRetentionPolicy } from '../governance/retentionPolicy.js';

export function registerRetentionPolicyTools(server: McpServer): void {
  server.tool(
    'mcp_evaluate_retention',
    'Evaluate the retention policy for a resource: class (LIVE_CRITICAL/RECOVERY_POINT/LEGAL_HOLD/STANDARD/EPHEMERAL), days, deletability.',
    {
      resourcePath: z.string().describe('The resource path to evaluate'),
      chainDependencies: z.array(z.string()).optional().describe('Chain dependency paths'),
      legalHoldRef: z.string().nullable().optional().describe('Legal hold reference if any')
    },
    async ({ resourcePath, chainDependencies, legalHoldRef }) => {
      const binding = evaluateRetention(resourcePath, chainDependencies ?? [], legalHoldRef ?? null);
      return asText(JSON.stringify(binding, null, 2));
    }
  );

  server.tool(
    'mcp_retention_policy_summary',
    'Summarize retention policies for a set of resources: counts by class, undeletable, legal holds, recovery points.',
    {
      resources: z.array(z.object({
        path: z.string(),
        chainDependencies: z.array(z.string()).optional(),
        legalHoldRef: z.string().nullable().optional()
      })).describe('Resources to evaluate')
    },
    async ({ resources }) => {
      const bindings = resources.map(r =>
        evaluateRetention(r.path, r.chainDependencies ?? [], r.legalHoldRef ?? null)
      );
      const summary = summarizeRetentionPolicy(bindings);
      return asText(JSON.stringify(summary, null, 2));
    }
  );
}
