import { escapeHtml, display } from './escapeHtml.js';
import { badge, alignmentBadge } from './cockpitShell.js';

export type ProjectLayer = {
  name: string;
  kind: 'repository' | 'project' | 'server' | 'runtime' | 'reverseProxy' | 'domain' | string;
  value?: string;
  authority?: string;
  provenance?: string;
  status?: string;
};

export type RepositoryInfo = {
  name?: string;
  defaultBranch?: string;
  headSha?: string;
  visibility?: string;
  lastPush?: string;
  workspaceClean?: boolean;
};

export type ProjectRealityInventory = {
  layers: ProjectLayer[];
  repository?: RepositoryInfo;
};

export function renderProjectReality(data: ProjectRealityInventory | null): string {
  if (!data) return `<section id="project-reality"><h2>Project Reality Explorer</h2><div class="wt-card">${badge('unavailable', 'UNAVAILABLE')}</div></section>`;

  const repoHtml = !data.repository ? '' : `<div class="wt-card"><h3>Repository</h3>
    <p>Nom : <strong>${display(data.repository.name)}</strong></p>
    <p>Branche par défaut : <code>${display(data.repository.defaultBranch)}</code></p>
    <p>HEAD : <code>${display(data.repository.headSha?.slice(0, 12))}</code></p>
    <p>Visibilité : ${display(data.repository.visibility)}</p>
    <p>Dernier push : ${display(data.repository.lastPush)}</p>
    <p>Workspace : ${data.repository.workspaceClean === true ? badge('ok', 'CLEAN') : data.repository.workspaceClean === false ? badge('warning', 'DIRTY') : badge('unknown', 'UNKNOWN')}</p>
  </div>`;

  const layersHtml = !data.layers.length
    ? '<p>Aucune couche projetée.</p>'
    : `<div class="wt-table"><table><thead><tr><th>Couche</th><th>Type</th><th>Valeur</th><th>Autorité</th><th>Provenance</th><th>État</th></tr></thead><tbody>
    ${data.layers.map(l => `<tr>
      <td>${escapeHtml(l.name)}</td>
      <td>${display(l.kind)}</td>
      <td>${display(l.value)}</td>
      <td>${display(l.authority)}</td>
      <td>${display(l.provenance)}</td>
      <td>${alignmentBadge(l.status)}</td>
    </tr>`).join('')}
    </tbody></table></div>`;

  return `<section id="project-reality">
    <h2>Project Reality Explorer</h2>
    ${repoHtml}
    <div class="wt-card"><h3>Couches Repository → Domain</h3>${layersHtml}</div>
  </section>`;
}

export const projectRealityCss = '';
