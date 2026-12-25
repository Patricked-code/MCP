import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  registerMachine,
  getMachine,
  listMachines,
  refreshMachineHeartbeat,
  createBoundedExecutor,
  getExecutor,
  listExecutors,
  attestExecutor,
  suspendExecutor,
  terminateExecutor,
} from '../src/governance/boundedExecutor.js';

describe('Bounded Executor', () => {
  const testBounds = {
    maxConcurrentTasks: 5,
    maxMemoryMb: 1024,
    maxCpuPercent: 80,
    allowedOperations: ['read', 'write', 'deploy'],
    deniedOperations: ['delete-production'],
    maxExecutionSeconds: 3600,
  };

  it('registers a machine identity', () => {
    const machine = registerMachine({
      machineId: 'test-machine-1',
      hostname: 's1.wealthtech.test',
      platform: 'linux',
      fingerprint: 'sha256:abc123def456',
      capabilities: ['docker', 'node', 'git'],
    });
    assert.equal(machine.machineId, 'test-machine-1');
    assert.equal(machine.status, 'ACTIVE');
    assert.ok(machine.registeredAt);
  });

  it('retrieves a machine', () => {
    const machine = getMachine('test-machine-1');
    assert.ok(machine);
    assert.equal(machine.hostname, 's1.wealthtech.test');
  });

  it('lists machines', () => {
    const machines = listMachines();
    assert.ok(machines.length >= 1);
  });

  it('refreshes machine heartbeat', () => {
    const before = getMachine('test-machine-1')!;
    const after = refreshMachineHeartbeat('test-machine-1');
    assert.ok(after);
    assert.ok(new Date(after.lastSeenAt) >= new Date(before.lastSeenAt));
  });

  it('creates a bounded executor', () => {
    const executor = createBoundedExecutor('exec-1', 'test-machine-1', testBounds);
    assert.equal(executor.executorId, 'exec-1');
    assert.equal(executor.status, 'IDLE');
    assert.equal(executor.bounds.maxConcurrentTasks, 5);
  });

  it('fails to create executor on unregistered machine', () => {
    assert.throws(() => {
      createBoundedExecutor('exec-bad', 'nonexistent-machine', testBounds);
    }, /not registered/);
  });

  it('retrieves and lists executors', () => {
    const executor = getExecutor('exec-1');
    assert.ok(executor);
    const list = listExecutors();
    assert.ok(list.length >= 1);
  });

  it('attests a valid executor', () => {
    refreshMachineHeartbeat('test-machine-1');
    const attestation = attestExecutor('exec-1');
    assert.equal(attestation.valid, true);
    assert.equal(attestation.violations.length, 0);
    assert.ok(attestation.boundsHash.startsWith('bounds-'));
  });

  it('attestation fails for nonexistent executor', () => {
    const attestation = attestExecutor('nonexistent');
    assert.equal(attestation.valid, false);
    assert.ok(attestation.violations.includes('Executor not found'));
  });

  it('suspends an executor', () => {
    const executor = suspendExecutor('exec-1');
    assert.ok(executor);
    assert.equal(executor.status, 'SUSPENDED');
  });

  it('terminates an executor', () => {
    const executor = terminateExecutor('exec-1');
    assert.ok(executor);
    assert.equal(executor.status, 'TERMINATED');
    assert.equal(executor.currentTasks, 0);
  });

  it('attestation detects terminated executor', () => {
    const attestation = attestExecutor('exec-1');
    assert.equal(attestation.valid, false);
    assert.ok(attestation.violations.some(v => v.includes('terminated')));
  });
});
