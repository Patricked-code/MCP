import { escapeHtml } from './escapeHtml.js';

export type GovernedAction = {
  id: string;
  type: 'PR_MERGE' | 'DEPLOY' | 'PROVISIONING' | 'CONFIG_CHANGE' | 'DOMAIN_BINDING';
  status: 'PENDING' | 'APPROVED' | 'EXECUTING' | 'COMPLETED' | 'FAILED' | 'REJECTED';
  requestedBy: string;
  requestedAt: string;
  target: string;
  details: string;
  approvedBy?: string;
  completedAt?: string;
  error?: string;
};

export type ActionPipelineData = {
  observedAt: string;
  actions: GovernedAction[];
  stats: {
    total: number;
    pending: number;
    executing: number;
    completed: number;
    failed: number;
    rejected: number;
  };
};

function statusBadge(status: string): string {
  const colors: Record<string, string> = {
    PENDING: '#f0ad4e',
    APPROVED: '#5bc0de',
    EXECUTING: '#337ab7',
    COMPLETED: '#5cb85c',
    FAILED: '#d9534f',
    REJECTED: '#777',
  };
  const color = colors[status] ?? '#999';
  return `<span style="display:inline-block;padding:2px 8px;border-radius:4px;background:${color};color:#fff;font-size:12px">${escapeHtml(status)}</span>`;
}

export function renderActionPipelinePanel(data: ActionPipelineData | null): string {
  if (!data) {
    return `<section id="action-pipeline"><h2>Pipeline d'actions gouvernées</h2><p style="color:#999">Données non disponibles</p></section>`;
  }

  const statsHtml = `
    <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin-bottom:16px">
      <div class="wt-card" style="text-align:center"><div style="font-size:24px;font-weight:bold">${data.stats.total}</div><div style="font-size:11px;color:#999">Total</div></div>
      <div class="wt-card" style="text-align:center"><div style="font-size:24px;font-weight:bold;color:#f0ad4e">${data.stats.pending}</div><div style="font-size:11px;color:#999">En attente</div></div>
      <div class="wt-card" style="text-align:center"><div style="font-size:24px;font-weight:bold;color:#337ab7">${data.stats.executing}</div><div style="font-size:11px;color:#999">En cours</div></div>
      <div class="wt-card" style="text-align:center"><div style="font-size:24px;font-weight:bold;color:#5cb85c">${data.stats.completed}</div><div style="font-size:11px;color:#999">Terminées</div></div>
      <div class="wt-card" style="text-align:center"><div style="font-size:24px;font-weight:bold;color:#d9534f">${data.stats.failed}</div><div style="font-size:11px;color:#999">Échouées</div></div>
      <div class="wt-card" style="text-align:center"><div style="font-size:24px;font-weight:bold;color:#777">${data.stats.rejected}</div><div style="font-size:11px;color:#999">Rejetées</div></div>
    </div>`;

  const rows = data.actions.length === 0
    ? '<tr><td colspan="6" style="text-align:center;color:#999">Aucune action en cours</td></tr>'
    : data.actions.map(a => `
      <tr>
        <td><code>${escapeHtml(a.id)}</code></td>
        <td>${escapeHtml(a.type)}</td>
        <td>${statusBadge(a.status)}</td>
        <td>${escapeHtml(a.target)}</td>
        <td>${escapeHtml(a.requestedBy)}</td>
        <td style="font-size:11px">${escapeHtml(a.requestedAt)}</td>
      </tr>`).join('');

  return `
    <section id="action-pipeline">
      <h2>Pipeline d'actions gouvernées</h2>
      <p style="font-size:11px;color:#888">Observé : ${escapeHtml(data.observedAt)}</p>
      ${statsHtml}
      <div class="wt-card">
        <table style="width:100%;border-collapse:collapse;font-size:13px">
          <thead><tr style="border-bottom:1px solid #333">
            <th style="text-align:left;padding:4px">ID</th>
            <th style="text-align:left;padding:4px">Type</th>
            <th style="text-align:left;padding:4px">Statut</th>
            <th style="text-align:left;padding:4px">Cible</th>
            <th style="text-align:left;padding:4px">Demandeur</th>
            <th style="text-align:left;padding:4px">Date</th>
          </tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </section>`;
}
