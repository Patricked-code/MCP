import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { createHash } from 'node:crypto';
import {
  createScriptCandidateEntry, addToCatalog, lookupCandidate,
  validateCatalog, computeCatalogDigest, validateScriptArguments, catalogVerifiedScript, bindScriptArguments,
  type ScriptArgument, type ScriptCatalog, type ScriptCandidateEntry
} from '../src/infrastructureLifecycle/scriptCatalog.js';

const revision = 'a'.repeat(40);
const sha256 = createHash('sha256').update('test').digest('hex');
const candidate = { revision, sourcePath: 'scripts/backup.sh', sha256 };
const args: ScriptArgument[] = [
  { name: 'TARGET_HOST', type: 'string', required: true, description: 'Server hostname' },
  { name: 'DRY_RUN', type: 'boolean', required: false, description: 'Dry run mode' }
];
const fixedNow = () => 1700000000000;

describe('TB-W3-AILM-05: versioned script catalog', () => {
  test('creates a valid catalog entry with typed arguments', () => {
    const result = createScriptCandidateEntry('PRC17A-v1', candidate, 'PRC17A', args, 100, true, true, fixedNow);
    assert.ok(result.ok);
    assert.equal(result.entry.id, 'PRC17A-v1');
    assert.equal(result.entry.revision, revision);
    assert.equal(result.entry.sha256, sha256);
    assert.equal(result.entry.operation, 'PRC17A');
    assert.equal(result.entry.arguments.length, 2);
    assert.equal(result.entry.immutable, true);
    assert.equal(result.entry.effectAuthorized, false);
    assert.equal(result.entry.executionAuthorized, false);
    assert.equal(result.catalog.entries.length, 1);
  });

  test('rejects invalid candidate id', () => {
    const result = createScriptCandidateEntry('', candidate, 'PRC17A', [], 100, true, true);
    assert.ok(!result.ok);
    assert.equal(result.reason, 'INVALID_CANDIDATE_ID');
  });

  test('rejects invalid revision', () => {
    const bad = { ...candidate, revision: 'xyz' };
    const result = createScriptCandidateEntry('v1', bad, 'op', [], 10, false, false);
    assert.ok(!result.ok);
    assert.equal(result.reason, 'INVALID_REVISION');
  });

  test('rejects duplicate argument names', () => {
    const dup: ScriptArgument[] = [
      { name: 'HOST', type: 'string', required: true, description: 'a' },
      { name: 'HOST', type: 'integer', required: false, description: 'b' }
    ];
    const check = validateScriptArguments(dup);
    assert.ok(!check.valid);
    assert.ok(check.reason.includes('DUPLICATE_ARGUMENT'));
  });

  test('add to catalog prevents duplicate id', () => {
    const r1 = createScriptCandidateEntry('v1', candidate, 'PRC17A', [], 50, true, true, fixedNow);
    assert.ok(r1.ok);
    const r2 = addToCatalog(r1.catalog, r1.entry);
    assert.ok(!r2.ok);
    assert.equal(r2.reason, 'DUPLICATE_CANDIDATE_ID');
  });

  test('add to catalog prevents duplicate revision+path', () => {
    const r1 = createScriptCandidateEntry('v1', candidate, 'PRC17A', [], 50, true, true, fixedNow);
    assert.ok(r1.ok);
    const entry2: ScriptCandidateEntry = { ...r1.entry, id: 'v2' };
    const r2 = addToCatalog(r1.catalog, entry2);
    assert.ok(!r2.ok);
    assert.equal(r2.reason, 'DUPLICATE_REVISION_PATH');
  });

  test('add to catalog succeeds with different entry', () => {
    const r1 = createScriptCandidateEntry('v1', candidate, 'PRC17A', [], 50, true, true, fixedNow);
    assert.ok(r1.ok);
    const otherRevision = 'b'.repeat(40);
    const otherSha = createHash('sha256').update('other').digest('hex');
    const r2 = createScriptCandidateEntry('v2', { revision: otherRevision, sourcePath: 'scripts/cleanup.sh', sha256: otherSha }, 'PRC17B', args, 200, true, true, fixedNow);
    assert.ok(r2.ok);
    const added = addToCatalog(r1.catalog, r2.entry);
    assert.ok(added.ok);
    assert.equal(added.catalog.entries.length, 2);
  });

  test('lookup returns entry by id', () => {
    const r1 = createScriptCandidateEntry('v1', candidate, 'PRC17A', [], 50, true, true, fixedNow);
    assert.ok(r1.ok);
    const found = lookupCandidate(r1.catalog, 'v1');
    assert.ok(found);
    assert.equal(found.id, 'v1');
    const missing = lookupCandidate(r1.catalog, 'v2');
    assert.equal(missing, null);
  });

  test('catalog digest is deterministic', () => {
    const r1 = createScriptCandidateEntry('v1', candidate, 'PRC17A', [], 50, true, true, fixedNow);
    assert.ok(r1.ok);
    const d1 = computeCatalogDigest(r1.catalog.entries);
    const d2 = computeCatalogDigest(r1.catalog.entries);
    assert.equal(d1, d2);
    assert.equal(d1, r1.catalog.catalogDigest);
  });

  test('validate catalog detects tampered digest', () => {
    const r1 = createScriptCandidateEntry('v1', candidate, 'PRC17A', [], 50, true, true, fixedNow);
    assert.ok(r1.ok);
    const tampered = { ...r1.catalog, catalogDigest: 'f'.repeat(64) };
    const check = validateCatalog(tampered);
    assert.ok(!check.valid);
    assert.equal(check.reason, 'CATALOG_DIGEST_MISMATCH');
  });

  test('validate catalog accepts valid catalog', () => {
    const r1 = createScriptCandidateEntry('v1', candidate, 'PRC17A', [], 50, true, true, fixedNow);
    assert.ok(r1.ok);
    const check = validateCatalog(r1.catalog);
    assert.ok(check.valid);
  });

  test('entries are immutable: effectAuthorized and executionAuthorized always false', () => {
    const r1 = createScriptCandidateEntry('v1', candidate, 'PRC17A', args, 100, true, true, fixedNow);
    assert.ok(r1.ok);
    assert.equal(r1.entry.effectAuthorized, false);
    assert.equal(r1.entry.executionAuthorized, false);
    const badEntry = { ...r1.entry, effectAuthorized: true as any };
    const check = validateCatalog({ schemaVersion: 1, entries: [badEntry], catalogDigest: computeCatalogDigest([badEntry]) });
    assert.ok(!check.valid);
  });

  test('add to catalog detects digest mismatch in existing catalog', () => {
    const r1 = createScriptCandidateEntry('v1', candidate, 'PRC17A', [], 50, true, true, fixedNow);
    assert.ok(r1.ok);
    const tampered: ScriptCatalog = { ...r1.catalog, catalogDigest: 'a'.repeat(64) };
    const otherEntry: ScriptCandidateEntry = { ...r1.entry, id: 'v2', revision: 'b'.repeat(40), sourcePath: 'scripts/other.sh' };
    const result = addToCatalog(tampered, otherEntry);
    assert.ok(!result.ok);
    assert.equal(result.reason, 'CATALOG_DIGEST_MISMATCH');
  });
});

