import { createHash } from 'node:crypto';
import { validateMaintenanceScriptRevision, type MaintenanceScriptCandidate } from './scriptRevision.js';
import { checkBashSyntax } from './scriptValidation.js';
import type { GithubRead } from '../provisioning/revisionAdmission.js';
import { z } from 'zod';

const sha40 = /^[a-f0-9]{40}$/;
const sha256Re = /^[a-f0-9]{64}$/;
const safePath = /^scripts\/[A-Za-z0-9_-][A-Za-z0-9._/-]{0,180}\.sh$/;
const safeSegment = /^[A-Za-z0-9_-][A-Za-z0-9._-]{0,99}$/;

export const ScriptArgumentSchema = z.object({
  name: z.string().min(1).max(60).regex(/^[A-Z][A-Z0-9_]{0,59}$/),
  type: z.enum(['string', 'integer', 'boolean', 'path']),
  required: z.boolean(),
  description: z.string().max(200),
  validation: z.string().max(200).optional()
}).strict();

export type ScriptArgument = z.infer<typeof ScriptArgumentSchema>;

export const ScriptCandidateEntrySchema = z.object({
  id: z.string().min(1).max(80).regex(/^[A-Za-z0-9_-]+$/),
  revision: z.string().regex(sha40),
  sourcePath: z.string().regex(safePath).refine(p => p.split('/').every(x => safeSegment.test(x))),
  sha256: z.string().regex(sha256Re),
  bytes: z.number().int().min(1).max(256 * 1024),
  operation: z.string().min(1).max(40),
  arguments: z.array(ScriptArgumentSchema).max(20),
  syntaxVerified: z.boolean(),
  sourceVerified: z.boolean(),
  catalogedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/),
  immutable: z.literal(true),
  effectAuthorized: z.literal(false),
  executionAuthorized: z.literal(false)
}).strict();

export type ScriptCandidateEntry = z.infer<typeof ScriptCandidateEntrySchema>;

export const ScriptCatalogSchema = z.object({
  schemaVersion: z.literal(1),
  entries: z.array(ScriptCandidateEntrySchema).max(50),
  catalogDigest: z.string().regex(sha256Re)
}).strict();

export type ScriptCatalog = z.infer<typeof ScriptCatalogSchema>;

export type CatalogResult =
  | { ok: true; entry: ScriptCandidateEntry; catalog: ScriptCatalog }
  | { ok: false; reason: string };

function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (value === null || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => [k, canonical(v)]));
}

/** Covers every field: arguments and verification flags are part of what is admitted. */
export function computeCatalogDigest(entries: readonly ScriptCandidateEntry[]): string {
  return createHash('sha256').update(JSON.stringify(canonical(entries))).digest('hex');
}

export function validateScriptArguments(
  args: readonly ScriptArgument[]
): { valid: true } | { valid: false; reason: string } {
  const names = new Set<string>();
  for (const arg of args) {
    if (names.has(arg.name)) return { valid: false, reason: `DUPLICATE_ARGUMENT: ${arg.name}` };
    names.add(arg.name);
  }
  return { valid: true };
}

export function createScriptCandidateEntry(
  id: string,
  candidate: MaintenanceScriptCandidate,
  operation: string,
  args: ScriptArgument[],
  bytes: number,
  syntaxVerified: boolean,
  sourceVerified: boolean,
  now: () => number = Date.now
): CatalogResult {
  if (!id || typeof id !== 'string' || id.length > 80 || !/^[A-Za-z0-9_-]+$/.test(id))
    return { ok: false, reason: 'INVALID_CANDIDATE_ID' };
  if (!candidate.sourcePath.startsWith('scripts/') || !candidate.sourcePath.endsWith('.sh'))
    return { ok: false, reason: 'INVALID_SOURCE_PATH' };
  if (!candidate.sourcePath.split('/').every(s => safeSegment.test(s)))
    return { ok: false, reason: 'INVALID_SOURCE_PATH' };
  if (!sha40.test(candidate.revision)) return { ok: false, reason: 'INVALID_REVISION' };
  if (!sha256Re.test(candidate.sha256)) return { ok: false, reason: 'INVALID_DIGEST' };
  const argCheck = validateScriptArguments(args);
  if (!argCheck.valid) return { ok: false, reason: argCheck.reason };

  const entry: ScriptCandidateEntry = {
    id,
    revision: candidate.revision,
    sourcePath: candidate.sourcePath,
    sha256: candidate.sha256,
    bytes,
    operation,
    arguments: args,
    syntaxVerified,
    sourceVerified,
    catalogedAt: new Date(now()).toISOString(),
    immutable: true,
    effectAuthorized: false,
    executionAuthorized: false
  };

  const parsed = ScriptCandidateEntrySchema.safeParse(entry);
  if (!parsed.success) return { ok: false, reason: 'ENTRY_VALIDATION_FAILED' };

  const catalog: ScriptCatalog = {
    schemaVersion: 1,
    entries: [parsed.data],
    catalogDigest: computeCatalogDigest([parsed.data])
  };
  return { ok: true, entry: parsed.data, catalog };
}

export function addToCatalog(
  existing: ScriptCatalog,
  entry: ScriptCandidateEntry
): CatalogResult {
  const digest = computeCatalogDigest(existing.entries);
  if (digest !== existing.catalogDigest) return { ok: false, reason: 'CATALOG_DIGEST_MISMATCH' };
  if (existing.entries.some(e => e.id === entry.id))
    return { ok: false, reason: 'DUPLICATE_CANDIDATE_ID' };
  if (existing.entries.some(e => e.revision === entry.revision && e.sourcePath === entry.sourcePath))
    return { ok: false, reason: 'DUPLICATE_REVISION_PATH' };
  if (existing.entries.length >= 50)
    return { ok: false, reason: 'CATALOG_FULL' };

  const entries = [...existing.entries, entry];
  const catalog: ScriptCatalog = {
    schemaVersion: 1,
    entries,
    catalogDigest: computeCatalogDigest(entries)
  };
  return { ok: true, entry, catalog };
}

