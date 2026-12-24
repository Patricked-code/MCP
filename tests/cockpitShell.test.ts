import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { escapeHtml, display } from '../src/web/escapeHtml.js';
import { renderCockpitShell, badge, alignmentBadge, freshnessBadge, type CockpitInventory } from '../src/web/cockpitShell.js';

describe('escapeHtml shared helper', () => {
  test('neutralises XSS payloads', () => {
    assert.equal(escapeHtml('<script>alert(1)</script>'), '&lt;script&gt;alert(1)&lt;/script&gt;');
    assert.equal(escapeHtml('"onmouseover="alert(1)"'), '&quot;onmouseover=&quot;alert(1)&quot;');
    assert.equal(escapeHtml("'onclick='alert(1)'"), '&#39;onclick=&#39;alert(1)&#39;');
    assert.equal(escapeHtml('a&b'), 'a&amp;b');
  });

  test('handles null, undefined, numbers', () => {
    assert.equal(escapeHtml(null), '');
    assert.equal(escapeHtml(undefined), '');
    assert.equal(escapeHtml(42), '42');
  });

  test('display uses fallback for falsy values', () => {
    assert.equal(display(null), 'non disponible');
    assert.equal(display(undefined, 'inconnu'), 'inconnu');
    assert.equal(display('valeur'), 'valeur');
  });
});

describe('honest-state badges', () => {
  test('badge renders correct CSS class', () => {
    assert.ok(badge('ok', 'ALIGNED').includes('wt-badge-ok'));
    assert.ok(badge('error', 'DRIFT').includes('wt-badge-error'));
    assert.ok(badge('unknown', 'UNKNOWN').includes('wt-badge-unknown'));
    assert.ok(badge('unavailable', 'UNAVAILABLE').includes('wt-badge-unavailable'));
    assert.ok(badge('stale', 'STALE').includes('wt-badge-stale'));
    assert.ok(badge('warning', 'PENDING').includes('wt-badge-warning'));
  });

  test('badge escapes label', () => {
    assert.ok(badge('ok', '<script>').includes('&lt;script&gt;'));
  });

  test('alignmentBadge maps values correctly', () => {
    assert.ok(alignmentBadge('FULLY_ALIGNED').includes('wt-badge-ok'));
    assert.ok(alignmentBadge('ALIGNED').includes('wt-badge-ok'));
    assert.ok(alignmentBadge('RUNTIME_DEPLOYMENT_PENDING').includes('wt-badge-warning'));
    assert.ok(alignmentBadge('DRIFTED').includes('wt-badge-error'));
    assert.ok(alignmentBadge(undefined).includes('wt-badge-unknown'));
    assert.ok(alignmentBadge('STALE').includes('wt-badge-stale'));
    assert.ok(alignmentBadge('UNAVAILABLE').includes('wt-badge-unavailable'));
  });

  test('freshnessBadge maps values correctly', () => {
    assert.ok(freshnessBadge('CURRENT').includes('wt-badge-ok'));
    assert.ok(freshnessBadge('STALE').includes('wt-badge-stale'));
    assert.ok(freshnessBadge(undefined).includes('wt-badge-unknown'));
  });
});

describe('cockpit shell rendering', () => {
  test('renders UNAVAILABLE when inventory is null', () => {
    const html = renderCockpitShell(null);
    assert.ok(html.includes('Super Admin Cockpit'));
    assert.ok(html.includes('UNAVAILABLE'));
    assert.ok(html.includes('wt-badge-unavailable'));
    assert.ok(!html.includes('undefined'));
    assert.ok(html.includes('Content-Security-Policy'));
  });

  test('renders inventory data with honest states', () => {
    const inv: CockpitInventory = {
      generatedAt: '2026-12-24T14:00:00Z',
      freshness: 'CURRENT',
      stateVersion: 1900,
      alignment: {
        global: 'RUNTIME_DEPLOYMENT_PENDING',
        githubVsS1: 'ALIGNED',
        runtime: 'DRIFTED',
        documentation: 'ALIGNED'
      },
      documentation: { drift: false },
      nextAction: 'rebuild_runtime_from_current_s1_head',
      sessions: { active: 2, total: 15 },
      tasks: { total: 5, byStatus: { PENDING: 3, COMPLETED: 2 } },
      locks: { active: 1 },
      program: { done: 36, ready: 20, blocked: 39, total: 107 },
      health: { status: 'healthy' },
      clients: [{ clientId: 'claude-code', presence: 'ACTIVE', lastSeen: '2026-12-24T14:00:00Z', toolSurfaceAttestation: 'ATTESTED' }]
    };
    const html = renderCockpitShell(inv);
    assert.ok(html.includes('1900'));
    assert.ok(html.includes('wt-badge-ok'));
    assert.ok(html.includes('DRIFTED'));
    assert.ok(html.includes('wt-badge-error'));
    assert.ok(html.includes('NO DRIFT'));
    assert.ok(html.includes('claude-code'));
    assert.ok(html.includes('rebuild_runtime_from_current_s1_head'));
    assert.ok(html.includes('107'));
  });

  test('renders doc drift badge as DRIFT when true', () => {
    const inv: CockpitInventory = {
      alignment: { documentation: 'ALIGNED' },
      documentation: { drift: true }
    };
    const html = renderCockpitShell(inv);
    assert.ok(html.includes('wt-badge-error'));
    assert.ok(html.includes('>DRIFT<'));
  });

  test('never renders tokens or secrets', () => {
    const inv: CockpitInventory = {
      generatedAt: '2026-12-24',
      freshness: 'CURRENT',
      stateVersion: 100
    };
    const html = renderCockpitShell(inv);
    assert.ok(!html.includes('MCP_AUTH'));
  });

  test('XSS in inventory data is neutralised', () => {
    const inv: CockpitInventory = {
      nextAction: '<img onerror=alert(1) src=x>',
      alignment: { global: '<script>alert(1)</script>' }
    };
    const html = renderCockpitShell(inv);
    assert.ok(!html.includes('<script>alert'));
    assert.ok(!html.includes('<img onerror'));
    assert.ok(html.includes('&lt;script&gt;'));
    assert.ok(html.includes('&lt;img'));
  });

  test('CSP meta tag is present and restrictive', () => {
    const html = renderCockpitShell(null);
    assert.ok(html.includes("default-src 'none'"));
    assert.ok(html.includes("frame-ancestors 'none'"));
    assert.ok(html.includes("base-uri 'self'"));
  });

  test('/dashboard link preserved', () => {
    const html = renderCockpitShell(null);
    assert.ok(html.includes('href="/dashboard"'));
  });
});
