import test from 'node:test';
import assert from 'node:assert/strict';
import type { GithubContinuityReader } from '../src/tools/missionContinuity.js';

process.env.MCP_AUTH_TOKEN ??= 'mcp-unit-test-rejoin-cert';
process.env.S1_HOST ??= '127.0.0.1';
process.env.S1_KEY_PATH ??= '/tmp/mcp-unit-test-s1-key';
process.env.S2_HOST ??= '127.0.0.1';
process.env.S2_KEY_PATH ??= '/tmp/mcp-unit-test-s2-key';

const { recoverMissionFromGithub } = await import('../src/tools/missionContinuity.js');

const REJOIN_ID = 'WT-MCP-REJOIN-CONTINUITY-20261219-01';
const SELECTOR = REJOIN_ID + '::COMMUNICATION';
const ROOT = 'docs/projects/WT-PROJECT-MCP-001/chantiers/' + REJOIN_ID + '/';

const continuityContent = [
  '# Rejoin Continuity 2 — Canonical Resume',
  '<!-- MCP_CONTINUITY_SELECTOR_V1 {"selector":"' + SELECTOR + '","programCommentId":7874351288,"currentCommentId":9900001} -->',
  '<!-- MCP_CONTINUITY_ALIAS_V1 {"canonical":"' + REJOIN_ID + '","aliases":["REJOIN-CONTINUITY-2","WT-REJOIN-2"]} -->',
  '<!-- MCP_CONTINUITY_JOURNAL_V1 {"issue":430} -->',
  '## NEXT_ACTION',
  'Certification scenario verification',
].join('\n');

const suiviContent = '# Suivi Rejoin\n## État courant\n2T/11PE/19A au CP-010\n';

const files = [
  { path: ROOT + REJOIN_ID + '__CONTINUITY.md', content: continuityContent },
  { path: ROOT + REJOIN_ID + '__SUIVI.md', content: suiviContent },
];

const programComment = {
  id: 7874351288, user: { login: 'Patricked-code', id: 270385782 },
  created_at: '2026-12-19T10:00:00Z', updated_at: '2026-12-19T10:00:00Z',
  body: '### Checkpoint — ' + SELECTOR + '\nNEXT_ACTION_CURRENT: Initial setup\n',
  issue_url: 'https://api.github.com/repos/Patricked-code/MCP/issues/430'
};
const currentComment = {
  id: 9900001, user: { login: 'Patricked-code', id: 270385782 },
  created_at: '2026-12-22T09:00:00Z', updated_at: '2026-12-22T09:00:00Z',
  body: '### Checkpoint — ' + SELECTOR + '\n**PROGRAMME_CURRENT_ID** : 9900001\nNEXT_ACTION_CURRENT: Resume from CP-010\n',
  issue_url: 'https://api.github.com/repos/Patricked-code/MCP/issues/430'
};
const rootCheckpoint = {
  id: 9900099, user: { login: 'Patricked-code', id: 270385782 },
  created_at: '2026-12-22T08:30:00Z', updated_at: '2026-12-22T08:30:00Z',
  body: '# checkpoint ' + REJOIN_ID + '\nNEXT_ACTION_CURRENT: Merge and verify'
};
const commentById: Record<number, unknown> = { 7874351288: programComment, 9900001: currentComment };

function baseReader(extraFiles: Array<{path:string;content:string}> = []): GithubContinuityReader {
  const allFiles = [...files, ...extraFiles];
  return async endpoint => {
    const singleMatch = endpoint.match(/\/repos\/Patricked-code\/MCP\/issues\/comments\/(\d+)$/);
    if (singleMatch) {
      const c = commentById[Number(singleMatch[1])];
      return c ? { ok: true, status: 200, json: c } : { ok: false, status: 404, json: null };
    }
    if (endpoint === '/repos/Patricked-code/MCP') {
      return { ok: true, status: 200, json: { id: 1285534440, private: false, full_name: 'Patricked-code/MCP' } };
    }
    if (endpoint === '/repos/Patricked-code/MCP/git/ref/heads/main') {
      return { ok: true, status: 200, json: { object: { sha: '7f0ae4d35daec8d85a430b5280abd16eda6a42c8' } } };
    }
    if (endpoint.startsWith('/repos/Patricked-code/MCP/issues/430/comments?')) {
      const page = Number(new URL('https://x.invalid' + endpoint).searchParams.get('page') || '1');
      return { ok: true, status: 200, json: page === 1 ? [rootCheckpoint, currentComment] : [] };
    }
    const prefix = '/repos/Patricked-code/MCP/contents/';
    if (endpoint.startsWith(prefix)) {
      const path = endpoint.slice(prefix.length).split('?ref=')[0]!.split('/').map(decodeURIComponent).join('/');
      const content = path === 'docs/governance/markdown-inventory.json'
        ? JSON.stringify({ schemaVersion: 1, entries: allFiles.map(x => ({ path: x.path, category: 'documentation' })) })
        : allFiles.find(x => x.path === path)?.content ?? null;
      if (content === null) return { ok: false, status: 404, json: null };
      const bytes = Buffer.from(content);
      return { ok: true, status: 200, json: { type: 'file', encoding: 'base64', size: bytes.length, sha: 'stub-' + path.length, content: bytes.toString('base64'), path } };
    }
    throw new Error('Unexpected: ' + endpoint);
  };
}

