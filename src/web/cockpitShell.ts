import { consoleNav, consoleStyleTag, consoleStyleHash, viewportTag } from './consoleUi.js';
import { escapeHtml, display } from './escapeHtml.js';
import { renderSessionsExplorer, renderTasksExplorer, renderLocksExplorer, explorerCss, type ExplorerData, type SessionEntry, type TaskEntry, type LockEntry, type NextWorkProjection } from './cockpitExplorers.js';
import { renderIamCockpit, iamCockpitCss, type IamInventory } from './cockpitIam.js';
import { renderInfraCockpit, infraCockpitCss, type InfraInventory } from './cockpitInfra.js';
import { renderProgramExplorer, programExplorerCss, loadProgramSummary } from './cockpitProgram.js';
import { renderToolInspector, toolInspectorCss, buildToolInspectorData } from './cockpitToolInspector.js';
import { renderPrCiCenter, prCiCss, type PrCiInventory } from './cockpitPrCi.js';
import { renderProjectReality, projectRealityCss, type ProjectRealityInventory } from './cockpitProjectReality.js';
import { renderDeploymentsCenter, deploymentsCss, type DeploymentInventory } from './cockpitDeployments.js';
import { renderGovernanceCenterPanel, type GovernanceCenterData } from './cockpitGovernanceCenter.js';
import { renderObservabilityPanel, collectResourceMetrics, projectResourceExhaustion, deriveAlerts, type ObservabilitySnapshot } from './cockpitObservability.js';
import { renderActionPipelinePanel, type ActionPipelineData } from './cockpitActionPipeline.js';

export type CockpitInventory = {
  generatedAt?: string;
  freshness?: string;
  stateVersion?: number;
  alignment?: {
    global?: string;
    githubVsS1?: string;
    runtime?: string;
    documentation?: string;
  };
  documentation?: {
    drift?: boolean;
  };
  nextAction?: string;
  sessions?: { active?: number; total?: number };
  tasks?: { byStatus?: Record<string, number>; total?: number };
  locks?: { active?: number };
  program?: {
    done?: number;
    ready?: number;
    blocked?: number;
    total?: number;
  };
  health?: { status?: string; uptime?: number };
  clients?: Array<{
    clientId?: string;
    presence?: string;
    lastSeen?: string;
    toolSurfaceAttestation?: string;
  }>;
  sessionEntries?: SessionEntry[];
  taskEntries?: TaskEntry[];
  lockEntries?: LockEntry[];
  nextWork?: NextWorkProjection;
  currentTask?: { taskId?: string; status?: string; title?: string } | null;
  firstExecutableTask?: { taskId?: string; status?: string; title?: string } | null;
  capabilityGroups?: Array<{
    id?: string;
    title?: string;
    scope?: string;
    toolCount?: number;
  }>;
  traceEvidence?: {
    coverage?: { total?: number; present?: number; absent?: number; correlatable?: number };
    gaps?: Array<{ id?: string; severity?: string; description?: string; affectedScope?: string; existingMitigation?: string | null }>;
    identifiers?: Array<{ kind?: string; field?: string; source?: string; present?: boolean; scope?: string; correlatable?: boolean; description?: string }>;
  };
  iam?: IamInventory;
  infra?: InfraInventory;
  prCi?: PrCiInventory;
  projectReality?: ProjectRealityInventory;
  deployments?: DeploymentInventory;
  governanceCenter?: GovernanceCenterData;
  observability?: ObservabilitySnapshot;
  actionPipeline?: ActionPipelineData;
};

export type HonestState = 'ok' | 'warning' | 'error' | 'unknown' | 'unavailable' | 'stale';

export function badge(state: HonestState, label: string): string {
  const cls = `wt-badge wt-badge-${state}`;
  return `<span class="${cls}">${escapeHtml(label)}</span>`;
}

export function alignmentBadge(value: string | undefined): string {
  if (!value) return badge('unknown', 'UNKNOWN');
  const upper = value.toUpperCase();
  if (upper === 'FULLY_ALIGNED' || upper === 'ALIGNED') return badge('ok', value);
  if (upper.includes('PENDING') || upper.includes('PARTIAL')) return badge('warning', value);
  if (upper.includes('DRIFTED') || upper.includes('DRIFT')) return badge('error', value);
  if (upper === 'UNKNOWN') return badge('unknown', 'UNKNOWN');
  if (upper === 'UNAVAILABLE') return badge('unavailable', 'UNAVAILABLE');
  if (upper === 'STALE') return badge('stale', 'STALE');
  return badge('warning', value);
}

export function freshnessBadge(value: string | undefined): string {
  if (!value) return badge('unknown', 'UNKNOWN');
  const upper = value.toUpperCase();
  if (upper === 'CURRENT' || upper === 'FRESH') return badge('ok', value);
  if (upper === 'STALE') return badge('stale', 'STALE');
  if (upper === 'UNKNOWN') return badge('unknown', 'UNKNOWN');
  return badge('warning', value);
}

