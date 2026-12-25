import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { renderDeploymentsCenter, type DeploymentInventory } from '../src/web/cockpitDeployments.js';

describe('cockpitDeployments', () => {
  it('renders UNAVAILABLE when null', () => {
    const html = renderDeploymentsCenter(null);
    assert.ok(html.includes('UNAVAILABLE'));
  });

  it('renders deployments with health badges', () => {
    const data: DeploymentInventory = {
      deployments: [
        { id: 'deploy-001', sourceSha: 'abc123def456', targetServer: 's1', runtimeState: 'ALIGNED', containerState: 'running', health: 'HEALTHY', deployedAt: '2026-12-25', rollbackAvailable: true }
      ],
      evidenceReceipts: []
    };
    const html = renderDeploymentsCenter(data);
    assert.ok(html.includes('deploy-001'));
    assert.ok(html.includes('abc123de'));
    assert.ok(html.includes('HEALTHY'));
    assert.ok(html.includes('OUI'));
  });

  it('renders evidence receipts', () => {
    const data: DeploymentInventory = {
      deployments: [],
      evidenceReceipts: [
        { id: 'ev-001', kind: 'CI', scope: 'main', value: 'success', observedAt: '2026-12-25', fresh: true },
        { id: 'ev-002', kind: 'deploy', scope: 'main', value: 'done', observedAt: '2026-12-20', fresh: false }
      ]
    };
    const html = renderDeploymentsCenter(data);
    assert.ok(html.includes('ev-001'));
    assert.ok(html.includes('FRAIS'));
    assert.ok(html.includes('STALE'));
  });

  it('escapes XSS in deployment IDs', () => {
    const data: DeploymentInventory = {
      deployments: [{ id: '<script>xss</script>', sourceSha: 'a', targetServer: 'x', health: 'ok', deployedAt: 'now' }],
      evidenceReceipts: []
    };
    const html = renderDeploymentsCenter(data);
    assert.ok(!html.includes('<script>xss</script>'));
  });

  it('renders degraded and unhealthy states', () => {
    const data: DeploymentInventory = {
      deployments: [
        { id: 'd1', health: 'DEGRADED', sourceSha: 'a', targetServer: 'x' },
        { id: 'd2', health: 'UNHEALTHY', sourceSha: 'b', targetServer: 'y' }
      ],
      evidenceReceipts: []
    };
    const html = renderDeploymentsCenter(data);
    assert.ok(html.includes('DEGRADED'));
    assert.ok(html.includes('UNHEALTHY'));
  });
});
