import { z } from 'zod';

export const ResourceClassSchema = z.enum([
  'LIVE',
  'RECONSTRUCTIBLE',
  'HISTORICAL',
  'PROTECTED',
  'UNKNOWN'
]);
export type ResourceClass = z.infer<typeof ResourceClassSchema>;

export const ResourceEntrySchema = z.object({
  id: z.string(),
  name: z.string(),
  classification: ResourceClassSchema,
  owner: z.string().optional(),
  scope: z.string(),
  dependsOn: z.array(z.string()).default([]),
  dependedBy: z.array(z.string()).default([]),
  reconstructionPath: z.string().optional(),
  protectionLevel: z.string().optional(),
  observedAt: z.string().optional()
}).strict();
export type ResourceEntry = z.infer<typeof ResourceEntrySchema>;

export const ResourceRegistrySchema = z.object({
  version: z.number(),
  generatedAt: z.string(),
  resources: z.array(ResourceEntrySchema)
}).strict();
export type ResourceRegistry = z.infer<typeof ResourceRegistrySchema>;

export function classifyResource(hints: {
  persistent: boolean;
  canReconstruct: boolean;
  hasBackup: boolean;
  isSecret: boolean;
  isHistorical: boolean;
}): ResourceClass {
  if (hints.isSecret) return 'PROTECTED';
  if (hints.isHistorical) return 'HISTORICAL';
  if (hints.persistent && !hints.canReconstruct) return 'LIVE';
  if (hints.canReconstruct) return 'RECONSTRUCTIBLE';
  return 'UNKNOWN';
}

export function buildDependencyGraph(resources: ResourceEntry[]): Map<string, Set<string>> {
  const graph = new Map<string, Set<string>>();
  for (const r of resources) {
    if (!graph.has(r.id)) graph.set(r.id, new Set());
    for (const dep of r.dependsOn) {
      graph.get(r.id)!.add(dep);
    }
  }
  return graph;
}

export function findCriticalPath(resources: ResourceEntry[]): ResourceEntry[] {
  const liveOrProtected = resources.filter(r => r.classification === 'LIVE' || r.classification === 'PROTECTED');
  const graph = buildDependencyGraph(resources);
  const idSet = new Set(resources.map(r => r.id));
  const critical: ResourceEntry[] = [];
  for (const r of liveOrProtected) {
    const deps = graph.get(r.id) ?? new Set();
    const hasUnresolvableDep = [...deps].some(d => {
      const dep = resources.find(x => x.id === d);
      return dep && (dep.classification === 'LIVE' || dep.classification === 'PROTECTED');
    });
    if (hasUnresolvableDep || r.classification === 'PROTECTED') {
      critical.push(r);
    }
  }
  return critical;
}

export function validateRegistry(registry: ResourceRegistry): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const ids = new Set(registry.resources.map(r => r.id));
  for (const r of registry.resources) {
    for (const dep of r.dependsOn) {
      if (!ids.has(dep)) {
        errors.push(`${r.id} depends on unknown resource ${dep}`);
      }
    }
    if (r.classification === 'UNKNOWN' && !r.observedAt) {
      errors.push(`${r.id} classified as UNKNOWN without observedAt`);
    }
  }
  return { valid: errors.length === 0, errors };
}
