import { escapeHtml, display } from './escapeHtml.js';
import { badge, alignmentBadge, type HonestState } from './cockpitShell.js';

export type SessionEntry = {
  sessionId?: string;
  state?: string;
  agentId?: string;
  clientId?: string;
  openedAt?: string;
  lastHeartbeat?: string;
  stateVersion?: number;
};

export type TaskEntry = {
  taskId?: string;
  status?: string;
  title?: string;
  description?: string;
  assignee?: string;
  createdAt?: string;
  updatedAt?: string;
  priority?: string;
};

export type LockEntry = {
  lockId?: string;
  resource?: string;
  holder?: string;
  acquiredAt?: string;
  expiresAt?: string;
  state?: string;
};

export type NextWorkProjection = {
  mode?: string;
  selectionMode?: string;
  governedSessionId?: string | null;
  authoritative?: boolean;
  claimsAutomatically?: boolean;
  createsRuntimeTask?: boolean;
};

export type ExplorerData = {
  sessions?: SessionEntry[];
  tasks?: TaskEntry[];
  locks?: LockEntry[];
  nextWork?: NextWorkProjection;
  currentTask?: { taskId?: string; status?: string; title?: string } | null;
  firstExecutableTask?: { taskId?: string; status?: string; title?: string } | null;
  program?: {
    done?: number;
    ready?: number;
    blocked?: number;
    deferred?: number;
    conditional?: number;
    total?: number;
  };
};

function sessionStateBadge(state: string | undefined): string {
  if (!state) return badge('unknown', 'UNKNOWN');
  const upper = state.toUpperCase();
  if (upper === 'ACTIVE' || upper === 'OPEN') return badge('ok', state);
  if (upper === 'PAUSED') return badge('warning', state);
  if (upper === 'CLOSED' || upper === 'EXPIRED') return badge('stale', state);
  return badge('unknown', state);
}

function taskStatusBadge(status: string | undefined): string {
  if (!status) return badge('unknown', 'UNKNOWN');
  const upper = status.toUpperCase();
  if (upper === 'DONE' || upper === 'COMPLETED') return badge('ok', status);
  if (upper === 'IN_PROGRESS' || upper === 'CLAIMED') return badge('warning', status);
  if (upper === 'BLOCKED' || upper === 'FAILED') return badge('error', status);
  if (upper === 'PENDING' || upper === 'READY') return badge('stale', status);
  return badge('unknown', status);
}

function lockStateBadge(state: string | undefined): string {
  if (!state) return badge('unknown', 'UNKNOWN');
  const upper = state.toUpperCase();
  if (upper === 'ACTIVE' || upper === 'HELD') return badge('warning', state);
  if (upper === 'RELEASED' || upper === 'EXPIRED') return badge('stale', state);
  return badge('unknown', state);
}

export function renderSessionsExplorer(sessions: SessionEntry[] | undefined): string {
  if (!sessions || sessions.length === 0) {
    return `<div class="wt-card"><h3>Sessions gouvernées</h3><p>Aucune session enregistrée.</p></div>`;
  }
  const active = sessions.filter(s => s.state && ['active', 'open', 'paused'].includes(s.state.toLowerCase()));
  const closed = sessions.filter(s => !s.state || !['active', 'open', 'paused'].includes(s.state.toLowerCase()));
  const rows = (list: SessionEntry[]) => list.slice(0, 25).map(s => `<tr>
    <td>${display(s.sessionId, '—')}</td>
    <td>${sessionStateBadge(s.state)}</td>
    <td>${display(s.agentId ?? s.clientId, '—')}</td>
    <td>${display(s.lastHeartbeat ?? s.openedAt, '—')}</td>
  </tr>`).join('');

  return `<div class="wt-card"><h3>Sessions gouvernées (${sessions.length})</h3>
    <p>${active.length} active(s) / paused — ${closed.length} closed / expired</p>
    ${active.length > 0 ? `<div class="wt-table"><table><thead><tr><th>Session</th><th>État</th><th>Agent</th><th>Dernière activité</th></tr></thead><tbody>${rows(active)}</tbody></table></div>` : ''}
    ${closed.length > 0 ? `<details><summary>${closed.length} sessions terminées</summary><div class="wt-table"><table><thead><tr><th>Session</th><th>État</th><th>Agent</th><th>Dernière activité</th></tr></thead><tbody>${rows(closed)}</tbody></table></div></details>` : ''}
  </div>`;
}

