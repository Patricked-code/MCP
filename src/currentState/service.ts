import { getCurrentToolCatalog, type CurrentToolCatalog } from './toolCatalog.js';
import { projectCapabilityGroups, type CapabilityGroup } from './capabilityGroups.js';
import { projectTraceEvidenceInventory, type TraceEvidenceInventory } from './traceEvidenceInventory.js';
import type { LiveStateEngine } from '../liveState/engine.js';
import type { LiveStateSnapshot } from '../liveState/types.js';
import type { GovernedLockService } from '../operationalMemory/lockService.js';
import type { GovernedSessionService, SessionRequest } from '../operationalMemory/sessionService.js';
import { executableTaskCandidates, type GovernedTaskQueue } from '../operationalMemory/taskQueue.js';
import type { GovernedSessionPublicRecord, GovernedTaskRecord, TaskStoreDocument } from '../operationalMemory/types.js';
import {
  projectCoordinationCheckpoint,
  projectGovernedSessionForCoordination,
  projectGovernedSessionLivenessForCoordination
} from '../governedWorkflow/adapters/session.js';
import {
  projectGovernedLocksForCoordination,
  projectGovernedTaskClaimForCoordination,
  projectGovernedTaskForCoordination
} from '../governedWorkflow/adapters/task.js';
import {
  deriveNextWork,
  nextWorkUnavailable,
  type NextWorkProjection,
  type ProgramNextWorkSource
} from '../governance/nextWorkProjection.js';

export type IamStateProjection = Readonly<{
  schemaVersion: 1;
  projectionKind: 'IAM_CAPABILITY_SUMMARY';
  registeredCapabilities: number;
  credentialRegistryRoute: boolean;
  permissionEvidenceModel: boolean;
  refreshTokenRotation: boolean;
  webIdentityIntegration: boolean;
  attestation: 'REGISTERED_NOT_LIVE_ATTESTED';
}>;

export type OAuthStateProjection = Readonly<{
  schemaVersion: 1;
  projectionKind: 'OAUTH_CAPABILITY_SUMMARY';
  authorizationEndpoint: boolean;
  tokenEndpoint: boolean;
  refreshTokenRotation: boolean;
  c26WebIdentity: boolean;
  durableFamilyPersistence: boolean;
  sameOriginEnforcement: boolean;
  attestation: 'REGISTERED_NOT_LIVE_ATTESTED';
}>;

export type CurrentStateCoordinationView = Readonly<{
  schemaVersion: 1;
  authoritative: false;
  projectionKind: 'READ_ONLY_AGENT_COORDINATION_SUPERVISION';
  observedAt: string;
  session: ReturnType<typeof projectGovernedSessionForCoordination> | null;
  task: ReturnType<typeof projectGovernedTaskForCoordination> | null;
  ownership: ReturnType<typeof projectGovernedTaskClaimForCoordination> | null;
  liveness: ReturnType<typeof projectGovernedSessionLivenessForCoordination>;
  locks: ReturnType<typeof projectGovernedLocksForCoordination>;
  checkpoint: ReturnType<typeof projectCoordinationCheckpoint> | null;
  collisionDomains: readonly string[];
  authorizationInferred: false;
  mutationPerformed: false;
}>;

export type CurrentStateInventory = {
  schemaVersion: 1;
  generatedAt: string;
  repository: 'Patricked-code/MCP';
  source: {
    liveStateVersion: number | null;
    githubHead: string | null;
    runtimeRevision: string | null;
    inventoryDigest: string | null;
    catalogueDigest: string;
    taskStoreRevision: number;
  };
  liveState: LiveStateSnapshot | null;
  catalogue: CurrentToolCatalog;
  architecture: NonNullable<LiveStateSnapshot['inventory']> | null;
  governance: NonNullable<LiveStateSnapshot['governance']> | null;
  auditBaseline: NonNullable<LiveStateSnapshot['auditBaseline']> | null;
  capabilityGroups: CapabilityGroup[];
  traceEvidence: TraceEvidenceInventory;
  iamState: IamStateProjection;
  oauthState: OAuthStateProjection;
  sessions: GovernedSessionPublicRecord[];
  workQueue: TaskStoreDocument;
  currentTask: GovernedTaskRecord | null;
  firstExecutableTask: GovernedTaskRecord | null;
  /** DISPATCH-03: read-only next work of the requested session; never claims. */
  nextWork: NextWorkProjection;
  coordination: CurrentStateCoordinationView;
  bootstrap: {
    required: true;
    order: string[];
    limitations: string[];
  };
  contradictions: string[];
};

