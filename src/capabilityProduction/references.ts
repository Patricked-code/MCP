import { createHash } from 'node:crypto';

// Resolve bytes already retrieved from the existing repository authority. No fetching or trust promotion here.
type Obj = Record<string, unknown>;
type Sources = { index: Buffer; cartography: Buffer; definition: Buffer };
type BindingReference = { capabilityId: string; name: string; revision: string; definitionRevision: string; definitionSourceRevision: string; profile: 'HTTP'; indexBlob: string; cartographyBlob: string; definitionBlob: string; index: { id: string; name: string }[]; contract: Obj };
type Resolution = { status: 'REFERENCE_MATCH' | 'UNVERIFIED'; reasons: string[]; reference: BindingReference | null; executionAuthorized: false; sourceAuthorityAttested: false };
const obj = (x: unknown): Obj => x !== null && typeof x === 'object' && !Array.isArray(x) ? x as Obj : {};
const str = (x: unknown): x is string => typeof x === 'string';
const sha = (x: unknown): x is string => str(x) && /^[a-f0-9]{40}$/.test(x);
const digest = (x: unknown): x is string => str(x) && /^[a-f0-9]{64}$/.test(x);
const gitBlob = (bytes: Buffer) => createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');
const requiredFields = ['00.01','00.02','00.09','00.17','00.21','00.22','00.23','00.32','00.36'];
const maxBytes = 16 * 1024 * 1024;

export function resolveBindingReference(sources: Sources, expectation: unknown): Resolution {
  const e = obj(expectation);
  const base = { executionAuthorized: false, sourceAuthorityAttested: false } as const;
  const refuse = (reason: string): Resolution => ({ ...base, status: 'UNVERIFIED', reasons: [reason], reference: null });
  if (!sha(e.revision) || !sha(e.definitionRevision) || !sha(e.indexBlob) || !sha(e.cartographyBlob) || !sha(e.definitionBlob) || !str(e.capabilityId) || !/^MCP-(NATIVE|CAP)-\d{4}$/.test(e.capabilityId) || e.profile !== 'HTTP') return refuse('EXPECTATION_INVALID');
  const pairs = [[sources.index, e.indexBlob], [sources.cartography, e.cartographyBlob], [sources.definition, e.definitionBlob]] as const;
  if (pairs.some(([bytes, expected]) => !Buffer.isBuffer(bytes) || bytes.length > maxBytes || gitBlob(bytes) !== expected)) return refuse('SOURCE_BLOB_MISMATCH');
  let i: Obj, c: Obj, d: Obj;
  try { i = obj(JSON.parse(sources.index.toString('utf8'))); c = obj(JSON.parse(sources.cartography.toString('utf8'))); d = obj(JSON.parse(sources.definition.toString('utf8'))); } catch { return refuse('SOURCE_JSON_INVALID'); }
  if (i.schemaVersion !== 1 || !Array.isArray(i.entries)) return refuse('IDENTITY_UNVERIFIED');
  const index = i.entries.map(obj);
  if (index.some(x => !str(x.id) || !/^MCP-(NATIVE|CAP)-\d{4}$/.test(x.id) || !str(x.name) || !x.name) || new Set(index.map(x => x.id)).size !== index.length || new Set(index.map(x => x.name)).size !== index.length) return refuse('IDENTITY_UNVERIFIED');
  const identity = index.find(x => x.id === e.capabilityId);
  if (!identity || !str(identity.name)) return refuse('IDENTITY_UNVERIFIED');
  const counts = obj(d.expectedCounts), fields = Array.isArray(d.fields) ? d.fields.map(obj) : [];
  const fieldIds = new Set(fields.map(f => f.id));
  if (d.schemaVersion !== 1 || !sha(d.sourceRevision) || d.sourceIndexPath !== 'docs/governance/mcp-capability-requirements-index-20261202.json' || counts.native !== index.filter(x => (x.id as string).startsWith('MCP-NATIVE-')).length || counts.candidates !== index.filter(x => (x.id as string).startsWith('MCP-CAP-')).length || fields.length !== fieldIds.size || !requiredFields.every(id => fieldIds.has(id))) return refuse('DEFINITION_UNVERIFIED');
  const tools = Array.isArray(c.tools) ? c.tools.map(obj) : [];
  if (c.schemaVersion !== 2 || c.generatedFrom !== 'runtime-registration' || !Array.isArray(c.tools) || c.registeredToolCount !== tools.length || tools.some(t => !str(t.name) || !t.name || !digest(t.contractDigest)) || new Set(tools.map(t => t.name)).size !== tools.length) return refuse('CARTOGRAPHY_UNVERIFIED');
  const contract = tools.find(t => t.name === identity.name);
  if (!contract) return refuse('REFERENCE_CONTRACT_UNAVAILABLE');
  return { ...base, status: 'REFERENCE_MATCH', reasons: [], reference: { capabilityId: e.capabilityId, name: identity.name, revision: e.revision, definitionRevision: e.definitionRevision, definitionSourceRevision: d.sourceRevision, profile: 'HTTP', indexBlob: e.indexBlob, cartographyBlob: e.cartographyBlob, definitionBlob: e.definitionBlob, index: index.map(x => ({ id: x.id as string, name: x.name as string })), contract } };
}
