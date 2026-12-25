import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { renderActionPipelinePanel, type ActionPipelineData } from '../src/web/cockpitActionPipeline.js';

describe('Cockpit Action Pipeline', () => {
  it('renders null as unavailable', () => {
    const html = renderActionPipelinePanel(null);
    assert.ok(html.includes('action-pipeline'));
    assert.ok(html.includes('non disponibles'));
    assert.ok(!html.includes('undefined'));
  });

  it('renders empty actions', () => {
    const data: ActionPipelineData = {
      observedAt: '2026-12-25T10:00:00Z',
      actions: [],
      stats: { total: 0, pending: 0, executing: 0, completed: 0, failed: 0, rejected: 0 },
    };
    const html = renderActionPipelinePanel(data);
    assert.ok(html.includes('action-pipeline'));
    assert.ok(html.includes('Aucune action'));
    assert.ok(!html.includes('undefined'));
  });

  it('renders actions with stats', () => {
    const data: ActionPipelineData = {
      observedAt: '2026-12-25T10:00:00Z',
      actions: [
        {
          id: 'ACT-001',
          type: 'DEPLOY',
          status: 'executing',
          target: 'main@abc123',
          requestedBy: 'test-agent',
          requestedAt: '2026-12-25T09:50:00Z',
        },
        {
          id: 'ACT-002',
          type: 'MERGE',
          status: 'completed',
          target: 'PR #100',
          requestedBy: 'test-agent',
          requestedAt: '2026-12-25T09:45:00Z',
        },
      ],
      stats: { total: 5, pending: 1, executing: 1, completed: 2, failed: 1, rejected: 0 },
    };
    const html = renderActionPipelinePanel(data);
    assert.ok(html.includes('ACT-001'));
    assert.ok(html.includes('DEPLOY'));
    assert.ok(html.includes('5'));
    assert.ok(!html.includes('undefined'));
  });

  it('escapes HTML in action fields', () => {
    const data: ActionPipelineData = {
      observedAt: '2026-12-25T10:00:00Z',
      actions: [{
        id: '<script>alert(1)</script>',
        type: 'XSS',
        status: 'pending',
        target: '&target',
        requestedBy: '"attacker"',
        requestedAt: '2026-12-25T10:00:00Z',
      }],
      stats: { total: 1, pending: 1, executing: 0, completed: 0, failed: 0, rejected: 0 },
    };
    const html = renderActionPipelinePanel(data);
    assert.ok(!html.includes('<script>'));
    assert.ok(html.includes('&lt;script&gt;'));
  });
});
