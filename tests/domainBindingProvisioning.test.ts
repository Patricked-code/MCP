import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  getDomainBinding,
  listDomainBindings,
  evaluateDomainBindingRequest,
  applyDomainBinding
} from '../src/governance/domainBindingProvisioning.js';

describe('Domain Binding Provisioning', () => {
  it('returns null for unbound domain', () => {
    const binding = getDomainBinding('unbound-test.example.com');
    assert.equal(binding, null);
  });

  it('evaluates BIND for valid unbound domain with consent', () => {
    const request = {
      domain: 'new-domain.example.com',
      projectId: 'project-1',
      consentRef: 'CONSENT-001',
      requestedAt: new Date().toISOString()
    };
    const decision = evaluateDomainBindingRequest(request);
    assert.equal(decision.action, 'BIND');
    assert.ok(decision.reason.includes('unbound'));
  });

  it('rejects binding without consent', () => {
    const request = {
      domain: 'no-consent.example.com',
      projectId: 'project-1',
      consentRef: '',
      requestedAt: new Date().toISOString()
    };
    const decision = evaluateDomainBindingRequest(request);
    assert.equal(decision.action, 'REJECT');
    assert.ok(decision.reason.includes('Consent'));
  });

  it('applies domain binding successfully', () => {
    const request = {
      domain: 'applied-domain.example.com',
      projectId: 'project-2',
      consentRef: 'CONSENT-002',
      requestedAt: new Date().toISOString()
    };
    const decision = evaluateDomainBindingRequest(request);
    assert.equal(decision.action, 'BIND');

    const binding = applyDomainBinding(request, decision);
    assert.ok(binding);
    assert.equal(binding!.domain, 'applied-domain.example.com');
    assert.equal(binding!.projectId, 'project-2');
    assert.equal(binding!.status, 'BOUND');
  });

  it('detects ALREADY_BOUND for same project', () => {
    const request = {
      domain: 'applied-domain.example.com',
      projectId: 'project-2',
      consentRef: 'CONSENT-003',
      requestedAt: new Date().toISOString()
    };
    const decision = evaluateDomainBindingRequest(request);
    assert.equal(decision.action, 'ALREADY_BOUND');
  });

  it('detects CONFLICT for different project', () => {
    const request = {
      domain: 'applied-domain.example.com',
      projectId: 'project-3',
      consentRef: 'CONSENT-004',
      requestedAt: new Date().toISOString()
    };
    const decision = evaluateDomainBindingRequest(request);
    assert.equal(decision.action, 'CONFLICT');
  });

  it('rejects when no authority matches', () => {
    const request = {
      domain: 'foreign.example.com',
      projectId: 'project-4',
      consentRef: 'CONSENT-005',
      requestedAt: new Date().toISOString()
    };
    const decision = evaluateDomainBindingRequest(request, ['other.com']);
    assert.equal(decision.action, 'REJECT');
    assert.ok(decision.reason.includes('authority'));
  });

  it('allows binding when authority matches', () => {
    const request = {
      domain: 'sub.wealthtech.com',
      projectId: 'project-5',
      consentRef: 'CONSENT-006',
      requestedAt: new Date().toISOString()
    };
    const decision = evaluateDomainBindingRequest(request, ['wealthtech.com']);
    assert.equal(decision.action, 'BIND');
  });

  it('lists all current bindings', () => {
    const bindings = listDomainBindings();
    assert.ok(Array.isArray(bindings));
    assert.ok(bindings.length >= 1);
  });

  it('returns null when applying a rejected decision', () => {
    const request = {
      domain: 'rejected.example.com',
      projectId: 'project-6',
      consentRef: '',
      requestedAt: new Date().toISOString()
    };
    const decision = evaluateDomainBindingRequest(request);
    const binding = applyDomainBinding(request, decision);
    assert.equal(binding, null);
  });
});
