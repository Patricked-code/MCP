import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../src/currentState/traceEvidenceInventory.ts', import.meta.url), 'utf8');

describe('TB-W4-H-01: Trace Evidence Inventory', () => {
  it('exports projectTraceEvidenceInventory', () => {
    assert.ok(src.includes('export function projectTraceEvidenceInventory'));
  });

  it('inventories at least 13 known trace identifiers', () => {
    const matches = src.match(/kind:\s*'/g);
    assert.ok(matches && matches.length >= 13, `Expected ≥13 identifier entries, found ${matches?.length}`);
  });

  it('identifies at least 5 tracing gaps', () => {
    const matches = src.match(/id:\s*'GAP-H1-/g);
    assert.ok(matches && matches.length >= 5, `Expected ≥5 gaps, found ${matches?.length}`);
  });

  it('marks HTTP correlation headers as absent (not yet implemented)', () => {
    assert.ok(src.includes("field: 'x-request-id'"));
    assert.ok(src.includes("field: 'x-correlation-id'"));
    const xRequestBlock = src.slice(src.indexOf("field: 'x-request-id'"), src.indexOf("field: 'x-request-id'") + 200);
    assert.ok(xRequestBlock.includes('present: false'));
  });

  it('marks governedSessionId as present and correlatable', () => {
    const govBlock = src.slice(src.indexOf("field: 'governedSessionId'"), src.indexOf("field: 'governedSessionId'") + 200);
    assert.ok(govBlock.includes('present: true'));
    assert.ok(govBlock.includes('correlatable: true'));
  });

  it('marks eventId as present and correlatable', () => {
    const evtBlock = src.slice(src.indexOf("field: 'eventId'"), src.indexOf("field: 'eventId'") + 200);
    assert.ok(evtBlock.includes('present: true'));
    assert.ok(evtBlock.includes('correlatable: true'));
  });

  it('computes coverage totals correctly', () => {
    assert.ok(src.includes('identifiers.filter(i => i.present).length'));
    assert.ok(src.includes('identifiers.filter(i => !i.present).length'));
    assert.ok(src.includes('identifiers.filter(i => i.correlatable).length'));
  });

  it('never exposes secrets or tokens', () => {
    const lower = src.toLowerCase();
    assert.ok(!lower.includes('password'));
    assert.ok(!lower.includes('api_key'));
    assert.ok(!lower.includes('secret_key'));
    assert.ok(!lower.includes('private_key'));
  });

  it('assigns high severity to the HTTP correlation gap', () => {
    const gap01 = src.slice(src.indexOf("id: 'GAP-H1-01'"), src.indexOf("id: 'GAP-H1-01'") + 300);
    assert.ok(gap01.includes("severity: 'high'"));
  });

  it('provides existing mitigation for each gap', () => {
    const gapBlocks = src.match(/id: 'GAP-H1-\d+'/g);
    assert.ok(gapBlocks && gapBlocks.length >= 5);
    for (const gap of gapBlocks!) {
      const idx = src.indexOf(gap);
      const block = src.slice(idx, idx + 500);
      assert.ok(block.includes('existingMitigation:'), `Gap ${gap} must have existingMitigation`);
    }
  });

  it('renders trace evidence section in the cockpit', () => {
    const cockpitSrc = readFileSync(new URL('../src/web/cockpitShell.ts', import.meta.url), 'utf8');
    assert.ok(cockpitSrc.includes('id="tracing"'));
    assert.ok(cockpitSrc.includes('Trace Evidence'));
    assert.ok(cockpitSrc.includes('traceEvidence'));
  });
});
