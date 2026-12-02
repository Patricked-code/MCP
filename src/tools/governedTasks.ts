import { readFile } from 'node:fs/promises';
import path from 'node:path';

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { liveStateEngine } from '../liveState/engine.js';
import { createAtomicJsonStore } from '../operationalMemory/atomicStore.js';
import { operationalMemoryConfig } from '../operationalMemory/config.js';
import {
  createGovernedTaskQueue,
  TaskRegistrySeedSchema,
  type GovernedTaskQueue
} from '../operationalMemory/taskQueue.js';
import {
  TaskStoreDocumentSchema,
  createEmptyTaskStoreDocument
} from '../operationalMemory/types.js';
import { projectTaskDependencies, type TaskDependencyRequest } from '../operationalMemory/taskDependencyProjection.js';
import type { GovernedSessionService } from '../operationalMemory/sessionService.js';
import {
  RepositoryTargetSchema,
  narrowTargetScope
} from '../operationalMemory/targetScope.js';
import {
  PROGRAM_REPOSITORY,
  buildProgramBlueprintIntent,
  loadProgramProjection,
  loadReadinessLibrary,
  type ProgramProjectionSnapshot
} from '../governance/programBlueprintMaterialization.js';
import {
  NOOP_TASK_LIFECYCLE_COORDINATOR,
  type TaskLifecycleCoordinator
} from '../operationalMemory/taskLifecycleCoordinator.js';
import {
  getGovernedSessionToolDependencies,
  sessionRequestFromToolExtra,
  type GovernedSessionToolExtra
} from './governedSessions.js';

const SessionIdSchema = z.string().uuid();
const ReceiptIdSchema = z.string().uuid();
const TaskIdSchema = z.string().regex(/^TASK-[0-9]{8}-[0-9]{3,}$/);
const ExpectedRevisionSchema = z.number().int().nonnegative();

export type GovernedTaskToolDependencies = {
  queue: GovernedTaskQueue;
  sessions: Pick<GovernedSessionService, 'getVisibleSession'>
    & Partial<Pick<GovernedSessionService, 'lookupGovernedSessionId'>>;
  liveState: Pick<typeof liveStateEngine, 'getCurrent'>;
  lifecycle: TaskLifecycleCoordinator;
  ready: () => Promise<unknown>;
  now?: () => Date;
  /** DISPATCH-01: the program projection deployed with this revision. */
  loadProgram?: () => Promise<ProgramProjectionSnapshot>;
  loadReadiness?: typeof loadReadinessLibrary;
};

let sharedDependencies: GovernedTaskToolDependencies | null = null;

export function getGovernedTaskToolDependencies(): GovernedTaskToolDependencies {
  if (sharedDependencies) return sharedDependencies;
  const store = createAtomicJsonStore({
    filePath: operationalMemoryConfig.taskStorePath,
    schema: TaskStoreDocumentSchema,
    empty: createEmptyTaskStoreDocument
  });
  const operational = getGovernedSessionToolDependencies();
  const queue = createGovernedTaskQueue(
    store,
    undefined,
    operational.audit,
    () => operational.locks.listActiveLocks(),
    () => operational.sessions.listTaskOwnerSessionIdsToRetain()
  );
  let initialization: Promise<void> | null = null;
  const ready = () => {
    initialization ??= readFile(path.join(process.cwd(), '.mcp', 'task-registry.json'), 'utf8')
      .then((content) => queue.initializeSeed(TaskRegistrySeedSchema.parse(JSON.parse(content))))
      .then(() => undefined);
    return initialization;
  };
  sharedDependencies = {
    queue,
    sessions: operational.sessions,
    liveState: liveStateEngine,
    lifecycle: operational.taskLifecycle ?? NOOP_TASK_LIFECYCLE_COORDINATOR,
    ready
  };
  return sharedDependencies;
}

function boundedErrorCode(error: unknown): string {
  const message = error instanceof Error ? error.message : '';
  return /^[A-Z][A-Z0-9_]{2,79}$/.test(message) ? message : 'GOVERNED_TASK_OPERATION_FAILED';
}

function response(result: unknown) {
  return { content: [{ type: 'text' as const, text: JSON.stringify({ ok: true, result }) }] };
}

async function handled(work: () => Promise<unknown>) {
  try {
    return response(await work());
  } catch (error) {
    return {
      isError: true,
      content: [{ type: 'text' as const, text: JSON.stringify({ ok: false, error: { code: boundedErrorCode(error) } }) }]
    };
  }
}

