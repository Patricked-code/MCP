import { escapeHtml, display } from './escapeHtml.js';
import { badge, type HonestState } from './cockpitShell.js';

export type PrEntry = {
  number: number;
  title: string;
  state: string;
  draft?: boolean;
  head?: string;
  base?: string;
  headSha?: string;
  author?: string;
  mergeableState?: string;
  checksConclusion?: string;
  updatedAt?: string;
};

export type CiRunEntry = {
  id: number | string;
  name: string;
  conclusion?: string | null;
  status: string;
  startedAt?: string;
  sha?: string;
  branch?: string;
};

export type PrCiInventory = {
  openPrs: PrEntry[];
  recentCiRuns: CiRunEntry[];
};

function prStateBadge(pr: PrEntry): string {
  if (pr.state === 'merged') return badge('ok', 'MERGED');
  if (pr.state === 'closed') return badge('error', 'CLOSED');
  if (pr.draft) return badge('stale', 'DRAFT');
  return badge('warning', 'OPEN');
}

function checksBadge(conclusion: string | null | undefined): string {
  if (!conclusion) return badge('unknown', 'PENDING');
  const c = conclusion.toLowerCase();
  if (c === 'success') return badge('ok', 'SUCCESS');
  if (c === 'failure') return badge('error', 'FAILURE');
  if (c === 'cancelled' || c === 'skipped') return badge('stale', conclusion);
  return badge('warning', conclusion);
}

export function renderPrCiCenter(data: PrCiInventory | null): string {
  if (!data) return `<section id="pr-ci"><h2>Pull Requests &amp; CI</h2><div class="wt-card">${badge('unavailable', 'UNAVAILABLE')}</div></section>`;

  const prsHtml = !data.openPrs.length
    ? '<p>Aucune PR ouverte.</p>'
    : `<div class="wt-table"><table><thead><tr><th>#</th><th>Titre</th><th>État</th><th>Head</th><th>Checks</th><th>Auteur</th><th>Mis à jour</th></tr></thead><tbody>
    ${data.openPrs.map(pr => `<tr>
      <td>${display(pr.number)}</td>
      <td>${escapeHtml(pr.title)}</td>
      <td>${prStateBadge(pr)}</td>
      <td><code>${display(pr.headSha?.slice(0, 8))}</code> → ${display(pr.base)}</td>
      <td>${checksBadge(pr.checksConclusion)}</td>
      <td>${display(pr.author)}</td>
      <td>${display(pr.updatedAt)}</td>
    </tr>`).join('')}
    </tbody></table></div>`;

  const ciHtml = !data.recentCiRuns.length
    ? '<p>Aucun run CI récent.</p>'
    : `<details><summary>CI Runs récents (${data.recentCiRuns.length})</summary>
    <div class="wt-table"><table><thead><tr><th>ID</th><th>Nom</th><th>Status</th><th>Conclusion</th><th>SHA</th><th>Branche</th></tr></thead><tbody>
    ${data.recentCiRuns.map(r => `<tr>
      <td>${display(r.id)}</td>
      <td>${escapeHtml(r.name)}</td>
      <td>${display(r.status)}</td>
      <td>${checksBadge(r.conclusion)}</td>
      <td><code>${display(typeof r.sha === 'string' ? r.sha.slice(0, 8) : r.sha)}</code></td>
      <td>${display(r.branch)}</td>
    </tr>`).join('')}
    </tbody></table></div></details>`;

  return `<section id="pr-ci">
    <h2>Pull Requests &amp; CI/Checks</h2>
    <div class="wt-card"><h3>PRs ouvertes (${data.openPrs.length})</h3>${prsHtml}</div>
    <div class="wt-card">${ciHtml}</div>
  </section>`;
}

export const prCiCss = '';
