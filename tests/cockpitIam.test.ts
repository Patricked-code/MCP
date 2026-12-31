import assert from 'node:assert/strict';
import test from 'node:test';

process.env.NODE_ENV = 'test';
process.env.MCP_AUTH_TOKEN ??= 'test-only-mcp-auth-value-000000';
process.env.S1_HOST ??= '127.0.0.1';
process.env.S1_KEY_PATH ??= '/tmp/test-s1-key';
process.env.S2_HOST ??= '127.0.0.1';
process.env.S2_KEY_PATH ??= '/tmp/test-s2-key';

const { renderIamCockpit, iamCockpitCss } =
  await import('../src/web/cockpitIam.js');

test('renderIamCockpit with null inventory shows UNAVAILABLE badges', () => {
  const html = renderIamCockpit(null);
  assert.ok(html.includes('UNAVAILABLE'));
  assert.ok(html.includes('IAM'));
  assert.ok(html.includes('section'));
});

test('renderIamCockpit with full inventory renders all sections', () => {
  const html = renderIamCockpit({
    observedAt: '2026-12-24T20:00:00Z',
    capabilityState: {
      registeredIamCapabilities: 3,
      registeredOAuthCapabilities: 1,
      attestation: 'REGISTERED_LIVE',
      iamTools: [
        { name: 'mcp_iam_get_capability_state', surface: 'read' },
      ],
      oauthTools: [],
    },
    credentialInventory: {
      credentialRelatedCapabilities: 2,
      capabilities: [
        { name: 'github_durable_accounts_inventory', surface: 'read', readOnly: true, destructive: false },
      ],
      secretsExposed: false,
    },
    identityResolution: {
      identityResolutionCapabilities: 1,
      capabilities: [{ name: 'mcp_session_bootstrap', surface: 'read' }],
      webIdentityIntegration: true,
      sameOriginEnforcement: true,
      tokensExposed: false,
    },
    oauthHealth: {
      issuerConfigured: true,
      consentScreenAvailable: true,
      refreshTokenRotation: true,
      sameOriginCheck: true,
      lastKnownStatus: 'healthy',
    },
    oauthEndpoints: [
      { route: '/oauth/authorize', method: 'GET', present: true },
      { route: '/oauth/token', method: 'POST', present: true },
    ],
  });
  assert.ok(html.includes('LIVE'));
  assert.ok(html.includes('HEALTHY'));
  assert.ok(html.includes('mcp_iam_get_capability_state'));
  assert.ok(html.includes('/oauth/authorize'));
  assert.ok(html.includes('Identity Resolution'));
  assert.ok(html.includes('Credential Inventory'));
});

test('renderIamCockpit escapes XSS in tool names', () => {
  const html = renderIamCockpit({
    capabilityState: {
      registeredIamCapabilities: 1,
      registeredOAuthCapabilities: 0,
      attestation: 'REGISTERED_LIVE',
      iamTools: [{ name: '<script>alert(1)</script>', surface: 'read' }],
      oauthTools: [],
    },
  });
  assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('&lt;script&gt;'));
});

test('renderIamCockpit shows secrets-exposed warning', () => {
  const html = renderIamCockpit({
    credentialInventory: {
      credentialRelatedCapabilities: 0,
      capabilities: [],
      secretsExposed: true,
    },
  });
  assert.ok(html.includes('OUI (danger)'));
});

test('iamCockpitCss is a non-empty string', () => {
  assert.ok(typeof iamCockpitCss === 'string');
  assert.ok(iamCockpitCss.length > 0);
});

test('renderIamCockpit with degraded OAuth status shows warning', () => {
  const html = renderIamCockpit({
    oauthHealth: {
      issuerConfigured: true,
      consentScreenAvailable: false,
      refreshTokenRotation: true,
      sameOriginCheck: true,
      lastKnownStatus: 'degraded',
    },
  });
  assert.ok(html.includes('DEGRADED'));
  assert.ok(html.includes('wt-badge-warning'));
});
