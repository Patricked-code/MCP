#!/usr/bin/env node
// Lot 01 (#529): read-only check of the 42 logical tables declared by the
// published OSINT model against the records they actually describe.
// Materializes rows in memory only. No store, network, permission or task.
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HOST = 'https://github.com/Patricked-code/MCP/';
const uniqueBy = (rows, key) => [...new Map(rows.map(r => [r[key], r])).values()];
const MESH_COLUMNS = new Set(['id', 'kind', 'label', 'sourceRevision', 'provenance', 'status']);
const absent = v => v === undefined || v === null;

// One extractor per declared table. Field names are the declared ones, so a
// field with no source stays undefined and is reported instead of invented.
export function materialize(experience, graph, mesh) {
  const f = experience.framework, r = f.identityAndTracking, g = r.relationalModel, id = r.identity;
  const root = id.chantierId, issueOf = ref => Number(/^ISSUE-(\d+)$/.exec(ref ?? '')?.[1]) || undefined;
  const refs = (rows, from, to, a, b) => rows.flatMap(x => (x[to] ?? []).map(y => ({ [a]: x[from], [b]: y })));
  const evidence = uniqueBy(graph.nodes.filter(n => n.kind === 'evidence').map(n => ({
    url: n.label, kind: n.kind, verification_status: n.status })), 'url');
  const prs = uniqueBy([
    ...experience.methods.flatMap(m => m.prNumbers).map(n => ({ pr_number: n, url: HOST + 'pull/' + n })),
    ...r.relatedAuthorityRefs.filter(a => a.pr).map(a => ({ pr_number: a.pr, url: HOST + 'pull/' + a.pr,
      observed_state: a.observedState ?? a.observedGitHubState }))
  ], 'pr_number');
  const trace = x => ({ status: x.status, title: x.title });
  return {
    PROJECT: [{ project_id: id.projectId, identity_status: id.projectIdentityStatus }],
    CHANTIER: [{ chantier_id: root, project_id: id.projectId, name: f.name, classification: id.classification,
      issue_number: id.issueNumber, repository_id: id.repositoryId, branch: id.exposureBranch,
      created_at: id.createdAt, runtime_admission: id.runtimeAdmission }],
    OBJECTIVE: g.objectives.map(o => ({ ...trace(o), objective_id: o.id, chantier_id: root, purpose: o.purpose, authority_issue: issueOf(o.authority) ?? o.authority })),
    DECISION: g.decisions.map(d => ({ ...trace(d), decision_id: d.id, chantier_id: root, supersedes: d.supersedes,
      evidence_url: d.evidence, recorded_at: d.recordedAt, provenance: d.provenance })),
    INSTRUCTION: g.instructions.map(i => ({ ...trace(i), instruction_id: i.id, decision_id: i.decisionId, lot_id: i.lotId, acceptance: i.acceptance })),
    MESSAGE: g.messages.map(m => ({ message_id: m.id, chantier_id: root, sequence: m.sequence, previous: m.previous,
      decision_id: m.decisionId, summary: m.summary, evidence_url: m.evidence, timestamp_utc: m.timestampUtc,
      exact_transcript: m.exactTranscript, privacy: m.privacy, status: m.status })),
    AXIS: r.logicalSubworkstreams.map(a => ({ axis_id: a.id, chantier_id: a.parentId, title: a.title, kind: a.kind })),
    LOT: r.logicalLots.map(l => ({ ...trace(l), lot_id: l.id, axis_id: l.parentId, kind: l.kind })),
    STATE: r.logicalStates.map(s => ({ state_id: s.id, chantier_id: root, name: s.name, coverage: s.coverage })),
    FAMILY: r.interventionTaxonomy.families.map(x => ({ family_id: x.id, chantier_id: root, name: x.name })),
    METHOD: experience.methods.map(m => ({ ...trace(m), method_id: m.id, steps: m.steps, limits: m.limits })),
    ISSUE: experience.issues.map(i => ({ issue_number: i.number, title: i.title, state: i.state, updated_at: i.updatedAt, url: i.url, kind: i.kind })),
    PULL_REQUEST: prs,
    SOURCE: uniqueBy([...f.sources, ...r.sourceAuthorities].map(s => ({ source_path: s.path, blob_sha: s.blobSha, url: s.url })), 'source_path'),
    ENTRY_POINT: r.entryPoints.map(p => ({ path: p.path, url: p.url })),
    PLAN: g.lotPlans.map(p => ({ plan_id: p.id, lot_id: p.lotId, action: p.action, acceptance: p.acceptance, status: p.status,
      source_issue: issueOf(p.source) ?? p.source, execution_order: p.executionOrder, prerequisite_lot_ids: p.prerequisiteLotIds, evidence_refs: p.evidenceRefs })),
    WORK: g.work.map(w => ({ ...trace(w), work_id: w.id, lot_id: w.lotId, checkpoint_id: w.checkpointId, acceptance: w.acceptance, next_action: w.nextAction, kind: w.kind })),
    CHECKPOINT: f.continuity.initialCheckpoints.map(c => ({ checkpoint_id: c.id, chantier_id: root, previous: c.previous,
      source_commit: c.sourceCommit, branch_after: c.branchAfter, evidence: c.evidence, recorded_at: c.recordedAt, event: c.event })),
    COMMIT: r.checkpointCommitGroups.flatMap(x => x.commits.map(c => ({ sha: c.sha, checkpoint_id: x.checkpointId, url: c.url }))),
    EVIDENCE: evidence,
    RISK: g.risks.map(x => ({ ...trace(x), risk_id: x.id, lot_id: x.lotId, mitigation: x.mitigation })),
    PROMPT: [{ prompt_id: root + '-PROMPT', chantier_id: root, prompt: r.resume.prompt, next_checkpoint: r.resume.nextTechnicalCheckpoint, latest_evidence: r.resume.latestEvidence }],
    OBJECTIVE_LOT: refs(g.objectives, 'id', 'lotIds', 'objective_id', 'lot_id'),
    OBJECTIVE_STATE: refs(g.objectives, 'id', 'stateIds', 'objective_id', 'state_id'),
    DECISION_OBJECTIVE: refs(g.decisions, 'id', 'goalIds', 'decision_id', 'objective_id'),
    METHOD_ISSUE: refs(experience.methods, 'id', 'issueNumbers', 'method_id', 'issue_number'),
    METHOD_PR: refs(experience.methods, 'id', 'prNumbers', 'method_id', 'pr_number'),
    METHOD_EVIDENCE: refs(experience.methods, 'id', 'provenance', 'method_id', 'url'),
    ISSUE_REFERENCE: experience.issues.flatMap(i => (i.explicitReferences ?? []).map(ref => {
      const [, kind, number] = /^(issue|pr):(\d+)$/.exec(ref) ?? [];
      const target = graph.nodes.find(n => n.id === (kind === 'pr' ? 'PR-' : 'ISSUE-') + number);
      return { from_issue: i.number, target_kind: kind, target_number: Number(number) || undefined,
        relation: 'reference_explicite_non_semantique',
        resolution_status: target && (target.status === 'UNRESOLVED_REFERENCE' ? target.status : 'RESOLVED') };
    })),
    DIRECTION: g.directions.map(d => ({ ...trace(d), direction_id: d.id, objective_id: d.objectiveId })),
    DIRECTION_DECISION: refs(g.directions, 'id', 'decisionIds', 'direction_id', 'decision_id'),
    DELIVERABLE: g.deliverables.map(d => ({ ...trace(d), deliverable_id: d.id, work_id: d.workId, checkpoint_id: d.checkpointId, reference: d.reference })),
    VALIDATION: g.validationRecords.map(v => ({ ...trace(v), validation_id: v.id, checkpoint_id: v.checkpointId, scope: v.scope })),
    METHOD_LOT: refs(g.methodRelations, 'methodId', 'lotIds', 'method_id', 'lot_id'),
    METHOD_STATE: refs(g.methodRelations, 'methodId', 'stateIds', 'method_id', 'state_id'),
    METHOD_FAMILY: refs(g.methodRelations, 'methodId', 'familyIds', 'method_id', 'family_id'),
    RELATION_TYPE: g.meshContract.relationTypes.map(t => ({ type: t.type, meaning: t.meaning })),
    MESH_ENTITY: mesh.nodes.map(n => ({ entity_id: n.id, kind: n.kind, label: n.label, source_revision: n.sourceRevision,
      provenance: n.provenance, status: n.status, metadata: Object.fromEntries(Object.entries(n).filter(([k]) => !MESH_COLUMNS.has(k))) })),
    MESH_RELATION: mesh.edges.map(e => ({ from_id: e.from, to_id: e.to, predicate: e.relation, provenance: e.provenance,
      type: e.kind, source_revision: e.sourceRevision })),
    OBSERVATION: g.meshContract.observations.map(o => ({ observation_id: o.id, checkpoint_id: o.checkpointId, scope: o.scope, status: o.status, evidence: o.evidence, source_revision: o.sourceRevision })),
    CHANGE: g.meshContract.changes.map(c => ({ change_id: c.id, checkpoint_id: c.checkpointId, operation: c.operation, scope: c.scope, before_ref: c.beforeRef, after_ref: c.afterRef, status: c.status })),
    // The mesh publishes only a count, so a non-zero count is not materializable.
    UNRESOLVED_REFERENCE: mesh.unresolvedReferenceCount === 0 ? [] : null
  };
}

