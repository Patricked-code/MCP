export type DomainBindingStatus = 'BOUND' | 'UNBOUND' | 'PENDING' | 'CONFLICT' | 'UNKNOWN';

export type DomainBinding = {
  domain: string;
  projectId: string | null;
  status: DomainBindingStatus;
  boundAt: string | null;
  validatedAt: string | null;
  consentRef: string | null;
  authoritySource: string | null;
};

export type DomainBindingRequest = {
  domain: string;
  projectId: string;
  consentRef: string;
  requestedAt: string;
};

export type DomainBindingDecision = {
  domain: string;
  projectId: string;
  action: 'BIND' | 'REJECT' | 'CONFLICT' | 'ALREADY_BOUND';
  reason: string;
  existingBinding: DomainBinding | null;
  decidedAt: string;
};

const domainRegistry = new Map<string, DomainBinding>();

export function getDomainBinding(domain: string): DomainBinding | null {
  return domainRegistry.get(domain) ?? null;
}

export function listDomainBindings(): DomainBinding[] {
  return Array.from(domainRegistry.values());
}

export function evaluateDomainBindingRequest(
  request: DomainBindingRequest,
  existingAuthorities: string[] = []
): DomainBindingDecision {
  const now = new Date().toISOString();
  const existing = domainRegistry.get(request.domain);

  if (existing && existing.status === 'BOUND') {
    if (existing.projectId === request.projectId) {
      return {
        domain: request.domain,
        projectId: request.projectId,
        action: 'ALREADY_BOUND',
        reason: `Domain already bound to project ${request.projectId}`,
        existingBinding: existing,
        decidedAt: now
      };
    }
    return {
      domain: request.domain,
      projectId: request.projectId,
      action: 'CONFLICT',
      reason: `Domain already bound to different project ${existing.projectId}`,
      existingBinding: existing,
      decidedAt: now
    };
  }

  if (!request.consentRef) {
    return {
      domain: request.domain,
      projectId: request.projectId,
      action: 'REJECT',
      reason: 'Consent reference is required for domain binding',
      existingBinding: existing ?? null,
      decidedAt: now
    };
  }

  const domainBase = request.domain.replace(/^www\./, '');
  const hasAuthority = existingAuthorities.some(a =>
    a === domainBase || domainBase.endsWith(`.${a}`)
  );

  if (!hasAuthority && existingAuthorities.length > 0) {
    return {
      domain: request.domain,
      projectId: request.projectId,
      action: 'REJECT',
      reason: `No existing authority covers domain ${request.domain}`,
      existingBinding: existing ?? null,
      decidedAt: now
    };
  }

  return {
    domain: request.domain,
    projectId: request.projectId,
    action: 'BIND',
    reason: 'Domain is unbound, consent provided, authority validated',
    existingBinding: existing ?? null,
    decidedAt: now
  };
}

export function applyDomainBinding(
  request: DomainBindingRequest,
  decision: DomainBindingDecision
): DomainBinding | null {
  if (decision.action !== 'BIND') return null;

  const now = new Date().toISOString();
  const binding: DomainBinding = {
    domain: request.domain,
    projectId: request.projectId,
    status: 'BOUND',
    boundAt: now,
    validatedAt: now,
    consentRef: request.consentRef,
    authoritySource: 'domain-binding-provisioning'
  };
  domainRegistry.set(request.domain, binding);
  return binding;
}
