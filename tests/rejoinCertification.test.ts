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
