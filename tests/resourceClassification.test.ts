import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyResource,
  buildDependencyGraph,
  findCriticalPath,
  validateRegistry,
  ResourceRegistrySchema,
  type ResourceEntry,
  type ResourceRegistry
} from '../src/infrastructure/resourceClassification.js';

describe('resourceClassification', () => {
  it('classifies secret resources as PROTECTED', () => {
    assert.equal(classifyResource({ persistent: true, canReconstruct: false, hasBackup: true, isSecret: true, isHistorical: false }), 'PROTECTED');
  });

  it('classifies historical resources as HISTORICAL', () => {
    assert.equal(classifyResource({ persistent: false, canReconstruct: false, hasBackup: false, isSecret: false, isHistorical: true }), 'HISTORICAL');
  });

  it('classifies persistent non-reconstructible as LIVE', () => {
    assert.equal(classifyResource({ persistent: true, canReconstruct: false, hasBackup: false, isSecret: false, isHistorical: false }), 'LIVE');
  });

  it('classifies reconstructible as RECONSTRUCTIBLE', () => {
    assert.equal(classifyResource({ persistent: false, canReconstruct: true, hasBackup: false, isSecret: false, isHistorical: false }), 'RECONSTRUCTIBLE');
  });

  it('classifies unknown by default', () => {
    assert.equal(classifyResource({ persistent: false, canReconstruct: false, hasBackup: false, isSecret: false, isHistorical: false }), 'UNKNOWN');
  });

  it('builds dependency graph', () => {
    const resources: ResourceEntry[] = [
      { id: 'a', name: 'A', classification: 'LIVE', scope: 'test', dependsOn: ['b'], dependedBy: [] },
      { id: 'b', name: 'B', classification: 'RECONSTRUCTIBLE', scope: 'test', dependsOn: [], dependedBy: ['a'] }
    ];
    const graph = buildDependencyGraph(resources);
    assert.ok(graph.get('a')?.has('b'));
    assert.equal(graph.get('b')?.size, 0);
  });

  it('finds critical path for LIVE depending on PROTECTED', () => {
    const resources: ResourceEntry[] = [
      { id: 'db', name: 'Database', classification: 'LIVE', scope: 'server', dependsOn: ['key'], dependedBy: [] },
      { id: 'key', name: 'DB Key', classification: 'PROTECTED', scope: 'server', dependsOn: [], dependedBy: ['db'] }
    ];
    const critical = findCriticalPath(resources);
    assert.ok(critical.some(r => r.id === 'key'));
    assert.ok(critical.some(r => r.id === 'db'));
  });

  it('validates registry with broken dependencies', () => {
    const registry: ResourceRegistry = {
      version: 1,
      generatedAt: '2026-12-25T00:00:00Z',
      resources: [
        { id: 'a', name: 'A', classification: 'LIVE', scope: 'test', dependsOn: ['missing'], dependedBy: [] }
      ]
    };
    const result = validateRegistry(registry);
    assert.equal(result.valid, false);
    assert.ok(result.errors[0].includes('missing'));
  });

  it('validates registry rejects UNKNOWN without observedAt', () => {
    const registry: ResourceRegistry = {
      version: 1,
      generatedAt: '2026-12-25T00:00:00Z',
      resources: [
        { id: 'x', name: 'X', classification: 'UNKNOWN', scope: 'test', dependsOn: [], dependedBy: [] }
      ]
    };
    const result = validateRegistry(registry);
    assert.equal(result.valid, false);
  });

  it('validates clean registry', () => {
    const registry: ResourceRegistry = {
      version: 1,
      generatedAt: '2026-12-25T00:00:00Z',
      resources: [
        { id: 'a', name: 'A', classification: 'LIVE', scope: 'test', dependsOn: [], dependedBy: [] }
      ]
    };
    const result = validateRegistry(registry);
    assert.equal(result.valid, true);
  });

  it('schema rejects extra fields via strict', () => {
    assert.throws(() => {
      ResourceRegistrySchema.parse({
        version: 1,
        generatedAt: '2026-12-25',
        resources: [{ id: 'a', name: 'A', classification: 'LIVE', scope: 'x', dependsOn: [], dependedBy: [], extra: true }]
      });
    });
  });
});