describe('TB-W3-AILM-05: catalog integrity and verified admission', () => {
  test('any change to a cataloged entry breaks the catalog digest', () => {
    const r = createScriptCandidateEntry('v1', candidate, 'PRC17A', args, 50, false, false, fixedNow);
    assert.ok(r.ok);
    const changes: Partial<ScriptCandidateEntry>[] = [
      { sourcePath: 'scripts/other.sh' }, { bytes: 51 }, { syntaxVerified: true }, { sourceVerified: true },
      { catalogedAt: '2026-12-30T00:00:00.000Z' }, { arguments: [] },
      { arguments: [{ ...args[0]!, required: false }, args[1]!] }
    ];
    for (const change of changes) {
      const check = validateCatalog({ ...r.catalog, entries: [{ ...r.entry, ...change }] });
      assert.deepEqual(check, { valid: false, reason: 'CATALOG_DIGEST_MISMATCH' }, JSON.stringify(change));
    }
  });

  test('digest survives a JSON round trip with reordered keys', () => {
    const r = createScriptCandidateEntry('v1', candidate, 'PRC17A', args, 50, true, true, fixedNow);
    assert.ok(r.ok);
    const reordered = Object.fromEntries(Object.entries(r.entry).reverse());
    assert.ok(validateCatalog(JSON.parse(JSON.stringify({ ...r.catalog, entries: [reordered] }))).valid);
  });

  // Same endpoints as infrastructureLifecycleScriptRevision.test.ts, real admission code.
  const source = Buffer.from('#!/bin/bash\nexit 0\n');
  const path = 'scripts/fixture-maintenance.sh';
  const blob = createHash('sha1').update('blob ' + source.length + '\0').update(source).digest('hex');
  const verified = { revision, sourcePath: path, sha256: createHash('sha256').update(source).digest('hex') };
  const read = async (endpoint: string) => {
    const ok = (json: unknown) => ({ ok: true, status: 200, json });
    if (endpoint.includes('/branches/')) return ok({ commit: { sha: revision } });
    if (endpoint.includes('/check-runs?')) return ok({ total_count: 1, check_runs: [
      { name: 'validate', head_sha: revision, status: 'completed', conclusion: 'success' }] });
    if (endpoint.endsWith('/status')) return ok({ state: 'pending', total_count: 0 });
    if (endpoint.includes('/git/trees/')) return ok({ truncated: false, tree: [{ path, type: 'blob', mode: '100755', sha: blob }] });
    if (endpoint.includes('/contents/')) return ok({ type: 'file', path, encoding: 'base64', size: source.length, content: source.toString('base64'), sha: blob });
    throw Error('unexpected endpoint');
  };

  test('verified entry takes size and verification from the admitted source, not the caller', async () => {
    const r = await catalogVerifiedScript('PRC17A-v1', verified, 'PRC17A', args, read, undefined, fixedNow);
    assert.ok(r.ok);
    assert.equal(r.entry.bytes, source.length);
    assert.equal(r.entry.sourceVerified, true);
    assert.equal(r.entry.syntaxVerified, true);
    assert.equal(r.entry.executionAuthorized, false);
    assert.ok(validateCatalog(r.catalog).valid);
  });

  test('unverified source or syntax never enters the catalog', async () => {
    assert.deepEqual(await catalogVerifiedScript('v1', { ...verified, sha256 }, 'PRC17A', args, read),
      { ok: false, reason: 'SCRIPT_SOURCE_DIGEST_MISMATCH' });
    assert.deepEqual(await catalogVerifiedScript('v1', verified, 'PRC17A', args, read, async () => false),
      { ok: false, reason: 'SCRIPT_SYNTAX_NOT_VERIFIED' });
  });
});