const matches = (type, v) => ({
  text: () => typeof v === 'string', int: () => Number.isSafeInteger(v), bool: () => typeof v === 'boolean',
  json: () => typeof v === 'object', datetime: () => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(v) && Number.isFinite(Date.parse(v)),
  reference: () => typeof v === 'string' || Number.isSafeInteger(v)
})[type.replace('?', '')]?.() ?? false;

export function auditDictionary(tables, rowsByTable) {
  const keyOf = (table, row) => JSON.stringify(table.fields.filter(x => x.primaryKey).map(x => row[x.field] ?? null));
  // A reference targets the single primary key of its table.
  const targets = new Map(tables.map(t => [t.name, new Set((rowsByTable[t.name] ?? []).map(r => keyOf(t, r)))]));
  return tables.map(t => {
    const rows = rowsByTable[t.name], out = { table: t.name, rows: rows?.length ?? null, duplicateKeys: 0, orphans: {}, missing: {}, typeMismatch: {} };
    if (!rows) return { ...out, verdict: 'NOT_MATERIALIZED' };
    const bump = (o, k) => { o[k] = (o[k] ?? 0) + 1; };
    out.duplicateKeys = rows.length - targets.get(t.name).size;
    for (const row of rows) for (const x of t.fields) {
      const v = row[x.field];
      if (absent(v)) { if (!x.nullable) bump(out.missing, x.field); continue; }
      if (!matches(x.type, v)) bump(out.typeMismatch, x.field);
      if (x.foreignKey && !targets.get(x.foreignKey)?.has(JSON.stringify([v]))) bump(out.orphans, x.field);
    }
    const clean = !out.duplicateKeys && ![out.orphans, out.missing, out.typeMismatch].some(o => Object.keys(o).length);
    return { ...out, verdict: !rows.length ? 'EMPTY' : clean ? 'CONSISTENT' : 'DEVIATION' };
  });
}

