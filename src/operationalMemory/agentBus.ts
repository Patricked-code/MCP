/**
 * MCP Agent Bus Live — contrat du socle (chantier WT-MCP-AGENT-BUS-LIVE-20261016-01, #313).
 *
 * Le bus transporte des messages entre participants d'un flow. Il ne planifie
 * rien, n'orchestre rien et ne confère aucun claim, lock, task, write ou deploy.
 * Le contenu n'est jamais écrit dans le journal opérationnel : seuls une
 * référence et son empreinte le sont.
 *
 * Persistance (BUS-03) :
 * - état (participants, flows, séquences, curseurs d'ACK, outbox) dans un store
 *   JSON atomique ; contenu des messages dans un store séparé (Q-E1) ;
 * - `flowSequence` persistant et strictement croissant par flow (Q-E2) ;
 * - identifiants FLOW-/PART-/MSG- attribués par le serveur (Q-E3) ;
 * - identité DECLARATIVE tant que #619 ne fournit pas de principal attesté (Q-E4) ;
 * - outbox durable (option A) : l'événement de journal est inscrit dans l'état
 *   avant l'écriture du journal et retiré après ; `recover()` rejoue ce qui reste
 *   (au moins une fois).
 * Un seul écrivain par processus (file du store). Le multi-instance exige un
 * verrou externe et n'est pas supporté ici.
 */
import { createHash, randomUUID } from 'node:crypto';
import { join } from 'node:path';

import { z } from 'zod';

import { createAtomicJsonStore } from './atomicStore.js';
import type { OperationalEventJournal, OperationalEventMetadata, OperationalEventType } from './eventJournal.js';

export const MESSAGE_TYPES = [
  'instruction', 'information', 'proposal', 'decision', 'discovery', 'knowledge',
  'request', 'response', 'event', 'notification', 'result', 'evidence', 'incident',
  'dependency', 'blocker', 'checkpoint', 'handoff', 'ack', 'validation', 'certification'
] as const;
export type MessageType = typeof MESSAGE_TYPES[number];

export const ACK_STAGES = ['received', 'read', 'processed', 'verified'] as const;
export type AckStage = typeof ACK_STAGES[number];

export type Classification = 'public' | 'internal' | 'confidential';
export type ParticipantKind = 'agent' | 'human' | 'service' | 'application' | 'engine';

/** Niveau d'attestation de l'identité d'un participant (Q-E4 : #619 fournira le principal stable). */
export type IdentityAssurance = 'DECLARATIVE';

export type BusLimits = {
  maxFanout: number;
  maxHops: number;
  maxPayloadBytes: number;
  retentionMs: number;
};

export type AgentBusOptions = {
  /** Répertoire protégé (0700) des stores du bus. */
  directory: string;
  journal: OperationalEventJournal;
  limits: BusLimits;
  now?: () => Date;
};

export type Participant = {
  participantId: string;
  sessionId: string;
  kind: ParticipantKind;
  declaredRole: string | null;
  identityAssurance: IdentityAssurance;
  revoked: boolean;
};

export type Flow = {
  flowId: string;
  authorityRef: string;
  scope: string;
  members: string[];
  flowSequence: number;
};

export type PublishInput = {
  flowId: string;
  senderParticipantId: string;
  messageType: MessageType;
  recipientScope: 'flow' | 'participant';
  recipientRef?: string;
  topic?: string;
  payload: string;
  idempotencyKey: string;
  correlationId?: string;
  causationId?: string;
  classification: Classification;
};

export type PublishResult = {
  messageId: string;
  flowSequence: number;
  duplicate: boolean;
};

export type DeliveredMessage = {
  messageId: string;
  flowId: string;
  flowSequence: number;
  messageType: MessageType;
  senderParticipantId: string;
  topic: string | null;
  payload: string;
  payloadDigest: string;
  correlationId: string;
  causationId: string | null;
  hops: number;
  classification: Classification;
};

export type Subscription = { topics?: string[]; messageTypes?: MessageType[] };

