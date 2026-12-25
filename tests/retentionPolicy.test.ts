import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateRetention, summarizeRetentionPolicy } from '../src/governance/retentionPolicy.js';

describe('Retention Policy', () => {
  it('classifies PRODUCTION_STATE.json as LIVE_CRITICAL', () => {
    const r = evaluateRetention('PRODUCTION_STATE.json');
    assert.equal(r.retentionClass, 'LIVE_CRITICAL');
    assert.equal(r.deletable, false);
    assert.equal(r.retentionDays, null);
  });

  it('classifies .env as LIVE_CRITICAL', () => {
    const r = evaluateRetention('.env');
    assert.equal(r.retentionClass, 'LIVE_CRITICAL');
    assert.equal(r.deletable, false);
  });

  it('classifies docs/audits/ as RECOVERY_POINT', () => {
    const r = evaluateRetention('docs/audits/2026-01-01.json');
    assert.equal(r.retentionClass, 'RECOVERY_POINT');
    assert.equal(r.deletable, false);
    assert.equal(r.retentionDays, 365);
  });

  it('classifies CHANGELOG.md as RECOVERY_POINT', () => {
    const r = evaluateRetention('CHANGELOG.md');
    assert.equal(r.retentionClass, 'RECOVERY_POINT');
  });

  it('classifies .mcp/ files as LEGAL_HOLD', () => {
    const r = evaluateRetention('.mcp/function-cartography.json');
    assert.equal(r.retentionClass, 'LEGAL_HOLD');
    assert.equal(r.deletable, false);
  });

  it('classifies node_modules as EPHEMERAL', () => {
    const r = evaluateRetention('node_modules/lodash/index.js');
    assert.equal(r.retentionClass, 'EPHEMERAL');
    assert.equal(r.deletable, true);
    assert.equal(r.retentionDays, 0);
  });

  it('classifies dist/ as EPHEMERAL', () => {
    const r = evaluateRetention('dist/index.js');
    assert.equal(r.retentionClass, 'EPHEMERAL');
    assert.equal(r.deletable, true);
  });

  it('classifies regular src files as STANDARD', () => {
    const r = evaluateRetention('src/tools/readOnly.ts');
    assert.equal(r.retentionClass, 'STANDARD');
    assert.equal(r.retentionDays, 90);
  });

  it('marks STANDARD with chain dependencies as undeletable', () => {
    const r = evaluateRetention('src/server.ts', ['src/tools/readOnly.ts']);
    assert.equal(r.retentionClass, 'STANDARD');
    assert.equal(r.deletable, false);
  });

  it('applies explicit legal hold', () => {
    const r = evaluateRetention('src/server.ts', [], 'LEGAL-2026-001');
    assert.equal(r.retentionClass, 'LEGAL_HOLD');
    assert.equal(r.legalHoldRef, 'LEGAL-2026-001');
    assert.equal(r.deletable, false);
  });

  it('summarizes retention policies correctly', () => {
    const bindings = [
      evaluateRetention('PRODUCTION_STATE.json'),
      evaluateRetention('node_modules/x.js'),
      evaluateRetention('.mcp/test.json'),
      evaluateRetention('src/server.ts'),
      evaluateRetention('docs/audits/x.json')
    ];
    const summary = summarizeRetentionPolicy(bindings);
    assert.equal(summary.totalBindings, 5);
    assert.equal(summary.byClass.LIVE_CRITICAL, 1);
    assert.equal(summary.byClass.EPHEMERAL, 1);
    assert.equal(summary.byClass.LEGAL_HOLD, 1);
    assert.equal(summary.byClass.STANDARD, 1);
    assert.equal(summary.byClass.RECOVERY_POINT, 1);
    assert.equal(summary.undeletableCount, 3);
    assert.equal(summary.legalHoldCount, 1);
    assert.equal(summary.recoveryPointCount, 1);
  });
});
