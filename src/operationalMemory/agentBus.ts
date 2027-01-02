/**
 * MCP Agent Bus Live — contrat du socle (chantier WT-MCP-AGENT-BUS-LIVE-20261016-01, #313).
 *
 * Le bus transporte des messages entre participants d'un flow. Il ne planifie
 * rien, n'orchestre rien et ne confère aucun claim, lock, task, write ou deploy.
 * Le contenu n'est jamais écrit dans le journal opérationnel : seuls une
 * référence et son empreinte le sont.
 *
 * ÉTAT : contrat RED (BUS-02). Les méthodes lèvent BUS_NOT_IMPLEMENTED
 * jusqu'à l'implémentation BUS-03.
 */
import type { OperationalEventJournal } from './eventJournal.js';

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

export function createAgentBus(_options: AgentBusOptions): AgentBus {
  const notImplemented = async (): Promise<never> => {
    throw new AgentBusError('BUS_NOT_IMPLEMENTED');
  };
  return {
    registerParticipant: notImplemented,
    revokeParticipant: notImplemented,
    createFlow: notImplemented,
    join: notImplemented,
    leave: notImplemented,
    subscribe: notImplemented,
    publish: notImplemented,
    fetch: notImplemented,
    ack: notImplemented,
    recover: notImplemented,
    getFlow: notImplemented
  };
}
