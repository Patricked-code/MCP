import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { asText } from './format.js';
import { getTokenScopeInventory, evaluateWriteScopeForTool } from '../governance/oauthWriteScopeEnforcement.js';

export function registerOAuthWriteScopeTools(server: McpServer): void {
  server.tool(
    'mcp_oauth_token_scope_inventory',
    'Returns an inventory of all observed OAuth token scopes, identifying which tokens carry mcp:write. Does not expose raw tokens.',
    {},
    async () => {
      const inventory = getTokenScopeInventory();
      return asText(JSON.stringify(inventory, null, 2));
    }
  );

  server.tool(
    'mcp_oauth_write_scope_check',
    'Evaluates whether a specific tool call would be permitted under write scope enforcement. Shadow mode reports but does not block.',
    {
      toolName: z.string().describe('The tool name to check write scope for'),
      clientId: z.string().nullable().describe('The OAuth client ID, or null if unknown'),
      scope: z.string().nullable().describe('The OAuth scope string, or null if unknown'),
      mode: z.enum(['off', 'shadow', 'enforced']).describe('Enforcement mode')
    },
    async ({ toolName, clientId, scope, mode }) => {
      const decision = evaluateWriteScopeForTool(toolName, clientId, scope, mode);
      return asText(JSON.stringify(decision, null, 2));
    }
  );
}
