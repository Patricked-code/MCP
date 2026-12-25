import { escapeHtml, display } from './escapeHtml.js';

export type InfraCapacityEntry = {
  host?: string;
  target?: string;
  kind?: string;
  status?: string;
  usedBytes?: number;
  totalBytes?: number;
  usedPercent?: number;
  reason?: string;
};

export type InfraDockerEntry = {
  name?: string;
  imageId?: string;
  status?: string;
  created?: string;
};

export type InfraInventory = {
  observedAt?: string;
  hosts?: Array<{
    host?: string;
    status?: string;
    capacity?: InfraCapacityEntry[];
    dockerContainers?: InfraDockerEntry[];
    aliases?: Array<{ target?: string; sameAs?: string }>;
  }>;
};

function capacityBadge(entry: InfraCapacityEntry): string {
  const pct = entry.usedPercent;
  if (entry.status === 'UNVERIFIED') return `<span class="wt-badge wt-badge-unknown">${display(entry.reason ?? 'UNVERIFIED')}</span>`;
  if (pct == null) return '<span class="wt-badge wt-badge-unknown">N/A</span>';
  if (pct > 90) return `<span class="wt-badge wt-badge-error">${pct.toFixed(1)}%</span>`;
  if (pct > 75) return `<span class="wt-badge wt-badge-warning">${pct.toFixed(1)}%</span>`;
  return `<span class="wt-badge wt-badge-ok">${pct.toFixed(1)}%</span>`;
}

function formatBytes(bytes: number | undefined): string {
  if (bytes == null) return 'N/A';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

export function renderInfraCockpit(inv: InfraInventory | null): string {
  if (!inv) return `<section id="infra"><h2>Infrastructure</h2><p><span class="wt-badge wt-badge-unavailable">UNAVAILABLE</span></p></section>`;

  const hosts = inv.hosts ?? [];
  let html = `<section id="infra"><h2>Infrastructure &amp; Capacity</h2>`;
  html += `<p class="wt-obs">Observed: ${display(inv.observedAt ?? 'unknown')}</p>`;

  for (const h of hosts) {
    const hostName = escapeHtml(h.host ?? 'unknown');
    const statusBadge = h.status === 'OK'
      ? `<span class="wt-badge wt-badge-ok">OK</span>`
      : h.status === 'BUSY'
        ? `<span class="wt-badge wt-badge-warning">BUSY</span>`
        : `<span class="wt-badge wt-badge-unknown">${display(h.status ?? 'UNKNOWN')}</span>`;

    html += `<h3>${hostName} ${statusBadge}</h3>`;

    if (h.capacity && h.capacity.length > 0) {
      html += `<table class="wt-table"><thead><tr><th>Target</th><th>Kind</th><th>Used</th><th>Total</th><th>Usage</th></tr></thead><tbody>`;
      for (const c of h.capacity) {
        html += `<tr><td>${display(c.target)}</td><td>${display(c.kind)}</td><td>${formatBytes(c.usedBytes)}</td><td>${formatBytes(c.totalBytes)}</td><td>${capacityBadge(c)}</td></tr>`;
      }
      html += `</tbody></table>`;
    }

    if (h.aliases && h.aliases.length > 0) {
      html += `<p class="wt-info">Dedup aliases: ${h.aliases.map(a => `${display(a.target)} = ${display(a.sameAs)}`).join(', ')}</p>`;
    }

    if (h.dockerContainers && h.dockerContainers.length > 0) {
      html += `<table class="wt-table"><thead><tr><th>Container</th><th>Image</th><th>Status</th></tr></thead><tbody>`;
      for (const d of h.dockerContainers) {
        html += `<tr><td>${display(d.name)}</td><td>${display(d.imageId)}</td><td>${display(d.status)}</td></tr>`;
      }
      html += `</tbody></table>`;
    }
  }

  if (hosts.length === 0) {
    html += `<p><span class="wt-badge wt-badge-unknown">No hosts observed</span></p>`;
  }

  html += `</section>`;
  return html;
}

export const infraCockpitCss = `
  #infra .wt-obs { font-size: 0.85em; color: var(--wt-muted); margin-bottom: 0.8rem; }
  #infra .wt-info { font-size: 0.85em; color: var(--wt-muted); font-style: italic; }
  #infra h3 { font-size: 1.1rem; margin: 1rem 0 0.5rem; display: flex; align-items: center; gap: 0.5rem; }
`;