export type AgentBus = {
  registerParticipant(input: {
    sessionId: string;
    kind: ParticipantKind;
    declaredRole?: string;
  }): Promise<Participant>;
  revokeParticipant(participantId: string): Promise<void>;
  createFlow(input: { creatorParticipantId: string; authorityRef: string; scope: string }): Promise<Flow>;
  join(flowId: string, participantId: string, invitedBy: string): Promise<void>;
  leave(flowId: string, participantId: string): Promise<void>;
  subscribe(flowId: string, participantId: string, subscription: Subscription): Promise<void>;
  publish(input: PublishInput): Promise<PublishResult>;
  fetch(flowId: string, participantId: string, options?: { afterSequence?: number }): Promise<DeliveredMessage[]>;
  ack(flowId: string, participantId: string, flowSequence: number, stage: AckStage): Promise<{ ackedThrough: number }>;
  /** Rejoue l'outbox après un redémarrage (option A). */
  recover(): Promise<{ republished: number }>;
  getFlow(flowId: string): Promise<Flow>;
};

export class AgentBusError extends Error {
  constructor(readonly code: string) {
    super(code);
    this.name = 'AgentBusError';
  }
}

type StoredMessage = Omit<DeliveredMessage, 'payload'> & {
  recipientScope: 'flow' | 'participant';
  recipientRef: string | null;
  acceptedAt: string;
};

type StoredFlow = Flow & {
  createdAt: string;
  subscriptions: Record<string, Subscription>;
  /** Par participant et par étape : curseur contigu et séquences reçues au-delà. */
  acks: Record<string, Partial<Record<AckStage, { through: number; ahead: number[] }>>>;
  idempotency: Record<string, string>;
  messages: StoredMessage[];
  retainedFrom: number;
};

type PendingEvent = {
  pendingId: string;
  type: OperationalEventType;
  governedSessionId: string | null;
  metadata: OperationalEventMetadata;
};

type BusState = {
  schemaVersion: 1;
  participants: Record<string, Participant>;
  flows: Record<string, StoredFlow>;
  pendingEvents: PendingEvent[];
};

type ContentState = { schemaVersion: 1; payloads: Record<string, string> };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const PARTICIPANT_KINDS: readonly ParticipantKind[] = ['agent', 'human', 'service', 'application', 'engine'];
const CLASSIFICATIONS: readonly Classification[] = ['public', 'internal', 'confidential'];

const objectSchema = <T>() => z.custom<T>((value) => typeof value === 'object' && value !== null && !Array.isArray(value)
  && (value as { schemaVersion?: unknown }).schemaVersion === 1);

function fail(code: string): never {
  throw new AgentBusError(code);
}

function digest(payload: string): string {
  return `sha256:${createHash('sha256').update(payload).digest('hex')}`;
}

function advance(cursor: { through: number; ahead: number[] }, sequence: number): void {
  if (sequence > cursor.through && !cursor.ahead.includes(sequence)) cursor.ahead.push(sequence);
  const ahead = new Set(cursor.ahead);
  while (ahead.has(cursor.through + 1)) {
    cursor.through += 1;
    ahead.delete(cursor.through);
  }
  cursor.ahead = [...ahead].sort((x, y) => x - y);
}