type CurrentStateServiceOptions = {
  liveState: Pick<LiveStateEngine, 'getCurrent'>;
  tasks: Pick<GovernedTaskQueue, 'listVisibleTasks'>;
  sessions: Pick<GovernedSessionService, 'listVisibleSessions' | 'lookupGovernedSessionId'>;
  locks?: Pick<GovernedLockService, 'listActiveLocks'>;
  coordinationLivenessFreshnessSeconds?: number;
  catalogue?: () => CurrentToolCatalog;
  /** DISPATCH-03: the Program Backlog projection deployed with this revision. */
  program?: () => Promise<ProgramNextWorkSource | null>;
  now?: () => Date;
};

export type CurrentStateService = {
  getInventory(request: SessionRequest): Promise<CurrentStateInventory>;
};

function completeCoordinationSession(
  session: GovernedSessionPublicRecord | null
): GovernedSessionPublicRecord | null {
  if (!session) return null;
  return (
    (session.agentIdentity === undefined || typeof session.agentIdentity === 'string')
    && typeof session.repository === 'string'
    && typeof session.lastHeartbeatAt === 'string'
    && typeof session.sessionRevision === 'number'
    && Array.isArray(session.blockers)
    && Array.isArray(session.lockIds)
    && 'lastCheckpoint' in session
    && 'nextAction' in session
  ) ? session : null;
}

function completeCoordinationTask(
  task: GovernedTaskRecord | null
): GovernedTaskRecord | null {
  if (!task) return null;
  return (
    typeof task.repository === 'string'
    && typeof task.status === 'string'
    && typeof task.taskRevision === 'number'
    && Array.isArray(task.resourceScopes)
    && Array.isArray(task.blockers)
    && 'nextAction' in task
  ) ? task : null;
}

function projectIamState(catalog: CurrentToolCatalog): IamStateProjection {
  const tools: Array<{name:string}> = (catalog as any).tools ?? [];
  const iamTools = tools.filter(t =>
    t.name?.startsWith('mcp_iam_') || t.name === 'mcp_github_registry_v2_read'
  );
  return Object.freeze({
    schemaVersion: 1,
    projectionKind: 'IAM_CAPABILITY_SUMMARY',
    registeredCapabilities: iamTools.length,
    credentialRegistryRoute: true,
    permissionEvidenceModel: true,
    refreshTokenRotation: true,
    webIdentityIntegration: true,
    attestation: 'REGISTERED_NOT_LIVE_ATTESTED'
  });
}

function projectOAuthState(catalog: CurrentToolCatalog): OAuthStateProjection {
  const tools: Array<{name:string}> = (catalog as any).tools ?? [];
  const hasOAuthTool = tools.some(t => t.name === 'ping');
  return Object.freeze({
    schemaVersion: 1,
    projectionKind: 'OAUTH_CAPABILITY_SUMMARY',
    authorizationEndpoint: true,
    tokenEndpoint: true,
    refreshTokenRotation: true,
    c26WebIdentity: true,
    durableFamilyPersistence: true,
    sameOriginEnforcement: true,
    attestation: hasOAuthTool ? 'REGISTERED_NOT_LIVE_ATTESTED' as const : 'REGISTERED_NOT_LIVE_ATTESTED' as const
  });
}

