import { createHash } from 'node:crypto';
import { inspectObservationCheckpoint } from './checkpointProjection.js';
import { projectObservationConsumption } from './consumption.js';

// Read-only resume of the existing documentary v1 identification handoff.
// Exact supplied bytes and historical consistency are not native authorization.
type Obj = Record<string, unknown>;
const obj = (x: unknown): Obj => x !== null && typeof x === 'object' && !Array.isArray(x) ? x as Obj : {};
const sha = (x: unknown): x is string => typeof x === 'string' && /^[a-f0-9]{40}$/.test(x);
const digest = (x: unknown): x is string => typeof x === 'string' && /^[a-f0-9]{64}$/.test(x);
const hash = (x: string) => createHash('sha256').update(x).digest('hex');
const gitBlob = (x: Buffer) => createHash('sha1').update('blob ' + x.length + '\0').update(x).digest('hex');
const base = { sourceAuthorityAttested: false, executionAuthorized: false, nativeClosureAttested: false,
  independentRequirementVerified: false, transitionReceipt: null, writeAuthorized: false,
  certification: 'UNVERIFIED' } as const;

export function projectIdentificationResume(batch: unknown, asOf: string, definition: Buffer,
  comments: unknown, listingComplete: boolean, anchors: unknown, currentRevision: string) {
  const refuse = (reason: string) => ({ ...base, status: 'UNVERIFIED' as const, reasons: [reason],
    documentaryClosureMatched: false, reportedCriteria: [] as string[], historicalHandoff: null, nextAction: null });
  try {
    const evidence = obj(obj(batch).evidence), a = obj(anchors);
    if (!sha(currentRevision) || !sha(evidence.revision) || !sha(evidence.definitionBlob)
      || !Buffer.isBuffer(definition) || definition.length > 16 * 1024 * 1024
      || gitBlob(definition) !== evidence.definitionBlob) return refuse('DEFINITION_OR_REVISION_MISMATCH');
    if (listingComplete !== true || !Array.isArray(comments) || comments.length > 10_000) return refuse('COMMENT_LISTING_UNVERIFIED');
    const records = comments.map(obj), ids = new Set<number>();
    const selected = (value: unknown) => {
      const anchor = obj(value), id = anchor.id, bodySha256 = anchor.bodySha256;
      if (typeof id !== 'number' || !Number.isSafeInteger(id) || id <= 0 || ids.has(id) || !digest(bodySha256)) throw Error('ANCHOR_INVALID');
      ids.add(id);
      const matches = records.filter(c => c.id === id);
      if (matches.length !== 1) throw Error('ANCHOR_MISSING_OR_DUPLICATE');
      const c = matches[0];
      if (!c || typeof c.body !== 'string' || c.body.length > 65536 || hash(c.body) !== bodySha256
        || c.issue_url !== 'https://api.github.com/repos/' + evidence.repository + '/issues/235') throw Error('ANCHOR_READBACK_MISMATCH');
      return { id, body: c.body };
    };
    const manifest = selected(a.manifest), receipt = selected(a.receipt), fiche = selected(a.fiche);
    const observed = inspectObservationCheckpoint(batch, asOf, comments, listingComplete);
    if (observed.status !== 'MATCHED' || observed.commentIds.length !== 1 || observed.commentIds[0] !== manifest.id)
      return refuse('OBSERVATION_CHECKPOINT_UNVERIFIED');
    const projection = projectObservationConsumption(batch, asOf);
    if (projection.status !== 'PROJECTED' || !projection.capabilityId) return refuse('OBSERVATION_UNVERIFIED');
    const q01 = projection.actions.find(x => x.actionId === 'ACT-02-Q01');
    const name = q01?.bindings.find(x => x.inputKey === 'observedToolName')?.value;
    if (!q01 || q01.dataStatus !== 'COMPLETE_FOR_MAPPING' || typeof name !== 'string') return refuse('QUALIFICATION_INPUTS_INCOMPLETE');

    const d = obj(JSON.parse(definition.toString('utf8')));
    const stages = Array.isArray(d.stages) ? d.stages.map(obj) : [];
    const stage = stages.filter(x => x.id === '01');
    const next = stages.filter(x => x.id === '02');
    const actions = Array.isArray(d.actions) ? d.actions.map(obj) : [];
    const identification = actions.filter(x => x.stage === '01');
    const fields = (Array.isArray(d.fields) ? d.fields.map(obj) : []).filter(x => typeof x.id === 'string' && x.id.startsWith('01.'));
    const expectedCriteria = identification.map(x => x.criterion);
    if (d.schemaVersion !== 1 || d.workstream !== 'MCP-EXT-CATALOGUE-20261202-02'
      || stage.length !== 1 || next.length !== 1 || stage[0]?.fieldCount !== 40 || stage[0]?.actionCount !== 6
      || fields.length !== 40 || new Set(fields.map(f => f.id)).size !== 40
      || expectedCriteria.length !== 6 || new Set(expectedCriteria).size !== 6
      || identification.some(x => typeof x.criterion !== 'string' || !/^I0[1-6]$/.test(x.criterion) || x.id !== 'ACT-01-' + x.criterion)
      || !identification.every(x => Array.isArray(x.next) && x.next.includes('02'))
      || actions.filter(x => x.id === q01.actionId && x.stage === '02' && x.criterion === 'Q01').length !== 1)
      return refuse('IDENTIFICATION_MATRIX_MISMATCH');

    const lines = fiche.body.split('\n'), rows = lines.filter(x => /^\| \d{2} \|/.test(x));
    const numbers = rows.map(x => x.slice(2, 4));
    if (rows.length !== 40 || new Set(numbers).size !== 40
      || !Array.from({ length: 40 }, (_, i) => String(i + 1).padStart(2, '0')).every(n => numbers.includes(n))
      || !rows.includes('| 01 | canonicalId | ' + projection.capabilityId + ' |')
      || !rows.includes('| 02 | technicalName | ' + name + ' |')
      || !rows.includes('| 37 | sourceRevision | ' + evidence.revision + ' |'))
      return refuse('IDENTIFICATION_FICHE_MISMATCH');

    const receiptLines = receipt.body.split('\n');
    const one = (prefix: string) => { const matches = receiptLines.filter(x => x.startsWith(prefix)); return matches.length === 1 ? (matches[0] ?? '') : ''; };
    const check = one('- CRITERION_CHECK après persistance : ');
    const verdicts = [...check.matchAll(/\b(I0[1-6]) (PASS|FAIL|PENDING|UNKNOWN)\b/g)];
    if (verdicts.length !== expectedCriteria.length || new Set(verdicts.map(v => v[1])).size !== expectedCriteria.length
      || expectedCriteria.some(id => !verdicts.some(v => v[1] === id && v[2] === 'PASS')))
      return refuse('IDENTIFICATION_CRITERIA_NOT_ALL_REPORTED_PASS');
    const close = one('- CLOSE : étape 01 CLOSED pour cette seule fonction et cette version de sortie.');
    const handoff = one('- HANDOFF_READY : projection logique QUEUE-02, capabilityId ' + projection.capabilityId
      + ', fromStage 01, toStage 02, outputVersion v1, sourceRevision ' + evidence.revision
      + ', closureBasis ' + fiche.id + ', entrée de qualification disponible.');
    const ficheLink = 'https://github.com/' + evidence.repository + '/issues/235#issuecomment-' + fiche.id;
    if (!close || !handoff || !one('- Action : consolidation individuelle de 40 champs étape 01 pour ' + projection.capabilityId + ', fiche v1 ').includes(ficheLink)
      || !one('- NEXT_ACTION : effectuer la qualification technique 02 de ' + projection.capabilityId))
      return refuse('IDENTIFICATION_HANDOFF_MISMATCH');
    const historicalHandoff = { fromStage: '01', toStage: '02', capabilityId: projection.capabilityId,
      actionId: q01.actionId, outputVersion: 'v1', sourceRevision: evidence.revision,
      manifestCommentId: manifest.id, closureCommentId: receipt.id, ficheCommentId: fiche.id,
      unresolvedPrerequisites: [...q01.unresolvedPrerequisites], admission: q01.admission };
    // Report the documentary verdict, not a fresh semantic verdict or independent requirement proof.
    const revalidate = currentRevision !== evidence.revision;
    return { ...base, status: revalidate ? 'REVALIDATION_REQUIRED' as const : 'HISTORICAL_HANDOFF_READY' as const,
      reasons: revalidate ? ['SOURCE_REVISION_CHANGED'] : [], documentaryClosureMatched: true,
      reportedCriteria: verdicts.map(v => v[1]), historicalHandoff,
      nextAction: revalidate ? 'REOBSERVE_AFFECTED_SOURCES' : q01.actionId };
  } catch (error) {
    const reason = error instanceof Error && /^ANCHOR_[A-Z_]+$/.test(error.message) ? error.message : 'RESUME_INPUT_INVALID';
    return refuse(reason);
  }
}
