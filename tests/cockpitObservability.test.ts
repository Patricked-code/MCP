import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  collectResourceMetrics,
  projectResourceExhaustion,
  deriveAlerts,
  renderObservabilityPanel
} from '../src/web/cockpitObservability.js';

describe('cockpitObservability', () => {
  it('collects metrics with correct statuses', () => {
    const metrics = collectResourceMetrics(
      80e9, 100e9,
      7e9, 8e9,
      50,
      30
    );
    assert.equal(metrics.length, 4);
    assert.equal(metrics[0].name, 'disk_usage_percent');
    assert.equal(metrics[0].status, 'OK');
    assert.equal(metrics[1].name, 'memory_usage_percent');
    assert.equal(metrics[1].status, 'WARNING');
  });

  it('reports CRITICAL when usage >= 95%', () => {
    const metrics = collectResourceMetrics(
      96e9, 100e9,
      96e9, 100e9,
      96,
      96
    );
    assert.equal(metrics[0].status, 'CRITICAL');
    assert.equal(metrics[1].status, 'CRITICAL');
    assert.equal(metrics[2].status, 'CRITICAL');
    assert.equal(metrics[3].status, 'CRITICAL');
  });

  it('projects resource exhaustion', () => {
    const forecast = projectResourceExhaustion(80, 2, 'disk_usage_percent');
    assert.equal(forecast.metric, 'disk_usage_percent');
    assert.equal(forecast.currentUsage, 80);
    assert.equal(forecast.projectedExhaustionDays, 10);
    assert.equal(forecast.confidence, 'MEDIUM');
  });

  it('reports null exhaustion for stable usage', () => {
    const forecast = projectResourceExhaustion(50, 0, 'disk_usage_percent');
    assert.equal(forecast.projectedExhaustionDays, null);
    assert.equal(forecast.confidence, 'LOW');
  });

  it('derives alerts from critical/warning metrics', () => {
    const metrics = collectResourceMetrics(
      96e9, 100e9,
      91e9, 100e9,
      50,
      30
    );
    const alerts = deriveAlerts(metrics);
    assert.ok(alerts.length >= 1);
    assert.ok(alerts.some(a => a.startsWith('CRITICAL')));
  });

  it('renders HTML panel without XSS', () => {
    const html = renderObservabilityPanel({
      observedAt: '2026-12-25T06:00:00Z',
      metrics: collectResourceMetrics(50e9, 100e9, 4e9, 8e9, 30, 20),
      forecasts: [projectResourceExhaustion(50, 1, 'disk_usage_percent')],
      alerts: []
    });
    assert.ok(html.includes('<section id="observability">'));
    assert.ok(html.includes('Resource Observability'));
    assert.ok(!html.includes('<script>'));
  });
});
