import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateProvisioningRequest,
  provisionRepository,
  getProvisionedRepository,
  listProvisionedRepositories,
  decommissionRepository,
  getGovernanceProfiles,
} from '../src/governance/repositoryProvisioning.js';

describe('Repository Provisioning', () => {
  it('lists governance profiles', () => {
    const profiles = getGovernanceProfiles();
    assert.ok(profiles.length >= 4);
    assert.ok(profiles.includes('standard'));
    assert.ok(profiles.includes('sensitive'));
  });

  it('approves a valid standard request', () => {
    const result = evaluateProvisioningRequest({
      name: 'test-repo-eval',
      owner: 'test-org',
      visibility: 'private',
      purpose: 'Unit testing repository provisioning',
      governanceProfile: 'standard',
      requestedBy: 'test-agent',
    });
    assert.equal(result.decision, 'APPROVE');
    assert.equal(result.estimatedRisk, 'LOW');
  });

  it('rejects invalid naming for experimental profile', () => {
    const result = evaluateProvisioningRequest({
      name: 'my-repo',
      owner: 'test-org',
      visibility: 'private',
      purpose: 'Should fail naming check',
      governanceProfile: 'experimental',
      requestedBy: 'test-agent',
    });
    assert.equal(result.decision, 'REJECT');
    assert.ok(result.reasons.some(r => r.includes('pattern')));
  });

  it('requires review for public repos', () => {
    const result = evaluateProvisioningRequest({
      name: 'test-public-repo',
      owner: 'test-org',
      visibility: 'public',
      purpose: 'Public facing documentation',
      governanceProfile: 'standard',
      requestedBy: 'test-agent',
    });
    assert.equal(result.decision, 'NEEDS_REVIEW');
    assert.equal(result.estimatedRisk, 'HIGH');
  });

  it('provisions and retrieves a repository', () => {
    const repo = provisionRepository({
      name: 'provisioned-test-123',
      owner: 'test-org',
      visibility: 'private',
      purpose: 'Integration test repository',
      governanceProfile: 'standard',
      requestedBy: 'test-agent',
    });
    assert.equal(repo.name, 'provisioned-test-123');
    assert.equal(repo.status, 'ACTIVE');
    assert.equal(repo.branchProtection, true);

    const retrieved = getProvisionedRepository('test-org', 'provisioned-test-123');
    assert.ok(retrieved);
    assert.equal(retrieved.name, 'provisioned-test-123');
  });

  it('rejects duplicate provisioning', () => {
    const result = evaluateProvisioningRequest({
      name: 'provisioned-test-123',
      owner: 'test-org',
      visibility: 'private',
      purpose: 'Duplicate attempt',
      governanceProfile: 'standard',
      requestedBy: 'test-agent',
    });
    assert.equal(result.decision, 'REJECT');
    assert.ok(result.reasons.some(r => r.includes('already provisioned')));
  });

  it('lists provisioned repositories', () => {
    const list = listProvisionedRepositories();
    assert.ok(list.length >= 1);
  });

  it('decommissions a repository', () => {
    provisionRepository({
      name: 'to-decommission-456',
      owner: 'test-org',
      visibility: 'private',
      purpose: 'Will be decommissioned',
      governanceProfile: 'standard',
      requestedBy: 'test-agent',
    });
    const result = decommissionRepository('test-org', 'to-decommission-456', 'No longer needed');
    assert.equal(result.status, 'DECOMMISSIONED');
  });

  it('rejects unknown governance profile', () => {
    const result = evaluateProvisioningRequest({
      name: 'bad-profile',
      owner: 'test-org',
      visibility: 'private',
      purpose: 'Test unknown profile',
      governanceProfile: 'nonexistent' as any,
      requestedBy: 'test-agent',
    });
    assert.equal(result.decision, 'REJECT');
  });
});