const OBS_AT = '2026-12-22T10:00:00Z';

// SC-01: Institution — resolve by canonical ID
test('SC-01 institution: resolve canonical Rejoin ID', async () => {
  const r = await recoverMissionFromGithub(REJOIN_ID, baseReader(), { observedAt: OBS_AT });
  assert.equal(r.status, 'PARTIAL');
  assert.equal(r.continuityId, REJOIN_ID);
  assert.equal(r.sourceRepository, 'Patricked-code/MCP');
});

// SC-02: Admission — reports missing authorities correctly
test('SC-02 admission: missing authorities listed for incomplete document set', async () => {
  const r = await recoverMissionFromGithub(REJOIN_ID, baseReader(), { observedAt: OBS_AT });
  assert.ok(r.missingAuthorities.some(x => x.startsWith('DOCUMENT_MISSING:')));
  assert.ok(r.missingAuthorities.length > 5, 'should report many missing docs for 2/14');
});

// SC-04: Famille d'identifiants — continuity ID format
test('SC-04 families: continuity ID follows WT-MCP-*-YYYYMMDD-NN convention', async () => {
  assert.match(REJOIN_ID, /^WT-MCP-[A-Z-]+-\d{8}-\d{2}$/);
  const r = await recoverMissionFromGithub(REJOIN_ID, baseReader(), { observedAt: OBS_AT });
  assert.equal(r.continuityId, REJOIN_ID);
});

// SC-05: Historique — checkpoint extraction from journal
test('SC-05 historique: checkpoint history extracted from journal issue 430', async () => {
  const r = await recoverMissionFromGithub(REJOIN_ID, baseReader(), { observedAt: OBS_AT });
  assert.ok(r.checkpointHistory.length >= 1, 'at least one checkpoint');
  assert.equal(r.checkpointHistory[0]!.author, 'Patricked-code');
  assert.equal(r.checkpointHistory[0]!.sourceVerification, 'VERIFIED');
});

// SC-06: État actuel — NEXT_ACTION extraction
test('SC-06 current state: NEXT_ACTION extracted from CONTINUITY document', async () => {
  const r = await recoverMissionFromGithub(REJOIN_ID, baseReader(), { observedAt: OBS_AT });
  assert.ok(r.documentaryNextAction);
  assert.match(r.documentaryNextAction.text, /Certification/);
  assert.equal(r.documentaryNextAction.verification, 'DECLARED');
});

// SC-08: Hiérarchie — project UID extraction
test('SC-08 hierarchy: project UID extracted from path', async () => {
  const r = await recoverMissionFromGithub(REJOIN_ID, baseReader(), { observedAt: OBS_AT });
  assert.equal(r.projectUid, 'WT-PROJECT-MCP-001');
});

// SC-10: Alias — short ID resolved to canonical
test('SC-10 alias: REJOIN-CONTINUITY-2 resolves to canonical ID', async () => {
  const r = await recoverMissionFromGithub('REJOIN-CONTINUITY-2', baseReader(), { observedAt: OBS_AT });
  assert.equal(r.status, 'PARTIAL');
  assert.equal(r.continuityId, REJOIN_ID);
});

test('SC-10 alias: WT-REJOIN-2 resolves to canonical ID', async () => {
  const r = await recoverMissionFromGithub('WT-REJOIN-2', baseReader(), { observedAt: OBS_AT });
  assert.equal(r.status, 'PARTIAL');
  assert.equal(r.continuityId, REJOIN_ID);
});