export const cockpitCss = `
.wt-cockpit-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,22rem),1fr));gap:1rem;margin-bottom:1.5rem}
.wt-badge{display:inline-block;padding:.15em .55em;border-radius:.35em;font-weight:700;font-size:.82rem;text-transform:uppercase;letter-spacing:.04em}
.wt-badge-ok{background:#d1f7e5;color:#0d5f3c}
.wt-badge-warning{background:#fff4e8;color:#7a4400}
.wt-badge-error{background:#fde8ea;color:#a12032}
.wt-badge-unknown{background:#e8ecf2;color:#455973}
.wt-badge-unavailable{background:#e8ecf2;color:#6b7c92}
.wt-badge-stale{background:#fff4e8;color:#7a4400}
.wt-kpi{text-align:center;padding:1.2rem .8rem}.wt-kpi strong{display:block;font-size:2rem;line-height:1.1}
.wt-kpi span{color:var(--wt-muted);font-size:.88rem}
.wt-section-nav{display:flex;gap:.6rem;flex-wrap:wrap;margin:1rem 0}
.wt-section-nav a{padding:.4rem .75rem;border-radius:.4rem;background:var(--wt-paper);border:1px solid var(--wt-line);text-decoration:none;font-size:.88rem;color:var(--wt-ink)}
.wt-section-nav a:hover{background:#e4eff8}
.wt-observed{color:var(--wt-muted);font-size:.82rem;margin-top:.5rem}
`;

export const cockpitCsp = `default-src 'none'; style-src ${consoleStyleHash} 'unsafe-hashes'; img-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'self'`;