export function createAgentBus(options: AgentBusOptions): AgentBus {
  const { limits, journal } = options;
  for (const value of [limits.maxFanout, limits.maxHops, limits.maxPayloadBytes, limits.retentionMs]) {
    if (!Number.isSafeInteger(value) || value < 1) fail('BUS_LIMITS_INVALID');
  }
  const now = options.now ?? (() => new Date());
  const state = createAtomicJsonStore<BusState>({
    filePath: join(options.directory, 'bus-state.json'),
    schema: objectSchema<BusState>(),
    empty: () => ({ schemaVersion: 1, participants: {}, flows: {}, pendingEvents: [] })
  });
  const content = createAtomicJsonStore<ContentState>({
    filePath: join(options.directory, 'bus-content.json'),
    schema: objectSchema<ContentState>(),
    empty: () => ({ schemaVersion: 1, payloads: {} })
  });

  function activeParticipant(current: BusState, participantId: string): Participant {
    const participant = current.participants[participantId];
    if (!participant) fail('BUS_UNKNOWN_PARTICIPANT');
    if (participant.revoked) fail('BUS_PARTICIPANT_REVOKED');
    return participant;
  }

  function knownFlow(current: BusState, flowId: string): StoredFlow {
    const flow = current.flows[flowId];
    if (!flow) fail('BUS_UNKNOWN_FLOW');
    return flow;
  }

  function memberOf(current: BusState, flowId: string, participantId: string): { flow: StoredFlow; participant: Participant } {
    const participant = activeParticipant(current, participantId);
    const flow = knownFlow(current, flowId);
    if (!flow.members.includes(participantId)) fail('BUS_NOT_A_MEMBER');
    return { flow, participant };
  }

  function projectFlow(flow: StoredFlow): Flow {
    return {
      flowId: flow.flowId,
      authorityRef: flow.authorityRef,
      scope: flow.scope,
      members: [...flow.members],
      flowSequence: flow.flowSequence
    };
  }

  /** Outbox : l'événement est persisté avec l'état, puis écrit au journal, puis retiré. */
  async function commit<R>(mutate: (current: BusState) => { result: R; events: Omit<PendingEvent, 'pendingId'>[] }): Promise<R> {
    let outcome: { result: R; pending: PendingEvent[] } | undefined;
    await state.update((current) => {
      const { result, events } = mutate(current);
      const pending = events.map((event) => ({ ...event, pendingId: randomUUID() }));
      current.pendingEvents.push(...pending);
      outcome = { result, pending };
      return current;
    });
    if (!outcome) fail('BUS_COMMIT_FAILED');
    await flush(outcome.pending);
    return outcome.result;
  }

  async function flush(pending: PendingEvent[]): Promise<number> {
    let written = 0;
    for (const event of pending) {
      await journal.append({ type: event.type, governedSessionId: event.governedSessionId, metadata: event.metadata });
      await state.update((current) => {
        current.pendingEvents = current.pendingEvents.filter((item) => item.pendingId !== event.pendingId);
        return current;
      });
      written += 1;
    }
    return written;
  }

  function prune(flow: StoredFlow, at: Date): string[] {
    const floor = at.getTime() - limits.retentionMs;
    const expired = flow.messages.filter((message) => Date.parse(message.acceptedAt) < floor);
    if (expired.length === 0) return [];
    flow.messages = flow.messages.slice(expired.length);
    flow.retainedFrom = (expired.at(-1)?.flowSequence ?? flow.retainedFrom - 1) + 1;
    return expired.map((message) => message.messageId);
  }

  return {
    async registerParticipant(input) {
      if (typeof input.sessionId !== 'string' || !UUID.test(input.sessionId)) fail('BUS_INVALID_SESSION');
      if (!PARTICIPANT_KINDS.includes(input.kind)) fail('BUS_INVALID_PARTICIPANT_KIND');
      const declaredRole = input.declaredRole ?? null;
      if (declaredRole !== null && (typeof declaredRole !== 'string' || declaredRole.length < 1 || declaredRole.length > 100)) {
        fail('BUS_INVALID_ROLE');
      }
      const participant: Participant = {
        participantId: `PART-${randomUUID()}`,
        sessionId: input.sessionId,
        kind: input.kind,
        declaredRole,
        identityAssurance: 'DECLARATIVE',
        revoked: false
      };
      await state.update((current) => {
        current.participants[participant.participantId] = participant;
        return current;
      });
      return { ...participant };
    },

    async revokeParticipant(participantId) {
      await state.update((current) => {
        const participant = current.participants[participantId];
        if (!participant) fail('BUS_UNKNOWN_PARTICIPANT');
        participant.revoked = true;
        return current;
      });
    },

    async createFlow(input) {
      if (typeof input.authorityRef !== 'string' || input.authorityRef.length < 1 || input.authorityRef.length > 256) fail('BUS_INVALID_AUTHORITY_REF');
      if (typeof input.scope !== 'string' || input.scope.length < 1 || input.scope.length > 256) fail('BUS_INVALID_SCOPE');
      return commit((current) => {
        const creator = activeParticipant(current, input.creatorParticipantId);
        const flow: StoredFlow = {
          flowId: `FLOW-${randomUUID()}`,
          authorityRef: input.authorityRef,
          scope: input.scope,
          members: [creator.participantId],
          flowSequence: 0,
          createdAt: now().toISOString(),
          subscriptions: {},
          acks: {},
          idempotency: {},
          messages: [],
          retainedFrom: 1
        };
        current.flows[flow.flowId] = flow;
        return {
          result: projectFlow(flow),
          events: [{
            type: 'bus.flow.created',
            governedSessionId: creator.sessionId,
            metadata: { flowId: flow.flowId, authorityRef: flow.authorityRef, scope: flow.scope, participantId: creator.participantId }
          }]
        };
      });
    },

    async join(flowId, participantId, invitedBy) {
      await commit((current) => {
        const { flow, participant: inviter } = memberOf(current, flowId, invitedBy);
        activeParticipant(current, participantId);
        if (flow.members.includes(participantId)) return { result: undefined, events: [] };
        if (flow.members.length > limits.maxFanout) fail('BUS_FANOUT_LIMIT');
        flow.members.push(participantId);
        return {
          result: undefined,
          events: [{
            type: 'bus.membership.changed',
            governedSessionId: inviter.sessionId,
            metadata: { flowId, participantId, change: 'joined', actorParticipantId: invitedBy }
          }]
        };
      });
    },

    async leave(flowId, participantId) {
      await commit((current) => {
        const { flow, participant } = memberOf(current, flowId, participantId);
        flow.members = flow.members.filter((member) => member !== participantId);
        delete flow.subscriptions[participantId];
        return {
          result: undefined,
          events: [{
            type: 'bus.membership.changed',
            governedSessionId: participant.sessionId,
            metadata: { flowId, participantId, change: 'left', actorParticipantId: participantId }
          }]
        };
      });
    },

    async subscribe(flowId, participantId, subscription) {
      const topics = subscription.topics;
      const messageTypes = subscription.messageTypes;
      if (topics !== undefined && (!Array.isArray(topics) || topics.some((topic) => typeof topic !== 'string' || topic.length < 1 || topic.length > 128))) {
        fail('BUS_INVALID_SUBSCRIPTION');
      }
      if (messageTypes !== undefined && (!Array.isArray(messageTypes) || messageTypes.some((type) => !MESSAGE_TYPES.includes(type)))) {
        fail('BUS_INVALID_SUBSCRIPTION');
      }
      await state.update((current) => {
        const { flow } = memberOf(current, flowId, participantId);
        flow.subscriptions[participantId] = {
          ...(topics ? { topics: [...topics] } : {}),
          ...(messageTypes ? { messageTypes: [...messageTypes] } : {})
        };
        return current;
      });
    },

    async publish(input) {
      if (!MESSAGE_TYPES.includes(input.messageType)) fail('BUS_INVALID_MESSAGE_TYPE');
      if (!CLASSIFICATIONS.includes(input.classification)) fail('BUS_INVALID_CLASSIFICATION');
      if (typeof input.payload !== 'string') fail('BUS_INVALID_PAYLOAD');
      if (Buffer.byteLength(input.payload, 'utf8') > limits.maxPayloadBytes) fail('BUS_PAYLOAD_TOO_LARGE');
      if (typeof input.idempotencyKey !== 'string' || input.idempotencyKey.length < 1 || input.idempotencyKey.length > 128) {
        fail('BUS_INVALID_IDEMPOTENCY_KEY');
      }
      if (input.recipientScope !== 'flow' && input.recipientScope !== 'participant') fail('BUS_INVALID_RECIPIENT');
      const idempotencySlot = `${input.senderParticipantId}\u0000${input.idempotencyKey}`;
      const messageId = `MSG-${randomUUID()}`;

      const check = (current: BusState): { flow: StoredFlow; sender: Participant; duplicate?: StoredMessage; hops: number } => {
        const sender = activeParticipant(current, input.senderParticipantId);
        const flow = knownFlow(current, input.flowId);
        if (!flow.members.includes(sender.participantId)) fail('BUS_NOT_A_MEMBER');
        const previousId = flow.idempotency[idempotencySlot];
        if (previousId) {
          const previous = flow.messages.find((message) => message.messageId === previousId);
          if (previous) return { flow, sender, duplicate: previous, hops: previous.hops };
        }
        if (input.recipientScope === 'participant' && (!input.recipientRef || !flow.members.includes(input.recipientRef))) {
          fail('BUS_RECIPIENT_OUT_OF_FLOW');
        }
        let hops = 0;
        if (input.causationId !== undefined) {
          const cause = flow.messages.find((message) => message.messageId === input.causationId);
          if (!cause) fail('BUS_UNKNOWN_CAUSATION');
          hops = cause.hops + 1;
          if (hops > limits.maxHops) fail('BUS_HOP_LIMIT');
        }
        return { flow, sender, hops };
      };

      const preliminary = check(await state.read());
      if (preliminary.duplicate) {
        return { messageId: preliminary.duplicate.messageId, flowSequence: preliminary.duplicate.flowSequence, duplicate: true };
      }

      await content.update((current) => {
        current.payloads[messageId] = input.payload;
        return current;
      });

      let expired: string[] = [];
      try {
        const result = await commit((current) => {
          const { flow, sender, duplicate, hops } = check(current);
          if (duplicate) {
            return {
              result: { messageId: duplicate.messageId, flowSequence: duplicate.flowSequence, duplicate: true },
              events: []
            };
          }
          const at = now();
          flow.flowSequence += 1;
          const stored: StoredMessage = {
            messageId,
            flowId: flow.flowId,
            flowSequence: flow.flowSequence,
            messageType: input.messageType,
            senderParticipantId: sender.participantId,
            topic: input.topic ?? null,
            payloadDigest: digest(input.payload),
            correlationId: input.correlationId ?? messageId,
            causationId: input.causationId ?? null,
            hops,
            classification: input.classification,
            recipientScope: input.recipientScope,
            recipientRef: input.recipientScope === 'participant' ? input.recipientRef ?? null : null,
            acceptedAt: at.toISOString()
          };
          flow.messages.push(stored);
          flow.idempotency[idempotencySlot] = messageId;
          expired = prune(flow, at);
          return {
            result: { messageId, flowSequence: stored.flowSequence, duplicate: false },
            events: [{
              type: 'bus.message.accepted',
              governedSessionId: sender.sessionId,
              metadata: {
                flowId: flow.flowId,
                flowSequence: stored.flowSequence,
                messageId,
                messageType: stored.messageType,
                senderParticipantId: sender.participantId,
                recipientScope: stored.recipientScope,
                payloadDigest: stored.payloadDigest,
                correlationId: stored.correlationId,
                causationId: stored.causationId,
                hops,
                classification: stored.classification
              }
            }]
          };
        });
        if (result.duplicate) await content.update((current) => { delete current.payloads[messageId]; return current; });
        return result;
      } catch (error) {
        if (error instanceof AgentBusError) {
          await content.update((current) => { delete current.payloads[messageId]; return current; });
        }
        throw error;
      } finally {
        if (expired.length > 0) {
          const ids = expired;
          await content.update((current) => {
            for (const id of ids) delete current.payloads[id];
            return current;
          });
        }
      }
    },

    async fetch(flowId, participantId, fetchOptions = {}) {
      const current = await state.read();
      const { flow } = memberOf(current, flowId, participantId);
      const after = fetchOptions.afterSequence ?? 0;
      if (!Number.isSafeInteger(after) || after < 0) fail('BUS_INVALID_CURSOR');
      if (after + 1 < flow.retainedFrom) fail('BUS_REPLAY_WINDOW_EXCEEDED');
      const subscription = flow.subscriptions[participantId];
      const visible = flow.messages.filter((message) => {
        if (message.flowSequence <= after) return false;
        if (message.senderParticipantId === participantId) return true;
        if (message.recipientScope === 'participant' && message.recipientRef !== participantId) return false;
        if (subscription?.topics && (message.topic === null || !subscription.topics.includes(message.topic))) return false;
        if (subscription?.messageTypes && !subscription.messageTypes.includes(message.messageType)) return false;
        return true;
      });
      const payloads = (await content.read()).payloads;
      return visible.map((message) => {
        const payload = payloads[message.messageId];
        if (payload === undefined || digest(payload) !== message.payloadDigest) fail('BUS_CONTENT_INTEGRITY');
        return {
          messageId: message.messageId,
          flowId: message.flowId,
          flowSequence: message.flowSequence,
          messageType: message.messageType,
          senderParticipantId: message.senderParticipantId,
          topic: message.topic,
          payload,
          payloadDigest: message.payloadDigest,
          correlationId: message.correlationId,
          causationId: message.causationId,
          hops: message.hops,
          classification: message.classification
        };
      });
    },

    async ack(flowId, participantId, flowSequence, stage) {
      if (!ACK_STAGES.includes(stage)) fail('BUS_INVALID_ACK_STAGE');
      return commit((current) => {
        const { flow, participant } = memberOf(current, flowId, participantId);
        if (!Number.isSafeInteger(flowSequence) || flowSequence < 1 || flowSequence > flow.flowSequence) {
          fail('BUS_ACK_UNKNOWN_SEQUENCE');
        }
        const byStage = flow.acks[participantId] ?? (flow.acks[participantId] = {});
        const cursor = byStage[stage] ?? (byStage[stage] = { through: 0, ahead: [] });
        advance(cursor, flowSequence);
        const through = cursor.through;
        return {
          result: { ackedThrough: through },
          events: [{
            type: 'bus.message.acked',
            governedSessionId: participant.sessionId,
            metadata: { flowId, participantId, flowSequence, stage, ackedThrough: through }
          }]
        };
      });
    },

    async recover() {
      const pending = [...(await state.read()).pendingEvents];
      return { republished: await flush(pending) };
    },

    async getFlow(flowId) {
      return projectFlow(knownFlow(await state.read(), flowId));
    }
  };
}
