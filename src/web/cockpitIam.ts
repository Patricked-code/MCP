import { escapeHtml, display } from './escapeHtml.js';
import { badge, alignmentBadge, type HonestState } from './cockpitShell.js';

export type IamCapabilityEntry = {
  name?: string;
  surface?: string;
  readOnly?: boolean;
  destructive?: boolean;
};

export type OAuthEndpointEntry = {
  route?: string;
  method?: string;
  present?: boolean;
};

export type CredentialEntry = {
  name?: string;
  surface?: string;
  readOnly?: boolean;
  destructive?: boolean;
};

export type IdentityEntry = {
  name?: string;
  surface?: string;
};

export type OAuthCorrelationSummary = {
  totalAttempts?: number;
  completedAttempts?: number;
  failedAttempts?: number;
  pendingAttempts?: number;
  recentAttempts?: Array<{
    ref?: string;
    phase?: string;
    startedAt?: string;
    lastUpdatedAt?: string;
    failureReason?: string;
  }>;
};

export type IamInventory = {
  observedAt?: string;
  oauthCorrelation?: OAuthCorrelationSummary;
  capabilityState?: {
    registeredIamCapabilities?: number;
    registeredOAuthCapabilities?: number;
    attestation?: string;
    iamTools?: IamCapabilityEntry[];
    oauthTools?: IamCapabilityEntry[];
  };
  credentialInventory?: {
    credentialRelatedCapabilities?: number;
    capabilities?: CredentialEntry[];
    secretsExposed?: boolean;
  };
  identityResolution?: {
    identityResolutionCapabilities?: number;
    capabilities?: IdentityEntry[];
    webIdentityIntegration?: boolean;
    sameOriginEnforcement?: boolean;
    tokensExposed?: boolean;
  };
  oauthEndpoints?: OAuthEndpointEntry[];
  oauthHealth?: {
    issuerConfigured?: boolean;
    consentScreenAvailable?: boolean;
    refreshTokenRotation?: boolean;
    sameOriginCheck?: boolean;
    lastKnownStatus?: string;
  };
};

function attestationBadge(value: string | undefined): string {
  if (!value) return badge('unknown', 'UNKNOWN');
  const upper = value.toUpperCase();
  if (upper === 'REGISTERED_LIVE') return badge('ok', 'LIVE');
  if (upper.includes('NOT_LIVE')) return badge('warning', 'NOT LIVE');
  if (upper.includes('REGISTERED')) return badge('ok', value);
  return badge('unknown', value);
}

function boolBadge(value: boolean | undefined, trueLabel = 'OUI', falseLabel = 'NON'): string {
  if (value === true) return badge('ok', trueLabel);
  if (value === false) return badge('error', falseLabel);
  return badge('unknown', 'UNKNOWN');
}

