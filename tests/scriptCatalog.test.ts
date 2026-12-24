import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { createHash } from 'node:crypto';
import {
  createScriptCandidateEntry, addToCatalog, lookupCandidate,
  validateCatalog, computeCatalogDigest, validateScriptArguments,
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