export function lookupCandidate(
  catalog: ScriptCatalog,
  id: string
): ScriptCandidateEntry | null {
  return catalog.entries.find(e => e.id === id) ?? null;
}

export function validateCatalog(raw: unknown): { valid: true; catalog: ScriptCatalog } | { valid: false; reason: string } {
  const parsed = ScriptCatalogSchema.safeParse(raw);
  if (!parsed.success) return { valid: false, reason: 'CATALOG_SCHEMA_INVALID' };
  const digest = computeCatalogDigest(parsed.data.entries);
  if (digest !== parsed.data.catalogDigest) return { valid: false, reason: 'CATALOG_DIGEST_MISMATCH' };
  const ids = new Set<string>();
  const sources = new Set<string>();
  for (const e of parsed.data.entries) {
    if (ids.has(e.id)) return { valid: false, reason: `DUPLICATE_ID: ${e.id}` };
    ids.add(e.id);
    const source = `${e.revision}:${e.sourcePath}`;
    if (sources.has(source)) return { valid: false, reason: `DUPLICATE_REVISION_PATH: ${e.id}` };
    sources.add(source);
    const argCheck = validateScriptArguments(e.arguments);
    if (!argCheck.valid) return argCheck;
    if (e.effectAuthorized !== false || e.executionAuthorized !== false)
      return { valid: false, reason: 'AUTHORIZATION_INVARIANT_VIOLATED' };
  }
  return { valid: true, catalog: parsed.data };
}

/** Catalogs a script only after the existing revision admission and Bash parser accept it.
 * Size and verification flags come from that check, never from the caller. */
export async function catalogVerifiedScript(
  id: string,
  candidate: MaintenanceScriptCandidate,
  operation: string,
  args: ScriptArgument[],
  read: GithubRead,
  syntax: (bytes: Buffer) => Promise<boolean> = checkBashSyntax,
  now: () => number = Date.now
): Promise<CatalogResult> {
  const checked = await validateMaintenanceScriptRevision(candidate, read, syntax);
  if (checked.status !== 'SOURCE_VERIFIED') return { ok: false, reason: checked.reason };
  return createScriptCandidateEntry(id, checked, operation, args, checked.bytes, true, true, now);
}

export type ScriptArgumentValue = string | number | boolean;
export type ScriptArgumentBinding =
  | { ok: true; values: Record<string, ScriptArgumentValue>; executionAuthorized: false }
  | { ok: false; reason: string };

const plainText = (value: unknown): value is string =>
  typeof value === 'string' && value.length >= 1 && value.length <= 1000 && !/[\u0000-\u001f\u007f]/.test(value);
const matchesType: Record<ScriptArgument['type'], (value: unknown) => boolean> = {
  string: plainText,
  integer: value => Number.isSafeInteger(value),
  boolean: value => typeof value === 'boolean',
  path: value => plainText(value) && value.startsWith('/') &&
    value.slice(1).split('/').every(segment => segment !== '' && segment !== '.' && segment !== '..')
};

/** Own, enumerable data properties of an ordinary object; anything else would be silently dropped. */
function plainData(value: unknown): Map<string, unknown> | null {
  if (value === null || typeof value !== 'object') return null;
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) return null;
  const data = new Map<string, unknown>();
  for (const key of Reflect.ownKeys(value)) {
    const property = Object.getOwnPropertyDescriptor(value, key);
    if (typeof key !== 'string' || !property?.enumerable || !('value' in property)) return null;
    data.set(key, property.value);
  }
  return data;
}

/** Checks argument values against the types declared in a verified entry of a revalidated catalog.
 * Nothing is converted, executed or authorized. Refusals never repeat a value
 * or an undeclared name, because either could be private. */
export function bindScriptArguments(catalog: unknown, id: string, values: unknown): ScriptArgumentBinding {
  const checked = validateCatalog(catalog);
  if (!checked.valid) return { ok: false, reason: checked.reason };
  const entry = lookupCandidate(checked.catalog, id);
  if (!entry) return { ok: false, reason: 'CANDIDATE_NOT_FOUND' };
  if (!entry.sourceVerified || !entry.syntaxVerified) return { ok: false, reason: 'CANDIDATE_NOT_VERIFIED' };
  const given = plainData(values);
  if (!given) return { ok: false, reason: 'ARGUMENT_VALUES_INVALID' };
  if ([...given.keys()].some(name => !entry.arguments.some(arg => arg.name === name)))
    return { ok: false, reason: 'UNDECLARED_ARGUMENT' };
  const bound: Record<string, ScriptArgumentValue> = {};
  for (const arg of entry.arguments) {
    // No interpreter exists for this free-text rule yet: refuse rather than ignore it.
    if (arg.validation !== undefined) return { ok: false, reason: `VALIDATION_RULE_NOT_SUPPORTED: ${arg.name}` };
    const value = given.get(arg.name);
    if (value === undefined) {
      if (arg.required) return { ok: false, reason: `MISSING_ARGUMENT: ${arg.name}` };
      continue;
    }
    if (!matchesType[arg.type](value)) return { ok: false, reason: `INVALID_ARGUMENT: ${arg.name}` };
    bound[arg.name] = value as ScriptArgumentValue;
  }
  return { ok: true, values: bound, executionAuthorized: false };
}
