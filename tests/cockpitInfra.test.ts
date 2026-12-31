import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { renderInfraCockpit, infraCockpitCss, type InfraInventory } from '../src/web/cockpitInfra.js';

describe('cockpitInfra', () => {
  it('renders UNAVAILABLE when null', () => {
    const html = renderInfraCockpit(null);
    assert.ok(html.includes('UNAVAILABLE'));
    assert.ok(html.includes('id="infra"'));
  });

  it('renders hosts with capacity data', () => {
    const inv: InfraInventory = {
      observedAt: '2026-12-25T00:00:00Z',
      hosts: [{
        host: 's1',
        status: 'OK',
        capacity: [
          { host: 's1', target: 'ROOT', kind: 'BYTES', status: 'OK', usedBytes: 50_000_000_000, totalBytes: 100_000_000_000, usedPercent: 50.0 },
          { host: 's1', target: 'DOCKER_STORAGE', kind: 'BYTES', status: 'UNVERIFIED', reason: 'PROBE_UNAVAILABLE' }
        ],
        dockerContainers: [
          { name: 'mcp-bridge', imageId: 'sha256:abc123', status: 'running' }
        ],
        aliases: [{ target: 'RELAY_STORAGE', sameAs: 'ROOT' }]
      }]
    };
    const html = renderInfraCockpit(inv);
    assert.ok(html.includes('s1'));
    assert.ok(html.includes('wt-badge-ok'));
    assert.ok(html.includes('50.0%'));
    assert.ok(html.includes('PROBE_UNAVAILABLE'));
    assert.ok(html.includes('mcp-bridge'));
    assert.ok(html.includes('RELAY_STORAGE'));
  });

  it('renders high usage with error badge', () => {
    const inv: InfraInventory = {
      hosts: [{
        host: 's1',
        status: 'OK',
        capacity: [
          { target: 'ROOT', kind: 'BYTES', status: 'OK', usedPercent: 95.3 }
        ]
      }]
    };
    const html = renderInfraCockpit(inv);
    assert.ok(html.includes('wt-badge-error'));
    assert.ok(html.includes('95.3%'));
  });

  it('renders warning usage 75-90%', () => {
    const inv: InfraInventory = {
      hosts: [{
        host: 's1',
        status: 'OK',
        capacity: [
          { target: 'ROOT', kind: 'BYTES', status: 'OK', usedPercent: 82.0 }
        ]
      }]
    };
    const html = renderInfraCockpit(inv);
    assert.ok(html.includes('wt-badge-warning'));
  });

  it('renders empty hosts', () => {
    const inv: InfraInventory = { hosts: [] };
    const html = renderInfraCockpit(inv);
    assert.ok(html.includes('No hosts observed'));
  });

  it('escapes XSS in host names', () => {
    const inv: InfraInventory = {
      hosts: [{ host: '<script>alert(1)</script>', status: 'OK' }]
    };
    const html = renderInfraCockpit(inv);
    assert.ok(!html.includes('<script>alert(1)</script>'));
    assert.ok(html.includes('&lt;script&gt;'));
  });

  it('exports CSS', () => {
    assert.ok(infraCockpitCss.includes('#infra'));
  });
});