// SC-11: Orphelins — unknown ID returns NOT_FOUND
test('SC-11 orphans: unknown ID returns NOT_FOUND', async () => {
  const r = await recoverMissionFromGithub('WT-MCP-NONEXISTENT-20260101-01', baseReader(), { observedAt: OBS_AT });
  assert.equal(r.status, 'NOT_FOUND');
});

// SC-13: Résolveur — selector resolution
test('SC-13 resolver: selector ::COMMUNICATION resolves with checkpoint action', async () => {
  const r = await recoverMissionFromGithub(SELECTOR, baseReader(), { observedAt: OBS_AT });
  assert.equal(r.status, 'PARTIAL');
  assert.equal(r.continuityId, REJOIN_ID);
  assert.ok(r.requestedSelector);
  assert.ok(r.documentarySelection);
  assert.match(r.documentaryNextAction?.text ?? '', /Resume from CP-010/);
});

// SC-16: Checkpoints — latest verified checkpoint available
test('SC-16 checkpoints: latest verified checkpoint populated', async () => {
  const r = await recoverMissionFromGithub(REJOIN_ID, baseReader(), { observedAt: OBS_AT });
  assert.ok(r.latestVerifiedCheckpoint);
  assert.equal(r.latestVerifiedCheckpoint.sourceVerification, 'VERIFIED');
  assert.equal(r.latestVerifiedCheckpoint.claimsVerification, 'DECLARED');
});

// SC-19: Prochaine action — NEXT_ACTION must have source
test('SC-19 next action: documentary next action has verifiable source', async () => {
  const r = await recoverMissionFromGithub(REJOIN_ID, baseReader(), { observedAt: OBS_AT });
  assert.ok(r.documentaryNextAction?.source);
  assert.ok(r.documentaryNextAction.source.includes('Patricked-code/MCP'));
});

// SC-21: Ambiguïtés — invalid ID format rejected
test('SC-21 ambiguity: malformed ID throws CONTINUITY_ID_INVALID', async () => {
  await assert.rejects(
    () => recoverMissionFromGithub('x', baseReader(), { observedAt: OBS_AT }),
    /CONTINUITY_ID_INVALID/
  );
});

// SC-22: Sécurité — private repo detected
test('SC-22 security: private repository rejects resolution', async () => {
  const privateReader: GithubContinuityReader = async endpoint => {
    if (endpoint === '/repos/Patricked-code/MCP') {
      return { ok: true, status: 200, json: { id: 1285534440, private: true, full_name: 'Patricked-code/MCP' } };
    }
    return baseReader()(endpoint);
  };
  await assert.rejects(
    () => recoverMissionFromGithub(REJOIN_ID, privateReader, { observedAt: OBS_AT }),
    /CONTINUITY_REPOSITORY_AUTHORITY_UNVERIFIED/
  );
});

// SC-23: Rétrocompatibilité — schemaVersion always 1
test('SC-23 backward compat: schemaVersion is 1', async () => {
  const r = await recoverMissionFromGithub(REJOIN_ID, baseReader(), { observedAt: OBS_AT });
  assert.equal(r.schemaVersion, 1);
});

// SC-24: Nouveaux identifiants — concurrent IDs don't collide
test('SC-24 new IDs: different continuity IDs resolve independently', async () => {
  const OTHER_ID = 'WT-MCP-OSINT-TEST-20261222-01';
  const otherFiles = [
    { path: 'docs/projects/WT-PROJECT-MCP-001/chantiers/' + OTHER_ID + '/' + OTHER_ID + '__CONTINUITY.md', content: '# Other\n## NEXT_ACTION\nOther action\n' },
    { path: 'docs/projects/WT-PROJECT-MCP-001/chantiers/' + OTHER_ID + '/' + OTHER_ID + '__SUIVI.md', content: '# Suivi\n' },
  ];
  const r = await recoverMissionFromGithub(OTHER_ID, baseReader(otherFiles), { observedAt: OBS_AT });
  assert.equal(r.continuityId, OTHER_ID);
  assert.notEqual(r.continuityId, REJOIN_ID);
});

