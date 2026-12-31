import assert from 'node:assert/strict';
import test from 'node:test';
import type { CurrentStateInventory } from '../src/currentState/service.js';
import { projectCapabilityCoverage, projectCapabilityDiagnosis, projectCapabilityRelease, searchRegisteredCapabilities } from '../src/currentState/capabilityDiscovery.js';

const NOW = '2026-12-02T04:14:00Z';
const REV = 'a'.repeat(40);
const DIGEST = 'b'.repeat(64);
const CONTRACT = 'c'.repeat(64);
function fixture(): CurrentStateInventory {
  return {
    generatedAt: NOW,
    catalogue: { catalogueDigest: DIGEST, tools: [{ name: 'mcp_test', title: 'Test', description: 'literal [word]', surface: 'read', contractDigest: CONTRACT, inputSchema: {} }] },
    coordination: { session: null }, sessions: [], contradictions: [],
    liveState: { freshness: 'CURRENT', lastReconciledAt: NOW, stateVersion: 1, contradictions: [],
      github: { status: 'CURRENT', head: REV }, s1: { status: 'CURRENT', head: REV, originMain: REV, workingTreeClean: true },
      runtime: { status: 'CURRENT', revision: REV, health: 'healthy', containerStatus: 'running' },
      alignment: { global: 'FULLY_ALIGNED' }, capabilities: { status: 'CURRENT', catalogueDigest: DIGEST, contradictions: [] } }
  } as unknown as CurrentStateInventory;
}

test('search is literal and bounded', () => {
  const { catalogue } = fixture();
  assert.equal(searchRegisteredCapabilities(catalogue, '[word]', 0, 1).total, 1);
  assert.equal(searchRegisteredCapabilities(catalogue, '.*', 0, 1).total, 0);
  assert.throws(() => searchRegisteredCapabilities(catalogue, ' ', 0, 1));
  assert.throws(() => searchRegisteredCapabilities(catalogue, 'test', 0, 101));
});

test('coverage and diagnostic do not borrow other sessions or infer authorization', () => {
  const input = fixture();
  const foreign = { governedSessionId: 'other', clientToolSurfaceAttestation: { governedSessionId: 'other', observedAt: NOW,
    expiresAt: '2026-12-02T04:15:00Z', capabilities: [{ name: 'mcp_test', callability: 'CALLABLE' }] } };
  input.sessions = [foreign] as unknown as CurrentStateInventory['sessions'];
  assert.equal(projectCapabilityCoverage(input).client.status, 'UNKNOWN');
  const unknown = projectCapabilityDiagnosis(input, 'mcp_test');
  assert.equal(unknown.reality.callability.status, 'UNKNOWN');
  assert.equal(unknown.reality.authorized.status, 'UNKNOWN');
  assert.equal(unknown.reality.safeNow, false);
  const absent = projectCapabilityDiagnosis(input, 'missing');
  assert.equal(absent.reality.registered, false);
  assert.equal(absent.functionalAbsenceAttested, false);
});

test('release evidence fails closed for drift, stale, wrong digest and missing registration', () => {
  const input = fixture();
  assert.equal(projectCapabilityRelease(input, 'mcp_test', CONTRACT, REV).status, 'MATCH');
  assert.equal(projectCapabilityRelease(input, 'mcp_test', CONTRACT, REV).clientInvocationAttested, false);
  assert.equal(projectCapabilityRelease(input, 'mcp_test', DIGEST, REV).status, 'UNVERIFIED');
  assert.equal(projectCapabilityRelease(input, 'missing', CONTRACT, REV).status, 'UNVERIFIED');
  assert.equal(projectCapabilityRelease(input, 'mcp_test', CONTRACT, 'd'.repeat(40)).status, 'UNVERIFIED');
  input.liveState!.lastReconciledAt = '2026-12-02T04:12:00Z';
  assert.ok(projectCapabilityRelease(input, 'mcp_test', CONTRACT, REV).reasonCodes.includes('LIVE_STATE_UNVERIFIED'));
  input.liveState = null;
  assert.equal(projectCapabilityRelease(input, 'mcp_test', CONTRACT, REV).status, 'UNVERIFIED');
});
