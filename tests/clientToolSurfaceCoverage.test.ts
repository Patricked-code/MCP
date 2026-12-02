import assert from 'node:assert/strict';
import test from 'node:test';
import { attestedCallability, deriveToolSurfaceProjection } from '../src/governance/toolSurfaceAttestation.js';
import type { ClientToolSurfaceAttestation } from '../src/operationalMemory/types.js';

const OBSERVED = '2026-10-01T20:00:00.000Z';
const NOW = '2026-10-01T20:02:00.000Z';
const EXPIRES = '2026-10-01T20:05:00.000Z';
const DIGEST = 'b'.repeat(64);

function attestation(entries: Array<[string, 'CALLABLE' | 'NOT_CALLABLE' | 'UNKNOWN']>): ClientToolSurfaceAttestation {
  return {
    schemaVersion: 1,
    attestationId: '22222222-2222-4222-8222-222222222222',
    governedSessionId: '11111111-1111-4111-8111-111111111111',
    connectionContextId: null,
    surface: 'chatgpt_connector',
    observedAt: OBSERVED,
    expiresAt: EXPIRES,
    capabilities: entries.map(([name, callability]) => ({
      name, callability, source: 'CLIENT_ATTESTATION', provider: 'wealthtech_mcp', repositoryScope: 'Patricked-code/MCP'
    })),
    provenance: ['client_attestation']
  };
}

const catalogue = (...names: string[]) => names.map((name) => ({ name }));
const group = (count: number, tools: string[], truncated = false) => ({ count, tools, truncated });

test('coverage separates callable, explicitly unavailable, unknown and unattested server tools', () => {
  const result = deriveToolSurfaceProjection({
    catalogueTools: catalogue('mcp_d', 'mcp_c', 'mcp_a', 'mcp_b'),
    catalogueDigest: DIGEST,
    attestation: attestation([['mcp_a', 'CALLABLE'], ['mcp_b', 'NOT_CALLABLE'], ['mcp_c', 'UNKNOWN'], ['outside', 'CALLABLE']]),
    now: NOW
  });
  assert.deepEqual(result.coverage, {
    callableCount: 1,
    notCallable: group(1, ['mcp_b']),
    explicitUnknown: group(1, ['mcp_c']),
    unattested: group(1, ['mcp_d'])
  });
  assert.deepEqual(result.comparison, {
    attestedServerToolCount: 3,
    callableServerToolCount: 1,
    notCallableServerTools: ['mcp_b'],
    attestedOutsideServerCatalogueCount: 1
  });
  assert.equal(result.authoritative, false);
  assert.equal(result.clientAttestationAuthorizes, false);
  assert.equal(result.serverCatalogueProvesClientSurface, false);
});

test('coverage does not infer a comparison from expired, missing or incomplete evidence', () => {
  const base = { catalogueTools: catalogue('mcp_a'), catalogueDigest: DIGEST, attestation: attestation([['mcp_a', 'CALLABLE']]), now: NOW };
  for (const input of [
    { ...base, now: EXPIRES },
    { ...base, attestation: null },
    { ...base, catalogueDigest: null },
    { ...base, catalogueTools: [] }
  ]) {
    assert.equal(deriveToolSurfaceProjection(input).coverage, undefined);
  }
});

test('coverage bounds each sorted name list without losing counts or implying complete enumeration', () => {
  const names = (prefix: string) => Array.from({ length: 51 }, (_, i) => `${prefix}_${String(i).padStart(2, '0')}`);
  const unavailable = names('unavailable');
  const unknown = names('unknown');
  const unseen = names('unseen');
  const result = deriveToolSurfaceProjection({
    catalogueTools: catalogue(...[...unavailable, ...unknown, ...unseen].reverse()),
    catalogueDigest: DIGEST,
    attestation: attestation([...unavailable.map((name): [string, 'NOT_CALLABLE'] => [name, 'NOT_CALLABLE']), ...unknown.map((name): [string, 'UNKNOWN'] => [name, 'UNKNOWN'])]),
    now: NOW
  });
  assert.deepEqual(result.coverage, {
    callableCount: 0,
    notCallable: group(51, unavailable.slice(0, 50), true),
    explicitUnknown: group(51, unknown.slice(0, 50), true),
    unattested: group(51, unseen.slice(0, 50), true)
  });
});

test('coverage counts unique server names and treats conflicting duplicate evidence conservatively', () => {
  const result = deriveToolSurfaceProjection({
    catalogueTools: catalogue('mcp_a', 'mcp_a', 'mcp_b'),
    catalogueDigest: DIGEST,
    attestation: attestation([['mcp_a', 'CALLABLE'], ['mcp_a', 'NOT_CALLABLE']]),
    now: NOW
  });
  assert.deepEqual(result.coverage, {
    callableCount: 0,
    notCallable: group(0, []),
    explicitUnknown: group(1, ['mcp_a']),
    unattested: group(1, ['mcp_b'])
  });
});

test('individual callability agrees with coverage for conflicting duplicate observations in either order', () => {
  for (const entries of [
    [['mcp_a', 'CALLABLE'], ['mcp_a', 'NOT_CALLABLE']],
    [['mcp_a', 'NOT_CALLABLE'], ['mcp_a', 'CALLABLE']],
    [['mcp_a', 'CALLABLE'], ['mcp_a', 'UNKNOWN'], ['mcp_a', 'CALLABLE']]
  ] as Array<Array<[string, 'CALLABLE' | 'NOT_CALLABLE' | 'UNKNOWN']>>) {
    const evidence = attestation(entries);
    assert.deepEqual(attestedCallability(evidence, 'mcp_a', NOW), { status: 'UNKNOWN', stale: false });
    const projection = deriveToolSurfaceProjection({
      catalogueTools: catalogue('mcp_a'), catalogueDigest: DIGEST, attestation: evidence, now: NOW
    });
    assert.equal(projection.coverage?.callableCount, 0);
    assert.deepEqual(projection.coverage?.explicitUnknown, group(1, ['mcp_a']));
  }
});

test('individual callability preserves consistent observations, absence and expiry', () => {
  for (const status of ['CALLABLE', 'NOT_CALLABLE', 'UNKNOWN'] as const) {
    const evidence = attestation([['mcp_a', status], ['mcp_a', status], ['mcp_b', 'CALLABLE']]);
    assert.deepEqual(attestedCallability(evidence, 'mcp_a', NOW), { status, stale: false });
    assert.deepEqual(attestedCallability(evidence, 'mcp_a', EXPIRES), { status: 'UNKNOWN', stale: true });
    assert.equal(attestedCallability(evidence, 'missing', NOW), null);
  }
  assert.equal(attestedCallability(null, 'mcp_a', NOW), null);
});
