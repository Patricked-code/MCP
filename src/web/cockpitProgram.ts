import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { escapeHtml } from './escapeHtml.js';

export type BlueprintEntry = {
  id: string;
  title: string;
  state: string;
  waveId?: string;
  dependsOn?: string[];
  runtimeRequired?: boolean;
  githubOnlyPossible?: boolean;
};

export type ProgramSummary = {
  total: number;
  done: number;
  ready: number;
  blocked: number;
  deferred: number;
  conditional: number;
  blueprints: BlueprintEntry[];
};

function stateBadge(state: string): string {
  const upper = state.toUpperCase();
  if (upper === 'DONE') return `<span class="wt-badge wt-badge-ok">DONE</span>`;
  if (upper === 'READY') return `<span class="wt-badge wt-badge-warning">READY</span>`;
  if (upper === 'BLOCKED') return `<span class="wt-badge wt-badge-error">BLOCKED</span>`;
  if (upper === 'DEFERRED') return `<span class="wt-badge wt-badge-stale">DEFERRED</span>`;
  if (upper === 'CONDITIONAL') return `<span class="wt-badge wt-badge-unknown">CONDITIONAL</span>`;
  return `<span class="wt-badge wt-badge-unknown">${escapeHtml(state)}</span>`;
}

export function loadProgramSummary(basePath?: string): ProgramSummary | null {
  try {
    const backlogPath = basePath
      ? resolve(basePath, 'docs/governance/program-backlog-convergence.json')
      : resolve(process.cwd(), 'docs/governance/program-backlog-convergence.json');
    const raw = JSON.parse(readFileSync(backlogPath, 'utf8'));
    const blueprints: BlueprintEntry[] = (raw.blueprints || raw.taskBlueprints || []).map((b: Record<string, unknown>) => ({
      id: String(b.id ?? ''),
      title: String(b.title ?? ''),
      state: String((b.readiness as Record<string, unknown>)?.state ?? 'UNKNOWN'),
      waveId: b.waveId ? String(b.waveId) : undefined,
      dependsOn: Array.isArray(b.dependsOn) ? b.dependsOn.map(String) : undefined,
      runtimeRequired: typeof b.runtimeRequired === 'boolean' ? b.runtimeRequired : undefined,
      githubOnlyPossible: typeof b.githubOnlyPossible === 'boolean' ? b.githubOnlyPossible : undefined
    }));
    return {
      total: blueprints.length,
      done: blueprints.filter(b => b.state === 'DONE').length,
      ready: blueprints.filter(b => b.state === 'READY').length,
      blocked: blueprints.filter(b => b.state === 'BLOCKED').length,
      deferred: blueprints.filter(b => b.state === 'DEFERRED').length,
      conditional: blueprints.filter(b => b.state === 'CONDITIONAL').length,
      blueprints
    };
  } catch {
    return null;
  }
}

export function renderProgramExplorer(summary: ProgramSummary | null): string {
  if (!summary) return `<div class="wt-card"><span class="wt-badge wt-badge-unavailable">UNAVAILABLE</span></div>`;

  const pct = summary.total > 0 ? ((summary.done / summary.total) * 100).toFixed(1) : '0';
  let html = `<div class="wt-cockpit-grid" style="margin-bottom:1rem">
    <div class="wt-card wt-kpi"><strong>${summary.total}</strong><span>Blueprints</span></div>
    <div class="wt-card wt-kpi"><strong>${summary.done}</strong><span>DONE</span></div>
    <div class="wt-card wt-kpi"><strong>${summary.ready}</strong><span>READY</span></div>
    <div class="wt-card wt-kpi"><strong>${pct}%</strong><span>Completion</span></div>
  </div>`;

  const waves = [...new Set(summary.blueprints.map(b => b.waveId ?? 'unknown'))].sort();

  for (const wave of waves) {
    const waveBps = summary.blueprints.filter(b => (b.waveId ?? 'unknown') === wave);
    const waveDone = waveBps.filter(b => b.state === 'DONE').length;
    html += `<details class="wt-program-wave"><summary><strong>Wave ${escapeHtml(wave)}</strong> — ${waveDone}/${waveBps.length} done</summary>`;
    html += `<table class="wt-table"><thead><tr><th>ID</th><th>Title</th><th>State</th><th>Runtime</th><th>Deps</th></tr></thead><tbody>`;
    for (const bp of waveBps) {
      const runtimeTag = bp.runtimeRequired ? '<span class="wt-badge wt-badge-warning" style="font-size:.7rem">SSH</span>' : bp.githubOnlyPossible ? '<span class="wt-badge wt-badge-ok" style="font-size:.7rem">GH</span>' : '';
      const deps = bp.dependsOn?.length ? bp.dependsOn.map(d => {
        const dep = summary.blueprints.find(x => x.id === d);
        const depState = dep?.state ?? 'UNKNOWN';
        const color = depState === 'DONE' ? 'ok' : depState === 'READY' ? 'warning' : 'error';
        return `<span class="wt-badge wt-badge-${color}" style="font-size:.65rem">${escapeHtml(d)}</span>`;
      }).join(' ') : '—';
      html += `<tr><td><code>${escapeHtml(bp.id)}</code></td><td>${escapeHtml(bp.title)}</td><td>${stateBadge(bp.state)}</td><td>${runtimeTag}</td><td>${deps}</td></tr>`;
    }
    html += `</tbody></table></details>`;
  }

  return html;
}

export const programExplorerCss = `
  .wt-program-wave { margin-bottom: 0.8rem; }
  .wt-program-wave summary { cursor: pointer; padding: 0.5rem 0; font-size: 1rem; }
  .wt-program-wave summary strong { font-size: 1.05rem; }
  .wt-program-wave[open] summary { border-bottom: 1px solid var(--wt-line); margin-bottom: 0.5rem; }
`;
