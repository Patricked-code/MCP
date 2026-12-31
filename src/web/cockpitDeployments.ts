import { escapeHtml, display } from './escapeHtml.js';
import { badge, alignmentBadge } from './cockpitShell.js';

export type DeploymentEntry = {
  id?: string;
  sourceSha?: string;
  targetServer?: string;
  runtimeState?: string;
  containerState?: string;
  imageId?: string;
  health?: string;
  deployedAt?: string;
  rollbackAvailable?: boolean;
  evidence?: string;
};

export type EvidenceEntry = {
  id: string;
  kind: string;
  scope?: string;
  value?: string;
  observedAt?: string;
  fresh?: boolean;
};

export type DeploymentInventory = {
  deployments: DeploymentEntry[];
  evidenceReceipts: EvidenceEntry[];
};

function healthBadge(h: string | undefined): string {
  if (!h) return badge('unknown', 'UNKNOWN');
  const u = h.toUpperCase();
  if (u === 'HEALTHY' || u === 'OK') return badge('ok', h);
  if (u === 'DEGRADED') return badge('warning', h);
  if (u === 'UNHEALTHY' || u === 'DOWN') return badge('error', h);
  return badge('unknown', h);
}

export function renderDeploymentsCenter(data: DeploymentInventory | null): string {
  if (!data) return `<section id="deployments"><h2>Deployments &amp; Evidence</h2><div class="wt-card">${badge('unavailable', 'UNAVAILABLE')}</div></section>`;

  const deploysHtml = !data.deployments.length
    ? '<p>Aucun déploiement enregistré.</p>'
    : `<div class="wt-table"><table><thead><tr><th>ID</th><th>Source SHA</th><th>Serveur</th><th>Runtime</th><th>Container</th><th>Health</th><th>Date</th><th>Rollback</th></tr></thead><tbody>
    ${data.deployments.map(d => `<tr>
      <td>${display(d.id)}</td>
      <td><code>${display(d.sourceSha?.slice(0, 8))}</code></td>
      <td>${display(d.targetServer)}</td>
      <td>${alignmentBadge(d.runtimeState)}</td>
      <td>${display(d.containerState)}</td>
      <td>${healthBadge(d.health)}</td>
      <td>${display(d.deployedAt)}</td>
      <td>${d.rollbackAvailable === true ? badge('ok', 'OUI') : d.rollbackAvailable === false ? badge('stale', 'NON') : badge('unknown', '?')}</td>
    </tr>`).join('')}
    </tbody></table></div>`;

  const evidenceHtml = !data.evidenceReceipts.length
    ? '<p>Aucun receipt d\'evidence.</p>'
    : `<details><summary>Evidence receipts (${data.evidenceReceipts.length})</summary>
    <div class="wt-table"><table><thead><tr><th>ID</th><th>Type</th><th>Scope</th><th>Valeur</th><th>Observé</th><th>Frais</th></tr></thead><tbody>
    ${data.evidenceReceipts.map(e => `<tr>
      <td>${display(e.id)}</td>
      <td>${display(e.kind)}</td>
      <td>${display(e.scope)}</td>
      <td>${display(e.value)}</td>
      <td>${display(e.observedAt)}</td>
      <td>${e.fresh === true ? badge('ok', 'FRAIS') : e.fresh === false ? badge('stale', 'STALE') : badge('unknown', '?')}</td>
    </tr>`).join('')}
    </tbody></table></div></details>`;

  return `<section id="deployments">
    <h2>Deployments, Runtime &amp; Evidence</h2>
    <div class="wt-card"><h3>Déploiements (${data.deployments.length})</h3>${deploysHtml}</div>
    <div class="wt-card">${evidenceHtml}</div>
  </section>`;
}

export const deploymentsCss = '';
