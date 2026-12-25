import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { asText } from './format.js';
import {
  getDomainBinding,
  listDomainBindings,
  evaluateDomainBindingRequest,
  applyDomainBinding
} from '../governance/domainBindingProvisioning.js';

export function registerDomainBindingReadTools(server: McpServer): void {
  server.tool(
    'mcp_domain_binding_get',
    'Get the current binding status for a domain.',
    {
      domain: z.string().describe('The domain to look up')
    },
    async ({ domain }) => {
      const binding = getDomainBinding(domain);
      if (!binding) return asText(JSON.stringify({ status: 'UNBOUND', domain }));
      return asText(JSON.stringify(binding, null, 2));
    }
  );

  server.tool(
    'mcp_domain_binding_list',
    'List all current domain bindings.',
    {},
    async () => {
      const bindings = listDomainBindings();
      return asText(JSON.stringify({ observedAt: new Date().toISOString(), bindings }, null, 2));
    }
  );

  server.tool(
    'mcp_domain_binding_evaluate',
    'Evaluate a domain binding request without applying it. Returns BIND/REJECT/CONFLICT/ALREADY_BOUND.',
    {
      domain: z.string().describe('Domain to bind'),
      projectId: z.string().describe('Project ID to bind to'),
      consentRef: z.string().describe('Consent reference'),
      existingAuthorities: z.array(z.string()).optional().describe('Existing domain authorities')
    },
    async ({ domain, projectId, consentRef, existingAuthorities }) => {
      const request = {
        domain,
        projectId,
        consentRef,
        requestedAt: new Date().toISOString()
      };
      const decision = evaluateDomainBindingRequest(request, existingAuthorities ?? []);
      return asText(JSON.stringify(decision, null, 2));
    }
  );
}

export function registerDomainBindingWriteTools(server: McpServer): void {
  server.tool(
    'mcp_domain_binding_apply',
    'Apply a domain binding after evaluation. Only binds if the evaluation returned BIND.',
    {
      domain: z.string().describe('Domain to bind'),
      projectId: z.string().describe('Project ID to bind to'),
      consentRef: z.string().describe('Consent reference'),
      existingAuthorities: z.array(z.string()).optional().describe('Existing domain authorities')
    },
    async ({ domain, projectId, consentRef, existingAuthorities }) => {
      const request = {
        domain,
        projectId,
        consentRef,
        requestedAt: new Date().toISOString()
      };
      const decision = evaluateDomainBindingRequest(request, existingAuthorities ?? []);
      if (decision.action !== 'BIND') {
        return asText(JSON.stringify({ applied: false, decision }, null, 2));
      }
      const binding = applyDomainBinding(request, decision);
      return asText(JSON.stringify({ applied: true, binding, decision }, null, 2));
    }
  );
}
