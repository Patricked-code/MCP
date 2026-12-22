import assert from 'node:assert/strict';
import test from 'node:test';
import { createCapabilityAssessment, resolveTaskCapabilitySet } from '../src/currentState/capabilityAssessment.js';
import type { CurrentStateInventory } from '../src/currentState/service.js';
import type { CapabilityAssessmentPorts } from '../src/currentState/capabilityAssessment.js';

const SHA = 'a'.repeat(40);
const HASH = 'b'.repeat(64);
const TASK = 'TASK-20261202-001';
const SESSION = '11111111-1111-4111-8111-111111111111';
const NOW = '2026-12-02T04:36:00Z';
function fixture() {
  const inventory = {
    generatedAt: NOW,
    catalogue: { catalogueDigest: HASH, tools: [{ name: 'tool_a', contractDigest: HASH }, { name: 'tool_b', contractDigest: HASH }] },
    coordination: { session: { governedSessionId: SESSION } },
    currentTask: { taskId: TASK, taskRevision: 7, ownerGovernedSessionId: SESSION, nextAction: 'tool_a' },
    liveState: { github: { head: SHA }, runtime: { health: 'healthy', revision: SHA } },
    source: { taskStoreRevision: 12 }
  } as unknown as CurrentStateInventory;
  const observations = { authorization: 'UNKNOWN', callability: 'CALLABLE', release: 'MATCH', safeNow: false } as { authorization: 'TRUE'|'FALSE'|'UNKNOWN'; callability: 'CALLABLE'|'NOT_CALLABLE'|'UNKNOWN'; release: 'MATCH'|'UNVERIFIED'; safeNow: boolean };
  const ports = {
    diagnose(i, name) {
      const registered = i.catalogue.tools.some(t => t.name === name);
      return { catalogueDigest: HASH, contractDigest: registered ? HASH : null, scope: 'REGISTERED_TOOL_ONLY', functionalAbsenceAttested: false, invocationPerformed: false,
        reality: { toolName: name, registered, callability: { status: observations.callability, source: 'CLIENT_ATTESTATION' }, authorized: { status: observations.authorization }, safeNow: observations.safeNow,
          reasonCodes: observations.authorization === 'UNKNOWN' ? ['AUTHORIZATION_UNATTESTED'] : [], requiredEvidence: ['authorization_attestation'], observedAt: NOW, provenance: ['runtime_catalogue'] } };
    },
    verifyRelease(i, name, expectedDigest, expectedRevision) {
      return { name, expectedDigest, expectedRevision, observedContractDigest: HASH, observedRuntimeRevision: SHA, stateVersion: 1, catalogueDigest: HASH,
        status: observations.release, reasonCodes: observations.release === 'MATCH' ? [] : ['RELEASE_RUNTIME_UNVERIFIED'], clientInvocationAttested: false, executionAuthorized: false, ciAttestedByThisProjection: false };
    }
  } satisfies CapabilityAssessmentPorts;
  return { inventory, ports, observations };
}

test('aligned runtime and client observation do not authorize an operation', () => {
  const { inventory, ports } = fixture();
  const result = createCapabilityAssessment(inventory, 'tool_a', ports);
  assert.equal(result.health.runtimeEvidence, 'MATCH');
  assert.equal(result.health.providerHealth, 'UNKNOWN');
  assert.equal(result.permissions.authorization.status, 'UNKNOWN');
  assert.equal(result.readiness.status, 'UNVERIFIED');
  assert.equal(result.executionAuthorized, false);
  assert.equal(result.invocationPerformed, false);
});

test('explicit refusal, absent registration and non-callability are blocked', () => {
  const { inventory, ports, observations } = fixture();
  assert.equal(createCapabilityAssessment(inventory, 'missing', ports).readiness.status, 'BLOCKED');
  observations.authorization = 'FALSE';
  assert.equal(createCapabilityAssessment(inventory, 'tool_a', ports).readiness.status, 'BLOCKED');
  observations.authorization = 'TRUE'; observations.callability = 'NOT_CALLABLE';
  assert.equal(createCapabilityAssessment(inventory, 'tool_a', ports).readiness.status, 'BLOCKED');
});