// Negative controls: each table must reject an injected duplicate key and, when
// it declares references, an injected orphan. A silent control proves nothing.
export function negativeControls(tables, rowsByTable) {
  return tables.flatMap(t => {
    const row = rowsByTable[t.name]?.[0];
    if (!row) return [];
    const verdictOf = extra => auditDictionary(tables, { ...rowsByTable, [t.name]: [...rowsByTable[t.name], extra] }).find(r => r.table === t.name);
    const foreign = t.fields.find(x => x.foreignKey);
    // A sampled table can already hold orphans: the control must add exactly one.
    const before = foreign ? auditDictionary(tables, rowsByTable).find(r => r.table === t.name).orphans[foreign.field] ?? 0 : 0;
    return [
      { table: t.name, control: 'DUPLICATE', detected: verdictOf({ ...row }).duplicateKeys === 1 },
      ...(foreign ? [{ table: t.name, control: 'ORPHAN', detected: verdictOf({ ...row, [foreign.field]: 'ABSENT-REFERENCE' }).orphans[foreign.field] === before + 1 }] : [])
    ];
  });
}

export async function auditDirectory(dir) {
  const query = await import(pathToFileURL(join(dir, 'discovery', 'query.mjs')).href);
  const experience = JSON.parse(readFileSync(join(dir, 'discovery', 'EXPERIENCE_PATHS.json'), 'utf8'));
  const work = JSON.parse(readFileSync(join(dir, 'discovery', 'WORK_CONTEXT.json'), 'utf8'));
  const tables = experience.framework.identityAndTracking.relationalModel.tables;
  const rows = materialize(experience, query.osintRelations(experience), query.osintMesh(experience, query.loadBundle(dir), null, work));
  const results = auditDictionary(tables, rows);
  // Two mesh tables hold over 70,000 rows; their first rows suffice as controls.
  const sample = Object.fromEntries(Object.entries(rows).map(([k, v]) => [k, k.startsWith('MESH_') ? v?.slice(0, 500) : v]));
  const base = new Map(auditDictionary(tables, sample).map(r => [r.table, r]));
  const controls = negativeControls(tables, sample).filter(c => !base.get(c.table).duplicateKeys);
  return { sourceCommit: JSON.parse(readFileSync(join(dir, 'CURRENT_STATE.json'), 'utf8')).sourceCommit,
    tables: results.length, permissionsGranted: false,
    negativeControls: { run: controls.length, missed: controls.filter(c => !c.detected) },
    verdicts: results.reduce((a, r) => ({ ...a, [r.verdict]: (a[r.verdict] ?? 0) + 1 }), {}), results };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.length !== 3) throw Error('Usage: osint-dictionary-audit.mjs <knowledge directory>');
  console.log(JSON.stringify(await auditDirectory(resolve(process.argv[2])), null, 1));
}