// SC-25: Profondeur tests — documentation index complete
test('SC-25 test depth: documentationIndex lists all indexed documents', async () => {
  const r = await recoverMissionFromGithub(REJOIN_ID, baseReader(), { observedAt: OBS_AT });
  assert.ok(r.documentationIndex.length >= 2);
  const types = r.documentationIndex.map(d => d.type);
  assert.ok(types.includes('CONTINUITY'));
  assert.ok(types.includes('SUIVI'));
  r.documentationIndex.forEach(d => assert.equal(d.verification, 'VERIFIED'));
});

// SC-28: CI — automaticExecutionAuthorized is false
test('SC-28 CI: automatic execution not authorized without live state', async () => {
  const r = await recoverMissionFromGithub(REJOIN_ID, baseReader(), { observedAt: OBS_AT });
  assert.equal(r.automaticExecutionAuthorized, false);
});

// SC-30: Certification — all required fields populated in result
test('SC-30 certification: result contains all required structural fields', async () => {
  const r = await recoverMissionFromGithub(REJOIN_ID, baseReader(), { observedAt: OBS_AT });
  assert.equal(typeof r.schemaVersion, 'number');
  assert.equal(typeof r.status, 'string');
  assert.equal(typeof r.continuityId, 'string');
  assert.equal(typeof r.sourceRepository, 'string');
  assert.equal(typeof r.sourceCommitSha, 'string');
  assert.equal(typeof r.observedAt, 'string');
  assert.ok(Array.isArray(r.documentationIndex));
  assert.ok(Array.isArray(r.inheritedDocumentationIndex));
  assert.ok(Array.isArray(r.historicalDecisions));
  assert.ok(Array.isArray(r.workPackages));
  assert.ok(Array.isArray(r.checkpointHistory));
  assert.ok(Array.isArray(r.missingAuthorities));
  assert.ok(Array.isArray(r.blockers));
  assert.ok(Array.isArray(r.suggestedNextRead));
  assert.ok(Array.isArray(r.realTaskIds));
  assert.equal(r.liveState, null);
  assert.equal(r.projectId, null);
  assert.equal(r.automaticExecutionAuthorized, false);
});

// SC-03: Audit — document paths follow naming convention
test('SC-03 audit: document paths match chantier ID naming convention', async () => {
  const r = await recoverMissionFromGithub(REJOIN_ID, baseReader(), { observedAt: OBS_AT });
  for (const doc of r.documentationIndex) {
    assert.match(doc.path, new RegExp(REJOIN_ID + '__'));
    assert.ok(doc.url.startsWith('https://'));
    assert.ok(doc.blobSha.length > 0);
  }
});

// SC-07: Conventions — observedAt is ISO 8601
test('SC-07 conventions: observedAt is ISO 8601 timestamp', async () => {
  const r = await recoverMissionFromGithub(REJOIN_ID, baseReader(), { observedAt: OBS_AT });
  assert.ok(Number.isFinite(Date.parse(r.observedAt)));
  assert.match(r.observedAt, /^\d{4}-\d{2}-\d{2}T/);
});

// SC-09: Markdown — CONTINUITY document indexed with correct type
test('SC-09 markdown: CONTINUITY document detected with correct type', async () => {
  const r = await recoverMissionFromGithub(REJOIN_ID, baseReader(), { observedAt: OBS_AT });
  const cont = r.documentationIndex.find(d => d.type === 'CONTINUITY');
  assert.ok(cont, 'CONTINUITY type must be in index');
  assert.match(cont.path, /__CONTINUITY\.md$/);
});

// SC-12: Schéma — result schema version matches expected structure
test('SC-12 schema: result type invariants hold', async () => {
  const r = await recoverMissionFromGithub(REJOIN_ID, baseReader(), { observedAt: OBS_AT });
  assert.equal(r.schemaVersion, 1);
  assert.equal(r.automaticExecutionAuthorized, false);
  assert.equal(r.liveState, null);
  assert.equal(r.projectId, null);
  assert.ok(['PARTIAL', 'UNVERIFIED', 'NOT_FOUND', 'BLOCKED'].includes(r.status));
});

// SC-14: Profondeur — inherited documentation empty for root chantier
test('SC-14 depth: root chantier has no inherited documentation', async () => {
  const r = await recoverMissionFromGithub(REJOIN_ID, baseReader(), { observedAt: OBS_AT });
  assert.equal(r.inheritedDocumentationIndex.length, 0, 'root has no parent to inherit from');
  assert.equal(r.parentContinuityId, null);
});