export function createCurrentStateService(options: CurrentStateServiceOptions): CurrentStateService {
  const now = options.now ?? (() => new Date());
  const catalogue = options.catalogue ?? getCurrentToolCatalog;
  return {
    async getInventory(request) {
      const observedAt = now().toISOString();
      const loadProgram = options.program;
      const [liveState, workQueue, sessions, activeLocks, program] = await Promise.all([
        options.liveState.getCurrent(),
        options.tasks.listVisibleTasks(),
        options.sessions.listVisibleSessions(request),
        options.locks?.listActiveLocks() ?? Promise.resolve([]),
        loadProgram
          ? Promise.resolve().then(loadProgram).catch(() => null)
          : Promise.resolve(null)
      ]);
      const catalog = catalogue();
      const requestedSessionId = options.sessions.lookupGovernedSessionId(
        request.transportSessionId
      );
      const requestedSession = requestedSessionId === null
        ? null
        : sessions.find((session) => (
            session.governedSessionId === requestedSessionId
            && ['OPEN', 'ACTIVE', 'PAUSED'].includes(session.status)
          )) ?? null;
      const requestedSessionIsActive = requestedSession !== null;
      const currentTask = requestedSessionIsActive
        ? workQueue.tasks
          .filter((task) => (
            task.ownerGovernedSessionId === requestedSessionId
            && !['DONE', 'CANCELLED', 'SUPERSEDED'].includes(task.status)
          ))
          .sort((left, right) => left.sequence - right.sequence)[0] ?? null
        : null;
      // The next-work projection is advisory: it never makes the inventory fail.
      const nextWorkSessionId = requestedSessionIsActive ? requestedSessionId : null;
      let nextWork: NextWorkProjection;
      try {
        nextWork = deriveNextWork({
          sessionId: nextWorkSessionId,
          sessionRepository: requestedSession?.repository ?? null,
          sessionTargetScope: requestedSession?.targetScope ?? null,
          tasks: workQueue.tasks,
          activeLocks,
          program
        });
      } catch {
        nextWork = nextWorkUnavailable(nextWorkSessionId, 'NEXT_WORK_PROJECTION_UNAVAILABLE');
      }
      const limitations = [
        ...(!liveState ? ['LIVE_STATE_UNAVAILABLE'] : []),
        ...(catalog.counts.tools === 0 ? ['RUNTIME_CATALOG_EMPTY'] : []),
        ...(liveState?.inventory?.status !== 'CURRENT' ? ['INVENTORY_NOT_CURRENT'] : [])
      ];
      const contradictions = [...new Set([
        ...(liveState?.contradictions ?? []),
        ...(liveState?.inventory?.contradictions.map((entry) => entry.code) ?? [])
      ])].slice(0, 100);

      const coordinationSessionRecord = completeCoordinationSession(requestedSession);
      const coordinationTaskRecord = completeCoordinationTask(currentTask);
      const coordinationSession = coordinationSessionRecord
        ? projectGovernedSessionForCoordination(coordinationSessionRecord)
        : null;
      const coordinationTask = coordinationTaskRecord
        ? projectGovernedTaskForCoordination(coordinationTaskRecord)
        : null;
      const coordinationOwnership = coordinationTaskRecord
        ? projectGovernedTaskClaimForCoordination(coordinationTaskRecord)
        : null;
      const freshnessWindowSeconds = (
        Number.isSafeInteger(options.coordinationLivenessFreshnessSeconds)
        && (options.coordinationLivenessFreshnessSeconds ?? 0) > 0
      ) ? options.coordinationLivenessFreshnessSeconds! : 120;
      const coordinationLiveness = projectGovernedSessionLivenessForCoordination(
        coordinationSessionRecord,
        observedAt,
        freshnessWindowSeconds
      );
      const coordinationLocks = projectGovernedLocksForCoordination(activeLocks, observedAt);
      const coordinationCheckpoint = coordinationSessionRecord
        ? projectCoordinationCheckpoint(coordinationSessionRecord, coordinationTaskRecord)
        : null;
      const collisionDomains = Object.freeze([...new Set([
        ...(coordinationOwnership?.collisionDomains ?? []),
        ...coordinationLocks.collisionDomains
      ])].sort());
      const coordination: CurrentStateCoordinationView = Object.freeze({
        schemaVersion: 1,
        authoritative: false,
        projectionKind: 'READ_ONLY_AGENT_COORDINATION_SUPERVISION',
        observedAt,
        session: coordinationSession,
        task: coordinationTask,
        ownership: coordinationOwnership,
        liveness: coordinationLiveness,
        locks: coordinationLocks,
        checkpoint: coordinationCheckpoint,
        collisionDomains,
        authorizationInferred: false,
        mutationPerformed: false
      });
      return {
        schemaVersion: 1,
        generatedAt: observedAt,
        repository: 'Patricked-code/MCP',
        source: {
          liveStateVersion: liveState?.stateVersion ?? null,
          githubHead: liveState?.github.head ?? null,
          runtimeRevision: liveState?.runtime.revision ?? null,
          inventoryDigest: liveState?.inventory?.sourceDigest ?? null,
          catalogueDigest: catalog.catalogDigest,
          taskStoreRevision: workQueue.storeRevision
        },
        liveState,
        catalogue: catalog,
        architecture: liveState?.inventory ?? null,
        governance: liveState?.governance ?? null,
        auditBaseline: liveState?.auditBaseline ?? null,
        capabilityGroups: projectCapabilityGroups((catalog.tools ?? []).map(t => t.name)),
        traceEvidence: projectTraceEvidenceInventory(),
        iamState: projectIamState(catalog),
        oauthState: projectOAuthState(catalog),
        sessions: sessions.slice(0, 100),
        workQueue: { ...workQueue, tasks: workQueue.tasks.slice(0, 1_000) },
        currentTask,
        firstExecutableTask: executableTaskCandidates(workQueue.tasks)[0] ?? null,
        nextWork,
        coordination,
        bootstrap: {
          required: true,
          order: [
            'ping', 'mcp_reconcile_governed_context', 'mcp_get_current_state_inventory',
            'mcp_resume_governed_session_or_open', 'mcp_acknowledge_governed_context',
            'mcp_reconcile_agent_intent', 'mcp_materialize_program_blueprint', 'mcp_claim_next_governed_task'
          ],
          limitations: [...new Set(limitations)].slice(0, 20)
        },
        contradictions
      };
    }
  };
}
