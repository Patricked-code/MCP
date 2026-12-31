import { createHash } from 'node:crypto';
import { canonicalJson, type CurrentToolCatalog, type CurrentToolContract } from './toolCatalog.js';
import type { CurrentStateInventory } from './service.js';
import { deriveToolSurfaceProjection } from '../governance/toolSurfaceAttestation.js';
import { deriveCapabilityReality, projectRegisteredCapabilityRealities } from '../governance/operationalDecision.js';

export function schemaDigest(contract: CurrentToolContract): string {
  return createHash('sha256').update(canonicalJson(contract.inputSchema)).digest('hex');
}

export function searchRegisteredCapabilities(catalogue: CurrentToolCatalog, query: string, offset: number, limit: number) {
  const needle = query.trim().toLowerCase();
  if (!needle || query.length > 160 || !Number.isSafeInteger(offset) || offset < 0
      || !Number.isSafeInteger(limit) || limit < 1 || limit > 100) throw Error('CAPABILITY_SEARCH_INVALID');
  const matched = catalogue.tools.filter(t => [t.name, t.title, t.description].some(v => v?.toLowerCase().includes(needle)));
  const tools = matched.slice(offset, offset + limit).map(({ name, title, surface, contractDigest }) => ({ name, title, surface, contractDigest }));
  return { total: matched.length, offset, limit, tools, nextOffset: offset + tools.length < matched.length ? offset + tools.length : null };
}

export function compareCapabilityDigest(contract: CurrentToolContract, expected: string, kind: 'contract' | 'schema') {
  const observedDigest = kind === 'contract' ? contract.contractDigest : schemaDigest(contract);
  return { kind, expectedDigest: expected, observedDigest, status: observedDigest === expected ? 'MATCH' : 'MISMATCH',
    semanticCompatibilityAttested: false as const, invocationPerformed: false as const };
}

// Only the session resolved by the authenticated inventory service may provide client evidence.
function currentAttestation(inventory: CurrentStateInventory) {
  const id = inventory.coordination.session?.governedSessionId;
  if (!id) return null;
  const session = inventory.sessions.find(s => s.governedSessionId === id);
  const attestation = session?.clientToolSurfaceAttestation;
  return attestation?.governedSessionId === id ? attestation : null;
}

export function projectCapabilityCoverage(inventory: CurrentStateInventory) {
  return deriveToolSurfaceProjection({ catalogueTools: inventory.catalogue.tools,
    catalogueDigest: inventory.catalogue.catalogueDigest, attestation: currentAttestation(inventory), now: inventory.generatedAt });
}

export function projectCapabilityDiagnosis(inventory: CurrentStateInventory, name: string) {
  const contract = inventory.catalogue.tools.find(t => t.name === name);
  const reality = contract
    ? projectRegisteredCapabilityRealities([contract], inventory.generatedAt, currentAttestation(inventory))[0]!
    : deriveCapabilityReality({ toolName: name, registered: false, governanceSafe: false,
        observedAt: inventory.generatedAt, provenance: ['runtime_catalogue'] });
  return { reality, catalogueDigest: inventory.catalogue.catalogueDigest, contractDigest: contract?.contractDigest ?? null,
    scope: 'REGISTERED_TOOL_ONLY', functionalAbsenceAttested: false as const, invocationPerformed: false as const };
}

export function projectCapabilityRelease(inventory: CurrentStateInventory, name: string, expectedDigest: string, expectedRevision: string) {
  const contract = inventory.catalogue.tools.find(t => t.name === name);
  const live = inventory.liveState;
  const reasons: string[] = [];
  if (!contract) reasons.push('CAPABILITY_NOT_REGISTERED');
  else if (contract.contractDigest !== expectedDigest) reasons.push('CONTRACT_DIGEST_MISMATCH');
  const ageMs = live ? Date.parse(inventory.generatedAt) - Date.parse(live.lastReconciledAt) : NaN;
  if (!live || live.freshness !== 'CURRENT' || !Number.isFinite(ageMs) || ageMs < 0 || ageMs > 60_000) {
    reasons.push('LIVE_STATE_UNVERIFIED');
  }
  if (!live || live.github.status !== 'CURRENT' || live.s1.status !== 'CURRENT' || live.runtime.status !== 'CURRENT'
      || live.github.head !== expectedRevision || live.s1.head !== expectedRevision
      || live.s1.originMain !== expectedRevision || live.runtime.revision !== expectedRevision
      || live.alignment.global !== 'FULLY_ALIGNED' || live.runtime.health !== 'healthy'
      || live.runtime.containerStatus !== 'running' || live.s1.workingTreeClean !== true
      || live.contradictions.length !== 0 || inventory.contradictions.length !== 0) reasons.push('RELEASE_RUNTIME_UNVERIFIED');
  if (live?.capabilities?.status !== 'CURRENT' || live.capabilities.catalogueDigest !== inventory.catalogue.catalogueDigest
      || live.capabilities.contradictions.length !== 0) reasons.push('CATALOGUE_EVIDENCE_UNVERIFIED');
  return { name, expectedRevision, expectedDigest, observedContractDigest: contract?.contractDigest ?? null,
    observedRuntimeRevision: live?.runtime.revision ?? null, stateVersion: live?.stateVersion ?? null,
    catalogueDigest: inventory.catalogue.catalogueDigest, status: reasons.length ? 'UNVERIFIED' : 'MATCH',
    reasonCodes: reasons, clientInvocationAttested: false as const, executionAuthorized: false as const,
    ciAttestedByThisProjection: false as const };
}
