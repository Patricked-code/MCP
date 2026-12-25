import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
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
} from '../governance/boundedExecutor.js';

export function registerBoundedExecutorReadTools(server: McpServer): void {
  server.tool('mcp_executor_machine_get', 'Get a registered machine identity', {
    machineId: z.string().min(1),
  }, async ({ machineId }) => {
    const machine = getMachine(machineId);
    return { content: [{ type: 'text', text: JSON.stringify(machine ?? { status: 'NOT_FOUND' }, null, 2) }] };
  });

  server.tool('mcp_executor_machine_list', 'List all registered machines', {}, async () => ({
    content: [{ type: 'text', text: JSON.stringify(listMachines(), null, 2) }],
  }));

  server.tool('mcp_executor_get', 'Get a bounded executor by ID', {
    executorId: z.string().min(1),
  }, async ({ executorId }) => {
    const executor = getExecutor(executorId);
    return { content: [{ type: 'text', text: JSON.stringify(executor ?? { status: 'NOT_FOUND' }, null, 2) }] };
  });

  server.tool('mcp_executor_list', 'List all bounded executors', {}, async () => ({
    content: [{ type: 'text', text: JSON.stringify(listExecutors(), null, 2) }],
  }));

  server.tool('mcp_executor_attest', 'Attest a bounded executor - verify bounds and machine health', {
    executorId: z.string().min(1),
  }, async ({ executorId }) => ({
    content: [{ type: 'text', text: JSON.stringify(attestExecutor(executorId), null, 2) }],
  }));
}

export function registerBoundedExecutorWriteTools(server: McpServer): void {
  server.tool('mcp_executor_machine_register', 'Register a machine identity', {
    machineId: z.string().min(1).max(100),
    hostname: z.string().min(1).max(253),
    platform: z.string().min(1).max(50),
    fingerprint: z.string().min(8).max(128),
    capabilities: z.array(z.string()),
  }, async (args) => {
    const machine = registerMachine(args);
    return { content: [{ type: 'text', text: JSON.stringify(machine, null, 2) }] };
  });

  server.tool('mcp_executor_machine_heartbeat', 'Refresh machine heartbeat', {
    machineId: z.string().min(1),
  }, async ({ machineId }) => {
    const machine = refreshMachineHeartbeat(machineId);
    return { content: [{ type: 'text', text: JSON.stringify(machine ?? { error: 'Machine not found' }, null, 2) }] };
  });

  server.tool('mcp_executor_create', 'Create a bounded executor on a registered machine', {
    executorId: z.string().min(1).max(100),
    machineId: z.string().min(1),
    bounds: z.object({
      maxConcurrentTasks: z.number().int().min(1).max(100),
      maxMemoryMb: z.number().int().min(64).max(65536),
      maxCpuPercent: z.number().min(1).max(100),
      allowedOperations: z.array(z.string()),
      deniedOperations: z.array(z.string()),
      maxExecutionSeconds: z.number().int().min(1).max(86400),
    }),
  }, async ({ executorId, machineId, bounds }) => {
    try {
      const executor = createBoundedExecutor(executorId, machineId, bounds);
      return { content: [{ type: 'text', text: JSON.stringify(executor, null, 2) }] };
    } catch (err: any) {
      return { content: [{ type: 'text', text: JSON.stringify({ error: err.message }, null, 2) }] };
    }
  });

  server.tool('mcp_executor_suspend', 'Suspend a bounded executor', {
    executorId: z.string().min(1),
  }, async ({ executorId }) => {
    const executor = suspendExecutor(executorId);
    return { content: [{ type: 'text', text: JSON.stringify(executor ?? { error: 'Not found' }, null, 2) }] };
  });

  server.tool('mcp_executor_terminate', 'Terminate a bounded executor', {
    executorId: z.string().min(1),
  }, async ({ executorId }) => {
    const executor = terminateExecutor(executorId);
    return { content: [{ type: 'text', text: JSON.stringify(executor ?? { error: 'Not found' }, null, 2) }] };
  });
}
