import { z } from 'zod';

export type ProvisionedRepository = {
  name: string;
  owner: string;
  visibility: 'private' | 'internal' | 'public';
  provisionedAt: string;
  provisionedBy: string;
  purpose: string;
  governanceProfile: string;
  branchProtection: boolean;
  requiredChecks: string[];
  status: 'ACTIVE' | 'ARCHIVED' | 'PENDING_REVIEW' | 'DECOMMISSIONED';
};

export type ProvisioningRequest = {
  name: string;
  owner: string;
  visibility: 'private' | 'internal' | 'public';
  purpose: string;
  governanceProfile: string;
  requiredChecks?: string[];
  requestedBy: string;
};

export type ProvisioningEvaluation = {
  decision: 'APPROVE' | 'REJECT' | 'NEEDS_REVIEW';
  reasons: string[];
  requiredActions: string[];
  estimatedRisk: 'LOW' | 'MEDIUM' | 'HIGH';
};

const GOVERNANCE_PROFILES = ['standard', 'sensitive', 'experimental', 'infrastructure'] as const;

const NAMING_PATTERNS: Record<string, RegExp> = {
  standard: /^[a-z][a-z0-9-]{2,63}$/,
  sensitive: /^[a-z][a-z0-9-]{2,63}$/,
  experimental: /^exp-[a-z][a-z0-9-]{2,59}$/,
  infrastructure: /^infra-[a-z][a-z0-9-]{2,57}$/,
};

const provisionedRepositories = new Map<string, ProvisionedRepository>();

export function evaluateProvisioningRequest(request: ProvisioningRequest): ProvisioningEvaluation {
  const reasons: string[] = [];
  const requiredActions: string[] = [];
  let risk: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW';

  const pattern = NAMING_PATTERNS[request.governanceProfile];
  if (!pattern) {
    return {
      decision: 'REJECT',
      reasons: [`Unknown governance profile: ${request.governanceProfile}`],
      requiredActions: [],
      estimatedRisk: 'HIGH',
    };
  }

  if (!pattern.test(request.name)) {
    reasons.push(`Name "${request.name}" does not match pattern for profile "${request.governanceProfile}"`);
  }

  if (request.visibility === 'public') {
    risk = 'HIGH';
    requiredActions.push('Security review required for public repositories');
    requiredActions.push('Confirm no secrets or sensitive data will be committed');
  }

  if (request.governanceProfile === 'sensitive') {
    risk = risk === 'LOW' ? 'MEDIUM' : risk;
    requiredActions.push('Data classification review required');
    requiredActions.push('Access control policy must be defined');
  }

  const key = `${request.owner}/${request.name}`;
  if (provisionedRepositories.has(key)) {
    return {
      decision: 'REJECT',
      reasons: ['Repository already provisioned'],
      requiredActions: [],
      estimatedRisk: 'LOW',
    };
  }

  if (reasons.length > 0) {
    return { decision: 'REJECT', reasons, requiredActions, estimatedRisk: risk };
  }

  if (requiredActions.length > 0) {
    return { decision: 'NEEDS_REVIEW', reasons: ['Additional review required'], requiredActions, estimatedRisk: risk };
  }

  return { decision: 'APPROVE', reasons: ['All checks passed'], requiredActions: [], estimatedRisk: risk };
}

export function provisionRepository(request: ProvisioningRequest): ProvisionedRepository {
  const evaluation = evaluateProvisioningRequest(request);
  if (evaluation.decision === 'REJECT') {
    throw new Error(`Provisioning rejected: ${evaluation.reasons.join(', ')}`);
  }

  const repo: ProvisionedRepository = {
    name: request.name,
    owner: request.owner,
    visibility: request.visibility,
    provisionedAt: new Date().toISOString(),
    provisionedBy: request.requestedBy,
    purpose: request.purpose,
    governanceProfile: request.governanceProfile,
    branchProtection: true,
    requiredChecks: request.requiredChecks ?? ['validate'],
    status: evaluation.decision === 'NEEDS_REVIEW' ? 'PENDING_REVIEW' : 'ACTIVE',
  };

  const key = `${request.owner}/${request.name}`;
  provisionedRepositories.set(key, repo);
  return repo;
}

export function getProvisionedRepository(owner: string, name: string): ProvisionedRepository | null {
  return provisionedRepositories.get(`${owner}/${name}`) ?? null;
}

export function listProvisionedRepositories(): ProvisionedRepository[] {
  return Array.from(provisionedRepositories.values());
}

export function decommissionRepository(owner: string, name: string, reason: string): ProvisionedRepository {
  const key = `${owner}/${name}`;
  const repo = provisionedRepositories.get(key);
  if (!repo) throw new Error(`Repository ${key} not found`);
  if (repo.status === 'DECOMMISSIONED') throw new Error(`Repository ${key} already decommissioned`);

  repo.status = 'DECOMMISSIONED';
  provisionedRepositories.set(key, repo);
  return repo;
}

export function getGovernanceProfiles(): readonly string[] {
  return GOVERNANCE_PROFILES;
}

export const repositoryProvisioningInputSchema = z.object({
  name: z.string().min(3).max(64),
  owner: z.string().min(1).max(120),
  visibility: z.enum(['private', 'internal', 'public']),
  purpose: z.string().min(5).max(500),
  governanceProfile: z.enum(['standard', 'sensitive', 'experimental', 'infrastructure']),
  requiredChecks: z.array(z.string()).optional(),
  requestedBy: z.string().min(1),
});
