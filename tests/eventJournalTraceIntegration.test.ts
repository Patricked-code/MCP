import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  startJournalTrace,
  recordJournalPhase,
  completeJournalTrace,
  getJournalTrace
} from '../src/governance/eventJournalTraceIntegration.js';

describe('Event Journal Trace Integration', () => {
  it('starts a trace and returns a traceId', () => {
    const traceId = startJournalTrace('test-provenance');
    assert.ok(traceId);
    assert.ok(typeof traceId === 'string');
  });

  it('records phases with automatic span mapping', () => {
    const traceId = startJournalTrace('phase-test');
    const entry = recordJournalPhase(traceId, 'CLIENT_REQUEST', 'GET /api/health');
    assert.ok(entry);
    assert.equal(entry!.phase, 'CLIENT_REQUEST');
    assert.equal(entry!.operation, 'GET /api/health');
    assert.equal(entry!.status, 'OK');
    assert.ok(entry!.spanId);
    assert.ok(entry!.startedAt);
    completeJournalTrace(traceId);
  });

  it('returns null for recording on unknown traceId', () => {
    const entry = recordJournalPhase('unknown-trace', 'AUTH_CHECK', 'verify-token');
    assert.equal(entry, null);
  });

  it('gets active trace without completing it', () => {
    const traceId = startJournalTrace('get-test');
    recordJournalPhase(traceId, 'MCP_DISPATCH', 'tool-call');
    const trace = getJournalTrace(traceId);
    assert.ok(trace);
    assert.equal(trace!.traceId, traceId);
    assert.equal(trace!.phases.length, 1);
    assert.equal(trace!.completedAt, null);
    completeJournalTrace(traceId);
  });

  it('completes trace with full correlation', () => {
    const traceId = startJournalTrace('complete-test');
    recordJournalPhase(traceId, 'CLIENT_REQUEST', 'incoming');
    recordJournalPhase(traceId, 'AUTH_CHECK', 'token-verify');
    recordJournalPhase(traceId, 'TOOL_EXECUTION', 'ping', {}, 'OK');
    recordJournalPhase(traceId, 'RESPONSE', 'send-response');

    const correlation = completeJournalTrace(traceId);
    assert.ok(correlation);
    assert.equal(correlation!.phases.length, 4);
    assert.ok(correlation!.completedAt);
    assert.ok(correlation!.summary);
    assert.equal(correlation!.provenance, 'complete-test');
  });

  it('returns null when completing unknown traceId', () => {
    const result = completeJournalTrace('nonexistent');
    assert.equal(result, null);
  });

  it('records error phases correctly', () => {
    const traceId = startJournalTrace('error-test');
    recordJournalPhase(traceId, 'GOVERNANCE_CHECK', 'scope-verify', { required: 'write' }, 'ERROR');
    const trace = getJournalTrace(traceId);
    assert.equal(trace!.phases[0].status, 'ERROR');
    completeJournalTrace(traceId);
  });

  it('removes trace after completion', () => {
    const traceId = startJournalTrace('removal-test');
    completeJournalTrace(traceId);
    const trace = getJournalTrace(traceId);
    assert.equal(trace, null);
  });
});