export function renderCockpitShell(inventory: CockpitInventory | null): string {
  const inv = inventory;
  const unavailable = !inv;

  const alignmentSection = unavailable
    ? `<div class="wt-card"><h3>Alignement</h3><p>${badge('unavailable', 'UNAVAILABLE')} Inventaire non disponible</p></div>`
    : `<div class="wt-card"><h3>Alignement</h3>
      <p>Global : ${alignmentBadge(inv.alignment?.global)}</p>
      <p>GitHub ↔ S1 : ${alignmentBadge(inv.alignment?.githubVsS1)}</p>
      <p>Runtime : ${alignmentBadge(inv.alignment?.runtime)}</p>
      <p>Documentation : ${alignmentBadge(inv.alignment?.documentation)}</p>
      <p>Documentation drift : ${inv.documentation?.drift === true ? badge('error', 'DRIFT') : inv.documentation?.drift === false ? badge('ok', 'NO DRIFT') : badge('unknown', 'UNKNOWN')}</p>
    </div>`;

  const kpiSection = unavailable
    ? `<div class="wt-cockpit-grid">
      <div class="wt-card wt-kpi"><strong>—</strong><span>Sessions</span></div>
      <div class="wt-card wt-kpi"><strong>—</strong><span>Tasks</span></div>
      <div class="wt-card wt-kpi"><strong>—</strong><span>Locks</span></div>
      <div class="wt-card wt-kpi"><strong>—</strong><span>State version</span></div>
    </div>`
    : `<div class="wt-cockpit-grid">
      <div class="wt-card wt-kpi"><strong>${display(inv.sessions?.active ?? '—')}</strong><span>Sessions actives</span></div>
      <div class="wt-card wt-kpi"><strong>${display(inv.tasks?.total ?? '—')}</strong><span>Tasks</span></div>
      <div class="wt-card wt-kpi"><strong>${display(inv.locks?.active ?? '—')}</strong><span>Locks actifs</span></div>
      <div class="wt-card wt-kpi"><strong>${display(inv.stateVersion ?? '—')}</strong><span>State version</span></div>
    </div>`;

  const programSection = unavailable
    ? `<div class="wt-card"><h3>Programme</h3><p>${badge('unavailable', 'UNAVAILABLE')}</p></div>`
    : `<div class="wt-card"><h3>Programme</h3>
      <p>Total blueprints : <strong>${display(inv.program?.total ?? '—')}</strong></p>
      <p>DONE : <strong>${display(inv.program?.done ?? '—')}</strong></p>
      <p>READY : <strong>${display(inv.program?.ready ?? '—')}</strong></p>
      <p>BLOCKED : <strong>${display(inv.program?.blocked ?? '—')}</strong></p>
    </div>`;

  const nextActionSection = unavailable
    ? ''
    : `<div class="wt-card"><h3>Next action</h3><p>${display(inv.nextAction ?? 'aucune')}</p></div>`;

  const healthSection = unavailable
    ? `<div class="wt-card"><h3>Health</h3><p>${badge('unavailable', 'UNAVAILABLE')}</p></div>`
    : `<div class="wt-card"><h3>Health</h3>
      <p>Status : ${inv.health?.status === 'healthy' ? badge('ok', 'HEALTHY') : badge('warning', inv.health?.status ?? 'UNKNOWN')}</p>
    </div>`;

  const clientsSection = unavailable || !inv.clients?.length
    ? `<div class="wt-card"><h3>Clients connectés</h3><p>${unavailable ? badge('unavailable', 'UNAVAILABLE') : 'Aucun client observé.'}</p></div>`
    : `<div class="wt-card"><h3>Clients connectés (${inv.clients.length})</h3>
      <div class="wt-table"><table><thead><tr><th>Client</th><th>Présence</th><th>Dernier contact</th><th>Attestation outils</th></tr></thead><tbody>
      ${inv.clients.slice(0, 20).map(c => `<tr><td>${display(c.clientId)}</td><td>${display(c.presence)}</td><td>${display(c.lastSeen)}</td><td>${display(c.toolSurfaceAttestation)}</td></tr>`).join('')}
      </tbody></table></div>
    </div>`;

  const observedAt = unavailable
    ? ''
    : `<p class="wt-observed">Observé le ${display(inv.generatedAt)} — fraîcheur : ${freshnessBadge(inv.freshness)}</p>`;

  return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  ${viewportTag}
  <title>MCP WealthTech — Super Admin Cockpit</title>
  ${consoleStyleTag}
  <style>${cockpitCss}${explorerCss}${iamCockpitCss}${infraCockpitCss}${programExplorerCss}${toolInspectorCss}${prCiCss}${projectRealityCss}${deploymentsCss}</style>
  <meta http-equiv="Content-Security-Policy" content="${cockpitCsp}">
</head>
<body>
  ${consoleNav()}
  <main class="wt-main">
    <h1>Super Admin Cockpit</h1>
    <p class="wt-copy">Centre de commande gouverné — projection en lecture seule des autorités et états MCP.</p>

    <nav class="wt-section-nav" aria-label="Sections cockpit">
      <a href="#alignment">Alignement</a>
      <a href="#kpi">KPI</a>
      <a href="#program">Programme</a>
      <a href="#health">Health</a>
      <a href="#sessions">Sessions</a>
      <a href="#tasks">Tâches</a>
      <a href="#locks">Locks</a>
      <a href="#capabilities">Capabilities</a>
      <a href="#tool-inspector">Tool Catalogue</a>
      <a href="#iam">IAM &amp; OAuth</a>
      <a href="#infra">Infrastructure</a>
      <a href="#pr-ci">PR &amp; CI</a>
      <a href="#project-reality">Projet</a>
      <a href="#deployments">Déploiements</a>
      <a href="#governance-center">Gouvernance</a>
      <a href="#observability">Observabilité</a>
      <a href="#action-pipeline">Pipeline</a>
      <a href="#tracing">Tracing</a>
      <a href="#clients">Clients</a>
      <a href="/dashboard">Dashboard classique</a>
    </nav>

    <section id="alignment">
      <h2>Alignement et état documentaire</h2>
      <div class="wt-cockpit-grid">
        ${alignmentSection}
        ${healthSection}
        ${nextActionSection}
      </div>
    </section>

    <section id="kpi">
      <h2>Indicateurs clés</h2>
      ${kpiSection}
    </section>

    <section id="program">
      <h2>Programme et gouvernance</h2>
      <div class="wt-cockpit-grid">
        ${programSection}
      </div>
      ${renderProgramExplorer(loadProgramSummary())}
    </section>

    <section id="sessions">
      <h2>Sessions gouvernées</h2>
      ${unavailable ? `<div class="wt-card">${badge('unavailable', 'UNAVAILABLE')}</div>` : renderSessionsExplorer(inv.sessionEntries)}
    </section>

    <section id="tasks">
      <h2>File de travail gouvernée</h2>
      ${unavailable ? `<div class="wt-card">${badge('unavailable', 'UNAVAILABLE')}</div>` : renderTasksExplorer({ tasks: inv.taskEntries, currentTask: inv.currentTask, firstExecutableTask: inv.firstExecutableTask, nextWork: inv.nextWork })}
    </section>

    <section id="locks">
      <h2>Governed Locks</h2>
      ${unavailable ? `<div class="wt-card">${badge('unavailable', 'UNAVAILABLE')}</div>` : renderLocksExplorer(inv.lockEntries)}
    </section>

    <section id="capabilities">
      <h2>Governed Capability Groups</h2>
      ${unavailable || !inv.capabilityGroups?.length
        ? `<div class="wt-card">${unavailable ? badge('unavailable', 'UNAVAILABLE') : 'Aucun groupe de capacités enregistré.'}</div>`
        : (() => {
          const totalTools = inv.capabilityGroups!.reduce((s, g) => s + (g.toolCount ?? 0), 0);
          const uncatGroup = inv.capabilityGroups!.find(g => g.id === 'uncategorized');
          const uncatCount = uncatGroup?.toolCount ?? 0;
          const coverageStatus = uncatCount === 0 ? badge('ok', '100% CATEGORIZED') : badge('warning', `${uncatCount} UNCATEGORIZED`);
          return `<div class="wt-cockpit-grid" style="margin-bottom:1rem">
            <div class="wt-card wt-kpi"><strong>${inv.capabilityGroups!.length}</strong><span>Groupes</span></div>
            <div class="wt-card wt-kpi"><strong>${totalTools}</strong><span>Outils enregistrés</span></div>
            <div class="wt-card wt-kpi"><strong>${coverageStatus}</strong><span>Couverture GGCC</span></div>
          </div>
          <div class="wt-card"><div class="wt-table"><table><thead><tr><th>Groupe</th><th>Scope</th><th>Outils</th></tr></thead><tbody>
          ${inv.capabilityGroups!.map(g => `<tr><td>${display(g.title ?? g.id)}</td><td>${display(g.scope)}</td><td>${display(g.toolCount)}</td></tr>`).join('')}
          </tbody></table></div></div>`;
        })()}
    </section>

    <section id="tool-inspector">
      <h2>Tool Catalogue / Inspector</h2>
      ${renderToolInspector(buildToolInspectorData())}
    </section>

    ${unavailable ? '' : renderIamCockpit(inv.iam ?? null)}

    ${unavailable ? '' : renderInfraCockpit(inv.infra ?? null)}

    ${renderPrCiCenter(unavailable ? null : inv.prCi ?? null)}

    ${renderProjectReality(unavailable ? null : inv.projectReality ?? null)}

    ${renderDeploymentsCenter(unavailable ? null : inv.deployments ?? null)}

    ${renderGovernanceCenterPanel(inv?.governanceCenter ?? {
      observedAt: inv?.generatedAt ?? new Date().toISOString(),
      principal: null,
      oauthStates: [],
      capabilityReality: [],
      writeScopeEnforcement: 'off',
      activeSessions: inv?.sessions?.active ?? 0,
      activeLocks: inv?.locks?.active ?? 0,
      pendingTasks: inv?.tasks?.total ?? 0
    })}

    ${renderObservabilityPanel(inv?.observability ?? {
      observedAt: inv?.generatedAt ?? new Date().toISOString(),
      metrics: [],
      forecasts: [],
      alerts: []
    })}

    ${renderActionPipelinePanel(inv?.actionPipeline ?? {
      observedAt: inv?.generatedAt ?? new Date().toISOString(),
      actions: [],
      stats: { total: 0, pending: 0, executing: 0, completed: 0, failed: 0, rejected: 0 }
    })}

    <section id="tracing">
      <h2>Trace Evidence</h2>
      ${unavailable || !inv.traceEvidence
        ? `<div class="wt-card">${unavailable ? badge('unavailable', 'UNAVAILABLE') : badge('unknown', 'UNKNOWN')}</div>`
        : `<div class="wt-card">
        <div class="wt-kpi-row">
          <div class="wt-kpi"><span class="wt-kpi-value">${display(inv.traceEvidence.coverage?.present ?? 0)}/${display(inv.traceEvidence.coverage?.total ?? 0)}</span><span class="wt-kpi-label">Present</span></div>
          <div class="wt-kpi"><span class="wt-kpi-value">${display(inv.traceEvidence.coverage?.correlatable ?? 0)}</span><span class="wt-kpi-label">Correlatable</span></div>
          <div class="wt-kpi"><span class="wt-kpi-value">${display(inv.traceEvidence.coverage?.absent ?? 0)}</span><span class="wt-kpi-label">Gaps</span></div>
        </div></div>
        ${inv.traceEvidence.gaps?.length ? `<div class="wt-card"><div class="wt-table"><table><thead><tr><th>ID</th><th>Severity</th><th>Description</th><th>Mitigation</th></tr></thead><tbody>
        ${inv.traceEvidence.gaps.map(g => `<tr><td>${display(g.id)}</td><td>${badge(g.severity === 'high' ? 'error' : g.severity === 'medium' ? 'warning' : 'ok', g.severity ?? 'unknown')}</td><td>${display(g.description)}</td><td>${display(g.existingMitigation ?? 'None')}</td></tr>`).join('')}
        </tbody></table></div></div>` : ''}`}
    </section>

    <section id="clients">
      <h2>Clients et agents</h2>
      ${clientsSection}
    </section>

    ${observedAt}
  </main>
</body>
</html>`;
}
