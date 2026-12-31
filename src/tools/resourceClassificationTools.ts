import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { asText } from './format.js';
import { classifyResource, summarizeClassification, type ClassifiedResource } from '../governance/resourceClassification.js';

export function registerResourceClassificationTools(server: McpServer): void {
  server.tool(
    'mcp_classify_resource',
    'Classifies a resource as LIVE, RECONSTRUCTIBLE, HISTORICAL, PROTECTED or UNKNOWN with ownership and dependency metadata.',
    {
      path: z.string().describe('The resource path to classify'),
      sizeBytes: z.number().nullable().describe('Size in bytes, or null if unknown'),
      isGitTracked: z.boolean().describe('Whether the resource is tracked in git')
    },
    async ({ path, sizeBytes, isGitTracked }) => {
      const classification = classifyResource(path, sizeBytes, isGitTracked);
      return asText(JSON.stringify(classification, null, 2));
    }
  );

  server.tool(
    'mcp_resource_classification_summary',
    'Summarizes resource classifications: counts by class and ownership, total size, deletable and protected counts.',
    {
      resources: z.array(z.object({
        path: z.string(),
        sizeBytes: z.number().nullable(),
        isGitTracked: z.boolean()
      })).describe('Array of resources to classify and summarize')
    },
    async ({ resources }) => {
      const classified: ClassifiedResource[] = resources.map(r =>
        classifyResource(r.path, r.sizeBytes, r.isGitTracked)
      );
      const summary = summarizeClassification(classified);
      return asText(JSON.stringify(summary, null, 2));
    }
  );
}
