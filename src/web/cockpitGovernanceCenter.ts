import { escapeHtml } from './escapeHtml.js';

export type GovernancePrincipal = {
  identity: string;
  role: string;
  authenticatedAt: string | null;
  sessionId: string | null;
};

export type OAuthStateView = {
  clientId: string;
  subject: string;
  scope: string;
  hasWriteScope: boolean;
  tokenIssuedAt: string | null;
  status: 'ACTIVE' | 'EXPIRED' | 'REVOKED' | 'UNKNOWN';
};

export type CapabilityRealityEntry = {
  capability: string;
  registered: boolean;
  liveAttested: boolean;
  denialReason: string | null;
};

export type GovernanceCenterData = {
  observedAt: string;
  principal: GovernancePrincipal | null;
  oauthStates: OAuthStateView[];
  capabilityReality: CapabilityRealityEntry[];
  writeScopeEnforcement: 'off' | 'shadow' | 'enforced';
  activeSessions: number;
  activeLocks: number;
  pendingTasks: number;
};

function statusBadge(status: string): string {
  const colors: Record<string, string> = {
    ACTIVE: '#22c55e', EXPIRED: '#f59e0b', REVOKED: '#ef4444', UNKNOWN: '#6b7280',
    off: '#6b7280', shadow: '#f59e0b', enforced: '#22c55e'
  };
  const color = colors[status] ?? '#6b7280';
  return `<span style="display:inline-block;padding:2px 8px;border-radius:4px;background:${color};color:#fff;font-size:12px">${escapeHtml(status)}</span>`;
}

export function renderGovernanceCenterPanel(data: GovernanceCenterData): string {
  const principalHtml = data.principal
    ? `<div style="margin-bottom:12px">
        <strong>Identity:</strong> ${escapeHtml(data.principal.identity)}<br>
        <strong>Role:</strong> ${escapeHtml(data.principal.role)}<br>
        <strong>Authenticated:</strong> ${data.principal.authenticatedAt ? escapeHtml(data.principal.authenticatedAt) : 'N/A'}<br>
        <strong>Session:</strong> ${data.principal.sessionId ? escapeHtml(data.principal.sessionId) : 'None'}
      </div>`
    : '<div style="margin-bottom:12px;color:#f59e0b">No principal authenticated</div>';

  const oauthRows = data.oauthStates.map(o =>
    `<tr>
      <td>${escapeHtml(o.clientId)}</td>
      <td>${escapeHtml(o.subject)}</td>
      <td>${escapeHtml(o.scope)}</td>
      <td>${o.hasWriteScope ? '&#10003;' : '&#10007;'}</td>
      <td>${statusBadge(o.status)}</td>
    </tr>`
  ).join('');

  const capRows = data.capabilityReality.map(c =>
    `<tr>
      <td>${escapeHtml(c.capability)}</td>
      <td>${c.registered ? '&#10003;' : '&#10007;'}</td>
      <td>${c.liveAttested ? '&#10003;' : '&#10007;'}</td>
      <td>${c.denialReason ? `<span style="color:#ef4444">${escapeHtml(c.denialReason)}</span>` : '-'}</td>
    </tr>`
  ).join('');

  return `
    <section id="governance-center">
      <h3>Governance Center</h3>
      <p style="font-size:11px;color:#888">Observed: ${escapeHtml(data.observedAt)}</p>

      <h4>Current Principal</h4>
      ${principalHtml}

      <div style="display:flex;gap:24px;margin-bottom:16px">
        <div><strong>Write Scope:</strong> ${statusBadge(data.writeScopeEnforcement)}</div>
        <div><strong>Sessions:</strong> ${data.activeSessions}</div>
        <div><strong>Locks:</strong> ${data.activeLocks}</div>
        <div><strong>Tasks:</strong> ${data.pendingTasks}</div>
      </div>

      ${data.oauthStates.length > 0 ? `
      <h4>OAuth State (non-secret)</h4>
      <table style="width:100%;border-collapse:collapse;font-size:13px">
        <thead><tr style="text-align:left;border-bottom:1px solid #333">
          <th>Client</th><th>Subject</th><th>Scope</th><th>Write</th><th>Status</th>
        </tr></thead>
        <tbody>${oauthRows}</tbody>
      </table>` : ''}

      ${data.capabilityReality.length > 0 ? `
      <h4 style="margin-top:16px">Capability Reality Matrix</h4>
      <table style="width:100%;border-collapse:collapse;font-size:13px">
        <thead><tr style="text-align:left;border-bottom:1px solid #333">
          <th>Capability</th><th>Registered</th><th>Live Attested</th><th>Denial</th>
        </tr></thead>
        <tbody>${capRows}</tbody>
      </table>` : ''}
    </section>`;
}
