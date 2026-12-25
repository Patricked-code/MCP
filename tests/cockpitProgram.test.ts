import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { renderProgramExplorer, loadProgramSummary, programExplorerCss, type ProgramSummary } from '../src/web/cockpitProgram.js';

describe('cockpitProgram', () => {
  it('renders UNAVAILABLE when null', () => {
    const html = renderProgramExplorer(null);
    assert.ok(html.includes('UNAVAILABLE'));
  });

  it('renders summary KPIs and wave details', () => {
    const summary: ProgramSummary = {
      total: 3,
      done: 1,
      ready: 1,
      blocked: 1,
      deferred: 0,
      conditional: 0,
      blueprints: [
        { id: 'TB-01', title: 'First', state: 'DONE', waveId: 'W1' },
        { id: 'TB-02', title: 'Second', state: 'READY', waveId: 'W2', dependsOn: ['TB-01'], githubOnlyPossible: true },
        { id: 'TB-03', title: 'Third', state: 'BLOCKED', waveId: 'W2', runtimeRequired: true }
      ]
    };
    const html = renderProgramExplorer(summary);
    assert.ok(html.includes('3'));
    assert.ok(html.includes('33.3%'));
    assert.ok(html.includes('Wave W1'));
    assert.ok(html.includes('Wave W2'));
    assert.ok(html.includes('wt-badge-ok'));
    assert.ok(html.includes('wt-badge-error'));
    assert.ok(html.includes('SSH'));
    assert.ok(html.includes('GH'));
  });

  it('escapes XSS in blueprint titles', () => {
    const summary: ProgramSummary = {
      total: 1, done: 0, ready: 1, blocked: 0, deferred: 0, conditional: 0,
      blueprints: [{ id: 'XSS', title: '<img onerror=alert(1)>', state: 'READY', waveId: 'W1' }]
    };
    const html = renderProgramExplorer(summary);
    assert.ok(!html.includes('<img onerror'));
    assert.ok(html.includes('&lt;img'));
  });

  it('loads real program backlog', () => {
    const summary = loadProgramSummary();
    assert.ok(summary !== null);
    assert.ok(summary!.total > 0);
    assert.ok(summary!.blueprints.length > 0);
  });

  it('exports CSS', () => {
    assert.ok(programExplorerCss.includes('wt-program-wave'));
  });
});
