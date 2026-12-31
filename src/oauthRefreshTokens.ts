import { createHash, createHmac, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { closeSync, constants, fstatSync, openSync, readSync } from 'node:fs';

import { z } from 'zod';

import { env } from './config/env.js';
import { createAtomicJsonStore } from './operationalMemory/atomicStore.js';

export const DEFAULT_OAUTH_REFRESH_GRANT_STORE_PATH = '/app/data/mcp-oauth-refresh-grants.json';
export const DEFAULT_OAUTH_REFRESH_INTEGRITY_KEY_PATH = '/app/secrets/mcp-oauth-refresh-integrity-key';
const INTEGRITY_KEY_BYTES = 32;
const MAX_OAUTH_REFRESH_GRANTS = 2_000;
const RefreshTokenHashSchema = z.string().regex(/^[0-9a-f]{64}$/);
const OAuthAttemptRefSchema = z.string().regex(/^oa_[A-Za-z0-9_-]{22,64}$/);
const OAuthScopeSchema = z.string().trim().min(1).max(80).regex(/^[A-Za-z0-9:._/-]+$/);

export const OAuthRefreshGrantRecordSchema = z.object({
  schemaVersion: z.literal(1),
  grantId: z.string().uuid(),
  familyId: z.string().uuid(),
  subject: z.string().trim().min(1).max(256),
  clientId: z.string().trim().min(1).max(256),
  resource: z.string().url(),
  scopes: z.array(OAuthScopeSchema).min(1).max(16),
  oauthAttemptRef: OAuthAttemptRefSchema,
  currentGeneration: z.number().int().nonnegative(),
  currentTokenHash: RefreshTokenHashSchema,
  createdAt: z.string().datetime({ offset: true }),
  lastUsedAt: z.string().datetime({ offset: true }),
  idleExpiresAt: z.string().datetime({ offset: true }),
  absoluteExpiresAt: z.string().datetime({ offset: true }),
  revokedAt: z.string().datetime({ offset: true }).nullable(),
  revokeReason: z.enum(['replay_detected', 'expired']).nullable()
}).strict().superRefine((record, context) => {
  const created = Date.parse(record.createdAt);
  const idle = Date.parse(record.idleExpiresAt);
  const absolute = Date.parse(record.absoluteExpiresAt);
  if (idle > absolute || absolute <= created) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['idleExpiresAt'],
      message: 'refresh grant expirations must be bounded by absolute expiry'
    });
  }
  if ((record.revokedAt === null) !== (record.revokeReason === null)) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['revokedAt'],
      message: 'revokedAt and revokeReason must be set together'
    });
  }
});

export type OAuthRefreshGrantRecord = z.infer<typeof OAuthRefreshGrantRecordSchema>;

export const OAuthRefreshGrantStoreDocumentSchema = z.object({
  schemaVersion: z.literal(1),
  storeRevision: z.number().int().nonnegative(),
  grants: z.array(OAuthRefreshGrantRecordSchema).max(MAX_OAUTH_REFRESH_GRANTS)
}).strict();

export type OAuthRefreshGrantStoreDocument = z.infer<typeof OAuthRefreshGrantStoreDocumentSchema>;

export function createEmptyOAuthRefreshGrantStoreDocument(): OAuthRefreshGrantStoreDocument {
  return { schemaVersion: 1, storeRevision: 0, grants: [] };
}

export type OAuthRefreshGrantService = {
  issue(input: {
    subject: string;
    clientId: string;
    resource: string;
    scopes: string[];
    oauthAttemptRef: string;
    grantId?: string;
  }): Promise<{
    grantId: string;
    refreshToken: string;
    oauthAttemptRef: string;
    scopes: string[];
    absoluteExpiresAt: string;
  }>;
  rotate(input: {
    refreshToken: string;
    clientId?: string;
    resource?: string;
  }): Promise<{
    grantId: string;
    refreshToken: string;
    subject: string;
    clientId: string;
    resource: string;
    scopes: string[];
    oauthAttemptRef: string;
    absoluteExpiresAt: string;
  }>;
};