async function assertBootstrap(
  input: {
    governedSessionId: string;
    expectedSessionRevision: number;
    expectedBootstrapReceiptId: string;
    expectedStateVersion: number;
  },
  extra: GovernedSessionToolExtra,
  dependencies: GovernedTaskToolDependencies
) {
  await dependencies.ready();
  const request = sessionRequestFromToolExtra(extra);
  const session = await dependencies.sessions.getVisibleSession(input.governedSessionId, request);
  if (!session) throw new Error('SESSION_NOT_BOUND');
  if (session.status === 'CLOSED') throw new Error('SESSION_CLOSED');
  if (session.status === 'EXPIRED') throw new Error('SESSION_EXPIRED');
  if (session.sessionRevision !== input.expectedSessionRevision) throw new Error('SESSION_REVISION_MISMATCH');
  const receipt = session.bootstrapReceipt;
  if (!receipt) throw new Error('BOOTSTRAP_RECEIPT_REQUIRED');
  if (receipt.bootstrapReceiptId !== input.expectedBootstrapReceiptId) throw new Error('BOOTSTRAP_RECEIPT_MISMATCH');
  const liveState = await dependencies.liveState.getCurrent();
  if (!liveState || liveState.stateVersion !== input.expectedStateVersion || receipt.stateVersion !== input.expectedStateVersion) {
    throw new Error('BOOTSTRAP_RECEIPT_STALE');
  }
  const now = dependencies.now?.() ?? new Date();
  if (Date.parse(receipt.expiresAt) <= now.getTime()) throw new Error('BOOTSTRAP_RECEIPT_EXPIRED');
  return session;
}

const BootstrapInputShape = {
  governedSessionId: SessionIdSchema,
  expectedSessionRevision: ExpectedRevisionSchema,
  expectedBootstrapReceiptId: ReceiptIdSchema,
  expectedStateVersion: ExpectedRevisionSchema
};

function registerGovernedTaskReadToolsWithDependencies(
  server: McpServer,
  active: GovernedTaskToolDependencies
): void {
  const readAnnotations = { readOnlyHint: true, destructiveHint: false } as const;

  server.registerTool('mcp_get_work_queue', {
    description: 'Retourne la file de travail gouvernée visible, ordonnée et révisionnée.',
    inputSchema: {}, annotations: readAnnotations
  }, async () => handled(() => active.queue.listVisibleTasks()));

  server.registerTool('mcp_get_governed_task', {
    description: 'Retourne une tâche gouvernée visible par son Task ID.',
    inputSchema: { taskId: TaskIdSchema }, annotations: readAnnotations
  }, async ({ taskId }) => handled(() => active.queue.getVisibleTask(taskId)));

  const dependencyPageShape = {
    offset: z.number().int().min(0).optional(),
    limit: z.number().int().min(1).max(100).optional()
  };
  const project = (input: TaskDependencyRequest) => handled(async () =>
    projectTaskDependencies(await active.queue.listVisibleTasks(), input));

  server.registerTool('mcp_get_task_dependency_graph', {
    description: 'Retourne le graphe pagine des dependances des taches visibles, y compris les references absentes.',
    inputSchema: dependencyPageShape, annotations: readAnnotations
  }, async (input) => project({ kind: 'graph', ...input }));

  server.registerTool('mcp_analyze_task_dependencies', {
    description: 'Analyse les dependances, cycles, references absentes et blocages de la file visible.',
    inputSchema: {}, annotations: readAnnotations
  }, async () => project({ kind: 'analysis' }));

  server.registerTool('mcp_detect_dependency_cycles', {
    description: 'Identifie les taches appartenant reellement a un cycle dans la file visible.',
    inputSchema: dependencyPageShape, annotations: readAnnotations
  }, async (input) => project({ kind: 'cycles', ...input }));

  server.registerTool('mcp_get_critical_path', {
    description: 'Retourne la plus longue chaine structurelle de dependances, sans estimation de duree.',
    inputSchema: dependencyPageShape, annotations: readAnnotations
  }, async (input) => project({ kind: 'criticalPath', ...input }));

  server.registerTool('mcp_get_task_dependencies', {
    description: 'Retourne les dependances directes et leurs statuts pour une tache visible.',
    inputSchema: { taskId: TaskIdSchema }, annotations: readAnnotations
  }, async ({ taskId }) => project({ kind: 'dependencies', taskId }));

  server.registerTool('mcp_get_blocked_work', {
    description: 'Retourne les travaux non terminaux bloques par leur statut ou leurs dependances.',
    inputSchema: dependencyPageShape, annotations: readAnnotations
  }, async (input) => project({ kind: 'blocked', ...input }));
}

