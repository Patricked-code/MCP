export type RetentionClass = 'LIVE_CRITICAL' | 'RECOVERY_POINT' | 'LEGAL_HOLD' | 'STANDARD' | 'EPHEMERAL';

export type RetentionBinding = {
  resourcePath: string;
  retentionClass: RetentionClass;
  retentionDays: number | null;
  recoveryPointRef: string | null;
  chainDependencies: string[];
  legalHoldRef: string | null;
  lastRecoverableCopy: string | null;
  deletable: boolean;
  reason: string;
  evaluatedAt: string;
};

export type RetentionPolicySummary = {
  observedAt: string;
  totalBindings: number;
  byClass: Record<RetentionClass, number>;
  undeletableCount: number;
  legalHoldCount: number;
  recoveryPointCount: number;
  oldestRetentionDays: number | null;
};

const LIVE_CRITICAL_PATTERNS = [
  /PRODUCTION_STATE\.json/,
  /program-backlog-convergence\.json/,
  /\.env$/,
  /secrets?\./i,
  /\.key$/i,
  /\.pem$/i
];

const RECOVERY_POINT_PATTERNS = [
  /docs\/audits\//,
  /canonical-memory\//,
  /CHANGELOG\.md$/,
  /DECISIONS_LOG\.md$/,
  /SUIVI\.md$/
];

const LEGAL_HOLD_PATTERNS = [
  /docs\/governance\//,
  /\.mcp\//
];

const EPHEMERAL_PATTERNS = [
  /node_modules\//,
  /dist\//,
  /\.tsbuildinfo$/,
  /\.log$/,
  /tmp\//
];

export function evaluateRetention(
  resourcePath: string,
  chainDeps: string[] = [],
  legalHoldRef: string | null = null
): RetentionBinding {
  const now = new Date().toISOString();

  if (LIVE_CRITICAL_PATTERNS.some(p => p.test(resourcePath))) {
    return {
      resourcePath,
      retentionClass: 'LIVE_CRITICAL',
      retentionDays: null,
      recoveryPointRef: null,
      chainDependencies: chainDeps,
      legalHoldRef,
      lastRecoverableCopy: 'git HEAD',
      deletable: false,
      reason: 'Live critical resource — never deleted without explicit governance override',
      evaluatedAt: now
    };
  }

  if (legalHoldRef || LEGAL_HOLD_PATTERNS.some(p => p.test(resourcePath))) {
    return {
      resourcePath,
      retentionClass: 'LEGAL_HOLD',
      retentionDays: null,
      recoveryPointRef: null,
      chainDependencies: chainDeps,
      legalHoldRef: legalHoldRef ?? 'governance-policy',
      lastRecoverableCopy: 'git HEAD',
      deletable: false,
      reason: 'Under legal or governance hold',
      evaluatedAt: now
    };
  }

  if (RECOVERY_POINT_PATTERNS.some(p => p.test(resourcePath))) {
    return {
      resourcePath,
      retentionClass: 'RECOVERY_POINT',
      retentionDays: 365,
      recoveryPointRef: 'latest-audit',
      chainDependencies: chainDeps,
      legalHoldRef: null,
      lastRecoverableCopy: 'git HEAD',
      deletable: false,
      reason: 'Recovery point — retained for continuity and audit trail',
      evaluatedAt: now
    };
  }

  if (EPHEMERAL_PATTERNS.some(p => p.test(resourcePath))) {
    return {
      resourcePath,
      retentionClass: 'EPHEMERAL',
      retentionDays: 0,
      recoveryPointRef: null,
      chainDependencies: [],
      legalHoldRef: null,
      lastRecoverableCopy: 'npm install / npm run build',
      deletable: true,
      reason: 'Ephemeral build artifact — reconstructible on demand',
      evaluatedAt: now
    };
  }

  return {
    resourcePath,
    retentionClass: 'STANDARD',
    retentionDays: 90,
    recoveryPointRef: null,
    chainDependencies: chainDeps,
    legalHoldRef: null,
    lastRecoverableCopy: 'git HEAD',
    deletable: chainDeps.length === 0,
    reason: 'Standard retention — deletable if no chain dependencies',
    evaluatedAt: now
  };
}

export function summarizeRetentionPolicy(bindings: RetentionBinding[]): RetentionPolicySummary {
  const byClass: Record<RetentionClass, number> = {
    LIVE_CRITICAL: 0, RECOVERY_POINT: 0, LEGAL_HOLD: 0, STANDARD: 0, EPHEMERAL: 0
  };
  let undeletable = 0;
  let legalHold = 0;
  let recoveryPoint = 0;
  let oldest: number | null = null;

  for (const b of bindings) {
    byClass[b.retentionClass]++;
    if (!b.deletable) undeletable++;
    if (b.legalHoldRef) legalHold++;
    if (b.recoveryPointRef) recoveryPoint++;
    if (b.retentionDays !== null) {
      if (oldest === null || b.retentionDays > oldest) oldest = b.retentionDays;
    }
  }

  return {
    observedAt: new Date().toISOString(),
    totalBindings: bindings.length,
    byClass,
    undeletableCount: undeletable,
    legalHoldCount: legalHold,
    recoveryPointCount: recoveryPoint,
    oldestRetentionDays: oldest
  };
}
