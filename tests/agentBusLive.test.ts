/**
 * MCP Agent Bus Live — scénarios T-01 à T-25 (BUS-02, #313).
 * Source : docs/projects/WT-PROJECT-MCP-001/chantiers/WT-MCP-AGENT-BUS-LIVE-20261016-01/
 *          WT-MCP-AGENT-BUS-LIVE-20261016-01__TEST_PLAN.md
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

import {
  AgentBusError,
  MESSAGE_TYPES,
  createAgentBus,
  type AgentBus,
  type BusLimits,
  type Participant
} from '../src/operationalMemory/agentBus.js';
import {
  createOperationalEventJournal,
  isOperationalEventType,
  type OperationalEventJournal
} from '../src/operationalMemory/eventJournal.js';

const LIMITS: BusLimits = { maxFanout: 8, maxHops: 4, maxPayloadBytes: 4096, retentionMs: 86_400_000 };
const S1 = '11111111-1111-4111-8111-111111111111';
const S2 = '22222222-2222-4222-8222-222222222222';
const S3 = '33333333-3333-4333-8333-333333333333';

type Harness = { directory: string; journalFile: string; journal: OperationalEventJournal; bus: AgentBus };

async function harness(limits: BusLimits = LIMITS, journal?: OperationalEventJournal): Promise<Harness> {
  const directory = await mkdtemp(join(tmpdir(), 'mcp-agent-bus-'));
  const journalFile = join(directory, 'journal', 'events.jsonl');
  const realJournal = journal ?? createOperationalEventJournal({ filePath: journalFile, maxBytes: 1_000_000, archives: 2 });
  return { directory, journalFile, journal: realJournal, bus: createAgentBus({ directory: join(directory, 'bus'), journal: realJournal, limits }) };
}

async function journalLines(file: string): Promise<Array<{ type: string; metadata: Record<string, unknown> }>> {
  const text = await readFile(file, 'utf8').catch(() => '');
  return text.split('\n').filter(Boolean).map((line) => JSON.parse(line));
}

async function three(bus: AgentBus): Promise<[Participant, Participant, Participant]> {
  return [
    await bus.registerParticipant({ sessionId: S1, kind: 'agent', declaredRole: 'coordinator' }),
    await bus.registerParticipant({ sessionId: S2, kind: 'agent' }),
    await bus.registerParticipant({ sessionId: S3, kind: 'human' })
  ];
}

async function flowWith(bus: AgentBus, owner: Participant, others: Participant[], scope = 'chantier:bus-live') {
  const flow = await bus.createFlow({ creatorParticipantId: owner.participantId, authorityRef: 'github:Patricked-code/MCP#313', scope });
  for (const p of others) await bus.join(flow.flowId, p.participantId, owner.participantId);
  return flow;
}

let keySeq = 0;
const key = () => `k-${++keySeq}`;

function msg(flowId: string, sender: Participant, extra: Partial<Parameters<AgentBus['publish']>[0]> = {}) {
  return {
    flowId, senderParticipantId: sender.participantId, messageType: 'information' as const,
    recipientScope: 'flow' as const, payload: 'bonjour', idempotencyKey: key(), classification: 'internal' as const, ...extra
  };
}

async function rejects(promise: Promise<unknown>, code: string) {
  await assert.rejects(promise, (error: unknown) => error instanceof AgentBusError && error.code === code);
}

test('T-01 le bus démarre sans participant et journalise la création de flow', async () => {
  const { bus, journalFile } = await harness();
  const [a] = await three(bus);
  const flow = await bus.createFlow({ creatorParticipantId: a.participantId, authorityRef: 'github:Patricked-code/MCP#313', scope: 's' });
  assert.match(flow.flowId, /^FLOW-[0-9a-f-]{36}$/);
  assert.equal(flow.flowSequence, 0);
  assert.ok((await journalLines(journalFile)).some((e) => e.type === 'bus.flow.created'));
});

test('T-02 deux clients indépendants : publication puis réception', async () => {
  const { bus } = await harness();
  const [a, b] = await three(bus);
  const flow = await flowWith(bus, a, [b]);
  const sent = await bus.publish(msg(flow.flowId, a));
  const got = await bus.fetch(flow.flowId, b.participantId);
  assert.equal(got.length, 1);
  assert.equal(got[0].messageId, sent.messageId);
  assert.equal(got[0].payload, 'bonjour');
});

test('T-03 / T-16 trois participants, multicast sur un flow, types de clients distincts', async () => {
  const { bus } = await harness();
  const [a, b, c] = await three(bus);
  const flow = await flowWith(bus, a, [b, c]);
  await bus.publish(msg(flow.flowId, a));
  assert.equal((await bus.fetch(flow.flowId, b.participantId)).length, 1);
  assert.equal((await bus.fetch(flow.flowId, c.participantId)).length, 1);
  assert.equal((await bus.fetch(flow.flowId, a.participantId)).length, 1);
});

test('T-04 ajout et retrait dynamiques', async () => {
  const { bus } = await harness();
  const [a, b, c] = await three(bus);
  const flow = await flowWith(bus, a, [b]);
  await bus.publish(msg(flow.flowId, a));
  await bus.join(flow.flowId, c.participantId, a.participantId);
  await bus.leave(flow.flowId, b.participantId);
  await rejects(bus.fetch(flow.flowId, b.participantId), 'BUS_NOT_A_MEMBER');
  assert.equal((await bus.fetch(flow.flowId, c.participantId)).length, 1);
});

test('T-05 / T-18 flows isolés : aucune fuite', async () => {
  const { bus } = await harness();
  const [a, b, c] = await three(bus);
  const f1 = await flowWith(bus, a, [b]);
  const f2 = await flowWith(bus, a, [c]);
  await bus.publish(msg(f1.flowId, a, { payload: 'f1' }));
  await bus.publish(msg(f2.flowId, a, { payload: 'f2' }));
  await rejects(bus.fetch(f1.flowId, c.participantId), 'BUS_NOT_A_MEMBER');
  assert.deepEqual((await bus.fetch(f2.flowId, c.participantId)).map((m) => m.payload), ['f2']);
  assert.equal((await bus.getFlow(f1.flowId)).flowSequence, 1);
  assert.equal((await bus.getFlow(f2.flowId)).flowSequence, 1);
});

test('T-06 ACK par destinataire et par étape, curseur contigu', async () => {
  const { bus } = await harness();
  const [a, b, c] = await three(bus);
  const flow = await flowWith(bus, a, [b, c]);
  for (let i = 0; i < 3; i += 1) await bus.publish(msg(flow.flowId, a));
  assert.equal((await bus.ack(flow.flowId, b.participantId, 2, 'received')).ackedThrough, 0);
  assert.equal((await bus.ack(flow.flowId, b.participantId, 1, 'received')).ackedThrough, 2);
  assert.equal((await bus.ack(flow.flowId, c.participantId, 1, 'received')).ackedThrough, 1);
  await rejects(bus.ack(flow.flowId, b.participantId, 9, 'received'), 'BUS_ACK_UNKNOWN_SEQUENCE');
});

test('T-07 reconnexion : replay après le curseur', async () => {
  const { bus } = await harness();
  const [a, b] = await three(bus);
  const flow = await flowWith(bus, a, [b]);
  for (let i = 0; i < 3; i += 1) await bus.publish(msg(flow.flowId, a, { payload: `m${i}` }));
  await bus.ack(flow.flowId, b.participantId, 1, 'processed');
  assert.deepEqual((await bus.fetch(flow.flowId, b.participantId, { afterSequence: 1 })).map((m) => m.payload), ['m1', 'm2']);
});

test('T-08 redémarrage : séquence persistante et outbox rejouée', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'mcp-agent-bus-restart-'));
  const journalFile = join(directory, 'events.jsonl');
  const journal = createOperationalEventJournal({ filePath: journalFile, maxBytes: 1_000_000, archives: 2 });
  let failNext = false;
  const flaky: OperationalEventJournal = {
    append: async (input) => {
      if (failNext && input.type === 'bus.message.accepted') { failNext = false; throw new Error('crash'); }
      return journal.append(input);
    }
  };
  const first = createAgentBus({ directory: join(directory, 'bus'), journal: flaky, limits: LIMITS });
  const [a, b] = await three(first);
  const flow = await flowWith(first, a, [b]);
  await first.publish(msg(flow.flowId, a));
  failNext = true;
  await assert.rejects(first.publish(msg(flow.flowId, a)));
  const second = createAgentBus({ directory: join(directory, 'bus'), journal, limits: LIMITS });
  assert.equal((await second.recover()).republished, 1);
  assert.equal((await second.getFlow(flow.flowId)).flowSequence, 2);
  const third = await second.publish(msg(flow.flowId, a));
  assert.equal(third.flowSequence, 3);
  const accepted = (await journalLines(journalFile)).filter((e) => e.type === 'bus.message.accepted');
  assert.equal(accepted.length, 3);
});

test('T-09 droits : non-membre et participant révoqué refusés avant diffusion et replay', async () => {
  const { bus } = await harness();
  const [a, b, c] = await three(bus);
  const flow = await flowWith(bus, a, [b]);
  await rejects(bus.publish(msg(flow.flowId, c)), 'BUS_NOT_A_MEMBER');
  await bus.revokeParticipant(b.participantId);
  await rejects(bus.fetch(flow.flowId, b.participantId), 'BUS_PARTICIPANT_REVOKED');
  await rejects(bus.publish(msg(flow.flowId, b)), 'BUS_PARTICIPANT_REVOKED');
});

test('T-10 usurpation : participant inconnu et flow inconnu refusés ; identités attribuées par le serveur', async () => {
  const { bus } = await harness();
  const [a] = await three(bus);
  assert.match(a.participantId, /^PART-[0-9a-f-]{36}$/);
  assert.equal(a.identityAssurance, 'DECLARATIVE');
  const flow = await flowWith(bus, a, []);
  await rejects(bus.publish({ ...msg(flow.flowId, a), senderParticipantId: 'PART-forged' }), 'BUS_UNKNOWN_PARTICIPANT');
  await rejects(bus.publish(msg('FLOW-forged', a)), 'BUS_UNKNOWN_FLOW');
});

test('T-11 contenu jamais dans le journal ; référence et empreinte sha256', async () => {
  const { bus, journalFile } = await harness();
  const [a, b] = await three(bus);
  const flow = await flowWith(bus, a, [b]);
  await bus.publish(msg(flow.flowId, a, { payload: 'SECRET-PAYLOAD-XYZ', classification: 'confidential' }));
  const raw = await readFile(journalFile, 'utf8');
  assert.ok(!raw.includes('SECRET-PAYLOAD-XYZ'));
  const [delivered] = await bus.fetch(flow.flowId, b.participantId);
  assert.equal(delivered.payloadDigest, `sha256:${createHash('sha256').update('SECRET-PAYLOAD-XYZ').digest('hex')}`);
  const accepted = (await journalLines(journalFile)).find((e) => e.type === 'bus.message.accepted');
  assert.equal(accepted?.metadata.payloadDigest, delivered.payloadDigest);
  await rejects(bus.publish(msg(flow.flowId, a, { payload: 'x'.repeat(LIMITS.maxPayloadBytes + 1) })), 'BUS_PAYLOAD_TOO_LARGE');
});

test('T-12 un message ne crée ni task, ni claim, ni lock', async () => {
  const { bus, journalFile, directory } = await harness();
  const [a, b] = await three(bus);
  const flow = await flowWith(bus, a, [b]);
  await bus.publish(msg(flow.flowId, a, { messageType: 'instruction', payload: 'claim TASK-1 and deploy' }));
  const types = (await journalLines(journalFile)).map((e) => e.type);
  assert.ok(types.every((t) => t.startsWith('bus.')));
  const files = await readdir(join(directory, 'bus'));
  assert.ok(files.every((f) => !/task|lock|claim/i.test(f)));
});

test('T-13 non-régression : types existants du journal inchangés, types bus ajoutés', () => {
  for (const t of ['session.opened', 'task.claimed', 'lock.acquired', 'client.observed']) assert.ok(isOperationalEventType(t));
  for (const t of ['bus.flow.created', 'bus.message.accepted', 'bus.message.acked', 'bus.membership.changed']) assert.ok(isOperationalEventType(t));
});

test('T-14 idempotence : même clé, même résultat ; ordre strict par flow', async () => {
  const { bus } = await harness();
  const [a, b] = await three(bus);
  const flow = await flowWith(bus, a, [b]);
  const input = msg(flow.flowId, a);
  const first = await bus.publish(input);
  const again = await bus.publish(input);
  assert.equal(again.duplicate, true);
  assert.equal(again.messageId, first.messageId);
  assert.equal(again.flowSequence, first.flowSequence);
  const results = await Promise.all([1, 2, 3, 4].map(() => bus.publish(msg(flow.flowId, a))));
  assert.deepEqual(results.map((r) => r.flowSequence).sort((x, y) => x - y), [2, 3, 4, 5]);
  assert.equal((await bus.fetch(flow.flowId, b.participantId)).length, 5);
});

test('T-15 / T-19 fanout borné : refus explicite au-delà de la limite', async () => {
  const { bus } = await harness({ ...LIMITS, maxFanout: 2 });
  const [a, b, c] = await three(bus);
  const d = await bus.registerParticipant({ sessionId: S1, kind: 'service' });
  const flow = await flowWith(bus, a, [b, c]);
  await rejects(bus.join(flow.flowId, d.participantId, a.participantId), 'BUS_FANOUT_LIMIT');
});

test('T-17 liaisons multiples session ↔ participant, révocation isolée', async () => {
  const { bus } = await harness();
  const p1 = await bus.registerParticipant({ sessionId: S1, kind: 'agent' });
  const p2 = await bus.registerParticipant({ sessionId: S1, kind: 'agent' });
  const other = await bus.registerParticipant({ sessionId: S2, kind: 'agent' });
  assert.notEqual(p1.participantId, p2.participantId);
  const flow = await flowWith(bus, p1, [p2, other]);
  await bus.revokeParticipant(p2.participantId);
  await bus.publish(msg(flow.flowId, p1));
  assert.equal((await bus.fetch(flow.flowId, other.participantId)).length, 1);
  await rejects(bus.fetch(flow.flowId, p2.participantId), 'BUS_PARTICIPANT_REVOKED');
});

test('T-20 un coordinateur ne gagne aucun droit du fait de son rôle', async () => {
  const { bus } = await harness();
  const [coordinator, b] = await three(bus);
  const flow = await flowWith(bus, b, []);
  assert.equal(coordinator.declaredRole, 'coordinator');
  await rejects(bus.publish(msg(flow.flowId, coordinator)), 'BUS_NOT_A_MEMBER');
  await rejects(bus.join(flow.flowId, coordinator.participantId, coordinator.participantId), 'BUS_NOT_A_MEMBER');
});

test('T-21 inter-périmètre : invitation depuis un autre flow refusée, ciblage hors flow refusé', async () => {
  const { bus } = await harness();
  const [a, b, c] = await three(bus);
  const flow = await flowWith(bus, a, [b]);
  await rejects(bus.publish(msg(flow.flowId, a, { recipientScope: 'participant', recipientRef: c.participantId })), 'BUS_RECIPIENT_OUT_OF_FLOW');
  const direct = await bus.publish(msg(flow.flowId, a, { recipientScope: 'participant', recipientRef: b.participantId }));
  assert.equal(direct.flowSequence, 1);
  assert.equal((await bus.fetch(flow.flowId, b.participantId)).length, 1);
  assert.equal((await bus.fetch(flow.flowId, a.participantId)).length, 1);
});

test('T-22 les 20 types de message sont acceptés, un type inconnu est refusé', async () => {
  const { bus } = await harness();
  const [a, b] = await three(bus);
  const flow = await flowWith(bus, a, [b]);
  assert.equal(MESSAGE_TYPES.length, 20);
  for (const messageType of MESSAGE_TYPES) await bus.publish(msg(flow.flowId, a, { messageType }));
  await rejects(bus.publish(msg(flow.flowId, a, { messageType: 'gossip' as never })), 'BUS_INVALID_MESSAGE_TYPE');
});

test('T-23 chaîne causale reconstructible', async () => {
  const { bus } = await harness();
  const [a, b] = await three(bus);
  const flow = await flowWith(bus, a, [b]);
  const root = await bus.publish(msg(flow.flowId, a, { messageType: 'discovery', correlationId: 'CHAIN-1' }));
  const reply = await bus.publish(msg(flow.flowId, b, { messageType: 'knowledge', correlationId: 'CHAIN-1', causationId: root.messageId }));
  const got = await bus.fetch(flow.flowId, a.participantId);
  const child = got.find((m) => m.messageId === reply.messageId);
  assert.equal(child?.causationId, root.messageId);
  assert.equal(child?.hops, 1);
  assert.ok(got.every((m) => m.correlationId === 'CHAIN-1'));
});

test('T-24 routage par abonnement : seuls les abonnés autorisés reçoivent le topic', async () => {
  const { bus } = await harness();
  const [a, b, c] = await three(bus);
  const flow = await flowWith(bus, a, [b, c]);
  await bus.subscribe(flow.flowId, b.participantId, { topics: ['architecture'] });
  await bus.publish(msg(flow.flowId, a, { topic: 'architecture' }));
  await bus.publish(msg(flow.flowId, a, { topic: 'osint' }));
  assert.deepEqual((await bus.fetch(flow.flowId, b.participantId)).map((m) => m.topic), ['architecture']);
  assert.equal((await bus.fetch(flow.flowId, c.participantId)).length, 2);
});

test('T-25 boucles et tempêtes : budget de sauts', async () => {
  const { bus } = await harness({ ...LIMITS, maxHops: 2 });
  const [a, b] = await three(bus);
  const flow = await flowWith(bus, a, [b]);
  const m0 = await bus.publish(msg(flow.flowId, a));
  const m1 = await bus.publish(msg(flow.flowId, b, { causationId: m0.messageId }));
  const m2 = await bus.publish(msg(flow.flowId, a, { causationId: m1.messageId }));
  await rejects(bus.publish(msg(flow.flowId, b, { causationId: m2.messageId })), 'BUS_HOP_LIMIT');
});

test('R-02 chaîne d\'ingénierie : découverte → mémoire → architecture → planification → construction → validation → capitalisation', async () => {
  const { bus } = await harness({ ...LIMITS, maxHops: 16 });
  const [a, b, c] = await three(bus);
  const flow = await flowWith(bus, a, [b, c]);
  const steps = ['discovery', 'knowledge', 'proposal', 'decision', 'result', 'validation', 'checkpoint'] as const;
  const senders = [a, b, c, a, b, c, a];
  let cause: string | undefined;
  for (let i = 0; i < steps.length; i += 1) {
    const sent = await bus.publish(msg(flow.flowId, senders[i], { messageType: steps[i], correlationId: 'ENG-1', causationId: cause, payload: `ref:${steps[i]}` }));
    cause = sent.messageId;
  }
  for (const p of [a, b, c]) {
    const got = await bus.fetch(flow.flowId, p.participantId);
    assert.deepEqual(got.map((m) => m.messageType), [...steps]);
    let through = 0;
    for (let sequence = 1; sequence <= steps.length; sequence += 1) {
      through = (await bus.ack(flow.flowId, p.participantId, sequence, 'verified')).ackedThrough;
    }
    assert.equal(through, steps.length);
  }
});

test('C-01 crash après commit d\'état : aucun événement perdu, reprise idempotente', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'mcp-agent-bus-crash-'));
  const journalFile = join(directory, 'events.jsonl');
  const journal = createOperationalEventJournal({ filePath: journalFile, maxBytes: 1_000_000, archives: 2 });
  const down: OperationalEventJournal = { append: async () => { throw new Error('journal indisponible'); } };
  const seed = createAgentBus({ directory: join(directory, 'bus'), journal, limits: LIMITS });
  const [a, b] = await three(seed);
  const crashed = createAgentBus({ directory: join(directory, 'bus'), journal: down, limits: LIMITS });
  await assert.rejects(crashed.createFlow({ creatorParticipantId: a.participantId, authorityRef: 'github:Patricked-code/MCP#313', scope: 's' }));
  const restarted = createAgentBus({ directory: join(directory, 'bus'), journal, limits: LIMITS });
  assert.equal((await restarted.recover()).republished, 1, 'flow.created rejoué');
  const created = (await journalLines(journalFile)).find((e) => e.type === 'bus.flow.created');
  assert.ok(created, 'bus.flow.created présent après reprise');
  const flowId = String(created.metadata.flowId);
  const crashed2 = createAgentBus({ directory: join(directory, 'bus'), journal: down, limits: LIMITS });
  await assert.rejects(crashed2.join(flowId, b.participantId, a.participantId));
  const input = msg(flowId, a);
  await assert.rejects(crashed2.publish(input));
  await assert.rejects(crashed2.ack(flowId, a.participantId, 1, 'received'));
  const again = createAgentBus({ directory: join(directory, 'bus'), journal, limits: LIMITS });
  assert.equal((await again.recover()).republished, 3, 'membership, message et ack rejoués');
  assert.equal((await again.recover()).republished, 0, 'outbox vide après reprise');
  const retry = await again.publish(input);
  assert.equal(retry.duplicate, true, 'la reprise client avec la même clé ne crée pas de doublon');
  assert.equal(retry.flowSequence, 1, 'même séquence que le message déjà accepté');
  const types = (await journalLines(journalFile)).map((e) => e.type);
  assert.deepEqual(types.filter((t) => t.startsWith('bus.')).sort(), ['bus.flow.created', 'bus.membership.changed', 'bus.message.accepted', 'bus.message.acked'].sort());
  assert.equal((await again.fetch(flowId, b.participantId)).length, 1, 'le message reste lisible');
});