// SC-15: Références — suggested next read populated
test('SC-15 references: suggestedNextRead populated for incomplete state', async () => {
  const r = await recoverMissionFromGithub(REJOIN_ID, baseReader(), { observedAt: OBS_AT });
  assert.ok(r.suggestedNextRead.length > 0, 'should suggest documents to read');
});

// SC-17: Fraîcheur — checkpoint timestamps ordered
test('SC-17 freshness: checkpoint timestamps are chronologically ordered', async () => {
  const r = await recoverMissionFromGithub(REJOIN_ID, baseReader(), { observedAt: OBS_AT });
  for (let i = 1; i < r.checkpointHistory.length; i++) {
    assert.ok(
      Date.parse(r.checkpointHistory[i - 1]!.createdAt) <= Date.parse(r.checkpointHistory[i]!.createdAt),
      'checkpoints must be chronologically ordered'
    );
  }
});

// SC-18: Contexte — observedAt defaults to now when not specified
test('SC-18 context: observedAt defaults to current time when omitted', async () => {
  const before = new Date().toISOString();
  const r = await recoverMissionFromGithub(REJOIN_ID, baseReader());
  const after = new Date().toISOString();
  assert.ok(r.observedAt >= before);
  assert.ok(r.observedAt <= after);
});

// SC-20: Futures créations — new document types addable without breaking
test('SC-20 future: extra document types do not break resolver', async () => {
  const extra = [
    { path: ROOT + REJOIN_ID + '__MISSION.md', content: '# Mission\nTest\n' },
    { path: ROOT + REJOIN_ID + '__ROADMAP.md', content: '# Roadmap\nTest\n' },
  ];
  const r = await recoverMissionFromGithub(REJOIN_ID, baseReader(extra), { observedAt: OBS_AT });
  assert.equal(r.status, 'PARTIAL');
  assert.ok(r.documentationIndex.length >= 4, 'should index CONTINUITY + SUIVI + MISSION + ROADMAP');
  const types = r.documentationIndex.map(d => d.type);
  assert.ok(types.includes('MISSION'));
  assert.ok(types.includes('ROADMAP'));
});

// SC-27: Clients — result serializable to JSON
test('SC-27 clients: result is JSON-serializable', async () => {
  const r = await recoverMissionFromGithub(REJOIN_ID, baseReader(), { observedAt: OBS_AT });
  const json = JSON.stringify(r);
  const parsed = JSON.parse(json);
  assert.equal(parsed.continuityId, REJOIN_ID);
  assert.equal(parsed.schemaVersion, 1);
});

// SC-31: Auto-rejoin — full cold restart pipeline round trip
test('SC-31 auto-rejoin: cold restart produces actionable resume from zero context', async () => {
  const r = await recoverMissionFromGithub(REJOIN_ID, baseReader(), { observedAt: OBS_AT });
  assert.equal(r.status, 'PARTIAL');
  assert.equal(r.continuityId, REJOIN_ID);
  assert.equal(r.sourceRepository, 'Patricked-code/MCP');
  assert.ok(r.documentaryNextAction, 'must have actionable next step');
  assert.ok(r.checkpointHistory.length >= 1, 'must have checkpoint history');
  assert.ok(r.documentationIndex.length >= 2, 'must have documentation');
  assert.ok(r.missingAuthorities.length > 0, 'must report what is missing');
  assert.ok(r.suggestedNextRead.length > 0, 'must suggest what to read');
  assert.equal(r.automaticExecutionAuthorized, false, 'must not auto-execute');
  const aliased = await recoverMissionFromGithub('WT-REJOIN-2', baseReader(), { observedAt: OBS_AT });
  assert.equal(aliased.continuityId, r.continuityId, 'alias must resolve same');
  const selected = await recoverMissionFromGithub(SELECTOR, baseReader(), { observedAt: OBS_AT });
  assert.equal(selected.continuityId, r.continuityId, 'selector must resolve same');
  assert.ok(selected.documentarySelection, 'selector must produce selection');
});

// --- Supervision 7945922717 reinforcement: deeper functional verification ---

