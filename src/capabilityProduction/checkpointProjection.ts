import { createHash } from 'node:crypto';
import { projectObservationConsumption } from './consumption.js';

// External GitHub-first continuity projection. No I/O, authorization, store, or native checkpoint creation.
type Obj = Record<string, unknown>;
type Prepared = { status: 'PREPARED' | 'UNVERIFIED'; reasons: string[]; checkpointKey: string | null; body: string | null; issueUrl: string | null; persisted: false; sourceAuthorityAttested: false; executionAuthorized: false; transitionReceipt: null };
const obj = (x: unknown): Obj => x !== null && typeof x === 'object' && !Array.isArray(x) ? x as Obj : {};
const base = { sourceAuthorityAttested: false, executionAuthorized: false, transitionReceipt: null } as const;
const marker = (key: string) => '<!-- mcpwork-observation-checkpoint:v1:' + key + ' -->';

/** Prepare reference-only content for the existing issue. asOf is the evaluation reference, not transport authentication. */
export function prepareObservationCheckpoint(batch: unknown, asOf: string): Prepared {
  const refuse = (reasons: string[]): Prepared => ({ ...base, status: 'UNVERIFIED', reasons, checkpointKey: null, body: null, issueUrl: null, persisted: false });
  const p = projectObservationConsumption(batch, asOf);
  if (p.status !== 'PROJECTED') return refuse(p.reasons);
  const evidence = obj(obj(batch).evidence), repository = evidence.repository;
  if (typeof repository !== 'string' || !/^[A-Za-z0-9_.-]{1,100}\/[A-Za-z0-9_.-]{1,100}$/.test(repository) || repository.split('/').some(s => s === '.' || s === '..')) return refuse(['REPOSITORY_SCOPE_UNVERIFIED']);
  const manifest = {
    schemaVersion: 1, workstream: 'MCP-EXT-CATALOGUE-20261202-02', repository, issueNumber: 235,
    capabilityId: p.capabilityId, evidenceId: p.evidenceId, observedAt: p.observedAt, revision: evidence.revision, definitionRevision: evidence.definitionRevision,
    mappingVersion: p.mappingVersion, actions: p.actions.map(a => ({ actionId: a.actionId, dataStatus: a.dataStatus, admission: a.admission, missingInputs: a.missingInputs, unresolvedPrerequisites: a.unresolvedPrerequisites, bindings: a.bindings.map(b => ({ bindingId: b.bindingId, inputKey: b.inputKey, fieldId: b.fieldId, sourceOutputId: b.sourceOutputId, evidenceId: b.evidenceId, valueDigest: b.valueDigest })) })),
    independentRequirementVerified: false, sourceAuthorityAttested: false, closureReceipt: null, transitionReceipt: null, executionAuthorized: false
  };
  const json = JSON.stringify(manifest), checkpointKey = createHash('sha256').update(json).digest('hex');
  return { ...base, status: 'PREPARED', reasons: [], checkpointKey, body: marker(checkpointKey) + '\n' + json, issueUrl: 'https://api.github.com/repos/' + repository + '/issues/235', persisted: false };
}

/** Reconcile caller-supplied existing comment observations. Complete listing required; no atomic write or trust promotion. */
export function inspectObservationCheckpoint(batch: unknown, asOf: string, comments: unknown, listingComplete: boolean) {
  const result = (status: 'UNVERIFIED' | 'MISSING' | 'MATCHED' | 'CONFLICT' | 'DUPLICATE', commentIds: number[] = [], reasons: string[] = []) => ({ ...base, status, commentIds, reasons, historyDeletionAuthorized: false, writeAuthorized: false });
  const p = prepareObservationCheckpoint(batch, asOf);
  if (!p.checkpointKey || !p.body || !p.issueUrl) return result('UNVERIFIED', [], p.reasons);
  if (listingComplete !== true || !Array.isArray(comments) || comments.length > 10_000) return result('UNVERIFIED', [], ['COMMENT_LISTING_UNVERIFIED']);
  const matches = new Map<number, string>();
  for (const raw of comments) {
    const c = obj(raw);
    if (typeof c.body !== 'string') return result('UNVERIFIED', [], ['COMMENT_RECORD_INVALID']);
    if (!c.body.startsWith(marker(p.checkpointKey))) continue;
    if (typeof c.id !== 'number' || !Number.isSafeInteger(c.id) || c.id <= 0 || c.issue_url !== p.issueUrl || c.body !== p.body) return result('CONFLICT', [], ['CHECKPOINT_READBACK_MISMATCH']);
    matches.set(c.id, c.body);
  }
  const ids = [...matches.keys()].sort((a, b) => a - b);
  if (ids.length > 1) return result('DUPLICATE', ids, ['MULTIPLE_EXISTING_CHECKPOINTS']);
  if (ids.length === 1) return result('MATCHED', ids);
  return result('MISSING');
}
