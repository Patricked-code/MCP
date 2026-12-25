import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  registerProbe,
  removeProbe,
  recordProbeResult,
  getProbeHistory,
  evaluateProbeHealth,
  getSyntheticMonitorSummary,
  listProbes,
  getProbe,
} from '../src/governance/syntheticMonitor.js';

describe('Synthetic Monitor', () => {
  it('registers and retrieves a probe', () => {
    registerProbe({
      id: 'test-probe-1',
      name: 'Test HTTP Probe',
      target: 'https://example.com/health',
      type: 'HTTP',
      intervalSeconds: 60,
      timeoutMs: 5000,
      expectedStatus: 200,
      enabled: true,
    });
    const probe = getProbe('test-probe-1');
    assert.ok(probe);
    assert.equal(probe.name, 'Test HTTP Probe');
    assert.equal(probe.type, 'HTTP');
  });

  it('lists probes', () => {
    const probes = listProbes();
    assert.ok(probes.length >= 1);
  });

  it('records probe results', () => {
    recordProbeResult({
      probeId: 'test-probe-1',
      timestamp: new Date().toISOString(),
      status: 'UP',
      responseTimeMs: 150,
      statusCode: 200,
    });
    recordProbeResult({
      probeId: 'test-probe-1',
      timestamp: new Date().toISOString(),
      status: 'UP',
      responseTimeMs: 200,
      statusCode: 200,
    });
    const history = getProbeHistory('test-probe-1');
    assert.equal(history.length, 2);
  });

  it('evaluates probe health as HEALTHY', () => {
    const health = evaluateProbeHealth('test-probe-1');
    assert.equal(health.status, 'HEALTHY');
    assert.equal(health.uptimePercent, 100);
  });

  it('evaluates probe health as DOWN when mostly failures', () => {
    registerProbe({
      id: 'test-probe-down',
      name: 'Failing probe',
      target: 'tcp://dead-host:9999',
      type: 'TCP',
      intervalSeconds: 30,
      timeoutMs: 3000,
      enabled: true,
    });
    for (let i = 0; i < 10; i++) {
      recordProbeResult({
        probeId: 'test-probe-down',
        timestamp: new Date().toISOString(),
        status: i < 2 ? 'UP' : 'DOWN',
        responseTimeMs: 3000,
        message: 'Connection refused',
      });
    }
    const health = evaluateProbeHealth('test-probe-down');
    assert.equal(health.status, 'DOWN');
    assert.ok(health.uptimePercent < 50);
  });

  it('returns UNKNOWN for unregistered probe', () => {
    const health = evaluateProbeHealth('nonexistent-probe');
    assert.equal(health.status, 'UNKNOWN');
  });

  it('provides monitor summary', () => {
    const summary = getSyntheticMonitorSummary();
    assert.ok(summary.observedAt);
    assert.ok(summary.totalProbes >= 2);
    assert.ok(summary.probes.length >= 2);
  });

  it('removes a probe', () => {
    const removed = removeProbe('test-probe-down');
    assert.equal(removed, true);
    assert.equal(getProbe('test-probe-down'), null);
  });

  it('returns false when removing nonexistent probe', () => {
    assert.equal(removeProbe('nonexistent'), false);
  });
});