describe('TB-W3-AILM-05: a reloaded catalog obeys the rules used to build it', () => {
  const entry = () => {
    const r = createScriptCandidateEntry('v1', candidate, 'PRC17A', args, 50, true, true, fixedNow);
    assert.ok(r.ok);
    return r.entry;
  };
  const reload = (entries: ScriptCandidateEntry[]) =>
    validateCatalog({ schemaVersion: 1, entries, catalogDigest: computeCatalogDigest(entries) });

  test('path leaving scripts/ is refused even with a matching digest', () => {
    for (const sourcePath of ['scripts/a/../../b.sh', 'scripts/a//b.sh', 'scripts/a/./b.sh'])
      assert.deepEqual(reload([{ ...entry(), sourcePath }]), { valid: false, reason: 'CATALOG_SCHEMA_INVALID' }, sourcePath);
  });

  test('duplicate argument names are refused', () => {
    assert.deepEqual(reload([{ ...entry(), arguments: [args[0]!, { ...args[0]!, type: 'integer' }] }]),
      { valid: false, reason: 'DUPLICATE_ARGUMENT: TARGET_HOST' });
  });

  test('two entries for the same script revision are refused', () => {
    assert.deepEqual(reload([entry(), { ...entry(), id: 'v2' }]), { valid: false, reason: 'DUPLICATE_REVISION_PATH: v2' });
  });
});