function registerGovernedTaskMutationToolsWithDependencies(
  server: McpServer,
  active: GovernedTaskToolDependencies
): void {
  const mutationAnnotations = { readOnlyHint: false, destructiveHint: false, idempotentHint: false } as const;

  server.registerTool('mcp_reconcile_agent_intent', {
    description: 'Classe une projection bornée de la nouvelle instruction et ajoute uniquement une nouvelle tâche sûre. Une session ciblée transmet son TargetScope, restreint au besoin par targetMappingIds.',
    inputSchema: {
      ...BootstrapInputShape,
      repository: RepositoryTargetSchema,
      // B3.2: narrows the session's server-built TargetScope; never an agent scope.
      targetMappingIds: z.array(z.string().trim().min(1).max(300)).min(1).max(20).optional(),
      taskId: TaskIdSchema.optional(),
      intentKey: z.string().trim().min(3).max(160).regex(/^[a-z0-9][a-z0-9:._/-]+$/),
      title: z.string().trim().min(1).max(160),
      summary: z.string().trim().min(1).max(500),
      priority: z.number().int().min(0).max(100).default(50),
      dependencies: z.array(TaskIdSchema).max(64).default([]),
      resourceScopes: z.array(z.string().trim().min(3).max(256)).max(64).default([])
    },
    annotations: mutationAnnotations
  }, async (input, extra) => handled(() => active.lifecycle.run(async () => {
      const session = await assertBootstrap(input, extra, active);
      const {
        governedSessionId,
        expectedSessionRevision: _revision,
        expectedBootstrapReceiptId: _receipt,
        expectedStateVersion: _state,
        targetMappingIds,
        ...intent
      } = input;
      let targetScope = session.targetScope;
      if (targetMappingIds !== undefined) {
        if (!targetScope) throw new Error('TARGET_SCOPE_REQUIRES_SCOPED_SESSION');
        targetScope = narrowTargetScope(targetScope, targetMappingIds);
      }
      return active.queue.reconcileIntent(
        { ...intent, ...(targetScope ? { targetScope } : {}) },
        governedSessionId
      );
    })));

  server.registerTool('mcp_materialize_program_blueprint', {
    description: 'Matérialise au plus une tâche runtime gouvernée pour un blueprint READY du Program Backlog déployé : idempotent, sans claim, scopes issus des collision domains du blueprint. Réservé à une session MCP non ciblée et bootstrappée.',
    inputSchema: {
      ...BootstrapInputShape,
      programBlueprintId: z.string().regex(/^TB-[A-Z0-9][A-Z0-9-]{1,80}$/)
    },
    annotations: mutationAnnotations
  }, async (input, extra) => handled(() => active.lifecycle.run(async () => {
      const session = await assertBootstrap(input, extra, active);
      if (session.targetScope || session.repository !== PROGRAM_REPOSITORY) {
        throw new Error('PROGRAM_BLUEPRINT_REQUIRES_MCP_SESSION');
      }
      let snapshot: ProgramProjectionSnapshot;
      let library: Awaited<ReturnType<typeof loadReadinessLibrary>>;
      try {
        snapshot = await (active.loadProgram ?? (() => loadProgramProjection()))();
        library = await (active.loadReadiness ?? loadReadinessLibrary)();
      } catch {
        throw new Error('PROGRAM_PROJECTION_UNAVAILABLE');
      }
      const { intent, binding } = buildProgramBlueprintIntent(snapshot, input.programBlueprintId, library);
      const reconciled = await active.queue.reconcileIntent(intent, input.governedSessionId);
      return { ...reconciled, blueprint: binding };
    })));

  server.registerTool('mcp_claim_next_governed_task', {
    description: 'Réclame atomiquement la première tâche exécutable selon priorité puis séquence. targetTask optionnel : claim exact dans une session OAuth liée au transport et au Task ID, sans repli vers une autre tâche.',
    inputSchema: {
      ...BootstrapInputShape,
      expectedStoreRevision: ExpectedRevisionSchema,
      targetTask: z.object({ taskId: TaskIdSchema, expectedTaskRevision: ExpectedRevisionSchema }).strict().optional()
    },
    annotations: mutationAnnotations
  }, async (input, extra) => handled(() => active.lifecycle.run(async () => {
      const session = await assertBootstrap(input, extra, active);
      const options = { sessionTargetScope: session.targetScope ?? null };
      if (input.targetTask !== undefined) {
        // Exact selection is opt-in; keep the legacy dispatch order unchanged.
        // A visible session alone is insufficient: require the bound OAuth owner.
        const request = sessionRequestFromToolExtra(extra);
        if (request.identity.assurance !== 'oauth_subject'
          || session.identityAssurance !== 'oauth_subject'
          || request.identity.principalId !== session.ownerPrincipalId
          || active.sessions.lookupGovernedSessionId?.(request.transportSessionId) !== input.governedSessionId) {
          throw new Error('TARGET_CLAIM_SESSION_NOT_BOUND');
        }
        if (session.status !== 'OPEN' && session.status !== 'ACTIVE') {
          throw new Error('TARGET_CLAIM_SESSION_NOT_ACTIVE');
        }
        if (session.taskScope !== input.targetTask.taskId) throw new Error('TARGET_CLAIM_TASK_SCOPE_MISMATCH');
        if (session.lastAcknowledgedStateVersion !== input.expectedStateVersion
          || session.bootstrapReceipt?.status !== 'ACKNOWLEDGED'
          || session.bootstrapReceipt.governedSessionId !== session.governedSessionId
          || session.bootstrapReceipt.repository !== session.repository) {
          throw new Error('TARGET_CLAIM_BOOTSTRAP_MISMATCH');
        }
        const task = await active.queue.getVisibleTask(input.targetTask.taskId);
        if (!task) throw new Error('TASK_NOT_FOUND');
        if (task.repository !== session.repository) throw new Error('TARGET_CLAIM_REPOSITORY_MISMATCH');
        // The same queue performs task/store CAS, eligibility, dependencies,
        // ownership and collision checks under the existing lifecycle coordinator.
        return active.queue.claimTaskById(input.governedSessionId, input.targetTask.taskId,
          input.targetTask.expectedTaskRevision, input.expectedStoreRevision, options);
      }
      return active.queue.claimNextTask(input.governedSessionId, input.expectedStoreRevision, options);
    })));

  server.registerTool('mcp_transition_governed_task', {
    description: 'Applique une transition allowlistée avec révision optimiste et corrélations bornées.',
    inputSchema: {
      ...BootstrapInputShape,
      taskId: TaskIdSchema,
      expectedTaskRevision: ExpectedRevisionSchema,
      status: z.enum([
        'DISCOVERED', 'READY', 'CLAIMED', 'IN_PROGRESS', 'REVIEW', 'MERGE_READY',
        'DEPLOYING', 'VERIFYING', 'DONE', 'BLOCKED', 'CONFLICT', 'CANCELLED', 'SUPERSEDED'
      ]),
      blockers: z.array(z.string().trim().min(1).max(240)).max(20).optional(),
      nextAction: z.string().trim().min(1).max(500).nullable().optional(),
      workBranch: z.string().trim().min(1).max(255).nullable().optional(),
      pullRequestNumber: z.number().int().positive().nullable().optional(),
      observedHeadSha: z.string().regex(/^[0-9a-f]{40}$/).nullable().optional(),
      runtimeRevision: z.string().regex(/^[0-9a-f]{40}$/).nullable().optional()
    },
    annotations: mutationAnnotations
  }, async (input, extra) => handled(() => active.lifecycle.run(async () => {
      await assertBootstrap(input, extra, active);
      const { expectedSessionRevision: _sessionRevision, expectedBootstrapReceiptId: _receipt, expectedStateVersion: _state, ...transition } = input;
      return active.queue.transitionTask(transition);
    })));
}

export function registerGovernedTaskReadTools(
  server: McpServer,
  dependencies?: GovernedTaskToolDependencies
): void {
  if (!operationalMemoryConfig.enabled) return;
  registerGovernedTaskReadToolsWithDependencies(
    server,
    dependencies ?? getGovernedTaskToolDependencies()
  );
}

export function registerGovernedTaskMutationTools(
  server: McpServer,
  dependencies?: GovernedTaskToolDependencies
): void {
  if (!operationalMemoryConfig.enabled) return;
  registerGovernedTaskMutationToolsWithDependencies(
    server,
    dependencies ?? getGovernedTaskToolDependencies()
  );
}

export function registerGovernedTaskTools(
  server: McpServer,
  dependencies?: GovernedTaskToolDependencies
): void {
  if (!operationalMemoryConfig.enabled) return;
  const active = dependencies ?? getGovernedTaskToolDependencies();
  registerGovernedTaskReadToolsWithDependencies(server, active);
  registerGovernedTaskMutationToolsWithDependencies(server, active);
}
