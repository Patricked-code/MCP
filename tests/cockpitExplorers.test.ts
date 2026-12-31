import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { renderSessionsExplorer, renderTasksExplorer, renderLocksExplorer, type SessionEntry, type TaskEntry, type LockEntry, type ExplorerData } from '../src/web/cockpitExplorers.js';

describe('cockpitExplorers', () => {
  describe('renderSessionsExplorer', () => {
    it('renders empty state when no sessions', () => {
      const html = renderSessionsExplorer([]);
      assert.ok(html.includes('Aucune session enregistrée'));
    });

    it('renders empty state when undefined', () => {
      const html = renderSessionsExplorer(undefined);
      assert.ok(html.includes('Aucune session enregistrée'));
    });

    it('renders active sessions with badges', () => {
      const sessions: SessionEntry[] = [
        { sessionId: 'GS-001', state: 'active', agentId: 'claude-test', lastHeartbeat: '2026-12-24T10:00:00Z' },
        { sessionId: 'GS-002', state: 'closed', agentId: 'chatgpt', lastHeartbeat: '2026-12-23T10:00:00Z' }
      ];
      const html = renderSessionsExplorer(sessions);
      assert.ok(html.includes('GS-001'));
      assert.ok(html.includes('claude-test'));
      assert.ok(html.includes('wt-badge-ok'), 'Active session should have ok badge');
      assert.ok(html.includes('sessions terminées'), 'Should have closed sessions in details');
      assert.ok(html.includes('Sessions gouvernées (2)'));
    });

    it('escapes HTML in session data', () => {
      const sessions: SessionEntry[] = [
        { sessionId: '<script>alert(1)</script>', state: 'active', agentId: 'test' }
      ];
      const html = renderSessionsExplorer(sessions);
      assert.ok(!html.includes('<script>'));
      assert.ok(html.includes('&lt;script&gt;'));
    });
  });

  describe('renderTasksExplorer', () => {
    it('renders empty task queue', () => {
      const data: ExplorerData = { tasks: [] };
      const html = renderTasksExplorer(data);
      assert.ok(html.includes('Aucune tâche dans la file'));
    });

    it('renders current task and next executable', () => {
      const data: ExplorerData = {
        tasks: [{ taskId: 'TASK-001', status: 'DONE', title: 'Test task' }],
        currentTask: { taskId: 'TASK-002', status: 'IN_PROGRESS', title: 'Current work' },
        firstExecutableTask: { taskId: 'TASK-003', status: 'PENDING', title: 'Next work' }
      };
      const html = renderTasksExplorer(data);
      assert.ok(html.includes('TASK-002'), 'Should show current task');
      assert.ok(html.includes('Current work'));
      assert.ok(html.includes('TASK-003'), 'Should show next executable');
      assert.ok(html.includes('Next work'));
      assert.ok(html.includes('Tâche courante (runtime)'));
      assert.ok(html.includes('Prochaine tâche exécutable (nextWork)'));
    });

    it('renders nextWork projection metadata', () => {
      const data: ExplorerData = {
        tasks: [],
        nextWork: {
          mode: 'PROGRAM_AUTO_CONTINUE',
          selectionMode: 'FIRST_COLLISION_FREE_IN_PROGRAM_ORDER',
          authoritative: false,
          claimsAutomatically: false,
          createsRuntimeTask: false
        }
      };
      const html = renderTasksExplorer(data);
      assert.ok(html.includes('FIRST_COLLISION_FREE_IN_PROGRAM_ORDER'));
      assert.ok(html.includes('Projection nextWork'));
    });

    it('distinguishes task vs nextWork styles', () => {
      const data: ExplorerData = {
        tasks: [{ taskId: 'T-1', status: 'DONE' }],
        currentTask: { taskId: 'T-1', status: 'IN_PROGRESS' },
        firstExecutableTask: { taskId: 'T-2', status: 'PENDING' }
      };
      const html = renderTasksExplorer(data);
      assert.ok(html.includes('wt-explorer-task'), 'Should have task-specific style');
      assert.ok(html.includes('wt-explorer-nextwork'), 'Should have nextwork-specific style');
    });

    it('shows task status badges', () => {
      const data: ExplorerData = {
        tasks: [
          { taskId: 'T-1', status: 'DONE' },
          { taskId: 'T-2', status: 'BLOCKED' },
          { taskId: 'T-3', status: 'IN_PROGRESS' }
        ]
      };
      const html = renderTasksExplorer(data);
      assert.ok(html.includes('wt-badge-ok'), 'DONE should be ok');
      assert.ok(html.includes('wt-badge-error'), 'BLOCKED should be error');
      assert.ok(html.includes('wt-badge-warning'), 'IN_PROGRESS should be warning');
    });
  });

  describe('renderLocksExplorer', () => {
    it('renders empty state when no locks', () => {
      const html = renderLocksExplorer([]);
      assert.ok(html.includes('Aucun lock actif'));
    });

    it('renders lock entries', () => {
      const locks: LockEntry[] = [
        { lockId: 'LOCK-1', resource: 'cockpit:program', holder: 'GS-001', state: 'ACTIVE', acquiredAt: '2026-12-24T10:00:00Z' }
      ];
      const html = renderLocksExplorer(locks);
      assert.ok(html.includes('LOCK-1'));
      assert.ok(html.includes('cockpit:program'));
      assert.ok(html.includes('GS-001'));
      assert.ok(html.includes('Governed Locks (1)'));
    });

    it('escapes HTML in lock data', () => {
      const locks: LockEntry[] = [
        { lockId: 'L-1', resource: '<img onerror=alert(1)>', holder: 'test', state: 'ACTIVE' }
      ];
      const html = renderLocksExplorer(locks);
      assert.ok(!html.includes('<img'));
      assert.ok(html.includes('&lt;img'));
    });
  });
});
