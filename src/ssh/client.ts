import { Client } from 'ssh2';
import { readFileSync } from 'node:fs';
import { managedServers, type ServerId } from '../config/servers.js';
import { logger } from '../logger.js';
import { assertReadOnlyCommand } from './safety.js';
import { assertNoCatastrophicCommand } from './writeSafety.js';
import { env } from '../config/env.js';
import { makeSshHostKeyVerifier } from './hostKeyPin.js';

export interface CommandResult {
  server: ServerId;
  command: string;
  stdout: string;
  stderr: string;
  code: number | null;
}

export interface GuardedCommandOptions {
  timeoutMs?: number;
  maxOutputBytes?: number;
  intent?: string;
}

function appendLimited(current: string, data: Buffer, maxOutputBytes: number): string {
  if (Buffer.byteLength(current, 'utf8') >= maxOutputBytes) {
    return current;
  }
  const next = current + data.toString('utf8');
  if (Buffer.byteLength(next, 'utf8') <= maxOutputBytes) {
    return next;
  }
  return `${next.slice(0, maxOutputBytes)}\n...[sortie plafonnée par le MCP]`;
}

async function runCommand(serverId: ServerId, command: string, options: GuardedCommandOptions = {}, hostVerifier?: (key: Buffer) => boolean): Promise<CommandResult> {
  const server = managedServers[serverId];
  const timeoutMs = options.timeoutMs ?? 30_000;
  const maxOutputBytes = options.maxOutputBytes ?? 200_000;
  logger.info({ serverId, command, intent: options.intent ?? 'unspecified', timeoutMs }, 'Exécution SSH demandée');

  return new Promise((resolve, reject) => {
    const conn = new Client();
    let stdout = '';
    let stderr = '';
    let settled = false;

    const timeout = setTimeout(() => {
      if (settled) {
        return;
      }
      settled = true;
      conn.end();
      reject(new Error(`Timeout SSH après ${timeoutMs} ms`));
    }, timeoutMs);

    const fail = (error: Error) => {
      if (settled) {
        return;
      }
      settled = true;
      clearTimeout(timeout);
      conn.end();
      reject(error);
    };

    conn
      .on('ready', () => {
        conn.exec(command, (err, stream) => {
          if (err) {
            fail(err);
            return;
          }

          stream
            .on('close', (code: number | null) => {
              if (settled) {
                return;
              }
              settled = true;
              clearTimeout(timeout);
              conn.end();
              resolve({ server: serverId, command, stdout, stderr, code });
            })
            .on('data', (data: Buffer) => {
              stdout = appendLimited(stdout, data, maxOutputBytes);
            });

          stream.stderr.on('data', (data: Buffer) => {
            stderr = appendLimited(stderr, data, maxOutputBytes);
          });
        });
      })
      .on('error', fail)
      .connect({
        host: server.host,
        port: server.port,
        username: server.username,
        privateKey: readFileSync(server.privateKeyPath),
        ...(hostVerifier ? { hostVerifier, algorithms: { serverHostKey: ['ssh-ed25519'] as ['ssh-ed25519'] } } : {})
      });
  });
}

function boundedReadTimeout(value: number): number {
  if (!Number.isFinite(value)) return 30_000;
  return Math.min(120_000, Math.max(1_000, Math.trunc(value)));
}

function boundedReadOutput(value: number): number {
  if (!Number.isFinite(value)) return 200_000;
  return Math.min(200_000, Math.max(1_024, Math.trunc(value)));
}

export async function runReadOnlyCommand(
  serverId: ServerId,
  command: string,
  timeoutMs = 30_000,
  maxOutputBytes = 200_000
): Promise<CommandResult> {
  assertReadOnlyCommand(command);
  return runCommand(serverId, command, {
    intent: 'read_only',
    timeoutMs: boundedReadTimeout(timeoutMs),
    maxOutputBytes: boundedReadOutput(maxOutputBytes)
  });
}

export async function runGuardedCommand(serverId: ServerId, command: string, options: GuardedCommandOptions = {}): Promise<CommandResult> {
  assertNoCatastrophicCommand(command);
  return runCommand(serverId, command, options);
}

/** IAM-09 only. No configured pin means the existing observation is explicitly
 * unverified. An invalid or mismatching configured pin refuses the probe;
 * there is no fallback to the unpinned path. Other tools keep their contracts. */
export async function runIamS2ReadOnlyCommand(command: string, timeoutMs = 30_000, maxOutputBytes = 1_024):
  Promise<CommandResult & { hostTransportAttestation: 'VERIFIED_PIN' | 'UNVERIFIED' }> {
  const pin = env.S2_HOST_KEY_SHA256;
  if (!pin) return { ...await runReadOnlyCommand('s2', command, timeoutMs, maxOutputBytes), hostTransportAttestation: 'UNVERIFIED' };
  const hostVerifier = makeSshHostKeyVerifier(pin);
  assertReadOnlyCommand(command);
  const result = await runCommand('s2', command, {
    intent: 'iam09_pinned_read_only',
    timeoutMs: boundedReadTimeout(timeoutMs),
    maxOutputBytes: boundedReadOutput(maxOutputBytes)
  }, hostVerifier);
  return { ...result, hostTransportAttestation: 'VERIFIED_PIN' };
}