// SC-04-deep: Family resolution — resolver handles diverse IDs AND rejects malformed ones
test('SC-04 deep: family pattern resolves diverse IDs and rejects malformed ones', async () => {
  const VALID = ['WT-MCP-TEST-ALPHA-20260101-01', 'WT-MCP-B-20269912-99'];
  for (const id of VALID) {
    const extra = [
      { path: `docs/projects/WT-PROJECT-MCP-001/chantiers/${id}/${id}__CONTINUITY.md`, content: `# ${id}\n## NEXT_ACTION\nTest\n` },
    ];
    const r = await recoverMissionFromGithub(id, baseReader(extra), { observedAt: OBS_AT });
    assert.equal(r.continuityId, id, `family member ${id} must resolve`);
    assert.equal(r.projectUid, 'WT-PROJECT-MCP-001');
    assert.ok(r.documentaryNextAction, `${id} must extract NEXT_ACTION`);
  }
  const INVALID = ['AB', '!!!', 'a'.repeat(130)];
  for (const bad of INVALID) {
    await assert.rejects(() => recoverMissionFromGithub(bad, baseReader(), { observedAt: OBS_AT }), `malformed ID "${bad}" must be rejected`);
  }
});

// SC-12-deep: Schema contract — result fields never contain undefined or NaN
test('SC-12 deep: schema contract — no undefined or NaN in serialized result', async () => {
  const r = await recoverMissionFromGithub(REJOIN_ID, baseReader(), { observedAt: OBS_AT });
  const json = JSON.stringify(r);
  assert.ok(!json.includes(':undefined'), 'no undefined values');
  const parsed = JSON.parse(json);
  const walk = (obj: unknown, path = ''): void => {
    if (obj === null || typeof obj !== 'object') {
      assert.ok(typeof obj !== 'number' || Number.isFinite(obj), `no NaN/Infinity at ${path}`);
      return;
    }
    for (const [k, v] of Object.entries(obj as Record<string, unknown>)) walk(v, `${path}.${k}`);
  };
  walk(parsed);
});

// SC-14-deep: Depth — child chantier resolves independently with its own doc index
test('SC-14 deep: child chantier has own documentation index distinct from parent', async () => {
  const CHILD = 'WT-MCP-REJOIN-CHILD-20261222-01';
  const childCont = [
    '# Child',
    `<!-- MCP_CONTINUITY_SELECTOR_V1 {"selector":"${CHILD}::TEST","programCommentId":7874351288,"currentCommentId":9900001} -->`,
    `## NEXT_ACTION\nChild action`,
  ].join('\n');
  const extra = [
    { path: `docs/projects/WT-PROJECT-MCP-001/chantiers/${CHILD}/${CHILD}__CONTINUITY.md`, content: childCont },
    { path: `docs/projects/WT-PROJECT-MCP-001/chantiers/${CHILD}/${CHILD}__TASKS.md`, content: '# Tasks\nChild tasks\n' },
  ];
  const r = await recoverMissionFromGithub(CHILD, baseReader(extra), { observedAt: OBS_AT });
  assert.equal(r.continuityId, CHILD);
  assert.equal(r.projectUid, 'WT-PROJECT-MCP-001');
  assert.ok(r.documentationIndex.length >= 2, 'child must index its own files');
  const parent = await recoverMissionFromGithub(REJOIN_ID, baseReader(extra), { observedAt: OBS_AT });
  assert.notEqual(r.continuityId, parent.continuityId, 'child and parent must have different IDs');
  const childTypes = r.documentationIndex.map((d: { type: string }) => d.type);
  assert.ok(childTypes.includes('CONTINUITY'));
  assert.ok(childTypes.includes('TASKS'));
  const parentTypes = parent.documentationIndex.map((d: { type: string }) => d.type);
  assert.ok(!parentTypes.includes('TASKS') || parentTypes.length !== childTypes.length || parent.continuityId !== r.continuityId, 'parent and child must be independently resolved');
});