export function renderTasksExplorer(data: ExplorerData): string {
  const tasks = data.tasks;
  const currentTask = data.currentTask;
  const firstExec = data.firstExecutableTask;
  const nextWork = data.nextWork;

  const currentSection = currentTask
    ? `<div class="wt-explorer-highlight wt-explorer-task"><h4>Tâche courante (runtime)</h4>
        <p><strong>${display(currentTask.taskId)}</strong> — ${taskStatusBadge(currentTask.status)}</p>
        <p>${display(currentTask.title, 'sans titre')}</p></div>`
    : `<div class="wt-explorer-highlight wt-explorer-task"><h4>Tâche courante (runtime)</h4><p>Aucune tâche en cours.</p></div>`;

  const nextExecSection = firstExec
    ? `<div class="wt-explorer-highlight wt-explorer-nextwork"><h4>Prochaine tâche exécutable (nextWork)</h4>
        <p><strong>${display(firstExec.taskId)}</strong> — ${taskStatusBadge(firstExec.status)}</p>
        <p>${display(firstExec.title, 'sans titre')}</p></div>`
    : `<div class="wt-explorer-highlight wt-explorer-nextwork"><h4>Prochaine tâche exécutable (nextWork)</h4><p>Aucune tâche disponible.</p></div>`;

  const nextWorkMode = nextWork
    ? `<div class="wt-explorer-highlight wt-explorer-projection"><h4>Projection nextWork</h4>
        <p>Mode : ${display(nextWork.selectionMode ?? nextWork.mode)}</p>
        <p>Authoritative : ${nextWork.authoritative ? badge('ok', 'OUI') : badge('warning', 'NON')}</p>
        <p>Claims auto : ${nextWork.claimsAutomatically ? badge('warning', 'OUI') : badge('ok', 'NON')}</p>
        <p>Creates runtime task : ${nextWork.createsRuntimeTask ? badge('warning', 'OUI') : badge('ok', 'NON')}</p></div>`
    : '';

  if (!tasks || tasks.length === 0) {
    return `<div class="wt-card"><h3>File de travail gouvernée</h3>
      ${currentSection}${nextExecSection}${nextWorkMode}
      <p>Aucune tâche dans la file.</p></div>`;
  }

  const byStatus: Record<string, number> = {};
  for (const t of tasks) {
    const s = t.status ?? 'UNKNOWN';
    byStatus[s] = (byStatus[s] ?? 0) + 1;
  }

  const statusSummary = Object.entries(byStatus)
    .map(([s, n]) => `${taskStatusBadge(s)} ${n}`)
    .join(' · ');

  const rows = tasks.slice(0, 30).map(t => `<tr>
    <td>${display(t.taskId, '—')}</td>
    <td>${taskStatusBadge(t.status)}</td>
    <td>${display(t.title ?? t.description, '—')}</td>
    <td>${display(t.assignee, '—')}</td>
  </tr>`).join('');

  return `<div class="wt-card"><h3>File de travail gouvernée (${tasks.length} tâches)</h3>
    ${currentSection}${nextExecSection}${nextWorkMode}
    <p>${statusSummary}</p>
    <div class="wt-table"><table><thead><tr><th>Task</th><th>Status</th><th>Titre</th><th>Assignee</th></tr></thead><tbody>${rows}</tbody></table></div>
    ${tasks.length > 30 ? `<p class="wt-observed">${tasks.length - 30} tâches supplémentaires non affichées.</p>` : ''}
  </div>`;
}

export function renderLocksExplorer(locks: LockEntry[] | undefined): string {
  if (!locks || locks.length === 0) {
    return `<div class="wt-card"><h3>Governed Locks</h3><p>Aucun lock actif.</p></div>`;
  }
  const rows = locks.slice(0, 20).map(l => `<tr>
    <td>${display(l.lockId, '—')}</td>
    <td>${display(l.resource, '—')}</td>
    <td>${display(l.holder, '—')}</td>
    <td>${lockStateBadge(l.state)}</td>
    <td>${display(l.acquiredAt, '—')}</td>
  </tr>`).join('');

  return `<div class="wt-card"><h3>Governed Locks (${locks.length})</h3>
    <div class="wt-table"><table><thead><tr><th>Lock</th><th>Resource</th><th>Holder</th><th>État</th><th>Acquis le</th></tr></thead><tbody>${rows}</tbody></table></div>
  </div>`;
}

export const explorerCss = `
.wt-explorer-highlight{padding:.8rem;border-radius:.4rem;margin:.5rem 0;border-left:3px solid var(--wt-line)}
.wt-explorer-task{border-left-color:#0d5f3c;background:#f5faf7}
.wt-explorer-nextwork{border-left-color:#7a4400;background:#fffcf5}
.wt-explorer-projection{border-left-color:#455973;background:#f5f7fa}
details{margin:.5rem 0}details summary{cursor:pointer;color:var(--wt-muted);font-size:.88rem}
`;
