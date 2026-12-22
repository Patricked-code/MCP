/** Read-only projection of one visible, revisioned Governed Task Queue snapshot. */
type Task = { taskId: string; status: string; dependencies: readonly string[] };
type Snapshot = { storeRevision: number; tasks: readonly Task[] };
type Page = { offset?: number; limit?: number };
export type TaskDependencyRequest =
  | ({ kind: 'graph' | 'cycles' | 'criticalPath' | 'blocked' } & Page)
  | { kind: 'analysis' }
  | { kind: 'dependencies'; taskId: string };

function page<T>(values: readonly T[], input: Page) {
  const offset = input.offset ?? 0;
  const limit = input.limit ?? 20;
  if (!Number.isSafeInteger(offset) || offset < 0 || !Number.isSafeInteger(limit) || limit < 1 || limit > 100) {
    throw new Error('INVALID_DEPENDENCY_PAGE');
  }
  const items = values.slice(offset, offset + limit);
  return { items, total: values.length, offset, limit, nextOffset: offset + items.length < values.length ? offset + items.length : null };
}

export function projectTaskDependencies(snapshot: Snapshot, input: TaskDependencyRequest) {
  const tasks = [...snapshot.tasks].sort((a, b) => a.taskId.localeCompare(b.taskId));
  const byId = new Map(tasks.map(t => [t.taskId, t]));
  if (byId.size !== tasks.length) throw new Error('DUPLICATE_TASK_ID');
  const common = { storeRevision: snapshot.storeRevision, authority: 'governed_task_queue', authorizationInferred: false, mutationPerformed: false, dependencyReadinessOnly: true } as const;
  const dependencies = (task: Task) => [...new Set(task.dependencies)].sort().map(taskId => ({ taskId, status: byId.get(taskId)?.status ?? null }));
  if (input.kind === 'dependencies') {
    const task = byId.get(input.taskId);
    if (!task) throw new Error('TASK_NOT_FOUND');
    const direct = dependencies(task);
    return { ...common, taskId: task.taskId, dependencies: direct, dependenciesSatisfied: direct.every(d => d.status === 'DONE') };
  }
  const terminal = new Set(['DONE', 'CANCELLED', 'SUPERSEDED']);
  const blocked = tasks.flatMap(task => {
    if (terminal.has(task.status)) return [];
    const direct = dependencies(task);
    const reasonCodes = [
      ...(task.status === 'BLOCKED' ? ['TASK_BLOCKED'] : []),
      ...(task.status === 'CONFLICT' ? ['TASK_CONFLICT'] : []),
      ...(direct.some(d => d.status === null) ? ['DEPENDENCY_MISSING'] : []),
      ...(direct.some(d => d.status !== null && d.status !== 'DONE') ? ['DEPENDENCY_NOT_DONE'] : [])
    ];
    return reasonCodes.length ? [{ taskId: task.taskId, status: task.status, reasonCodes }] : [];
  });
  if (input.kind === 'blocked') {
    const { items, ...metadata } = page(blocked, input);
    return { ...common, ...metadata, tasks: items };
  }
  const adjacency = new Map<string, string[]>();
  const reverse = new Map(tasks.map(t => [t.taskId, [] as string[]]));
  let edgeCount = 0;
  let missingDependencyEdgeCount = 0;
  for (const task of tasks) {
    const ids = [...new Set(task.dependencies)].sort();
    edgeCount += ids.length;
    const present = ids.filter(id => byId.has(id));
    missingDependencyEdgeCount += ids.length - present.length;
    adjacency.set(task.taskId, present);
    for (const id of present) reverse.get(id)!.push(task.taskId);
  }
  if (input.kind === 'graph') {
    const { items, ...metadata } = page(tasks, input);
    return { ...common, ...metadata, edgeDirection: 'TASK_TO_PREREQUISITE', edgeCount, missingDependencyEdgeCount,
      nodes: items.map(t => ({ taskId: t.taskId, status: t.status, dependencyIds: [...new Set(t.dependencies)].sort() })) };
  }
  // Iterative Kosaraju: SCC membership, not merely Kahn's residual vertices.
  const seen = new Set<string>();
  const finish: string[] = [];
  for (const task of tasks) {
    if (seen.has(task.taskId)) continue;
    seen.add(task.taskId);
    const stack = [{ id: task.taskId, next: 0 }];
    while (stack.length) {
      const frame = stack[stack.length - 1]!;
      const edges = adjacency.get(frame.id)!;
      if (frame.next >= edges.length) { finish.push(frame.id); stack.pop(); continue; }
      const id = edges[frame.next++]!;
      if (!seen.has(id)) { seen.add(id); stack.push({ id, next: 0 }); }
    }
  }
  seen.clear();
  const cycleTaskIds: string[] = [];
  let cycleComponentCount = 0;
  for (let i = finish.length - 1; i >= 0; i--) {
    const root = finish[i]!;
    if (seen.has(root)) continue;
    const component: string[] = [];
    const stack = [root];
    seen.add(root);
    while (stack.length) {
      const id = stack.pop()!;
      component.push(id);
      for (const predecessor of reverse.get(id)!) {
        if (!seen.has(predecessor)) { seen.add(predecessor); stack.push(predecessor); }
      }
    }
    if (component.length > 1 || adjacency.get(root)!.includes(root)) {
      cycleComponentCount++;
      cycleTaskIds.push(...component);
    }
  }
  cycleTaskIds.sort();
  if (input.kind === 'analysis') {
    return { ...common, taskCount: tasks.length, edgeCount, missingDependencyEdgeCount, cycleTaskCount: cycleTaskIds.length,
      cycleComponentCount, blockedTaskCount: blocked.length };
  }
  if (input.kind === 'cycles') {
    const { items, ...metadata } = page(cycleTaskIds, input);
    return { ...common, ...metadata, cycleComponentCount, cycleTaskIds: items };
  }
  const reasonCodes = [...(cycleTaskIds.length ? ['DEPENDENCY_CYCLE'] : []), ...(missingDependencyEdgeCount ? ['DEPENDENCY_MISSING'] : [])];
  const path: string[] = [];
  if (!reasonCodes.length) {
    // In a DAG, DFS finishing order visits prerequisites before their dependents.
    const depth = new Map<string, number>();
    const parent = new Map<string, string>();
    let last: string | null = null;
    for (const id of finish) {
      let best = 0;
      for (const dep of adjacency.get(id)!) {
        const candidate = depth.get(dep)!;
        if (candidate > best) { best = candidate; parent.set(id, dep); }
      }
      depth.set(id, best + 1);
      if (last === null || best + 1 > depth.get(last)! || (best + 1 === depth.get(last)! && id < last)) last = id;
    }
    while (last !== null) { path.push(last); last = parent.get(last) ?? null; }
    path.reverse();
  }
  const { items, ...metadata } = page(path, input);
  return { ...common, ...metadata, status: reasonCodes.length ? 'UNAVAILABLE' : 'AVAILABLE', reasonCodes,
    method: 'LONGEST_STRUCTURAL_TASK_CHAIN', durationEstimated: false, taskIds: items };
}
