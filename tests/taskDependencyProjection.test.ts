import assert from 'node:assert/strict';
import test from 'node:test';

// A missing module on the original baseline is an explicit RED, not a skipped test.
const module = await import('../src/operationalMemory/taskDependencyProjection.js').catch((error: NodeJS.ErrnoException) => {
  if (error.code === 'ERR_MODULE_NOT_FOUND' && error.message.includes('taskDependencyProjection.js')) return null;
  throw error;
});
type Task = { taskId: string; status: string; dependencies: string[] };
const id = (n: number) => `TASK-20261202-${String(n).padStart(3, '0')}`;
const task = (n: number, status: string, deps: number[] = []): Task => ({ taskId: id(n), status, dependencies: deps.map(id) });
function run(tasks: Task[], input: Parameters<NonNullable<typeof module>['projectTaskDependencies']>[1]) {
  assert.ok(module, 'task dependency projection not yet implemented');
  return module.projectTaskDependencies({ storeRevision: 17, tasks }, input) as any;
}

test('graph pages preserve missing dependency edges and revision without mutating input', () => {
  const tasks = [task(3, 'READY', [1, 9]), task(1, 'DONE'), task(2, 'READY', [1])];
  const before = JSON.stringify(tasks);
  const result = run(tasks, { kind: 'graph', offset: 1, limit: 1 });
  assert.equal(result.storeRevision, 17);
  assert.deepEqual(result.nodes, [{ taskId: id(2), status: 'READY', dependencyIds: [id(1)] }]);
  assert.equal(result.total, 3);
  assert.equal(result.nextOffset, 2);
  assert.equal(result.missingDependencyEdgeCount, 1);
  assert.equal(result.edgeCount, 3);
  assert.equal(result.authorizationInferred, false);
  assert.equal(result.mutationPerformed, false);
  assert.equal(JSON.stringify(tasks), before);
});

test('analysis counts actual cycles, missing edges and blocked nonterminal work', () => {
  const result = run([task(1, 'READY', [2]), task(2, 'READY', [1]), task(3, 'READY', [9]), task(4, 'DONE', [9]), task(5, 'BLOCKED')], { kind: 'analysis' });
  assert.equal(result.taskCount, 5);
  assert.equal(result.edgeCount, 4);
  assert.equal(result.missingDependencyEdgeCount, 2);
  assert.equal(result.cycleTaskCount, 2);
  assert.equal(result.cycleComponentCount, 1);
  assert.equal(result.blockedTaskCount, 4);
});

test('cycle detection excludes downstream tasks and recognizes self loops', () => {
  const result = run([task(1, 'READY', [2]), task(2, 'READY', [1]), task(3, 'READY', [1]), task(4, 'READY', [4]), task(5, 'READY', [9])], { kind: 'cycles', limit: 2 });
  assert.deepEqual(result.cycleTaskIds, [id(1), id(2)]);
  assert.equal(result.total, 3);
  assert.equal(result.nextOffset, 2);
  assert.equal(result.cycleComponentCount, 2);
});

test('critical path is deterministic and dependency-first, not a duration estimate', () => {
  const result = run([task(4, 'READY', [3, 2]), task(2, 'READY', [1]), task(3, 'READY', [1]), task(1, 'DONE')], { kind: 'criticalPath' });
  assert.equal(result.status, 'AVAILABLE');
  assert.deepEqual(result.taskIds, [id(1), id(2), id(4)]);
  assert.equal(result.total, 3);
  assert.equal(result.durationEstimated, false);
});

test('critical path refuses incomplete and cyclic graphs', () => {
  const result = run([task(1, 'READY', [1, 9])], { kind: 'criticalPath' });
  assert.equal(result.status, 'UNAVAILABLE');
  assert.deepEqual(result.reasonCodes, ['DEPENDENCY_CYCLE', 'DEPENDENCY_MISSING']);
  assert.deepEqual(result.taskIds, []);
});

test('direct dependency statuses distinguish DONE, pending and missing', () => {
  const result = run([task(3, 'READY', [1, 2, 9]), task(1, 'DONE'), task(2, 'CANCELLED')], { kind: 'dependencies', taskId: id(3) });
  assert.deepEqual(result.dependencies, [{ taskId: id(1), status: 'DONE' }, { taskId: id(2), status: 'CANCELLED' }, { taskId: id(9), status: null }]);
  assert.equal(result.dependenciesSatisfied, false);
  assert.throws(() => run([], { kind: 'dependencies', taskId: id(1) }), /TASK_NOT_FOUND/);
});

test('blocked work excludes terminal history and reports explicit status and unmet dependencies', () => {
  const result = run([task(1, 'DONE'), task(2, 'READY', [1]), task(3, 'READY', [9]), task(4, 'CONFLICT', [2]), task(5, 'CANCELLED', [9])], { kind: 'blocked' });
  assert.deepEqual(result.tasks, [
    { taskId: id(3), status: 'READY', reasonCodes: ['DEPENDENCY_MISSING'] },
    { taskId: id(4), status: 'CONFLICT', reasonCodes: ['TASK_CONFLICT', 'DEPENDENCY_NOT_DONE'] }
  ]);
  assert.equal(result.total, 2);
});

test('long chains are iterative and output is bounded', () => {
  const tasks = Array.from({ length: 5000 }, (_, i) => task(i + 1, 'READY', i ? [i] : []));
  const result = run(tasks, { kind: 'criticalPath', offset: 4998, limit: 2 });
  assert.equal(result.total, 5000);
  assert.deepEqual(result.taskIds, [id(4999), id(5000)]);
  assert.equal(result.nextOffset, null);
  assert.throws(() => run(tasks, { kind: 'graph', limit: 101 }), /INVALID_DEPENDENCY_PAGE/);
});
