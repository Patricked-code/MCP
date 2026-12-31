import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { renderProjectReality, type ProjectRealityInventory } from '../src/web/cockpitProjectReality.js';

describe('cockpitProjectReality', () => {
  it('renders UNAVAILABLE when null', () => {
    const html = renderProjectReality(null);
    assert.ok(html.includes('UNAVAILABLE'));
  });

  it('renders repository info', () => {
    const data: ProjectRealityInventory = {
      layers: [],
      repository: {
        name: 'Patricked-code/MCP',
        defaultBranch: 'main',
        headSha: 'abcdef123456',
        visibility: 'private',
        lastPush: '2026-12-25',
        workspaceClean: true
      }
    };
    const html = renderProjectReality(data);
    assert.ok(html.includes('Patricked-code/MCP'));
    assert.ok(html.includes('main'));
    assert.ok(html.includes('CLEAN'));
  });

  it('renders layers with status badges', () => {
    const data: ProjectRealityInventory = {
      layers: [
        { name: 'GitHub', kind: 'repository', value: 'main@abc', authority: 'GitHub', provenance: 'observed', status: 'ALIGNED' },
        { name: 'S1', kind: 'server', value: 'main@abc', authority: 'S1', provenance: 'observed', status: 'DRIFTED' }
      ]
    };
    const html = renderProjectReality(data);
    assert.ok(html.includes('GitHub'));
    assert.ok(html.includes('S1'));
    assert.ok(html.includes('ALIGNED'));
    assert.ok(html.includes('DRIFTED'));
  });

  it('escapes XSS in layer names', () => {
    const data: ProjectRealityInventory = {
      layers: [{ name: '<img onerror=alert(1)>', kind: 'server' }]
    };
    const html = renderProjectReality(data);
    assert.ok(!html.includes('<img onerror=alert(1)>'));
  });
});
