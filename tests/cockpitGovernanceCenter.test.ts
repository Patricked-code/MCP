import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { renderGovernanceCenterPanel, type GovernanceCenterData } from '../src/web/cockpitGovernanceCenter.js';

describe('Cockpit Governance Center', () => {
  const baseData: GovernanceCenterData = {
    observedAt: '2026-12-25T12:00:00Z',
    principal: {
      identity: 'admin@wealthtech.com',
      role: 'super_admin',
      authenticatedAt: '2026-12-25T10:00:00Z',
      sessionId: 'sess-123'
    },
    oauthStates: [{
      clientId: 'client-1',
      subject: 'admin',
      scope: 'mcp:read mcp:write',
      hasWriteScope: true,
      tokenIssuedAt: '2026-12-25T10:00:00Z',
      status: 'ACTIVE'
    }],
    capabilityReality: [{
      capability: 'ping',
      registered: true,
      liveAttested: true,
      denialReason: null
    }, {
      capability: 'mcp_deploy',
      registered: true,
      liveAttested: false,
      denialReason: 'NOT_AUTHORIZED'
    }],
    writeScopeEnforcement: 'shadow',
    activeSessions: 2,
    activeLocks: 1,
    pendingTasks: 3
  };

  it('renders governance center with all sections', () => {
    const html = renderGovernanceCenterPanel(baseData);
    assert.ok(html.includes('Governance Center'));
    assert.ok(html.includes('admin@wealthtech.com'));
    assert.ok(html.includes('super_admin'));
    assert.ok(html.includes('OAuth State'));
    assert.ok(html.includes('Capability Reality Matrix'));
  });

  it('shows principal details when authenticated', () => {
    const html = renderGovernanceCenterPanel(baseData);
    assert.ok(html.includes('sess-123'));
    assert.ok(html.includes('2026-12-25T10:00:00Z'));
  });

  it('shows no principal warning when null', () => {
    const data = { ...baseData, principal: null };
    const html = renderGovernanceCenterPanel(data);
    assert.ok(html.includes('No principal authenticated'));
  });

  it('renders OAuth state table', () => {
    const html = renderGovernanceCenterPanel(baseData);
    assert.ok(html.includes('client-1'));
    assert.ok(html.includes('mcp:read mcp:write'));
    assert.ok(html.includes('ACTIVE'));
  });

  it('renders capability denial reasons', () => {
    const html = renderGovernanceCenterPanel(baseData);
    assert.ok(html.includes('NOT_AUTHORIZED'));
  });

  it('shows write scope enforcement badge', () => {
    const html = renderGovernanceCenterPanel(baseData);
    assert.ok(html.includes('shadow'));
  });

  it('escapes HTML in identity fields', () => {
    const data = {
      ...baseData,
      principal: {
        identity: '<script>alert(1)</script>',
        role: 'admin',
        authenticatedAt: null,
        sessionId: null
      }
    };
    const html = renderGovernanceCenterPanel(data);
    assert.ok(!html.includes('<script>'));
    assert.ok(html.includes('&lt;script&gt;'));
  });

  it('renders runtime counters', () => {
    const html = renderGovernanceCenterPanel(baseData);
    assert.ok(html.includes('Sessions:'));
    assert.ok(html.includes('Locks:'));
    assert.ok(html.includes('Tasks:'));
  });
});