export function renderIamCockpit(inventory: IamInventory | null): string {
  const inv = inventory;
  const unavailable = !inv;

  const capSection = unavailable || !inv.capabilityState
    ? `<div class="wt-card"><h3>IAM Capabilities</h3><p>${badge('unavailable', 'UNAVAILABLE')}</p></div>`
    : `<div class="wt-card"><h3>IAM Capabilities</h3>
      <p>Attestation : ${attestationBadge(inv.capabilityState.attestation)}</p>
      <div class="wt-cockpit-grid">
        <div class="wt-kpi"><strong>${display(inv.capabilityState.registeredIamCapabilities ?? 0)}</strong><span>IAM tools</span></div>
        <div class="wt-kpi"><strong>${display(inv.capabilityState.registeredOAuthCapabilities ?? 0)}</strong><span>OAuth tools</span></div>
      </div>
      ${inv.capabilityState.iamTools?.length ? `<div class="wt-table"><table><thead><tr><th>Outil IAM</th><th>Surface</th></tr></thead><tbody>
      ${inv.capabilityState.iamTools.map(t => `<tr><td>${display(t.name)}</td><td>${display(t.surface)}</td></tr>`).join('')}
      </tbody></table></div>` : ''}
    </div>`;

  const credSection = unavailable || !inv.credentialInventory
    ? `<div class="wt-card"><h3>Credential Inventory</h3><p>${badge('unavailable', 'UNAVAILABLE')}</p></div>`
    : `<div class="wt-card"><h3>Credential Inventory</h3>
      <p>Secrets exposés : ${boolBadge(!inv.credentialInventory.secretsExposed, 'NON (sûr)', 'OUI (danger)')}</p>
      <p>Capacités liées aux credentials : <strong>${display(inv.credentialInventory.credentialRelatedCapabilities ?? 0)}</strong></p>
      ${inv.credentialInventory.capabilities?.length ? `<div class="wt-table"><table><thead><tr><th>Capability</th><th>Surface</th><th>Read-only</th><th>Destructive</th></tr></thead><tbody>
      ${inv.credentialInventory.capabilities.map(c => `<tr><td>${display(c.name)}</td><td>${display(c.surface)}</td><td>${boolBadge(c.readOnly, 'OUI', 'NON')}</td><td>${boolBadge(!c.destructive, 'NON', 'OUI')}</td></tr>`).join('')}
      </tbody></table></div>` : ''}
    </div>`;

  const identitySection = unavailable || !inv.identityResolution
    ? `<div class="wt-card"><h3>Identity Resolution</h3><p>${badge('unavailable', 'UNAVAILABLE')}</p></div>`
    : `<div class="wt-card"><h3>Identity Resolution</h3>
      <p>Web Identity Integration : ${boolBadge(inv.identityResolution.webIdentityIntegration)}</p>
      <p>Same-Origin Enforcement : ${boolBadge(inv.identityResolution.sameOriginEnforcement)}</p>
      <p>Tokens exposés : ${boolBadge(!inv.identityResolution.tokensExposed, 'NON (sûr)', 'OUI (danger)')}</p>
      <p>Capacités de résolution : <strong>${display(inv.identityResolution.identityResolutionCapabilities ?? 0)}</strong></p>
      ${inv.identityResolution.capabilities?.length ? `<div class="wt-table"><table><thead><tr><th>Capability</th><th>Surface</th></tr></thead><tbody>
      ${inv.identityResolution.capabilities.map(c => `<tr><td>${display(c.name)}</td><td>${display(c.surface)}</td></tr>`).join('')}
      </tbody></table></div>` : ''}
    </div>`;

  const oauthSection = unavailable || !inv.oauthHealth
    ? `<div class="wt-card"><h3>OAuth Health</h3><p>${badge('unavailable', 'UNAVAILABLE')}</p></div>`
    : `<div class="wt-card"><h3>OAuth Health</h3>
      <p>Issuer configuré : ${boolBadge(inv.oauthHealth.issuerConfigured)}</p>
      <p>Consent screen : ${boolBadge(inv.oauthHealth.consentScreenAvailable)}</p>
      <p>Refresh token rotation : ${boolBadge(inv.oauthHealth.refreshTokenRotation)}</p>
      <p>Same-origin check : ${boolBadge(inv.oauthHealth.sameOriginCheck)}</p>
      <p>Dernier état connu : ${inv.oauthHealth.lastKnownStatus === 'healthy'
        ? badge('ok', 'HEALTHY')
        : inv.oauthHealth.lastKnownStatus === 'degraded'
          ? badge('warning', 'DEGRADED')
          : inv.oauthHealth.lastKnownStatus === 'unavailable'
            ? badge('error', 'UNAVAILABLE')
            : badge('unknown', inv.oauthHealth.lastKnownStatus ?? 'UNKNOWN')}</p>
      ${inv.oauthEndpoints?.length ? `<div class="wt-table"><table><thead><tr><th>Route</th><th>Méthode</th><th>Présent</th></tr></thead><tbody>
      ${inv.oauthEndpoints.map(e => `<tr><td>${display(e.route)}</td><td>${display(e.method)}</td><td>${boolBadge(e.present)}</td></tr>`).join('')}
      </tbody></table></div>` : ''}
    </div>`;

  const correlationSection = unavailable || !inv.oauthCorrelation
    ? ''
    : `<div class="wt-card"><h3>OAuth Correlation</h3>
      <div class="wt-cockpit-grid">
        <div class="wt-kpi"><strong>${display(inv.oauthCorrelation.totalAttempts ?? 0)}</strong><span>Total</span></div>
        <div class="wt-kpi"><strong>${display(inv.oauthCorrelation.completedAttempts ?? 0)}</strong><span>Completed</span></div>
        <div class="wt-kpi"><strong>${display(inv.oauthCorrelation.failedAttempts ?? 0)}</strong><span>Failed</span></div>
        <div class="wt-kpi"><strong>${display(inv.oauthCorrelation.pendingAttempts ?? 0)}</strong><span>Pending</span></div>
      </div>
      ${inv.oauthCorrelation.recentAttempts?.length ? `<details><summary>Recent attempts (${inv.oauthCorrelation.recentAttempts.length})</summary>
      <div class="wt-table"><table><thead><tr><th>Ref</th><th>Phase</th><th>Started</th><th>Updated</th><th>Failure</th></tr></thead><tbody>
      ${inv.oauthCorrelation.recentAttempts.map(a => `<tr><td><code>${display(a.ref)}</code></td><td>${a.phase === 'TOKEN_ISSUED' || a.phase === 'REFRESH_ISSUED' ? badge('ok', a.phase ?? '') : a.phase === 'FAILED' ? badge('error', 'FAILED') : badge('warning', a.phase ?? 'UNKNOWN')}</td><td>${display(a.startedAt)}</td><td>${display(a.lastUpdatedAt)}</td><td>${display(a.failureReason ?? '—')}</td></tr>`).join('')}
      </tbody></table></div></details>` : ''}
    </div>`;

  return `<section id="iam">
    <h2>IAM &amp; OAuth</h2>
    <div class="wt-cockpit-grid">
      ${capSection}
      ${credSection}
    </div>
    <div class="wt-cockpit-grid">
      ${identitySection}
      ${oauthSection}
    </div>
    ${correlationSection}
  </section>`;
}

export const iamCockpitCss = `
.wt-kpi-row{display:flex;gap:1.5rem;flex-wrap:wrap;margin:.5rem 0}
`;
