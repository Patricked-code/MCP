import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyResource,
  summarizeClassification
} from '../src/governance/resourceClassification.js';

describe('resourceClassification', () => {
  it('classifies .env as PROTECTED', () => {
    const r = classifyResource('.env', 100, true);
    assert.equal(r.resourceClass, 'PROTECTED');
    assert.equal(r.deletable, false);
    assert.ok(r.protectionReason);
  });

  it('classifies PRODUCTION_STATE.json as PROTECTED', () => {
    const r = classifyResource('PRODUCTION_STATE.json', 5000, true);
    assert.equal(r.resourceClass, 'PROTECTED');
    assert.equal(r.deletable, false);
  });

  it('classifies node_modules as RECONSTRUCTIBLE', () => {
    const r = classifyResource('node_modules/zod/index.js', 1024, false);
    assert.equal(r.resourceClass, 'RECONSTRUCTIBLE');
    assert.equal(r.deletable, true);
    assert.equal(r.reconstructionSource, 'npm install');
  });

  it('classifies dist as RECONSTRUCTIBLE', () => {
    const r = classifyResource('dist/server.js', 2048, false);
    assert.equal(r.resourceClass, 'RECONSTRUCTIBLE');
    assert.equal(r.deletable, true);
    assert.equal(r.reconstructionSource, 'npm run build');
  });

  it('classifies docs/audits as HISTORICAL', () => {
    const r = classifyResource('docs/audits/2026-12-01.json', 500, true);
    assert.equal(r.resourceClass, 'HISTORICAL');
    assert.equal(r.deletable, false);
  });

  it('classifies CHANGELOG.md as HISTORICAL', () => {
    const r = classifyResource('CHANGELOG.md', 3000, true);
    assert.equal(r.resourceClass, 'HISTORICAL');
  });

  it('classifies git-tracked source as LIVE', () => {
    const r = classifyResource('src/server.ts', 4000, true);
    assert.equal(r.resourceClass, 'LIVE');
    assert.equal(r.ownership, 'SYSTEM');
  });

  it('classifies untracked unknown file as UNKNOWN', () => {
    const r = classifyResource('random-file.tmp', null, false);
    assert.equal(r.resourceClass, 'UNKNOWN');
    assert.equal(r.ownership, 'UNKNOWN');
    assert.equal(r.deletable, false);
  });

  it('summarizes classifications correctly', () => {
    const resources = [
      classifyResource('.env', 100, true),
      classifyResource('src/server.ts', 4000, true),
      classifyResource('node_modules/zod/index.js', 1024, false),
      classifyResource('docs/audits/audit.json', 500, true),
      classifyResource('unknown.tmp', null, false)
    ];
    const summary = summarizeClassification(resources);
    assert.equal(summary.totalResources, 5);
    assert.equal(summary.byClass.PROTECTED, 1);
    assert.equal(summary.byClass.LIVE, 1);
    assert.equal(summary.byClass.RECONSTRUCTIBLE, 1);
    assert.equal(summary.byClass.HISTORICAL, 1);
    assert.equal(summary.byClass.UNKNOWN, 1);
    assert.equal(summary.deletableCount, 1);
    assert.equal(summary.protectedCount, 1);
    assert.equal(summary.unknownCount, 1);
  });
});
