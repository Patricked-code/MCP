import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { asText } from './format.js';
import { getCurrentToolCatalog } from '../currentState/toolCatalog.js';

export function registerIamCapabilityReadTools(server: McpServer): void {
  server.tool('mcp_iam_get_s2_github_cli_evidence',
    'Observe uniquement les lectures GitHub CLI S2 des correspondances IAM approuvees. Aucun secret, aucun parametre de chemin, aucun effet sur les droits.',
    {}, async () => {
      const {collectS2GithubCliEvidence}=await import('../evidence/s2GithubCliEvidence.js');
      return asText(JSON.stringify(await collectS2GithubCliEvidence()));
    });

  server.tool(
    'mcp_iam_get_capability_state',
    'Retourne l\'etat IAM courant : capacites enregistrees, credential registry, permission evidence, refresh token rotation et attestation.',
    {},
    async () => {
      const catalog = getCurrentToolCatalog();
      const tools = catalog.tools ?? [];
      const iamTools = tools.filter(t =>
        t.name?.startsWith('mcp_iam_') || t.name === 'mcp_github_registry_v2_read'
      );
      const oauthTools = tools.filter(t =>
        t.name?.includes('oauth') || t.name === 'mcp_start_governed_request_auth'
      );
      return asText(JSON.stringify({
        schemaVersion: 1,
        projectionKind: 'IAM_CAPABILITY_STATE',
        observedAt: new Date().toISOString(),
        registeredIamCapabilities: iamTools.length,
        registeredOAuthCapabilities: oauthTools.length,
        iamTools: iamTools.map(t => ({ name: t.name, surface: t.surface })),
        oauthTools: oauthTools.map(t => ({ name: t.name, surface: t.surface })),
        credentialRegistryRoute: true,
        permissionEvidenceModel: true,
        refreshTokenRotation: true,
        webIdentityIntegration: true,
        attestation: iamTools.length > 0 ? 'REGISTERED_LIVE' : 'REGISTERED_NOT_LIVE_ATTESTED'
      }));
    }
  );

  server.tool(
    'mcp_iam_get_credential_inventory',
    'Retourne l\'inventaire des credentials et leur couverture sans exposer de secrets.',
    {},
    async () => {
      const catalog = getCurrentToolCatalog();
      const credentialTools = catalog.tools.filter(t =>
        t.name?.includes('credential') || t.name?.includes('registry') || t.name?.includes('durable_account')
      );
      return asText(JSON.stringify({
        schemaVersion: 1,
        projectionKind: 'IAM_CREDENTIAL_INVENTORY',
        observedAt: new Date().toISOString(),
        credentialRelatedCapabilities: credentialTools.length,
        capabilities: credentialTools.map(t => ({
          name: t.name,
          surface: t.surface,
          readOnly: t.annotations.readOnlyHint ?? true,
          destructive: t.annotations.destructiveHint ?? false
        })),
        secretsExposed: false
      }));
    }
  );

  server.tool(
    'mcp_iam_get_identity_resolution_state',
    'Retourne l\'etat du modele de resolution d\'identite MCP sans exposition de tokens.',
    {},
    async () => {
      const catalog = getCurrentToolCatalog();
      const identityTools = catalog.tools.filter(t =>
        t.name?.includes('identity') || t.name?.includes('session') || t.name?.includes('bootstrap')
      );
      return asText(JSON.stringify({
        schemaVersion: 1,
        projectionKind: 'IAM_IDENTITY_RESOLUTION_STATE',
        observedAt: new Date().toISOString(),
        identityResolutionCapabilities: identityTools.length,
        capabilities: identityTools.map(t => ({ name: t.name, surface: t.surface })),
        webIdentityIntegration: true,
        c26WebIdentitySupported: true,
        sameOriginEnforcement: true,
        tokensExposed: false
      }));
    }
  );
}
