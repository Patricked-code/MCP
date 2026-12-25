import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import {
  evaluateProvisioningRequest,
  provisionRepository,
  getProvisionedRepository,
  listProvisionedRepositories,
  decommissionRepository,
  getGovernanceProfiles,
} from '../governance/repositoryProvisioning.js';

export function registerRepositoryProvisioningReadTools(server: McpServer): void {
  server.tool('mcp_repo_provisioning_evaluate', 'Evaluate a repository provisioning request without executing it', {
    name: z.string().min(3).max(64),
    owner: z.string().min(1).max(120),
    visibility: z.enum(['private', 'internal', 'public']),
    purpose: z.string().min(5).max(500),
    governanceProfile: z.enum(['standard', 'sensitive', 'experimental', 'infrastructure']),
    requestedBy: z.string().min(1),
  }, async (args) => ({
    content: [{ type: 'text', text: JSON.stringify(evaluateProvisioningRequest(args), null, 2) }],
  }));

  server.tool('mcp_repo_provisioning_get', 'Get a provisioned repository by owner and name', {
    owner: z.string().min(1),
    name: z.string().min(1),
  }, async ({ owner, name }) => {
    const repo = getProvisionedRepository(owner, name);
    return { content: [{ type: 'text', text: JSON.stringify(repo ?? { status: 'NOT_FOUND' }, null, 2) }] };
  });

  server.tool('mcp_repo_provisioning_list', 'List all provisioned repositories', {}, async () => ({
    content: [{ type: 'text', text: JSON.stringify(listProvisionedRepositories(), null, 2) }],
  }));

  server.tool('mcp_repo_provisioning_profiles', 'List available governance profiles', {}, async () => ({
    content: [{ type: 'text', text: JSON.stringify({ profiles: getGovernanceProfiles() }, null, 2) }],
  }));
}

export function registerRepositoryProvisioningWriteTools(server: McpServer): void {
  server.tool('mcp_repo_provisioning_apply', 'Provision a new repository with governance controls', {
    name: z.string().min(3).max(64),
    owner: z.string().min(1).max(120),
    visibility: z.enum(['private', 'internal', 'public']),
    purpose: z.string().min(5).max(500),
    governanceProfile: z.enum(['standard', 'sensitive', 'experimental', 'infrastructure']),
    requiredChecks: z.array(z.string()).optional(),
    requestedBy: z.string().min(1),
  }, async (args) => {
    try {
      const repo = provisionRepository(args);
      return { content: [{ type: 'text', text: JSON.stringify(repo, null, 2) }] };
    } catch (err: any) {
      return { content: [{ type: 'text', text: JSON.stringify({ error: err.message }, null, 2) }] };
    }
  });

  server.tool('mcp_repo_provisioning_decommission', 'Decommission a provisioned repository', {
    owner: z.string().min(1),
    name: z.string().min(1),
    reason: z.string().min(5).max(500),
  }, async ({ owner, name, reason }) => {
    try {
      const repo = decommissionRepository(owner, name, reason);
      return { content: [{ type: 'text', text: JSON.stringify(repo, null, 2) }] };
    } catch (err: any) {
      return { content: [{ type: 'text', text: JSON.stringify({ error: err.message }, null, 2) }] };
    }
  });
}
