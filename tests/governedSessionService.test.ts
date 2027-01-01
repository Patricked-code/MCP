import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

import { createAtomicJsonStore } from '../src/operationalMemory/atomicStore.js';
import { startOperationalMemoryMaintenance } from '../src/operationalMemory/maintenance.js';
import { createOperationalAudit, type OperationalAuditInput } from '../src/operationalMemory/operationalAudit.js';
import { createOperationalEventJournal } from '../src/operationalMemory/eventJournal.js';
import {
  createGovernedSessionService,
  type RequestIdentity
} from '../src/operationalMemory/sessionService.js';
import { createTransportBindings } from '../src/operationalMemory/transportBindings.js';
import {
  SessionStoreDocumentSchema,
  createEmptySessionStoreDocument
} from '../src/operationalMemory/types.js';

const OAUTH_IDENTITY: RequestIdentity = {
  principalId: 'oauth:user:123',
  clientId: 'chatgpt-client',
  assurance: 'oauth_subject'
};
const SHARED_IDENTITY: RequestIdentity = {
  principalId: null,
  clientId: 'shared-mcp-client',
  assurance: 'shared_credential'
};

async function fixture(options: {
  now?: () => Date;
  stateVersion?: () => number;
  idleTtlSeconds?: number;
  resumeGraceSeconds?: number;
  taskLifecycleCoordinator?: { run<T>(work: () => Promise<T>): Promise<T> };
  audit?: { record(input: { type: string }): Promise<void>; checkpointEventIds?(governedSessionId: string): string[] };
  liveState?: () => {
    stateVersion: number;
    github?: { head: string | null };
    runtime?: { revision: string | null };
    capabilities?: { catalogueDigest: string | null };
    governance?: { digest: string | null; taskRegistry: { digest: string } | null };
    inventory?: { contradictions: Array<{ code: string }> };
  };
} = {}) {
  const directory = await mkdtemp(join(tmpdir(), 'mcp-governed-session-'));
  const file = join(directory, 'sessions.json');
  const store = createAtomicJsonStore({
    filePath: file,
    schema: SessionStoreDocumentSchema,
    empty: createEmptySessionStoreDocument
  });
  const bindings = createTransportBindings();
  const service = createGovernedSessionService({
    store,
    bindings,
    idleTtlSeconds: options.idleTtlSeconds ?? 86_400,
    resumeGraceSeconds: options.resumeGraceSeconds ?? 604_800,
    taskLifecycleCoordinator: options.taskLifecycleCoordinator,
    now: options.now ?? (() => new Date('2026-08-13T07:00:00.000Z')),
    getLiveState: async () => options.liveState?.() ?? ({ stateVersion: options.stateVersion?.() ?? 9 }),
    audit: options.audit
  });
  return { directory, file, store, bindings, service };
}

const OPEN_INPUT = {
  repository: 'Patricked-code/MCP' as const,
  taskScope: 'TASK-20260813-004',
  workBranch: 'mcp/session-continuity-v1-20260813',
  agentIdentity: 'codex-work-mode',
  blockers: [],
  nextAction: 'run Task 5 RED'
};

