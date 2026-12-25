import { z } from 'zod';

export type MachineIdentity = {
  machineId: string;
  hostname: string;
  platform: string;
  registeredAt: string;
  lastSeenAt: string;
  fingerprint: string;
  status: 'ACTIVE' | 'STALE' | 'REVOKED';
  capabilities: string[];
};

export type ExecutorBounds = {
  maxConcurrentTasks: number;
  maxMemoryMb: number;
  maxCpuPercent: number;
  allowedOperations: string[];
  deniedOperations: string[];
  maxExecutionSeconds: number;
};

export type BoundedExecutor = {
  executorId: string;
  machineIdentity: MachineIdentity;
  bounds: ExecutorBounds;
  createdAt: string;
  status: 'IDLE' | 'RUNNING' | 'SUSPENDED' | 'TERMINATED';
  currentTasks: number;
};

export type ExecutorAttestation = {
  executorId: string;
  attestedAt: string;
  machineFingerprint: string;
  boundsHash: string;
  valid: boolean;
  violations: string[];
};

const executorRegistry = new Map<string, BoundedExecutor>();
const machineRegistry = new Map<string, MachineIdentity>();

export function registerMachine(identity: Omit<MachineIdentity, 'registeredAt' | 'lastSeenAt' | 'status'>): MachineIdentity {
  const machine: MachineIdentity = {
    ...identity,
    registeredAt: new Date().toISOString(),
    lastSeenAt: new Date().toISOString(),
    status: 'ACTIVE',
  };
  machineRegistry.set(identity.machineId, machine);
  return machine;
}

export function getMachine(machineId: string): MachineIdentity | null {
  return machineRegistry.get(machineId) ?? null;
}

export function listMachines(): MachineIdentity[] {
  return Array.from(machineRegistry.values());
}

export function refreshMachineHeartbeat(machineId: string): MachineIdentity | null {
  const machine = machineRegistry.get(machineId);
  if (!machine) return null;
  machine.lastSeenAt = new Date().toISOString();
  return machine;
}

export function createBoundedExecutor(
  executorId: string,
  machineId: string,
  bounds: ExecutorBounds,
): BoundedExecutor {
  const machine = machineRegistry.get(machineId);
  if (!machine) throw new Error(`Machine ${machineId} not registered`);
  if (machine.status !== 'ACTIVE') throw new Error(`Machine ${machineId} is ${machine.status}`);

  const executor: BoundedExecutor = {
    executorId,
    machineIdentity: machine,
    bounds,
    createdAt: new Date().toISOString(),
    status: 'IDLE',
    currentTasks: 0,
  };
  executorRegistry.set(executorId, executor);
  return executor;
}

export function getExecutor(executorId: string): BoundedExecutor | null {
  return executorRegistry.get(executorId) ?? null;
}

export function listExecutors(): BoundedExecutor[] {
  return Array.from(executorRegistry.values());
}

export function attestExecutor(executorId: string): ExecutorAttestation {
  const executor = executorRegistry.get(executorId);
  if (!executor) {
    return {
      executorId,
      attestedAt: new Date().toISOString(),
      machineFingerprint: '',
      boundsHash: '',
      valid: false,
      violations: ['Executor not found'],
    };
  }

  const violations: string[] = [];
  const machine = executor.machineIdentity;

  if (machine.status !== 'ACTIVE') {
    violations.push(`Machine ${machine.machineId} status is ${machine.status}`);
  }

  const lastSeen = new Date(machine.lastSeenAt).getTime();
  const staleness = Date.now() - lastSeen;
  if (staleness > 300_000) {
    violations.push(`Machine heartbeat stale: ${Math.round(staleness / 1000)}s`);
  }

  if (executor.currentTasks > executor.bounds.maxConcurrentTasks) {
    violations.push(`Task count ${executor.currentTasks} exceeds max ${executor.bounds.maxConcurrentTasks}`);
  }

  if (executor.status === 'TERMINATED') {
    violations.push('Executor is terminated');
  }

  const boundsHash = hashBounds(executor.bounds);

  return {
    executorId,
    attestedAt: new Date().toISOString(),
    machineFingerprint: machine.fingerprint,
    boundsHash,
    valid: violations.length === 0,
    violations,
  };
}

export function suspendExecutor(executorId: string): BoundedExecutor | null {
  const executor = executorRegistry.get(executorId);
  if (!executor) return null;
  executor.status = 'SUSPENDED';
  return executor;
}

export function terminateExecutor(executorId: string): BoundedExecutor | null {
  const executor = executorRegistry.get(executorId);
  if (!executor) return null;
  executor.status = 'TERMINATED';
  executor.currentTasks = 0;
  return executor;
}

function hashBounds(bounds: ExecutorBounds): string {
  const str = JSON.stringify(bounds);
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
  }
  return `bounds-${Math.abs(hash).toString(16).padStart(8, '0')}`;
}

export const machineIdentityInputSchema = z.object({
  machineId: z.string().min(1).max(100),
  hostname: z.string().min(1).max(253),
  platform: z.string().min(1).max(50),
  fingerprint: z.string().min(8).max(128),
  capabilities: z.array(z.string()),
});

export const executorBoundsSchema = z.object({
  maxConcurrentTasks: z.number().int().min(1).max(100),
  maxMemoryMb: z.number().int().min(64).max(65536),
  maxCpuPercent: z.number().min(1).max(100),
  allowedOperations: z.array(z.string()),
  deniedOperations: z.array(z.string()),
  maxExecutionSeconds: z.number().int().min(1).max(86400),
});
