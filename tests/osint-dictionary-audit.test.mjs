import test from 'node:test';
import assert from 'node:assert/strict';
import { auditDictionary, negativeControls } from '../scripts/osint-dictionary-audit.mjs';

const field = (name, type, extra = {}) => ({ field: name, type, primaryKey: false, foreignKey: null, nullable: false, ...extra });
const tables = [
  { name: 'LOT', fields: [field('lot_id', 'text', { primaryKey: true }), field('title', 'text')] },
  { name: 'WORK', fields: [field('work_id', 'text', { primaryKey: true }), field('lot_id', 'reference', { foreignKey: 'LOT' }),
    field('recorded_at', 'datetime?', { nullable: true })] }
];
const rows = () => ({ LOT: [{ lot_id: 'L1', title: 'Un' }], WORK: [{ work_id: 'W1', lot_id: 'L1', recorded_at: null }] });
const of = (r, name) => auditDictionary(tables, r).find(x => x.table === name);

test('clean rows are consistent and a null in a nullable field is accepted', () => {
  assert.deepEqual(auditDictionary(tables, rows()).map(r => r.verdict), ['CONSISTENT', 'CONSISTENT']);
});

test('duplicate, orphan, missing and mistyped values are each reported on their own field', () => {
  const dup = rows(); dup.LOT.push({ lot_id: 'L1', title: 'Deux' });
  assert.equal(of(dup, 'LOT').duplicateKeys, 1);
  const orphan = rows(); orphan.WORK[0].lot_id = 'L9';
  assert.deepEqual(of(orphan, 'WORK').orphans, { lot_id: 1 });
  const missing = rows(); delete missing.LOT[0].title;
  assert.deepEqual(of(missing, 'LOT').missing, { title: 1 });
  const typed = rows(); typed.WORK[0].recorded_at = 'hier';
  assert.deepEqual(of(typed, 'WORK').typeMismatch, { recorded_at: 1 });
  for (const [r, name] of [[dup, 'LOT'], [orphan, 'WORK'], [missing, 'LOT'], [typed, 'WORK']]) assert.equal(of(r, name).verdict, 'DEVIATION');
});

test('an absent table and an empty table are never reported as consistent', () => {
  assert.equal(of({ LOT: rows().LOT }, 'WORK').verdict, 'NOT_MATERIALIZED');
  assert.equal(of({ ...rows(), WORK: [] }, 'WORK').verdict, 'EMPTY');
});

test('negative controls detect an injected duplicate and orphan', () => {
  const controls = negativeControls(tables, rows());
  assert.deepEqual(controls.map(c => c.table + ':' + c.control), ['LOT:DUPLICATE', 'WORK:DUPLICATE', 'WORK:ORPHAN']);
  assert.ok(controls.every(c => c.detected));
});

test('an orphan control stays valid when a sampled table already holds orphans', () => {
  const sampled = rows(); sampled.WORK = [...sampled.WORK, { ...sampled.WORK[0], work_id: 'W-SAMPLED', lot_id: 'OUTSIDE-SAMPLE' }];
  const control = negativeControls(tables, sampled).find(c => c.table === 'WORK' && c.control === 'ORPHAN');
  assert.equal(control.detected, true);
});