test('stale or absent release evidence remains unverified even with positive client evidence', () => {
  const { inventory, ports, observations } = fixture();
  observations.authorization = 'TRUE'; observations.safeNow = true; observations.release = 'UNVERIFIED';
  const stale = createCapabilityAssessment(inventory, 'tool_a', ports);
  assert.equal(stale.readiness.status, 'UNVERIFIED');
  assert.ok(stale.readiness.reasonCodes.includes('RELEASE_RUNTIME_UNVERIFIED'));
  inventory.liveState = null;
  assert.equal(createCapabilityAssessment(inventory, 'tool_a', ports).health.runtimeEvidence, 'UNVERIFIED');
});

test('positive native evidence is not an execution receipt or target permission', () => {
  const { inventory, ports, observations } = fixture();
  observations.authorization = 'TRUE'; observations.safeNow = true;
  const result = createCapabilityAssessment(inventory, 'tool_a', ports);
  assert.equal(result.readiness.status, 'EVIDENCE_MATCH');
  assert.equal(result.permissions.targetPermissionAttested, false);
  assert.equal(result.executionAuthorized, false);
});

test('task resolution binds exact action and caller-proposed names without inventing requirements', () => {
  const { inventory, ports } = fixture();
  const result = resolveTaskCapabilitySet(inventory, { taskId: TASK, expectedTaskRevision: 7, proposedNames: ['tool_b', 'missing', 'tool_a'] }, ports);
  assert.equal(result.status, 'PROJECTED');
  if (result.status !== 'PROJECTED') return;
  assert.deepEqual(result.capabilities.map(c => [c.name, c.requirementSource]), [['tool_a','EXACT_TASK_NEXT_ACTION'], ['tool_b','CALLER_PROPOSED'], ['missing','CALLER_PROPOSED']]);
  assert.equal(result.capabilities[2]!.assessment.readiness.status, 'BLOCKED');
  assert.equal(result.requiredSetComplete, false);
  assert.equal(result.taskStoreRevision, 12);
  assert.equal(result.mutationPerformed, false);
});

test('descriptive task actions cannot silently become tool names', () => {
  const { inventory, ports } = fixture();
  inventory.currentTask!.nextAction = 'Please run tool_a and then deploy';
  const result = resolveTaskCapabilitySet(inventory, { taskId: TASK, expectedTaskRevision: 7 }, ports);
  assert.equal(result.status, 'PROJECTED');
  if (result.status !== 'PROJECTED') return;
  assert.deepEqual(result.capabilities, []);
  assert.ok(result.reasonCodes.includes('TASK_CAPABILITY_REQUIREMENTS_UNDECLARED'));
});

test('foreign, unbound, stale and excessive task requests fail closed', () => {
  const { inventory, ports } = fixture();
  assert.equal(resolveTaskCapabilitySet(inventory, { taskId: TASK, expectedTaskRevision: 6 }, ports).status, 'BLOCKED');
  assert.equal(resolveTaskCapabilitySet(inventory, { taskId: TASK, expectedTaskRevision: 7, proposedNames: Array.from({length:51}, (_,i)=>`tool_${i}`) }, ports).status, 'BLOCKED');
  inventory.currentTask!.ownerGovernedSessionId = '22222222-2222-4222-8222-222222222222';
  const foreign = resolveTaskCapabilitySet(inventory, { taskId: TASK, expectedTaskRevision: 7 }, ports);
  assert.equal(foreign.status, 'BLOCKED');
  assert.deepEqual(foreign.reasonCodes, ['TASK_CONTEXT_UNBOUND_OR_MISMATCH']);
});

test('contradictory native evidence is not promoted to readiness', () => {
  const { inventory, ports } = fixture();
  const wrong: CapabilityAssessmentPorts = { ...ports, diagnose(i,name) { return { ...ports.diagnose(i,name), contractDigest: 'c'.repeat(64) }; } };
  const result = createCapabilityAssessment(inventory, 'tool_a', wrong);
  assert.equal(result.readiness.status, 'UNVERIFIED');
  assert.ok(result.readiness.reasonCodes.includes('NATIVE_CAPABILITY_EVIDENCE_CONFLICT'));
});

test('an absent registration cannot acquire client callability or authorization from contradictory evidence', () => {
  const { inventory, ports, observations } = fixture();
  observations.authorization = 'TRUE'; observations.safeNow = true;
  const absent = createCapabilityAssessment(inventory, 'missing', ports);
  assert.equal(absent.readiness.status, 'BLOCKED');
  assert.equal(absent.health.callability.status, 'UNKNOWN');
  assert.equal(absent.permissions.authorization.status, 'UNKNOWN');
  assert.equal(absent.readiness.nativeSafeNow, false);
});
