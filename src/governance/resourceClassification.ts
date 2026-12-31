export type ResourceClass =
  | 'LIVE'
  | 'RECONSTRUCTIBLE'
  | 'HISTORICAL'
  | 'PROTECTED'
  | 'UNKNOWN';

export type ResourceOwnership = 'SYSTEM' | 'USER' | 'AGENT' | 'SHARED' | 'UNKNOWN';

export type ClassifiedResource = {
  path: string;
  resourceClass: ResourceClass;
  ownership: ResourceOwnership;
  sizeBytes: number | null;
  dependencies: string[];
  deletable: boolean;
  reconstructionSource: string | null;
  protectionReason: string | null;
  classifiedAt: string;
};

export type ResourceClassificationSummary = {
  observedAt: string;
  totalResources: number;
  byClass: Record<ResourceClass, number>;
  byOwnership: Record<ResourceOwnership, number>;
  deletableCount: number;
  protectedCount: number;
  unknownCount: number;
  totalSizeBytes: number;
};

const PROTECTED_PATTERNS = [
  /\.env$/i,
  /secrets?\./i,
  /credentials/i,
  /\.key$/i,
  /\.pem$/i,
  /id_rsa/i,
  /PRODUCTION_STATE\.json/,
  /program-backlog-convergence\.json/
];

const RECONSTRUCTIBLE_PATTERNS = [
  /node_modules\//,
  /dist\//,
  /\.tsbuildinfo$/,
  /package-lock\.json$/
];

const HISTORICAL_PATTERNS = [
  /docs\/audits\//,
  /docs\/history\//,
  /canonical-memory\//,
  /CHANGELOG\.md$/,
  /DECISIONS_LOG\.md$/
];

export function classifyResource(
  path: string,
  sizeBytes: number | null,
  isGitTracked: boolean
): ClassifiedResource {
  const now = new Date().toISOString();

  if (PROTECTED_PATTERNS.some(p => p.test(path))) {
    return {
      path,
      resourceClass: 'PROTECTED',
      ownership: 'SYSTEM',
      sizeBytes,
      dependencies: [],
      deletable: false,
      reconstructionSource: null,
      protectionReason: 'Matches protected pattern',
      classifiedAt: now
    };
  }

  if (RECONSTRUCTIBLE_PATTERNS.some(p => p.test(path))) {
    return {
      path,
      resourceClass: 'RECONSTRUCTIBLE',
      ownership: 'SYSTEM',
      sizeBytes,
      dependencies: [],
      deletable: true,
      reconstructionSource: path.includes('node_modules') ? 'npm install' : 'npm run build',
      protectionReason: null,
      classifiedAt: now
    };
  }

  if (HISTORICAL_PATTERNS.some(p => p.test(path))) {
    return {
      path,
      resourceClass: 'HISTORICAL',
      ownership: 'SYSTEM',
      sizeBytes,
      dependencies: [],
      deletable: false,
      reconstructionSource: null,
      protectionReason: 'Historical record',
      classifiedAt: now
    };
  }

  if (isGitTracked) {
    return {
      path,
      resourceClass: 'LIVE',
      ownership: 'SYSTEM',
      sizeBytes,
      dependencies: [],
      deletable: false,
      reconstructionSource: 'git checkout',
      protectionReason: null,
      classifiedAt: now
    };
  }

  return {
    path,
    resourceClass: 'UNKNOWN',
    ownership: 'UNKNOWN',
    sizeBytes,
    dependencies: [],
    deletable: false,
    reconstructionSource: null,
    protectionReason: 'Unclassified resource',
    classifiedAt: now
  };
}

export function summarizeClassification(
  resources: ClassifiedResource[]
): ResourceClassificationSummary {
  const byClass: Record<ResourceClass, number> = {
    LIVE: 0, RECONSTRUCTIBLE: 0, HISTORICAL: 0, PROTECTED: 0, UNKNOWN: 0
  };
  const byOwnership: Record<ResourceOwnership, number> = {
    SYSTEM: 0, USER: 0, AGENT: 0, SHARED: 0, UNKNOWN: 0
  };

  let totalSize = 0;
  let deletable = 0;
  let protectedCount = 0;

  for (const r of resources) {
    byClass[r.resourceClass]++;
    byOwnership[r.ownership]++;
    totalSize += r.sizeBytes ?? 0;
    if (r.deletable) deletable++;
    if (r.resourceClass === 'PROTECTED') protectedCount++;
  }

  return {
    observedAt: new Date().toISOString(),
    totalResources: resources.length,
    byClass,
    byOwnership,
    deletableCount: deletable,
    protectedCount,
    unknownCount: byClass.UNKNOWN,
    totalSizeBytes: totalSize
  };
}