type OAuthRefreshGrantServiceOptions = {
  storePath: string;
  idleTtlSeconds: number;
  absoluteTtlSeconds: number;
  now?: () => Date;
  randomUUID?: () => string;
  randomBytes?: (size: number) => Buffer;
  /** Server-owned integrity key; injection is for isolated tests/adapters only. */
  integrityKey?: Uint8Array;
  /** Bounded per-file transaction-lock wait (test override only). */
  lockTimeoutMs?: number;
};

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

function hashMatches(token: string, expectedHash: string): boolean {
  const actual = Buffer.from(hashToken(token), 'hex');
  const expected = Buffer.from(expectedHash, 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

function uniqueScopes(scopes: string[]): string[] {
  return [...new Set(scopes)].sort();
}

function independentIntegrityKey(value: Uint8Array): Buffer {
  const key=Buffer.from(value);
  // Do not use the existing shared MCP bearer as a server-only integrity key.
  if(key.length!==INTEGRITY_KEY_BYTES
    || key.every(byte=>byte===key[0])
    || [key.toString('utf8'),key.toString('hex'),key.toString('base64'),key.toString('base64url')]
      .includes(env.MCP_AUTH_TOKEN)){
    throw new Error('OAUTH_REFRESH_INTEGRITY_KEY_UNAVAILABLE');
  }
  return key;
}

type KeyFailure = 'MISSING' | 'UNREADABLE' | 'SYMLINK' | 'TYPE' | 'SIZE' | 'MODE' | 'MATERIAL' | 'IO';

class RefreshKeyError extends Error {
  constructor(readonly category: KeyFailure) {
    super('OAUTH_REFRESH_INTEGRITY_KEY_UNAVAILABLE');
  }
}

// Only closed, non-secret categories may reach the server startup log.
export function refreshStartupFailure(error: unknown): string {
  return error instanceof RefreshKeyError ? error.category : 'SERVICE_INIT';
}

/** Bounded local secret read; no raw token or secret is placed in the grant store. */
export function loadOAuthRefreshIntegrityKey(
  filePath=DEFAULT_OAUTH_REFRESH_INTEGRITY_KEY_PATH
):Buffer{
  let fd:number|undefined;
  try{
    fd=openSync(filePath,constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK);
    const info=fstatSync(fd);
    if (!info.isFile()) throw new RefreshKeyError('TYPE');
    if (info.size !== INTEGRITY_KEY_BYTES) throw new RefreshKeyError('SIZE');
    if (![0o400,0o600].includes(info.mode & 0o777)) throw new RefreshKeyError('MODE');
    const key=Buffer.alloc(INTEGRITY_KEY_BYTES);
    let offset=0;
    while(offset<key.length){
      const count=readSync(fd,key,offset,key.length-offset,offset);
      if(count===0)throw new Error('OAUTH_REFRESH_INTEGRITY_KEY_UNAVAILABLE');
      offset+=count;
    }
    if(readSync(fd,Buffer.alloc(1),0,1,INTEGRITY_KEY_BYTES)!==0)
      throw new Error('OAUTH_REFRESH_INTEGRITY_KEY_UNAVAILABLE');
    try { return independentIntegrityKey(key); }
    catch { throw new RefreshKeyError('MATERIAL'); }
  } catch (error) {
    if (error instanceof RefreshKeyError) throw error;
    const code = (error as NodeJS.ErrnoException | null)?.code;
    if (code === 'ENOENT') throw new RefreshKeyError('MISSING');
    if (code === 'EACCES' || code === 'EPERM') throw new RefreshKeyError('UNREADABLE');
    if (code === 'ELOOP') throw new RefreshKeyError('SYMLINK');
    throw new RefreshKeyError('IO');
  }finally{
    if(fd!==undefined)closeSync(fd);
  }
}

function integrityTag(payload:string,key:Buffer):string{
  return createHmac('sha256',key).update('wealthtech-mcp-refresh-integrity:v2\n')
    .update(payload).digest('base64url');
}

function makeRefreshToken(
  familyId: string,
  generation: number,
  bytes: (size: number) => Buffer,
  key:Buffer
): string {
  const payload=`mcp_rt2.${familyId}.${generation}.${bytes(32).toString('base64url')}`;
  return payload+'.'+integrityTag(payload,key);
}

function parseRefreshToken(token: string,key:Buffer): {
  familyId: string;
  generation: number;
} {
  const match=/^(mcp_rt2\.([0-9a-f-]{36})\.(0|[1-9][0-9]{0,15})\.[A-Za-z0-9_-]{43})\.([A-Za-z0-9_-]{43})$/.exec(token);
  if(!match)throw new Error('OAUTH_REFRESH_TOKEN_INVALID');
  const actual=Buffer.from(match[4]!,'ascii');
  const expected=Buffer.from(integrityTag(match[1]!,key),'ascii');
  if(actual.length!==expected.length||!timingSafeEqual(actual,expected))
    throw new Error('OAUTH_REFRESH_TOKEN_INVALID');
  const generation=Number(match[3]);
  if(!Number.isSafeInteger(generation)||generation<0)
    throw new Error('OAUTH_REFRESH_TOKEN_INVALID');
  return {familyId:match[2]!,generation};
}

function boundedIdleExpiry(at: Date, idleTtlSeconds: number, absoluteExpiresAt: string): string {
  const idleMs = at.getTime() + idleTtlSeconds * 1_000;
  const absoluteMs = Date.parse(absoluteExpiresAt);
  return new Date(Math.min(idleMs, absoluteMs)).toISOString();
}

export function createOAuthRefreshGrantService(
  options: OAuthRefreshGrantServiceOptions
): OAuthRefreshGrantService {
  if (
    !Number.isSafeInteger(options.idleTtlSeconds)
    || !Number.isSafeInteger(options.absoluteTtlSeconds)
    || options.idleTtlSeconds <= 0
    || options.absoluteTtlSeconds <= 0
    || options.idleTtlSeconds > options.absoluteTtlSeconds
  ) {
    throw new Error('OAUTH_REFRESH_TTL_INVALID');
  }

  const now = options.now ?? (() => new Date());
  const uuid = options.randomUUID ?? randomUUID;
  const bytes = options.randomBytes ?? randomBytes;
  const key=options.integrityKey === undefined
    ?loadOAuthRefreshIntegrityKey():independentIntegrityKey(options.integrityKey);
  const store = createAtomicJsonStore({
    filePath: options.storePath,
    schema: OAuthRefreshGrantStoreDocumentSchema,
    empty: createEmptyOAuthRefreshGrantStoreDocument,
    interprocessLock: true,
    durableWrites: true,
    lockTimeoutMs: options.lockTimeoutMs
  });

  return {
    async issue(input) {
      const at = now();
      const grantId = input.grantId ?? uuid();
      const familyId = uuid();
      const scopes = uniqueScopes(input.scopes);
      const absoluteExpiresAt = new Date(
        at.getTime() + options.absoluteTtlSeconds * 1_000
      ).toISOString();
      const refreshToken = makeRefreshToken(familyId, 0, bytes,key);
      const record = OAuthRefreshGrantRecordSchema.parse({
        schemaVersion: 1,
        grantId,
        familyId,
        subject: input.subject,
        clientId: input.clientId,
        resource: input.resource,
        scopes,
        oauthAttemptRef: input.oauthAttemptRef,
        currentGeneration: 0,
        currentTokenHash: hashToken(refreshToken),
        createdAt: at.toISOString(),
        lastUsedAt: at.toISOString(),
        idleExpiresAt: boundedIdleExpiry(at, options.idleTtlSeconds, absoluteExpiresAt),
        absoluteExpiresAt,
        revokedAt: null,
        revokeReason: null
      });

      await store.update((document) => {
        const retained = document.grants.filter(
          (grant) => Date.parse(grant.absoluteExpiresAt) > at.getTime()
        );
        if (retained.length >= MAX_OAUTH_REFRESH_GRANTS) {
          throw new Error('OAUTH_REFRESH_STORE_CAPACITY_EXCEEDED');
        }
        return {
          ...document,
          storeRevision: document.storeRevision + 1,
          grants: [...retained, record]
        };
      });

      return {
        grantId,
        refreshToken,
        oauthAttemptRef: record.oauthAttemptRef,
        scopes: [...record.scopes],
        absoluteExpiresAt
      };
    },

    async rotate(input) {
      // Authenticate the entire token before ever consulting or mutating its family.
      const parsed = parseRefreshToken(input.refreshToken,key);
      const at = now();
      let rotated: Awaited<ReturnType<OAuthRefreshGrantService['rotate']>> | null = null;
      let deferredError: Error | null = null;

      await store.update((document) => {
        const index = document.grants.findIndex((grant) => grant.familyId === parsed.familyId);
        if (index < 0) throw new Error('OAUTH_REFRESH_GRANT_NOT_FOUND');
        const current = document.grants[index]!;

        if (current.revokedAt !== null) {
          throw new Error('OAUTH_REFRESH_GRANT_REVOKED');
        }
        if (input.clientId !== undefined && input.clientId !== current.clientId) {
          throw new Error('OAUTH_REFRESH_CLIENT_MISMATCH');
        }
        if (input.resource !== undefined && input.resource !== current.resource) {
          throw new Error('OAUTH_REFRESH_RESOURCE_MISMATCH');
        }

        const expired = Date.parse(current.absoluteExpiresAt) <= at.getTime()
          || Date.parse(current.idleExpiresAt) <= at.getTime();
        if (expired) {
          const grants = [...document.grants];
          grants[index] = {
            ...current,
            revokedAt: at.toISOString(),
            revokeReason: 'expired'
          };
          deferredError = new Error('OAUTH_REFRESH_GRANT_EXPIRED');
          return {
            ...document,
            storeRevision: document.storeRevision + 1,
            grants
          };
        }

        if (parsed.generation < current.currentGeneration) {
          const grants = [...document.grants];
          grants[index] = {
            ...current,
            revokedAt: at.toISOString(),
            revokeReason: 'replay_detected'
          };
          deferredError = new Error('OAUTH_REFRESH_TOKEN_REPLAY');
          return {
            ...document,
            storeRevision: document.storeRevision + 1,
            grants
          };
        }

        if (
          parsed.generation !== current.currentGeneration
          || !hashMatches(input.refreshToken, current.currentTokenHash)
        ) {
          throw new Error('OAUTH_REFRESH_TOKEN_INVALID');
        }

        const generation = current.currentGeneration + 1;
        const refreshToken = makeRefreshToken(current.familyId, generation, bytes,key);
        const next: OAuthRefreshGrantRecord = {
          ...current,
          currentGeneration: generation,
          currentTokenHash: hashToken(refreshToken),
          lastUsedAt: at.toISOString(),
          idleExpiresAt: boundedIdleExpiry(
            at,
            options.idleTtlSeconds,
            current.absoluteExpiresAt
          )
        };
        const grants = [...document.grants];
        grants[index] = next;
        rotated = {
          grantId: current.grantId,
          refreshToken,
          subject: current.subject,
          clientId: current.clientId,
          resource: current.resource,
          scopes: [...current.scopes],
          oauthAttemptRef: current.oauthAttemptRef,
          absoluteExpiresAt: current.absoluteExpiresAt
        };
        return {
          ...document,
          storeRevision: document.storeRevision + 1,
          grants
        };
      });

      if (deferredError) throw deferredError;
      if (!rotated) throw new Error('OAUTH_REFRESH_ROTATION_FAILED');
      return rotated;
    }
  };
}

let sharedService: OAuthRefreshGrantService | null = null;

export function getDefaultOAuthRefreshGrantService(): OAuthRefreshGrantService {
  sharedService ??= createOAuthRefreshGrantService({
    storePath: DEFAULT_OAUTH_REFRESH_GRANT_STORE_PATH,
    idleTtlSeconds: env.MCP_OAUTH_REFRESH_IDLE_TTL_SECONDS,
    absoluteTtlSeconds: env.MCP_OAUTH_REFRESH_MAX_TTL_SECONDS
  });
  return sharedService;
}