test('open crée une identité durable distincte du transport et ne persiste pas le secret brut', async () => {
  const { directory, file, bindings, service } = await fixture();
  try {
    const result = await service.openSession(OPEN_INPUT, {
      transportSessionId: 'transport-A-raw',
      identity: OAUTH_IDENTITY
    });
    const raw = await readFile(file, 'utf8');

    assert.match(result.session.governedSessionId, /^[0-9a-f-]{36}$/);
    assert.notEqual(result.session.governedSessionId, 'transport-A-raw');
    assert.equal(bindings.lookup('transport-A-raw'), result.session.governedSessionId);
    assert.equal(raw.includes(result.resumeSecret), false);
    assert.equal(raw.includes('transport-A-raw'), false);
    assert.match(raw, /"fingerprint": "[0-9a-f]{64}"/);
    assert.equal('resumeSecretHash' in result.session, false);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('resume sur un nouveau transport conserve governedSessionId et incrémente la révision', async () => {
  const { directory, bindings, service } = await fixture();
  try {
    const opened = await service.openSession(OPEN_INPUT, {
      transportSessionId: 'transport-A-raw',
      identity: SHARED_IDENTITY
    });
    const resumed = await service.resumeSession({
      governedSessionId: opened.session.governedSessionId,
      resumeSecret: opened.resumeSecret,
      repository: 'Patricked-code/MCP',
      taskScope: OPEN_INPUT.taskScope,
      expectedSessionRevision: opened.session.sessionRevision
    }, {
      transportSessionId: 'transport-B-raw',
      identity: SHARED_IDENTITY
    });

    assert.equal(resumed.governedSessionId, opened.session.governedSessionId);
    assert.equal(resumed.sessionRevision, opened.session.sessionRevision + 1);
    assert.equal(bindings.lookup('transport-A-raw'), null);
    assert.equal(bindings.lookup('transport-B-raw'), opened.session.governedSessionId);
    assert.notEqual(
      resumed.currentTransport?.fingerprint,
      opened.session.currentTransport?.fingerprint
    );
    await assert.rejects(service.heartbeat({
      governedSessionId: resumed.governedSessionId,
      expectedSessionRevision: resumed.sessionRevision
    }, {
      transportSessionId: 'transport-A-raw',
      identity: SHARED_IDENTITY
    }), /SESSION_NOT_BOUND/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('un échec de persistance pendant resume sur le transport courant conserve le binding légitime', async () => {
  const { directory, file, store, bindings, service } = await fixture();
  try {
    const opened = await service.openSession(OPEN_INPUT, {
      transportSessionId: 'transport-A-raw',
      identity: SHARED_IDENTITY
    });
    const before = await readFile(file);
    const failingService = createGovernedSessionService({
      store: {
        read: () => store.read(),
        async update(mutator) {
          await mutator(await store.read());
          throw new Error('INJECTED_ATOMIC_WRITE_FAILURE');
        }
      },
      bindings,
      idleTtlSeconds: 86_400,
      resumeGraceSeconds: 604_800,
      now: () => new Date('2026-08-13T07:01:00.000Z')
    });

    await assert.rejects(failingService.resumeSession({
      governedSessionId: opened.session.governedSessionId,
      resumeSecret: opened.resumeSecret,
      repository: 'Patricked-code/MCP',
      taskScope: OPEN_INPUT.taskScope,
      expectedSessionRevision: opened.session.sessionRevision
    }, {
      transportSessionId: 'transport-A-raw',
      identity: SHARED_IDENTITY
    }), /INJECTED_ATOMIC_WRITE_FAILURE/);

    assert.equal(
      bindings.lookup('transport-A-raw'),
      opened.session.governedSessionId
    );
    assert.deepEqual(await readFile(file), before);
    const heartbeat = await service.heartbeat({
      governedSessionId: opened.session.governedSessionId,
      expectedSessionRevision: opened.session.sessionRevision
    }, {
      transportSessionId: 'transport-A-raw',
      identity: SHARED_IDENTITY
    });
    assert.equal(heartbeat.sessionRevision, opened.session.sessionRevision + 1);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('la fermeture du transport courant supprime sa liaison sans fermer la governed session', async () => {
  const { directory, bindings, service } = await fixture();
  try {
    const opened = await service.openSession(OPEN_INPUT, {
      transportSessionId: 'transport-A-raw',
      identity: SHARED_IDENTITY
    });

    assert.equal(
      service.unbindTransport('transport-A-raw'),
      opened.session.governedSessionId
    );
    assert.equal(bindings.lookup('transport-A-raw'), null);
    await assert.rejects(service.heartbeat({
      governedSessionId: opened.session.governedSessionId,
      expectedSessionRevision: opened.session.sessionRevision
    }, {
      transportSessionId: 'transport-A-raw',
      identity: SHARED_IDENTITY
    }), /SESSION_NOT_BOUND/);

    const persisted = await service.getVisibleSession(opened.session.governedSessionId, {
      transportSessionId: 'transport-A-raw',
      identity: SHARED_IDENTITY
    });
    assert.equal(persisted, null);
    assert.equal((await service.resumeSession({
      governedSessionId: opened.session.governedSessionId,
      resumeSecret: opened.resumeSecret,
      repository: 'Patricked-code/MCP',
      taskScope: OPEN_INPUT.taskScope,
      expectedSessionRevision: opened.session.sessionRevision
    }, {
      transportSessionId: 'transport-B-raw',
      identity: SHARED_IDENTITY
    })).governedSessionId, opened.session.governedSessionId);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('audit transport_closed conserve le fingerprint retiré si une reprise précède la lecture durable', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'mcp-governed-session-unbind-audit-'));
  const baseStore = createAtomicJsonStore({
    filePath: join(directory, 'sessions.json'),
    schema: SessionStoreDocumentSchema,
    empty: createEmptySessionStoreDocument
  });
  let holdNextRead = false;
  let releaseRead = () => {};
  const readReleased = new Promise<void>((resolve) => { releaseRead = resolve; });
  const store = {
    async read() {
      if (holdNextRead) {
        holdNextRead = false;
        await readReleased;
      }
      return baseStore.read();
    },
    update: baseStore.update
  };
  const bindings = createTransportBindings();
  const audits: OperationalAuditInput[] = [];
  let resolveClosedAudit = () => {};
  const closedAudit = new Promise<void>((resolve) => { resolveClosedAudit = resolve; });
  const service = createGovernedSessionService({
    store,
    bindings,
    idleTtlSeconds: 86_400,
    resumeGraceSeconds: 604_800,
    now: () => new Date('2026-08-13T07:00:00.000Z'),
    audit: {
      async record(input) {
        audits.push(input);
        if (input.type === 'transport.unbound' && input.reasonCode === 'transport_closed') {
          resolveClosedAudit();
        }
      }
    }
  });
  try {
    const opened = await service.openSession(OPEN_INPUT, {
      transportSessionId: 'transport-A-raw',
      identity: SHARED_IDENTITY
    });
    holdNextRead = true;
    service.unbindTransport('transport-A-raw');
    const resumed = await service.resumeSession({
      governedSessionId: opened.session.governedSessionId,
      resumeSecret: opened.resumeSecret,
      repository: 'Patricked-code/MCP',
      taskScope: OPEN_INPUT.taskScope,
      expectedSessionRevision: opened.session.sessionRevision
    }, {
      transportSessionId: 'transport-B-raw',
      identity: SHARED_IDENTITY
    });
    releaseRead();
    await closedAudit;

    const event = audits.find((input) => (
      input.type === 'transport.unbound' && input.reasonCode === 'transport_closed'
    ));
    assert.equal(event?.type, 'transport.unbound');
    if (event?.type !== 'transport.unbound') assert.fail('transport_closed audit missing');
    assert.equal(event.fingerprint, opened.session.currentTransport?.fingerprint);
    assert.notEqual(event.fingerprint, resumed.currentTransport?.fingerprint);
    assert.equal(event.sessionRevision, opened.session.sessionRevision);
  } finally {
    releaseRead();
    await rm(directory, { recursive: true, force: true });
  }
});

test('le cycle session/transport/contexte/checkpoint émet les événements machine minimaux', async () => {
  const eventTypes: string[] = [];
  const { directory, service } = await fixture({
    audit: {
      async record(input) { eventTypes.push(input.type); }
    }
  });
  try {
    const opened = await service.openSession(OPEN_INPUT, {
      transportSessionId: 'transport-A-raw',
      identity: SHARED_IDENTITY
    });
    const resumed = await service.resumeSession({
      governedSessionId: opened.session.governedSessionId,
      resumeSecret: opened.resumeSecret,
      repository: 'Patricked-code/MCP',
      taskScope: OPEN_INPUT.taskScope,
      expectedSessionRevision: opened.session.sessionRevision
    }, {
      transportSessionId: 'transport-B-raw',
      identity: SHARED_IDENTITY
    });
    const heartbeat = await service.heartbeat({
      governedSessionId: resumed.governedSessionId,
      expectedSessionRevision: resumed.sessionRevision
    }, {
      transportSessionId: 'transport-B-raw',
      identity: SHARED_IDENTITY
    });
    const acknowledged = await service.acknowledgeContext({
      governedSessionId: heartbeat.governedSessionId,
      expectedSessionRevision: heartbeat.sessionRevision,
      expectedStateVersion: 9
    }, {
      transportSessionId: 'transport-B-raw',
      identity: SHARED_IDENTITY
    });
    await service.createCheckpoint({
      governedSessionId: acknowledged.governedSessionId,
      expectedSessionRevision: acknowledged.sessionRevision,
      expectedStateVersion: 9,
      completedAction: 'audit session lifecycle',
      resultCode: 'PASS',
      pullRequestNumber: null,
      observedHeadSha: null,
      blockers: [],
      nextAction: null
    }, {
      transportSessionId: 'transport-B-raw',
      identity: SHARED_IDENTITY
    });
    const current = await service.getVisibleSession(opened.session.governedSessionId, {
      transportSessionId: 'transport-B-raw',
      identity: SHARED_IDENTITY
    });
    const paused = await service.pauseSession({
      governedSessionId: opened.session.governedSessionId,
      expectedSessionRevision: current?.sessionRevision ?? -1
    }, {
      transportSessionId: 'transport-B-raw',
      identity: SHARED_IDENTITY
    });
    await service.closeSession({
      governedSessionId: paused.governedSessionId,
      expectedSessionRevision: paused.sessionRevision
    }, {
      transportSessionId: 'transport-B-raw',
      identity: SHARED_IDENTITY
    });

    assert.deepEqual(eventTypes, [
      'session.opened',
      'transport.bound',
      'transport.unbound',
      'session.resumed',
      'transport.bound',
      'session.heartbeat',
      'context.acknowledged',
      'bootstrap.acknowledged',
      'checkpoint.created',
      'session.paused',
      'session.closed',
      'transport.unbound'
    ]);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('un store historique sans receipt reste lisible et acquittement crée une preuve sanitizée', async () => {
  const sha = 'a'.repeat(40);
  const digest = 'b'.repeat(64);
  const { directory, file, service } = await fixture({
    liveState: () => ({
      stateVersion: 9,
      github: { head: sha },
      runtime: { revision: sha },
      capabilities: { catalogueDigest: digest },
      governance: { digest, taskRegistry: { digest } },
      inventory: { contradictions: [{ code: 'LIMITED_GITHUB_CACHE' }] }
    })
  });
  try {
    const opened = await service.openSession(OPEN_INPUT, {
      transportSessionId: 'transport-receipt-raw',
      identity: OAUTH_IDENTITY
    });
    const historical = JSON.parse(await readFile(file, 'utf8'));
    delete historical.sessions[0].bootstrapReceipt;
    await writeFile(file, `${JSON.stringify(historical, null, 2)}\n`, { mode: 0o600 });

    const visible = await service.getVisibleSession(opened.session.governedSessionId, {
      transportSessionId: 'transport-receipt-raw', identity: OAUTH_IDENTITY
    });
    assert.equal(visible?.bootstrapReceipt, undefined);
    const acknowledged = await service.acknowledgeContext({
      governedSessionId: opened.session.governedSessionId,
      expectedSessionRevision: opened.session.sessionRevision,
      expectedStateVersion: 9
    }, {
      transportSessionId: 'transport-receipt-raw', identity: OAUTH_IDENTITY
    });

    assert.equal(acknowledged.bootstrapReceipt?.stateVersion, 9);
    assert.equal(acknowledged.bootstrapReceipt?.githubHead, sha);
    assert.equal(acknowledged.bootstrapReceipt?.catalogueDigest, digest);
    assert.deepEqual(acknowledged.bootstrapReceipt?.limitations, ['LIMITED_GITHUB_CACHE']);
    const raw = await readFile(file, 'utf8');
    for (const forbidden of ['transport-receipt-raw', opened.resumeSecret, '"prompt"', '"token"']) {
      assert.equal(raw.toLowerCase().includes(forbidden.toLowerCase()), false);
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('un principal OAuth propriétaire peut reprendre sans secret', async () => {
  const { directory, service } = await fixture();
  try {
    const opened = await service.openSession(OPEN_INPUT, {
      transportSessionId: 'transport-A-raw',
      identity: OAUTH_IDENTITY
    });
    const resumed = await service.resumeSession({
      governedSessionId: opened.session.governedSessionId,
      repository: 'Patricked-code/MCP',
      taskScope: OPEN_INPUT.taskScope,
      expectedSessionRevision: opened.session.sessionRevision
    }, {
      transportSessionId: 'transport-B-raw',
      identity: OAUTH_IDENTITY
    });

    assert.equal(resumed.governedSessionId, opened.session.governedSessionId);
    assert.equal(resumed.identityAssurance, 'oauth_subject');
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('preuve, scope, révision et credential partagé invalides échouent sans modifier le store', async () => {
  const { directory, file, service } = await fixture();
  try {
    const opened = await service.openSession(OPEN_INPUT, {
      transportSessionId: 'transport-A-raw',
      identity: SHARED_IDENTITY
    });

    const attempts = [
      {
        expected: 'SESSION_RESUME_PROOF_REQUIRED',
        input: { resumeSecret: 'wrong-secret' }
      },
      {
        expected: 'SESSION_SCOPE_MISMATCH',
        input: { resumeSecret: opened.resumeSecret, taskScope: 'TASK-OTHER' }
      },
      {
        expected: 'SESSION_REVISION_MISMATCH',
        input: { resumeSecret: opened.resumeSecret, expectedSessionRevision: 999 }
      },
      {
        expected: 'SESSION_RESUME_PROOF_REQUIRED',
        input: {}
      }
    ];

    for (const attempt of attempts) {
      const before = await readFile(file);
      await assert.rejects(service.resumeSession({
        governedSessionId: opened.session.governedSessionId,
        repository: 'Patricked-code/MCP',
        taskScope: OPEN_INPUT.taskScope,
        expectedSessionRevision: opened.session.sessionRevision,
        ...attempt.input
      }, {
        transportSessionId: `transport-${attempt.expected}`,
        identity: SHARED_IDENTITY
      }), new RegExp(attempt.expected));
      assert.deepEqual(await readFile(file), before);
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('session fermée et collision de transport sont refusées sans écriture ambiguë', async () => {
  const { directory, file, store, service } = await fixture();
  try {
    const first = await service.openSession(OPEN_INPUT, {
      transportSessionId: 'transport-A-raw',
      identity: OAUTH_IDENTITY
    });
    const second = await service.openSession({ ...OPEN_INPUT, taskScope: 'TASK-SECOND' }, {
      transportSessionId: 'transport-B-raw',
      identity: OAUTH_IDENTITY
    });

    await store.update((document) => ({
      ...document,
      storeRevision: document.storeRevision + 1,
      sessions: document.sessions.map((session) => session.governedSessionId === first.session.governedSessionId
        ? { ...session, status: 'CLOSED' as const, closedAt: '2026-08-13T07:00:00.000Z' }
        : session)
    }));

    let before = await readFile(file);
    await assert.rejects(service.resumeSession({
      governedSessionId: first.session.governedSessionId,
      resumeSecret: first.resumeSecret,
      repository: 'Patricked-code/MCP',
      taskScope: OPEN_INPUT.taskScope,
      expectedSessionRevision: first.session.sessionRevision
    }, {
      transportSessionId: 'transport-C-raw',
      identity: SHARED_IDENTITY
    }), /SESSION_CLOSED/);
    assert.deepEqual(await readFile(file), before);

    before = await readFile(file);
    await assert.rejects(service.resumeSession({
      governedSessionId: first.session.governedSessionId,
      resumeSecret: first.resumeSecret,
      repository: 'Patricked-code/MCP',
      taskScope: OPEN_INPUT.taskScope,
      expectedSessionRevision: first.session.sessionRevision
    }, {
      transportSessionId: 'transport-B-raw',
      identity: SHARED_IDENTITY
    }), /TRANSPORT_BINDING_CONFLICT/);
    assert.equal(second.session.governedSessionId,
      service.lookupGovernedSessionId('transport-B-raw'));
    assert.deepEqual(await readFile(file), before);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('une session expirée au-delà de la grace period ne peut pas être reprise', async () => {
  const { directory, file, store, service } = await fixture();
  try {
    const opened = await service.openSession(OPEN_INPUT, {
      transportSessionId: 'transport-A-raw',
      identity: SHARED_IDENTITY
    });
    await store.update((document) => ({
      ...document,
      storeRevision: document.storeRevision + 1,
      sessions: document.sessions.map((session) => session.governedSessionId === opened.session.governedSessionId
        ? {
            ...session,
            status: 'EXPIRED' as const,
            expiredAt: '2026-07-01T07:00:00.000Z'
          }
        : session)
    }));

    const before = await readFile(file);
    await assert.rejects(service.resumeSession({
      governedSessionId: opened.session.governedSessionId,
      resumeSecret: opened.resumeSecret,
      repository: 'Patricked-code/MCP',
      taskScope: OPEN_INPUT.taskScope,
      expectedSessionRevision: opened.session.sessionRevision
    }, {
      transportSessionId: 'transport-B-raw',
      identity: SHARED_IDENTITY
    }), /SESSION_EXPIRED/);
    assert.deepEqual(await readFile(file), before);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('heartbeat et acquittement gardent sessionRevision et stateVersion distincts', async () => {
  let currentStateVersion = 9;
  const { directory, file, service } = await fixture({
    stateVersion: () => currentStateVersion
  });
  try {
    const opened = await service.openSession(OPEN_INPUT, {
      transportSessionId: 'transport-A-raw',
      identity: OAUTH_IDENTITY
    });
    const heartbeat = await service.heartbeat({
      governedSessionId: opened.session.governedSessionId,
      expectedSessionRevision: opened.session.sessionRevision
    }, {
      transportSessionId: 'transport-A-raw',
      identity: OAUTH_IDENTITY
    });
    assert.equal(heartbeat.sessionRevision, opened.session.sessionRevision + 1);
    assert.equal(heartbeat.lastAcknowledgedStateVersion, null);

    const before = await readFile(file);
    await assert.rejects(service.acknowledgeContext({
      governedSessionId: heartbeat.governedSessionId,
      expectedSessionRevision: heartbeat.sessionRevision,
      expectedStateVersion: 8
    }, {
      transportSessionId: 'transport-A-raw',
      identity: OAUTH_IDENTITY
    }), /LIVE_STATE_VERSION_MISMATCH/);
    assert.deepEqual(await readFile(file), before);

    const acknowledged = await service.acknowledgeContext({
      governedSessionId: heartbeat.governedSessionId,
      expectedSessionRevision: heartbeat.sessionRevision,
      expectedStateVersion: currentStateVersion
    }, {
      transportSessionId: 'transport-A-raw',
      identity: OAUTH_IDENTITY
    });
    assert.equal(acknowledged.lastAcknowledgedStateVersion, 9);
    assert.equal(acknowledged.sessionRevision, heartbeat.sessionRevision + 1);

    currentStateVersion = 10;
    await assert.rejects(service.createCheckpoint({
      governedSessionId: acknowledged.governedSessionId,
      expectedSessionRevision: acknowledged.sessionRevision,
      expectedStateVersion: 9,
      completedAction: 'Task 6 RED',
      resultCode: 'PASS',
      pullRequestNumber: null,
      observedHeadSha: null,
      blockers: [],
      nextAction: null
    }, {
      transportSessionId: 'transport-A-raw',
      identity: OAUTH_IDENTITY
    }), /LIVE_STATE_VERSION_MISMATCH/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('checkpoint exige un contexte acquitté et reste borné/sanitizé', async () => {
  const { directory, service } = await fixture();
  try {
    const opened = await service.openSession(OPEN_INPUT, {
      transportSessionId: 'transport-A-raw',
      identity: OAUTH_IDENTITY
    });
    const request = {
      transportSessionId: 'transport-A-raw',
      identity: OAUTH_IDENTITY
    };
    await assert.rejects(service.createCheckpoint({
      governedSessionId: opened.session.governedSessionId,
      expectedSessionRevision: opened.session.sessionRevision,
      expectedStateVersion: 9,
      completedAction: 'Task 6 RED',
      resultCode: 'PASS',
      pullRequestNumber: null,
      observedHeadSha: null,
      blockers: [],
      nextAction: 'continue'
    }, request), /CONTEXT_NOT_ACKNOWLEDGED/);

    const acknowledged = await service.acknowledgeContext({
      governedSessionId: opened.session.governedSessionId,
      expectedSessionRevision: opened.session.sessionRevision,
      expectedStateVersion: 9
    }, request);
    const checkpoint = await service.createCheckpoint({
      governedSessionId: acknowledged.governedSessionId,
      expectedSessionRevision: acknowledged.sessionRevision,
      expectedStateVersion: 9,
      completedAction: 'Task 6 RED',
      resultCode: 'PASS',
      pullRequestNumber: 44,
      observedHeadSha: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
      blockers: ['none'],
      nextAction: 'Task 6 GREEN'
    }, request);

    assert.equal(checkpoint.governedSessionId, acknowledged.governedSessionId);
    assert.equal(checkpoint.acknowledgedStateVersion, 9);
    assert.equal(checkpoint.taskScope, OPEN_INPUT.taskScope);
    assert.equal(JSON.stringify(checkpoint).includes('resumeSecret'), false);
    assert.equal((await service.getVisibleSession(checkpoint.governedSessionId, request))
      ?.lastCheckpoint?.checkpointId, checkpoint.checkpointId);

    const current = await service.getVisibleSession(checkpoint.governedSessionId, request);
    await assert.rejects(service.createCheckpoint({
      governedSessionId: checkpoint.governedSessionId,
      expectedSessionRevision: current?.sessionRevision ?? -1,
      expectedStateVersion: 9,
      completedAction: 'x'.repeat(241),
      resultCode: 'PASS',
      pullRequestNumber: null,
      observedHeadSha: null,
      blockers: [],
      nextAction: null
    }, request), /OPERATIONAL_STORE_INVALID_UPDATE/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('pause et close sont gouvernés, close est idempotent et bloque heartbeat', async () => {
  const { directory, service } = await fixture();
  try {
    const request = { transportSessionId: 'transport-A-raw', identity: OAUTH_IDENTITY };
    const opened = await service.openSession(OPEN_INPUT, request);
    const paused = await service.pauseSession({
      governedSessionId: opened.session.governedSessionId,
      expectedSessionRevision: opened.session.sessionRevision
    }, request);
    assert.equal(paused.status, 'PAUSED');

    const closed = await service.closeSession({
      governedSessionId: paused.governedSessionId,
      expectedSessionRevision: paused.sessionRevision
    }, request);
    assert.equal(closed.status, 'CLOSED');
    assert.deepEqual(await service.closeSession({
      governedSessionId: closed.governedSessionId,
      expectedSessionRevision: paused.sessionRevision
    }, request), closed);
    await assert.rejects(service.heartbeat({
      governedSessionId: closed.governedSessionId,
      expectedSessionRevision: closed.sessionRevision
    }, request), /SESSION_CLOSED/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('expiration idle et maintenance utilisent un timer unique unref', async () => {
  let currentTime = new Date('2026-08-13T07:00:00.000Z');
  const { directory, service } = await fixture({
    now: () => currentTime,
    idleTtlSeconds: 300
  });
  try {
    const opened = await service.openSession(OPEN_INPUT, {
      transportSessionId: 'transport-A-raw',
      identity: OAUTH_IDENTITY
    });
    currentTime = new Date('2026-08-13T07:06:00.000Z');
    assert.equal(await service.expireIdleSessions(), 1);
    assert.equal((await service.getVisibleSession(opened.session.governedSessionId, {
      transportSessionId: 'transport-A-raw',
      identity: OAUTH_IDENTITY
    }))?.status, 'EXPIRED');

    let scheduled = 0;
    let unrefCalled = 0;
    let cleared = 0;
    const timer = { unref: () => { unrefCalled += 1; } };
    const maintenance = startOperationalMemoryMaintenance({
      expireSessions: () => service.expireIdleSessions(),
      intervalMs: 60_000,
      setInterval: (callback, intervalMs) => {
        scheduled += 1;
        assert.equal(typeof callback, 'function');
        assert.equal(intervalMs, 60_000);
        return timer;
      },
      clearInterval: (value) => {
        assert.equal(value, timer);
        cleared += 1;
      }
    });
    assert.equal(scheduled, 1);
    assert.equal(unrefCalled, 1);
    maintenance.stop();
    maintenance.stop();
    assert.equal(cleared, 1);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('task ownership becomes terminal on close or after expired resume grace', async () => {
  let currentTime = new Date('2026-08-13T07:00:00.000Z');
  const { directory, service } = await fixture({
    now: () => currentTime,
    idleTtlSeconds: 300,
    resumeGraceSeconds: 600
  });
  try {
    const expiredCandidate = await service.openSession(OPEN_INPUT, {
      transportSessionId: 'transport-expired-candidate',
      identity: OAUTH_IDENTITY
    });
    const closedCandidate = await service.openSession({
      ...OPEN_INPUT,
      taskScope: 'TASK-20260813-005'
    }, {
      transportSessionId: 'transport-closed-candidate',
      identity: OAUTH_IDENTITY
    });
    await service.closeSession({
      governedSessionId: closedCandidate.session.governedSessionId,
      expectedSessionRevision: closedCandidate.session.sessionRevision
    }, {
      transportSessionId: 'transport-closed-candidate',
      identity: OAUTH_IDENTITY
    });

    currentTime = new Date('2026-08-13T07:06:00.000Z');
    assert.equal(await service.expireIdleSessions(), 1);
    assert.deepEqual(await service.listTaskOwnerSessionIdsToRetain(), [
      expiredCandidate.session.governedSessionId
    ]);

    currentTime = new Date('2026-08-13T07:17:00.001Z');
    assert.deepEqual(await service.listTaskOwnerSessionIdsToRetain(), []);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('session retention, resume, close and expiry use the shared task lifecycle coordinator', async () => {
  let lifecycleRuns = 0;
  let tail = Promise.resolve();
  const taskLifecycleCoordinator = {
    run<T>(work: () => Promise<T>): Promise<T> {
      lifecycleRuns += 1;
      const operation = tail.then(work);
      tail = operation.then(() => undefined, () => undefined);
      return operation;
    }
  };
  let currentTime = new Date('2026-08-13T07:00:00.000Z');
  const { directory, service } = await fixture({
    now: () => currentTime,
    idleTtlSeconds: 300,
    resumeGraceSeconds: 600,
    taskLifecycleCoordinator
  });
  try {
    const request = {
      transportSessionId: 'transport-lifecycle',
      identity: OAUTH_IDENTITY
    };
    const opened = await service.openSession(OPEN_INPUT, request);
    assert.equal(lifecycleRuns, 1);
    currentTime = new Date('2026-08-13T07:06:00.000Z');
    await service.expireIdleSessions();
    assert.equal(lifecycleRuns, 2);
    const resumed = await service.resumeSession({
      governedSessionId: opened.session.governedSessionId,
      repository: 'Patricked-code/MCP',
      taskScope: OPEN_INPUT.taskScope,
      expectedSessionRevision: opened.session.sessionRevision + 1
    }, request);
    assert.equal(lifecycleRuns, 3);
    await service.closeSession({
      governedSessionId: resumed.governedSessionId,
      expectedSessionRevision: resumed.sessionRevision
    }, request);
    assert.equal(lifecycleRuns, 4);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('le compteur dashboard reflète seulement les sessions opérationnelles actives', async () => {
  const { directory, service } = await fixture();
  try {
    const first = await service.openSession(OPEN_INPUT, {
      transportSessionId: 'transport-A-raw',
      identity: OAUTH_IDENTITY
    });
    await service.openSession({ ...OPEN_INPUT, taskScope: 'TASK-20260813-005' }, {
      transportSessionId: 'transport-B-raw',
      identity: OAUTH_IDENTITY
    });
    assert.equal(await service.countActiveSessions(), 2);

    await service.closeSession({
      governedSessionId: first.session.governedSessionId,
      expectedSessionRevision: first.session.sessionRevision
    }, {
      transportSessionId: 'transport-A-raw',
      identity: OAUTH_IDENTITY
    });
    assert.equal(await service.countActiveSessions(), 1);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});


test('open conserve les sessions actives et purge deterministiquement la plus ancienne session terminale au plafond', async () => {
  const { directory, store, service } = await fixture();
  try {
    const existing = await service.openSession(OPEN_INPUT, {
      transportSessionId: 'transport-retention-existing',
      identity: OAUTH_IDENTITY
    });
    const template = (await store.read()).sessions[0]!;
    const terminalSessions = Array.from({ length: 999 }, (_, index) => {
      const terminalAt = new Date(Date.UTC(2026, 0, 1, 0, 0, index)).toISOString();
      return {
        ...template,
        governedSessionId: randomUUID(),
        status: 'CLOSED' as const,
        createdAt: terminalAt,
        lastHeartbeatAt: terminalAt,
        closedAt: terminalAt,
        currentTransport: null,
        sessionRevision: 2
      };
    });
    const oldestTerminalId = terminalSessions[0]!.governedSessionId;
    await store.update(() => ({
      schemaVersion: 1,
      storeRevision: 1,
      sessions: [template, ...terminalSessions]
    }));

    const opened = await service.openSession(
      { ...OPEN_INPUT, taskScope: 'TASK-20260813-005' },
      {
        transportSessionId: 'transport-retention-new',
        identity: OAUTH_IDENTITY
      }
    );
    const persisted = await store.read();

    assert.equal(persisted.sessions.length, 1_000);
    assert.equal(
      persisted.sessions.some((session) => (
        session.governedSessionId === existing.session.governedSessionId
      )),
      true
    );
    assert.equal(
      persisted.sessions.some((session) => (
        session.governedSessionId === opened.session.governedSessionId
      )),
      true
    );
    assert.equal(
      persisted.sessions.some((session) => session.governedSessionId === oldestTerminalId),
      false
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('open echoue explicitement sans perdre le binding si le plafond ne contient aucune session terminale', async () => {
  const { directory, store, bindings, service } = await fixture();
  try {
    await service.openSession(OPEN_INPUT, {
      transportSessionId: 'transport-capacity-seed',
      identity: OAUTH_IDENTITY
    });
    const template = (await store.read()).sessions[0]!;
    await store.update(() => ({
      schemaVersion: 1,
      storeRevision: 1,
      sessions: Array.from({ length: 1_000 }, () => ({
        ...template,
        governedSessionId: randomUUID(),
        currentTransport: null
      }))
    }));

    await assert.rejects(service.openSession(
      { ...OPEN_INPUT, taskScope: 'TASK-20260813-006' },
      {
        transportSessionId: 'transport-capacity-rejected',
        identity: OAUTH_IDENTITY
      }
    ), /SESSION_STORE_CAPACITY_EXCEEDED/);
    assert.equal(bindings.lookup('transport-capacity-rejected'), null);
    assert.equal((await store.read()).sessions.length, 1_000);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});


test('open ne purge pas une session terminale portant encore une projection de lock a reconcilier', async () => {
  const { directory, store, service } = await fixture();
  try {
    await service.openSession(OPEN_INPUT, {
      transportSessionId: 'transport-locked-terminal-seed',
      identity: OAUTH_IDENTITY
    });
    const template = (await store.read()).sessions[0]!;
    const lockedTerminalId = randomUUID();
    const lockedTerminal = {
      ...template,
      governedSessionId: lockedTerminalId,
      status: 'CLOSED' as const,
      closedAt: '2026-01-01T00:00:00.000Z',
      currentTransport: null,
      lockIds: [randomUUID()],
      sessionRevision: 2
    };
    const activeSessions = Array.from({ length: 999 }, () => ({
      ...template,
      governedSessionId: randomUUID(),
      currentTransport: null
    }));
    await store.update(() => ({
      schemaVersion: 1,
      storeRevision: 1,
      sessions: [lockedTerminal, ...activeSessions]
    }));

    await assert.rejects(service.openSession(
      { ...OPEN_INPUT, taskScope: 'TASK-20260813-007' },
      {
        transportSessionId: 'transport-locked-terminal-rejected',
        identity: OAUTH_IDENTITY
      }
    ), /SESSION_STORE_CAPACITY_EXCEEDED/);
    assert.equal(
      (await store.read()).sessions.some((session) => (
        session.governedSessionId === lockedTerminalId
      )),
      true
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('open preserve une session expiree encore reprenable et purge une session definitivement terminale', async () => {
  const { directory, store, service } = await fixture();
  try {
    await service.openSession(OPEN_INPUT, {
      transportSessionId: 'transport-resume-grace-seed',
      identity: OAUTH_IDENTITY
    });
    const template = (await store.read()).sessions[0]!;
    const resumableExpiredId = randomUUID();
    const closedId = randomUUID();
    const resumableExpired = {
      ...template,
      governedSessionId: resumableExpiredId,
      status: 'EXPIRED' as const,
      expiredAt: '2026-08-13T06:50:00.000Z',
      currentTransport: null,
      sessionRevision: 2
    };
    const closed = {
      ...template,
      governedSessionId: closedId,
      status: 'CLOSED' as const,
      closedAt: '2026-08-13T06:55:00.000Z',
      currentTransport: null,
      sessionRevision: 2
    };
    const activeSessions = Array.from({ length: 998 }, () => ({
      ...template,
      governedSessionId: randomUUID(),
      currentTransport: null
    }));
    await store.update(() => ({
      schemaVersion: 1,
      storeRevision: 1,
      sessions: [resumableExpired, closed, ...activeSessions]
    }));

    await service.openSession(
      { ...OPEN_INPUT, taskScope: 'TASK-20260813-008' },
      {
        transportSessionId: 'transport-resume-grace-new',
        identity: OAUTH_IDENTITY
      }
    );
    const persisted = await store.read();

    assert.equal(persisted.sessions.length, 1_000);
    assert.equal(
      persisted.sessions.some((session) => session.governedSessionId === resumableExpiredId),
      true
    );
    assert.equal(
      persisted.sessions.some((session) => session.governedSessionId === closedId),
      false
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});


test('open persists a sanitized connection context for an OAuth-subject session', async () => {
  const { directory, service } = await fixture();
  try {
    const opened = await service.openSession(OPEN_INPUT, {
      transportSessionId: 'transport-connection-context-oauth',
      identity: OAUTH_IDENTITY
    });

    assert.equal(
      opened.session.connectionContext?.governedSessionId,
      opened.session.governedSessionId
    );
    assert.equal(opened.session.connectionContext?.repository, 'Patricked-code/MCP');
    assert.equal(opened.session.connectionContext?.principalId, OAUTH_IDENTITY.principalId);
    assert.equal(opened.session.connectionContext?.observedClientId, OAUTH_IDENTITY.clientId);
    assert.equal(opened.session.connectionContext?.identityAssurance, 'oauth_subject');
    assert.equal(opened.session.connectionContext?.clientClassification, 'UNRESOLVED');
    assert.equal(opened.session.connectionContext?.evidenceSource, 'oauth_auth_info');
    assert.equal(opened.session.connectionContext?.createdAt, '2026-08-13T07:00:00.000Z');
    assert.match(opened.session.connectionContext?.connectionContextId ?? '', /^[0-9a-f-]{36}$/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('open explicitly persists null connection context for shared credentials', async () => {
  const { directory, service } = await fixture();
  try {
    const opened = await service.openSession(OPEN_INPUT, {
      transportSessionId: 'transport-connection-context-shared',
      identity: SHARED_IDENTITY
    });

    assert.equal(opened.session.connectionContext, null);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('a historical session record without connectionContext remains readable', async () => {
  const { directory, store, service } = await fixture();
  try {
    const opened = await service.openSession(OPEN_INPUT, {
      transportSessionId: 'transport-connection-context-legacy',
      identity: OAUTH_IDENTITY
    });
    await store.update((document) => ({
      ...document,
      storeRevision: document.storeRevision + 1,
      sessions: document.sessions.map((session) => {
        if (session.governedSessionId !== opened.session.governedSessionId) return session;
        const { connectionContext: _connectionContext, ...legacySession } = session;
        return legacySession;
      })
    }));

    const visible = await service.getVisibleSession(opened.session.governedSessionId, {
      transportSessionId: 'transport-connection-context-legacy',
      identity: OAUTH_IDENTITY
    });
    assert.equal(visible?.connectionContext, undefined);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});


test('connection context remains byte-stable across attach, heartbeat, checkpoint, pause and resume', async () => {
  const { directory, service } = await fixture();
  try {
    const ownerRequest = {
      transportSessionId: 'transport-context-stability-A',
      identity: OAUTH_IDENTITY
    };
    const opened = await service.openSession(OPEN_INPUT, ownerRequest);
    const originalContext = opened.session.connectionContext;
    assert.notEqual(originalContext, null);
    assert.notEqual(originalContext, undefined);

    const attached = await service.autoResumeCompatibleSession({
      repository: 'Patricked-code/MCP'
    }, {
      transportSessionId: 'transport-context-stability-B',
      identity: OAUTH_IDENTITY
    });
    assert.equal(attached.status, 'ATTACHED');
    if (attached.status !== 'ATTACHED') throw new Error('EXPECTED_ATTACHED');
    assert.deepEqual(attached.session.connectionContext, originalContext);

    const heartbeat = await service.heartbeat({
      governedSessionId: opened.session.governedSessionId,
      expectedSessionRevision: opened.session.sessionRevision
    }, {
      transportSessionId: 'transport-context-stability-B',
      identity: OAUTH_IDENTITY
    });
    assert.deepEqual(heartbeat.connectionContext, originalContext);

    const acknowledged = await service.acknowledgeContext({
      governedSessionId: heartbeat.governedSessionId,
      expectedSessionRevision: heartbeat.sessionRevision,
      expectedStateVersion: 9
    }, {
      transportSessionId: 'transport-context-stability-B',
      identity: OAUTH_IDENTITY
    });
    assert.deepEqual(acknowledged.connectionContext, originalContext);

    const checkpoint = await service.createCheckpoint({
      governedSessionId: acknowledged.governedSessionId,
      expectedSessionRevision: acknowledged.sessionRevision,
      expectedStateVersion: 9,
      completedAction: 'Connection Context stability verification',
      resultCode: 'PASS',
      pullRequestNumber: 67,
      observedHeadSha: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
      blockers: [],
      nextAction: 'pause and resume'
    }, {
      transportSessionId: 'transport-context-stability-B',
      identity: OAUTH_IDENTITY
    });
    const checkpointed = await service.getVisibleSession(
      acknowledged.governedSessionId,
      {
        transportSessionId: 'transport-context-stability-B',
        identity: OAUTH_IDENTITY
      }
    );
    assert.equal(checkpoint.sessionRevision, checkpointed?.sessionRevision);
    assert.deepEqual(checkpointed?.connectionContext, originalContext);

    const paused = await service.pauseSession({
      governedSessionId: checkpointed?.governedSessionId ?? '',
      expectedSessionRevision: checkpointed?.sessionRevision ?? -1
    }, {
      transportSessionId: 'transport-context-stability-B',
      identity: OAUTH_IDENTITY
    });
    assert.deepEqual(paused.connectionContext, originalContext);

    const resumed = await service.resumeSession({
      governedSessionId: paused.governedSessionId,
      repository: 'Patricked-code/MCP',
      taskScope: OPEN_INPUT.taskScope,
      expectedSessionRevision: paused.sessionRevision
    }, {
      transportSessionId: 'transport-context-stability-C',
      identity: OAUTH_IDENTITY
    });
    assert.deepEqual(resumed.connectionContext, originalContext);
    assert.equal(
      resumed.connectionContext?.connectionContextId,
      originalContext?.connectionContextId
    );
    assert.equal(resumed.connectionContext?.createdAt, originalContext?.createdAt);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('legacy session continuity never performs a hidden connection context backfill', async () => {
  const { directory, store, service } = await fixture();
  try {
    const opened = await service.openSession(OPEN_INPUT, {
      transportSessionId: 'transport-context-legacy-A',
      identity: OAUTH_IDENTITY
    });
    await store.update((document) => ({
      ...document,
      storeRevision: document.storeRevision + 1,
      sessions: document.sessions.map((session) => {
        if (session.governedSessionId !== opened.session.governedSessionId) return session;
        const { connectionContext: _connectionContext, ...legacySession } = session;
        return legacySession;
      })
    }));

    const attached = await service.autoResumeCompatibleSession({
      repository: 'Patricked-code/MCP'
    }, {
      transportSessionId: 'transport-context-legacy-B',
      identity: OAUTH_IDENTITY
    });
    assert.equal(attached.status, 'ATTACHED');
    if (attached.status !== 'ATTACHED') throw new Error('EXPECTED_ATTACHED');
    assert.equal(attached.session.connectionContext, undefined);

    const resumed = await service.resumeSession({
      governedSessionId: opened.session.governedSessionId,
      repository: 'Patricked-code/MCP',
      taskScope: OPEN_INPUT.taskScope,
      expectedSessionRevision: opened.session.sessionRevision
    }, {
      transportSessionId: 'transport-context-legacy-C',
      identity: OAUTH_IDENTITY
    });
    assert.equal(resumed.connectionContext, undefined);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});


test('AF-23 checkpoint links the bounded operational events observed for its governed session', async () => {
  const linkedEventIds = [
    '11111111-1111-4111-8111-111111111111',
    '22222222-2222-4222-8222-222222222222'
  ];
  const { directory, service } = await fixture({
    audit: {
      async record() {},
      checkpointEventIds(governedSessionId) {
        assert.match(governedSessionId, /^[0-9a-f-]{36}$/);
        return linkedEventIds;
      }
    }
  });

  try {
    const request = {
      transportSessionId: 'transport-af23',
      identity: OAUTH_IDENTITY
    };
    const opened = await service.openSession(OPEN_INPUT, request);
    const acknowledged = await service.acknowledgeContext({
      governedSessionId: opened.session.governedSessionId,
      expectedSessionRevision: opened.session.sessionRevision,
      expectedStateVersion: 9
    }, request);
    const checkpoint = await service.createCheckpoint({
      governedSessionId: acknowledged.governedSessionId,
      expectedSessionRevision: acknowledged.sessionRevision,
      expectedStateVersion: 9,
      completedAction: 'AF-23 RED',
      resultCode: 'AF23_EVENT_LINK_RED',
      pullRequestNumber: null,
      observedHeadSha: null,
      blockers: [],
      nextAction: 'populate checkpoint eventIds from operational audit'
    }, request);

    assert.deepEqual(checkpoint.eventIds, linkedEventIds);
    assert.deepEqual(
      (await service.getVisibleSession(checkpoint.governedSessionId, request))?.lastCheckpoint?.eventIds,
      linkedEventIds
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});


test('session collision evidence excludes principal, agent and task text', async () => {
  const { directory, service } = await fixture();
  try {
    const opened = await service.openSession(OPEN_INPUT, {
      transportSessionId: 'transport-collision-evidence',
      identity: OAUTH_IDENTITY
    });
    const state = await service.readCollisionState();
    const projected = state.sessions.find(
      (entry) => entry.governedSessionId === opened.session.governedSessionId
    );
    assert.ok(projected);
    assert.equal(projected.repository, 'Patricked-code/MCP');
    assert.equal(projected.status, 'OPEN');
    assert.equal('ownerPrincipalId' in projected, false);
    assert.equal('agentIdentity' in projected, false);
    assert.equal('taskScope' in projected, false);
    assert.equal('nextAction' in projected, false);
    assert.equal('currentTransport' in projected, false);
    assert.equal('resumeSecretHash' in projected, false);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('explicit child sessions preserve independent IDs and reject foreign parent access', async () => {
  const { directory, store, service, bindings } = await fixture();
  try {
    const parent = await service.openSession({ ...OPEN_INPUT, permanent: true }, { transportSessionId: 'parent', identity: OAUTH_IDENTITY });
    const childInput = { ...OPEN_INPUT, parentSessionId: parent.session.governedSessionId, permanent: true };
    await assert.rejects(service.openSession(childInput, { transportSessionId: 'foreign', identity: { ...OAUTH_IDENTITY, principalId: 'oauth:foreign' } }), /SESSION_PARENT_UNAVAILABLE/);
    assert.equal(bindings.lookup('foreign'), null);
    const child = await service.openSession(childInput, { transportSessionId: 'child', identity: OAUTH_IDENTITY });
    const grandchild = await service.openSession({ ...childInput, parentSessionId: child.session.governedSessionId }, { transportSessionId: 'grandchild', identity: OAUTH_IDENTITY });
    assert.notEqual(child.session.governedSessionId, parent.session.governedSessionId);
    assert.equal(child.session.parentSessionId, parent.session.governedSessionId);
    assert.equal(grandchild.session.parentSessionId, child.session.governedSessionId);
    assert.equal((await store.read()).sessions.length, 3);
    assert.equal((await store.read()).sessions.every(s => s.permanent === true), true);
  } finally { await rm(directory, { recursive: true, force: true }); }
});

test('permanent expired session requires explicit authenticated recovery beyond grace', async () => {
  let clock = new Date('2026-08-13T07:00:00Z');
  const { directory, store, service } = await fixture({ now: () => clock, resumeGraceSeconds: 3600 });
  try {
    const opened = await service.openSession({ ...OPEN_INPUT, permanent: true }, { transportSessionId: 'original', identity: OAUTH_IDENTITY });
    await store.update(doc => ({ ...doc, sessions: doc.sessions.map(s => ({ ...s, status: 'EXPIRED' as const, expiredAt: clock.toISOString(), currentTransport: null })) }));
    clock = new Date('2026-08-20T07:00:00Z');
    const input = { governedSessionId: opened.session.governedSessionId, repository: OPEN_INPUT.repository, taskScope: OPEN_INPUT.taskScope, expectedSessionRevision: opened.session.sessionRevision };
    await assert.rejects(service.resumeSession(input, { transportSessionId: 'foreign', identity: { ...OAUTH_IDENTITY, principalId: 'oauth:foreign' } }), /SESSION_RESUME_PROOF_REQUIRED/);
    const result = await service.resumeSession(input, { transportSessionId: 'new', identity: OAUTH_IDENTITY });
    assert.equal(result.governedSessionId, opened.session.governedSessionId);
    assert.equal(result.status, 'ACTIVE');
  } finally { await rm(directory, { recursive: true, force: true }); }
});

test('session store rejects orphan, cycle and duplicate identities', async () => {
  const { directory, store, service } = await fixture();
  try {
    await service.openSession(OPEN_INPUT, { transportSessionId: 'graph-root', identity: OAUTH_IDENTITY });
    const doc = await store.read();
    const root = doc.sessions[0];
    assert.equal(SessionStoreDocumentSchema.safeParse({ ...doc, sessions: [{ ...root, parentSessionId: randomUUID() }] }).success, false);
    assert.equal(SessionStoreDocumentSchema.safeParse({ ...doc, sessions: [{ ...root, parentSessionId: root.governedSessionId }] }).success, false);
    assert.equal(SessionStoreDocumentSchema.safeParse({ ...doc, sessions: [root, root] }).success, false);
    assert.equal(SessionStoreDocumentSchema.safeParse(doc).success, true);
  } finally { await rm(directory, { recursive: true, force: true }); }
});

test('autonomous governed session preserves principal, persistence, receipt and identity across transports without an agent', async () => {
  const auditDir = await mkdtemp(join(tmpdir(), 'mcp-autonomous-audit-'));
  const auditFile = join(auditDir, 'events.jsonl');
  const audit = createOperationalAudit(createOperationalEventJournal({ filePath: auditFile, maxBytes: 65_536, archives: 2 }));
  const { directory, file, service } = await fixture({ audit });
  try {
    const { agentIdentity: _agent, ...noAgent } = OPEN_INPUT;
    const opened = await service.openSession(noAgent, {
      transportSessionId: 'autonomous-A', identity: OAUTH_IDENTITY
    });
    const another = await service.openSession(noAgent, {
      transportSessionId: 'autonomous-other', identity: OAUTH_IDENTITY
    });
    assert.notEqual(opened.session.governedSessionId, another.session.governedSessionId);
    assert.equal(opened.session.agentIdentity, undefined);
    const persisted = SessionStoreDocumentSchema.parse(JSON.parse(await readFile(file, 'utf8')));
    assert.equal(persisted.sessions.find(x => x.governedSessionId === opened.session.governedSessionId)?.agentIdentity, undefined);
    const ack = await service.acknowledgeContext({
      governedSessionId: opened.session.governedSessionId,
      expectedSessionRevision: opened.session.sessionRevision, expectedStateVersion: 9
    }, { transportSessionId: 'autonomous-A', identity: OAUTH_IDENTITY });
    assert.ok(ack.bootstrapReceipt);
    assert.equal(ack.bootstrapReceipt.agentIdentity, undefined);
    const resume = { governedSessionId: ack.governedSessionId, repository: OPEN_INPUT.repository,
      taskScope: OPEN_INPUT.taskScope, expectedSessionRevision: ack.sessionRevision };
    await assert.rejects(service.resumeSession(resume, {
      transportSessionId: 'foreign-autonomous', identity: { ...OAUTH_IDENTITY, principalId: 'oauth:foreign' }
    }), /SESSION_RESUME_PROOF_REQUIRED/);
    const resumed = await service.resumeSession(resume, {
      transportSessionId: 'autonomous-B', identity: { ...OAUTH_IDENTITY, clientId: 'another-client' }
    });
    assert.equal(resumed.governedSessionId, opened.session.governedSessionId);
    assert.equal(resumed.agentIdentity, undefined);
    const legacy = await service.openSession(OPEN_INPUT, { transportSessionId: 'legacy-agent', identity: OAUTH_IDENTITY });
    const legacyAck = await service.acknowledgeContext({ governedSessionId: legacy.session.governedSessionId, expectedSessionRevision: legacy.session.sessionRevision, expectedStateVersion: 9 }, { transportSessionId: 'legacy-agent', identity: OAUTH_IDENTITY });
    const reload = SessionStoreDocumentSchema.parse(JSON.parse(await readFile(file, 'utf8')));
    assert.equal(reload.sessions.find(x => x.governedSessionId === legacyAck.governedSessionId)?.bootstrapReceipt?.agentIdentity, OPEN_INPUT.agentIdentity);
    const openedEvents = (await readFile(auditFile, 'utf8')).trim().split('\n').map(line => JSON.parse(line)).filter(event => event.type === 'session.opened');
    assert.equal(openedEvents.length, 3);
    assert.ok(openedEvents.every(event => event.governedSessionId));
    assert.equal('agentIdentity' in openedEvents[0].metadata, false);
    assert.equal('agentIdentity' in openedEvents[2].metadata, true);
  } finally { await rm(directory, { recursive: true, force: true }); await rm(auditDir, { recursive: true, force: true }); }
});