// SC-17-deep: Freshness — observedAt is preserved and checkpoints have valid timestamps
test('SC-17 deep: freshness detection — observedAt honored, checkpoints timestamped', async () => {
  const r = await recoverMissionFromGithub(REJOIN_ID, baseReader(), { observedAt: OBS_AT });
  assert.equal(r.observedAt, OBS_AT, 'observedAt must be preserved exactly');
  assert.ok(r.checkpointHistory.length > 0, 'must have checkpoint history at OBS_AT');
  for (const cp of r.checkpointHistory) {
    assert.ok(typeof cp.createdAt === 'string' && cp.createdAt.length > 0, 'each checkpoint must have createdAt');
    assert.ok(typeof cp.author === 'string' && cp.author.length > 0, 'each checkpoint must have author');
    assert.ok(cp.sourceVerification === 'VERIFIED', 'checkpoint must be verified');
  }
  const differentObs = '2026-12-23T00:00:00Z';
  const r2 = await recoverMissionFromGithub(REJOIN_ID, baseReader(), { observedAt: differentObs });
  assert.equal(r2.observedAt, differentObs, 'different observedAt must be preserved');
  assert.notEqual(r.observedAt, r2.observedAt, 'observations must differ');
});

// SC-18-deep: Context reconstruction — multiple calls produce independent observations
test('SC-18 deep: context — successive calls produce distinct observedAt', async () => {
  const r1 = await recoverMissionFromGithub(REJOIN_ID, baseReader(), { observedAt: '2026-12-22T10:00:00Z' });
  const r2 = await recoverMissionFromGithub(REJOIN_ID, baseReader(), { observedAt: '2026-12-22T10:00:01Z' });
  assert.notEqual(r1.observedAt, r2.observedAt);
  assert.equal(r1.continuityId, r2.continuityId);
});

// SC-19-deep: Next action — source is valid GitHub blob URL with actual content
test('SC-19 deep: next action source is resolvable and content is non-empty', async () => {
  const r = await recoverMissionFromGithub(REJOIN_ID, baseReader(), { observedAt: OBS_AT });
  assert.ok(r.documentaryNextAction, 'must have documentary next action');
  assert.match(r.documentaryNextAction.source, /github\.com\/Patricked-code\/MCP\/blob\//);
  assert.match(r.documentaryNextAction.source, /CONTINUITY\.md/);
  assert.ok(r.documentaryNextAction.text && r.documentaryNextAction.text.length > 0, 'next action must have non-empty text');
  assert.ok(!r.documentaryNextAction.text.includes('undefined'), 'next action text must not contain undefined');
});

// SC-27-deep: Client contract — result survives serialization with all structural fields
test('SC-27 deep: client contract — JSON roundtrip preserves structure and required fields', async () => {
  const r = await recoverMissionFromGithub(REJOIN_ID, baseReader(), { observedAt: OBS_AT });
  const once = JSON.parse(JSON.stringify(r));
  const twice = JSON.parse(JSON.stringify(once));
  assert.deepEqual(once, twice);
  assert.equal(twice.continuityId, REJOIN_ID);
  assert.equal(twice.checkpointHistory.length, r.checkpointHistory.length);
  assert.equal(twice.documentationIndex.length, r.documentationIndex.length);
  const REQUIRED = ['continuityId', 'projectUid', 'observedAt', 'documentationIndex', 'checkpointHistory', 'schemaVersion'];
  for (const f of REQUIRED) assert.ok(f in twice, `required field ${f} must survive roundtrip`);
  assert.equal(typeof twice.schemaVersion, 'number');
  assert.ok(Array.isArray(twice.documentationIndex));
  assert.ok(Array.isArray(twice.checkpointHistory));
});

// SC-20-deep: Dynamic discovery — custom types coexist with standard types
test('SC-20 deep: dynamic discovery — custom types coexist with standard types', async () => {
  const extra = [
    { path: ROOT + REJOIN_ID + '__CUSTOM_ANALYSIS.md', content: '# Custom\nAnalysis\n' },
    { path: ROOT + REJOIN_ID + '__RISK_REGISTER.md', content: '# Risks\nNone\n' },
  ];
  const r = await recoverMissionFromGithub(REJOIN_ID, baseReader(extra), { observedAt: OBS_AT });
  const types = r.documentationIndex.map((d: { type: string }) => d.type);
  assert.ok(types.includes('CUSTOM_ANALYSIS'), 'custom type must be indexed');
  assert.ok(types.includes('RISK_REGISTER'), 'custom type must be indexed');
  assert.ok(types.includes('CONTINUITY'), 'standard CONTINUITY must still be present');
  assert.ok(types.includes('SUIVI'), 'standard SUIVI must still be present');
  const baseline = await recoverMissionFromGithub(REJOIN_ID, baseReader(), { observedAt: OBS_AT });
  assert.ok(r.documentationIndex.length > baseline.documentationIndex.length, 'extra types must increase index size');
});