describe('TB-W3-AILM-05: argument values are checked against their declared type', () => {
  const declared: ScriptArgument[] = [
    { name: 'TARGET_HOST', type: 'string', required: true, description: '' },
    { name: 'DRY_RUN', type: 'boolean', required: false, description: '' },
    { name: 'KEEP', type: 'integer', required: false, description: '' },
    { name: 'DESTINATION', type: 'path', required: false, description: '' }
  ];
  const make = (list = declared, syntax = true, source = true) => {
    const r = createScriptCandidateEntry('v1', candidate, 'PRC17A', list, 50, syntax, source, fixedNow);
    assert.ok(r.ok);
    return r.catalog;
  };

  test('declared values are accepted unchanged and authorize nothing', () => {
    const values = { TARGET_HOST: 's2', DRY_RUN: false, KEEP: 0, DESTINATION: '/srv/backup/s2' };
    assert.deepEqual(bindScriptArguments(make(), 'v1', values), { ok: true, values, executionAuthorized: false });
    assert.deepEqual(bindScriptArguments(make(), 'v1', { TARGET_HOST: 's2' }),
      { ok: true, values: { TARGET_HOST: 's2' }, executionAuthorized: false });
  });

  test('missing, undeclared and mistyped values are refused without echoing them', () => {
    const cases: [unknown, string][] = [
      [{}, 'MISSING_ARGUMENT: TARGET_HOST'],
      [{ TARGET_HOST: undefined }, 'MISSING_ARGUMENT: TARGET_HOST'],
      [{ TARGET_HOST: 's2', EXTRA: 'private-value' }, 'UNDECLARED_ARGUMENT'],
      [{ TARGET_HOST: 7 }, 'INVALID_ARGUMENT: TARGET_HOST'],
      [{ TARGET_HOST: '' }, 'INVALID_ARGUMENT: TARGET_HOST'],
      [{ TARGET_HOST: 'a\nb' }, 'INVALID_ARGUMENT: TARGET_HOST'],
      [{ TARGET_HOST: 'a\0b' }, 'INVALID_ARGUMENT: TARGET_HOST'],
      [{ TARGET_HOST: 'x'.repeat(1001) }, 'INVALID_ARGUMENT: TARGET_HOST'],
      [{ TARGET_HOST: 's2', DRY_RUN: 'false' }, 'INVALID_ARGUMENT: DRY_RUN'],
      [{ TARGET_HOST: 's2', KEEP: '3' }, 'INVALID_ARGUMENT: KEEP'],
      [{ TARGET_HOST: 's2', KEEP: 1.5 }, 'INVALID_ARGUMENT: KEEP'],
      [{ TARGET_HOST: 's2', KEEP: 2 ** 53 }, 'INVALID_ARGUMENT: KEEP'],
      [null, 'ARGUMENT_VALUES_INVALID'], [[], 'ARGUMENT_VALUES_INVALID'], ['x', 'ARGUMENT_VALUES_INVALID']
    ];
    for (const [values, reason] of cases)
      assert.deepEqual(bindScriptArguments(make(), 'v1', values), { ok: false, reason }, JSON.stringify(values));
  });

  test('a path value is absolute and normalized', () => {
    for (const DESTINATION of ['srv/x', '/', '/srv/../etc', '/srv//x', '/srv/./x', '/srv/x/', '/srv/x\ny', '~/x'])
      assert.deepEqual(bindScriptArguments(make(), 'v1', { TARGET_HOST: 's2', DESTINATION }),
        { ok: false, reason: 'INVALID_ARGUMENT: DESTINATION' }, DESTINATION);
  });

  test('a declared rule nothing can check is refused, never ignored', () => {
    assert.deepEqual(bindScriptArguments(make([{ ...declared[0]!, validation: '^s[12]$' }]), 'v1', { TARGET_HOST: 's2' }),
      { ok: false, reason: 'VALIDATION_RULE_NOT_SUPPORTED: TARGET_HOST' });
  });

  test('an unverified script receives no arguments', () => {
    for (const unverified of [make(declared, false, true), make(declared, true, false)])
      assert.deepEqual(bindScriptArguments(unverified, 'v1', { TARGET_HOST: 's2' }), { ok: false, reason: 'CANDIDATE_NOT_VERIFIED' });
  });

  test('only plain data is accepted, nothing is silently dropped', () => {
    const optional = make([{ ...declared[1]! }]);
    const hidden = Object.defineProperty({}, 'DRY_RUN', { value: true, enumerable: false });
    const computed = Object.defineProperty({}, 'DRY_RUN', { get: () => true, enumerable: true });
    for (const [label, values] of [
      ['Date', new Date()], ['Map', new Map([['DRY_RUN', true]])], ['inherited', Object.create({ DRY_RUN: true })],
      ['class', new (class { DRY_RUN = true; })()], ['symbol', { [Symbol('DRY_RUN')]: true }],
      ['hidden', hidden], ['accessor', computed], ['function', () => true]
    ] as const)
      assert.deepEqual(bindScriptArguments(optional, 'v1', values), { ok: false, reason: 'ARGUMENT_VALUES_INVALID' }, label);
    assert.ok(bindScriptArguments(optional, 'v1', Object.assign(Object.create(null), { DRY_RUN: true })).ok);
  });

  test('a prototype name is neither accepted as a value nor declarable', () => {
    assert.deepEqual(bindScriptArguments(make(), 'v1', JSON.parse('{"TARGET_HOST":"s2","__proto__":{"DRY_RUN":true}}')),
      { ok: false, reason: 'UNDECLARED_ARGUMENT' });
    const catalog = make();
    const entries = [{ ...catalog.entries[0]!, arguments: [{ ...declared[0]!, name: '__proto__' }] }];
    assert.deepEqual(bindScriptArguments({ ...catalog, entries, catalogDigest: computeCatalogDigest(entries) }, 'v1', {}),
      { ok: false, reason: 'CATALOG_SCHEMA_INVALID' });
  });

  test('the entry comes from a revalidated catalog, never from the caller', () => {
    const values = { TARGET_HOST: 's2' };
    const catalog = make(declared, false);
    const forged = { ...catalog, entries: [{ ...catalog.entries[0]!, syntaxVerified: true }] };
    assert.deepEqual(bindScriptArguments(forged, 'v1', values), { ok: false, reason: 'CATALOG_DIGEST_MISMATCH' });
    assert.deepEqual(bindScriptArguments(catalog.entries[0], 'v1', values), { ok: false, reason: 'CATALOG_SCHEMA_INVALID' });
    assert.deepEqual(bindScriptArguments(make(), 'v2', values), { ok: false, reason: 'CANDIDATE_NOT_FOUND' });
  });
});
