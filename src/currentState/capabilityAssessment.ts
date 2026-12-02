import type { CurrentStateInventory } from './service.js';
import type { projectCapabilityDiagnosis, projectCapabilityRelease } from './capabilityDiscovery.js';

// Composition of existing native projections, not a second permission or execution authority.
export type CapabilityAssessmentPorts = {
  diagnose: typeof projectCapabilityDiagnosis;
  verifyRelease: typeof projectCapabilityRelease;
};

const MAX_NAMES = 50;
const NAME = /^[A-Za-z0-9][A-Za-z0-9._:/-]{0,159}$/;
const SHA = /^[a-f0-9]{40}$/;
const unique = (values: string[]) => [...new Set(values)];

export function createCapabilityAssessment(inventory: CurrentStateInventory, name: string, ports: CapabilityAssessmentPorts) {
  if (!NAME.test(name)) throw Error('CAPABILITY_NAME_INVALID');
  const contract = inventory.catalogue.tools.find(tool => tool.name === name);
  const diagnosis = ports.diagnose(inventory, name);
  const reality = diagnosis.reality;
  const revision = inventory.liveState?.github.head;
  const release = contract && revision && SHA.test(revision)
    ? ports.verifyRelease(inventory, name, contract.contractDigest, revision) : null;
  const conflict = diagnosis.catalogueDigest !== inventory.catalogue.catalogueDigest
    || reality.toolName !== name || reality.observedAt !== inventory.generatedAt
    || reality.registered !== Boolean(contract) || diagnosis.contractDigest !== (contract?.contractDigest ?? null)
    || (!contract && (reality.callability.status === 'CALLABLE' || reality.authorized.status === 'TRUE'))
    || (reality.safeNow && (!contract || reality.callability.status !== 'CALLABLE' || reality.authorized.status !== 'TRUE'))
    || Boolean(release && (release.name !== name || release.catalogueDigest !== inventory.catalogue.catalogueDigest
      || release.expectedDigest !== contract?.contractDigest || release.expectedRevision !== revision
      || (release.status === 'MATCH' && (release.observedContractDigest !== contract?.contractDigest
        || release.observedRuntimeRevision !== revision))));
  const runtimeEvidence = !contract ? 'NOT_REGISTERED' as const
    : release?.status === 'MATCH' && !conflict ? 'MATCH' as const : 'UNVERIFIED' as const;
  const explicitlyBlocked = !contract || (!conflict && (reality.callability.status === 'NOT_CALLABLE' || reality.authorized.status === 'FALSE'));
  const reasonCodes = unique([
    ...(!contract ? ['CAPABILITY_NOT_REGISTERED'] : []),
    ...(conflict ? ['NATIVE_CAPABILITY_EVIDENCE_CONFLICT'] : reality.reasonCodes),
    ...(release?.reasonCodes ?? []),
    ...(contract && !release ? ['RELEASE_EVIDENCE_UNAVAILABLE'] : []),
    ...(contract && !conflict && !reality.safeNow ? ['NATIVE_SAFETY_UNATTESTED'] : [])
  ]);
  const evidenceMatches = Boolean(contract && !conflict && runtimeEvidence === 'MATCH'
    && reality.callability.status === 'CALLABLE' && reality.authorized.status === 'TRUE' && reality.safeNow);
  return {
    name, observedAt: inventory.generatedAt, catalogueDigest: inventory.catalogue.catalogueDigest,
    contractDigest: contract?.contractDigest ?? null,
    health: {
      registered: Boolean(contract), runtimeEvidence,
      observedRuntimeHealth: inventory.liveState?.runtime.health ?? null,
      observedRuntimeRevision: inventory.liveState?.runtime.revision ?? null,
      providerHealth: 'UNKNOWN' as const,
      callability: conflict ? { status: 'UNKNOWN' as const, source: 'SERVER' as const } : reality.callability,
      invocationPerformed: false as const
    },
    permissions: {
      authorization: conflict ? { status: 'UNKNOWN' as const } : reality.authorized,
      scope: 'CURRENT_REGISTERED_TOOL_CONTEXT' as const,
      targetPermissionAttested: false as const,
      requiredEvidence: unique([...reality.requiredEvidence, ...(conflict ? ['consistent_native_capability_evidence'] : [])])
    },
    readiness: {
      status: explicitlyBlocked ? 'BLOCKED' as const : evidenceMatches ? 'EVIDENCE_MATCH' as const : 'UNVERIFIED' as const,
      nativeSafeNow: !conflict && reality.safeNow, reasonCodes,
      executionAdmissionRequired: true as const
    },
    executionAuthorized: false as const, invocationPerformed: false as const, mutationPerformed: false as const
  };
}

export type TaskCapabilityResolutionInput = Readonly<{
  taskId: string;
  expectedTaskRevision: number;
  proposedNames?: readonly string[];
}>;

// Resolve the exact action of the bound task, and optionally assess a caller's
// proposed capability names. The current task schema has no authoritative
// required-capability set. Never infer one from narrative text or a foreign task.
export function resolveTaskCapabilitySet(inventory: CurrentStateInventory, input: TaskCapabilityResolutionInput, ports: CapabilityAssessmentPorts) {
  const blocked = (reasonCode: string) => ({ status: 'BLOCKED' as const, reasonCodes: [reasonCode],
    requiredSetComplete: false as const, executionAuthorized: false as const, mutationPerformed: false as const });
  const sessionId = inventory.coordination.session?.governedSessionId;
  const task = inventory.currentTask;
  if (!sessionId || !task || task.taskId !== input.taskId || task.ownerGovernedSessionId !== sessionId) {
    return blocked('TASK_CONTEXT_UNBOUND_OR_MISMATCH');
  }
  if (!Number.isSafeInteger(input.expectedTaskRevision) || input.expectedTaskRevision !== task.taskRevision) {
    return blocked('TASK_REVISION_MISMATCH');
  }
  const proposed = input.proposedNames ?? [];
  if (!Array.isArray(proposed) || proposed.length > MAX_NAMES || proposed.some(name => typeof name !== 'string' || !NAME.test(name))) {
    return blocked('TASK_CAPABILITY_NAMES_INVALID');
  }
  const exact = task.nextAction && inventory.catalogue.tools.some(tool => tool.name === task.nextAction) ? task.nextAction : null;
  const names = unique([...(exact ? [exact] : []), ...proposed]);
  if (names.length > MAX_NAMES) return blocked('TASK_CAPABILITY_NAMES_LIMIT');
  return {
    status: 'PROJECTED' as const, taskId: task.taskId, taskRevision: task.taskRevision,
    taskStoreRevision: inventory.source.taskStoreRevision, catalogueDigest: inventory.catalogue.catalogueDigest,
    observedAt: inventory.generatedAt,
    capabilities: names.map(name => ({ name,
      requirementSource: name === exact ? 'EXACT_TASK_NEXT_ACTION' as const : 'CALLER_PROPOSED' as const,
      assessment: createCapabilityAssessment(inventory, name, ports) })),
    reasonCodes: ['TASK_CAPABILITY_REQUIREMENTS_UNDECLARED', ...(!exact ? ['TASK_NEXT_ACTION_NOT_EXACT_REGISTERED_TOOL'] : [])],
    requiredSetComplete: false as const, executionAuthorized: false as const, mutationPerformed: false as const
  };
}
