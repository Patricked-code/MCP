/** Read-only engineering projection. Never grants execution, claim, merge or deployment authority. */
export type Identity = { id: string; name: string };
export type Stage = { id: string; fieldCount: number; actionCount: number };
export type Field = { id: string; label: string };
export type Action = { id: string; stage: string; fields: readonly string[]; direct: readonly string[]; support: readonly string[]; targets: readonly string[]; next: readonly string[] };
export type Lot = { lot: string; capabilityIds: readonly string[]; actionIds: readonly string[] };
export type ProductionDefinition = { stages: readonly Stage[]; fields: readonly Field[]; actions: readonly Action[]; producers: readonly Identity[]; targets: readonly Identity[]; lots: readonly Lot[] };
export type ExpectedCounts = { stages: number; fields: number; actions: number; producers: number; targets: number; lots: number; native: number; candidates: number };
const unique = (values: readonly string[]) => new Set(values).size === values.length;
const identityValid = (index: readonly Identity[]) => unique(index.map(x => x.id)) && unique(index.map(x => x.name)) && index.every(x => /^MCP-(NATIVE|CAP)-\d{4}$/.test(x.id) && x.name.length > 0);
const groupById = <T extends { id: string }>(items: readonly T[]) => new Map(items.map(item => [item.id, item]));

export function validateDefinition(d: ProductionDefinition, index: readonly Identity[], expected: ExpectedCounts): string[] {
  const errors = new Set<string>();
  const check = (condition: boolean, code: string) => { if (!condition) errors.add(code); };
  const actual = { stages: d.stages.length, fields: d.fields.length, actions: d.actions.length, producers: d.producers.length, targets: d.targets.length, lots: d.lots.length, native: index.filter(x => x.id.startsWith('MCP-NATIVE-')).length, candidates: index.filter(x => x.id.startsWith('MCP-CAP-')).length };
  for (const key of Object.keys(actual) as (keyof ExpectedCounts)[]) check(actual[key] === expected[key], `COUNT_MISMATCH_${key}`);
  check(identityValid(index), 'INVALID_INDEX_IDENTITY');
  const identities = groupById(index), fields = groupById(d.fields), stages = groupById(d.stages), actions = groupById(d.actions), producers = groupById(d.producers), targets = groupById(d.targets);
  for (const [label, items] of [['STAGE', d.stages], ['FIELD', d.fields], ['ACTION', d.actions], ['PRODUCER', d.producers], ['TARGET', d.targets]] as const) check(unique(items.map(x => x.id)), `DUPLICATE_${label}`);
  check(unique(d.lots.map(x => x.lot)), 'DUPLICATE_LOT');
  for (const p of [...d.producers, ...d.targets]) check(identities.get(p.id)?.name === p.name, 'PRODUCER_IDENTITY_MISMATCH');
  for (const t of d.targets) check(t.id.startsWith('MCP-CAP-') && !producers.has(t.id), 'INVALID_TARGET_ROLE');
  const covered = new Set<string>();
  for (const f of d.fields) check(/^\d{2}\.\d{2}$/.test(f.id) && stages.has(f.id.slice(0, 2)) && f.label.trim().length > 0, 'INVALID_FIELD');
  for (const s of d.stages) {
    check(/^\d{2}$/.test(s.id), 'INVALID_STAGE');
    check(d.fields.filter(f => f.id.startsWith(s.id + '.')).length === s.fieldCount, 'STAGE_FIELD_COUNT_MISMATCH');
    check(d.actions.filter(a => a.stage === s.id).length === s.actionCount, 'STAGE_ACTION_COUNT_MISMATCH');
  }
  for (const a of d.actions) {
    check(stages.has(a.stage) && a.id.startsWith('ACT-' + a.stage + '-'), 'INVALID_ACTION_STAGE');
    for (const id of a.fields) { check(fields.has(id), 'UNKNOWN_ACTION_FIELD'); check(id.startsWith(a.stage + '.'), 'CROSS_STAGE_OUTPUT_FIELD'); if (fields.has(id)) covered.add(id); }
    for (const id of a.direct) check(producers.has(id), 'UNKNOWN_DIRECT_PRODUCER');
    for (const id of a.support) check(producers.has(id), 'UNKNOWN_SUPPORT_PRODUCER');
    for (const id of a.targets) check(targets.has(id), 'UNKNOWN_TARGET');
    check(unique(a.fields) && unique([...a.direct, ...a.support, ...a.targets]), 'DUPLICATE_ACTION_LINK');
    for (const n of a.next) check(stages.has(n) || n === 'maintenance', 'UNKNOWN_CONSUMING_STAGE');
  }
  for (const id of fields.keys()) check(covered.has(id), 'UNCOVERED_FIELD');
  const assigned = new Set<string>();
  for (const l of d.lots) {
    for (const id of l.capabilityIds) { check(identities.has(id) && id.startsWith('MCP-CAP-'), 'INVALID_LOT_CAPABILITY'); check(!assigned.has(id), 'DUPLICATE_LOT_ASSIGNMENT'); assigned.add(id); }
    for (const id of l.actionIds) check(actions.has(id), 'UNKNOWN_LOT_ACTION');
    check(unique(l.actionIds), 'DUPLICATE_LOT_ACTION');
  }
  for (const e of index) if (e.id.startsWith('MCP-CAP-')) check(assigned.has(e.id), 'UNASSIGNED_CANDIDATE');
  return [...errors].sort();
}

/** Observed names only; never infers code absence or functional certification. */
export function projectCapability(d: ProductionDefinition, index: readonly Identity[], id: string, observedNames: readonly string[]) {
  if (!identityValid(index)) return null;
  const capability = index.find(x => x.id === id);
  if (!capability) return null;
  const lots = d.lots.filter(l => l.capabilityIds.includes(id));
  return { capability: { ...capability }, lots: lots.map(l => l.lot), relatedActionIds: [...new Set(lots.flatMap(l => l.actionIds))], stages: d.stages.map(s => ({ ...s, fields: d.fields.filter(f => f.id.startsWith(s.id + '.')).map(f => ({ ...f })), actionIds: d.actions.filter(a => a.stage === s.id).map(a => a.id), executionState: 'UNVERIFIED' as const })), registration: observedNames.includes(capability.name) ? 'OBSERVED_EXACT_NAME' as const : 'NOT_OBSERVED_EXACT_NAME' as const, certification: 'UNVERIFIED' as const, executionAuthorized: false as const };
}

/** Availability in the supplied observation, not callability, task readiness or permission. */
export function projectActionAvailability(d: ProductionDefinition, index: readonly Identity[], actionId: string, observedNames: readonly string[]) {
  if (!identityValid(index) || !unique(d.actions.map(x => x.id))) return null;
  const a = d.actions.find(x => x.id === actionId);
  if (!a) return null;
  const byId = groupById(index), observed = new Set(observedNames);
  const ids = [...a.direct, ...a.support, ...a.targets];
  if (!unique(ids) || ids.some(id => !byId.has(id))) return null;
  const resolve = (refs: readonly string[]) => refs.map(id => { const name = byId.get(id)!.name; return { id, name, registered: observed.has(name) }; });
  return { actionId, direct: resolve(a.direct), support: resolve(a.support), targets: resolve(a.targets), readiness: 'NOT_EVALUATED' as const, executionAuthorized: false as const, invocationAttested: false as const };
}
