# Architecture GitHub — découverte du code

Instantané public du SHA `1143a997e99f0e4442833be89946556ea835b860`. Vérifier [CURRENT_STATE.json](../CURRENT_STATE.json) avant utilisation. Si le SHA a changé, régénérer les vues avec `node knowledge/discovery/query.mjs views` ; ne pas assimiler cet instantané à l’état live.

[Navigation](README.md) · [Index architectural](../ARCHITECTURE_INDEX.json) · [Inventaire complet des fichiers](../SOURCE_INDEX.json)

Les flèches entre modules représentent des imports statiques, et non une preuve d'exécution.

## Vue des modules

```mermaid
flowchart TD
root["Source MCP - 281 modules"]
root --> g0["src/ - 9"]
root --> g1["src/config - 2"]
root --> g2["src/cug - 17"]
root --> g3["src/currentState - 5"]
root --> g4["src/deploy - 7"]
root --> g5["src/evidence - 4"]
root --> g6["src/github - 24"]
root --> g7["src/governance - 21"]
root --> g8["src/governedContext - 10"]
root --> g9["src/governedWorkflow - 17"]
root --> g10["src/infrastructure - 1"]
root --> g11["src/infrastructureLifecycle - 20"]
root --> g12["src/liveState - 9"]
root --> g13["src/operationalMemory - 15"]
root --> g14["src/provisioning - 37"]
root --> g15["src/registryFederation - 4"]
root --> g16["src/ssh - 10"]
root --> g17["src/stablecoin - 1"]
root --> g18["src/tools - 48"]
root --> g19["src/tracing - 1"]
root --> g20["src/web - 19"]
g0 --> g1
g0 --> g12
g0 --> g13
g0 --> g14
g0 --> g16
g0 --> g17
g0 --> g18
g0 --> g2
g0 --> g20
g0 --> g3
g0 --> g4
g0 --> g5
g0 --> g6
g0 --> g7
g0 --> g8
g11 --> g14
g11 --> g7
g12 --> g1
g12 --> g13
g12 --> g14
g12 --> g3
g12 --> g6
g12 --> g9
g13 --> g1
g13 --> g8
g14 --> g0
g14 --> g12
g14 --> g13
g14 --> g16
g14 --> g18
g14 --> g20
g14 --> g6
g14 --> g8
g14 --> g9
g15 --> g13
g15 --> g6
g16 --> g0
g16 --> g1
g16 --> g4
g17 --> g4
g18 --> g0
g18 --> g1
g18 --> g11
g18 --> g12
g18 --> g13
g18 --> g14
g18 --> g15
g18 --> g16
g18 --> g2
g18 --> g20
g18 --> g3
g18 --> g6
g18 --> g7
g18 --> g8
g2 --> g0
g2 --> g1
g2 --> g20
g2 --> g6
g20 --> g11
g20 --> g18
g20 --> g5
g20 --> g6
g20 --> g7
g3 --> g12
g3 --> g13
g3 --> g7
g3 --> g9
g4 --> g12
g4 --> g13
g4 --> g3
g4 --> g6
g4 --> g7
g5 --> g4
g5 --> g6
g6 --> g1
g6 --> g14
g6 --> g2
g6 --> g20
g6 --> g4
g6 --> g8
g6 --> g9
g7 --> g0
g7 --> g12
g7 --> g13
g7 --> g16
g7 --> g18
g7 --> g6
g8 --> g1
g8 --> g12
g8 --> g13
g8 --> g18
g8 --> g3
g8 --> g6
g8 --> g7
g8 --> g9
g9 --> g12
g9 --> g13
g9 --> g6
g9 --> g7
g9 --> g8
```


## src/

```mermaid
flowchart TD
root["src/"]
root --> n0["src/auth.ts"]
root --> n1["src/index.ts"]
root --> n2["src/logger.ts"]
root --> n3["src/mcpTransportSession.ts"]
root --> n4["src/oauth.ts"]
root --> n5["src/oauthAuthorizationCodes.ts"]
root --> n6["src/oauthC26WebIdentity.ts"]
root --> n7["src/oauthRefreshTokens.ts"]
root --> n8["src/server.ts"]
n0 --> n4
n1 --> n2
n1 --> n8
n4 --> n2
n4 --> n5
n4 --> n7
n8 --> n0
n8 --> n2
n8 --> n3
n8 --> n4
n8 --> n6
```

- [src/auth.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/auth.ts)
- [src/index.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/index.ts)
- [src/logger.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/logger.ts)
- [src/mcpTransportSession.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/mcpTransportSession.ts)
- [src/oauth.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/oauth.ts)
- [src/oauthAuthorizationCodes.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/oauthAuthorizationCodes.ts)
- [src/oauthC26WebIdentity.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/oauthC26WebIdentity.ts)
- [src/oauthRefreshTokens.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/oauthRefreshTokens.ts)
- [src/server.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/server.ts)

## src/config

```mermaid
flowchart TD
root["src/config"]
root --> n0["src/config/env.ts"]
root --> n1["src/config/servers.ts"]
n1 --> n0
```

- [src/config/env.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/config/env.ts)
- [src/config/servers.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/config/servers.ts)

## src/cug

```mermaid
flowchart TD
root["src/cug"]
root --> n0["src/cug/admission.ts"]
root --> n1["src/cug/cockpit.ts"]
root --> n2["src/cug/discoveryRegister.ts"]
root --> n3["src/cug/grgsDocumentPolicy.ts"]
root --> n4["src/cug/grgsInventoryProjection.ts"]
root --> n5["src/cug/grtResumeTool.ts"]
root --> n6["src/cug/journeyGuide.ts"]
root --> n7["src/cug/page.ts"]
root --> n8["src/cug/pilotCredentials.ts"]
root --> n9["src/cug/pilotInventory.ts"]
root --> n10["src/cug/questionnaire.ts"]
root --> n11["src/cug/receiptConsumer.ts"]
root --> n12["src/cug/receiptConsumerWiring.ts"]
root --> n13["src/cug/runPilotInventory.ts"]
root --> n14["src/cug/runScopedInventory.ts"]
root --> n15["src/cug/webhook.ts"]
root --> n16["src/cug/wiring.ts"]
n0 --> n1
n0 --> n10
n0 --> n7
n1 --> n10
n1 --> n3
n11 --> n0
n11 --> n2
n11 --> n9
n12 --> n11
n12 --> n8
n12 --> n9
n13 --> n8
n13 --> n9
n14 --> n8
n14 --> n9
n15 --> n0
n15 --> n2
n16 --> n0
n16 --> n10
n16 --> n5
n2 --> n0
n4 --> n3
n5 --> n0
n5 --> n10
n5 --> n4
n9 --> n0
n9 --> n2
```

- [src/cug/admission.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/cug/admission.ts)
- [src/cug/cockpit.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/cug/cockpit.ts)
- [src/cug/discoveryRegister.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/cug/discoveryRegister.ts)
- [src/cug/grgsDocumentPolicy.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/cug/grgsDocumentPolicy.ts)
- [src/cug/grgsInventoryProjection.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/cug/grgsInventoryProjection.ts)
- [src/cug/grtResumeTool.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/cug/grtResumeTool.ts)
- [src/cug/journeyGuide.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/cug/journeyGuide.ts)
- [src/cug/page.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/cug/page.ts)
- [src/cug/pilotCredentials.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/cug/pilotCredentials.ts)
- [src/cug/pilotInventory.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/cug/pilotInventory.ts)
- [src/cug/questionnaire.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/cug/questionnaire.ts)
- [src/cug/receiptConsumer.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/cug/receiptConsumer.ts)
- [src/cug/receiptConsumerWiring.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/cug/receiptConsumerWiring.ts)
- [src/cug/runPilotInventory.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/cug/runPilotInventory.ts)
- [src/cug/runScopedInventory.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/cug/runScopedInventory.ts)
- [src/cug/webhook.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/cug/webhook.ts)
- [src/cug/wiring.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/cug/wiring.ts)

## src/currentState

```mermaid
flowchart TD
root["src/currentState"]
root --> n0["src/currentState/capabilityDiscovery.ts"]
root --> n1["src/currentState/capabilityGroups.ts"]
root --> n2["src/currentState/service.ts"]
root --> n3["src/currentState/toolCatalog.ts"]
root --> n4["src/currentState/traceEvidenceInventory.ts"]
n0 --> n2
n0 --> n3
n2 --> n1
n2 --> n3
n2 --> n4
```

- [src/currentState/capabilityDiscovery.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/currentState/capabilityDiscovery.ts)
- [src/currentState/capabilityGroups.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/currentState/capabilityGroups.ts)
- [src/currentState/service.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/currentState/service.ts)
- [src/currentState/toolCatalog.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/currentState/toolCatalog.ts)
- [src/currentState/traceEvidenceInventory.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/currentState/traceEvidenceInventory.ts)

## src/deploy

```mermaid
flowchart TD
root["src/deploy"]
root --> n0["src/deploy/documentaryRuntimeEvidence.ts"]
root --> n1["src/deploy/g1Documentation.ts"]
root --> n2["src/deploy/g1MergeAdmission.ts"]
root --> n3["src/deploy/g1ProofDiagnostics.ts"]
root --> n4["src/deploy/githubOidc.ts"]
root --> n5["src/deploy/routes.ts"]
root --> n6["src/deploy/s1Deploy.ts"]
n0 --> n4
n1 --> n4
n2 --> n1
n3 --> n1
n5 --> n0
n5 --> n1
n5 --> n4
n5 --> n6
```

- [src/deploy/documentaryRuntimeEvidence.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/deploy/documentaryRuntimeEvidence.ts)
- [src/deploy/g1Documentation.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/deploy/g1Documentation.ts)
- [src/deploy/g1MergeAdmission.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/deploy/g1MergeAdmission.ts)
- [src/deploy/g1ProofDiagnostics.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/deploy/g1ProofDiagnostics.ts)
- [src/deploy/githubOidc.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/deploy/githubOidc.ts)
- [src/deploy/routes.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/deploy/routes.ts)
- [src/deploy/s1Deploy.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/deploy/s1Deploy.ts)

## src/evidence

```mermaid
flowchart TD
root["src/evidence"]
root --> n0["src/evidence/gitRegistryReadinessProbe.ts"]
root --> n1["src/evidence/githubReadonlyRoutes.ts"]
root --> n2["src/evidence/s2CredentialRouteProbe.ts"]
root --> n3["src/evidence/s2GithubCliEvidence.ts"]
n1 --> n2
n3 --> n2
```

- [src/evidence/gitRegistryReadinessProbe.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/evidence/gitRegistryReadinessProbe.ts)
- [src/evidence/githubReadonlyRoutes.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/evidence/githubReadonlyRoutes.ts)
- [src/evidence/s2CredentialRouteProbe.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/evidence/s2CredentialRouteProbe.ts)
- [src/evidence/s2GithubCliEvidence.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/evidence/s2GithubCliEvidence.ts)

## src/github

```mermaid
flowchart TD
root["src/github"]
root --> n0["src/github/appInstallationToken.ts"]
root --> n1["src/github/authorizationDiagnostics.ts"]
root --> n2["src/github/connectConsent.ts"]
root --> n3["src/github/connection.ts"]
root --> n4["src/github/controlOwner.ts"]
root --> n5["src/github/credentialAccessProjection.ts"]
root --> n6["src/github/credentialCompletion.ts"]
root --> n7["src/github/delegatedRepositoryPermissions.ts"]
root --> n8["src/github/domainResolution.ts"]
root --> n9["src/github/e2JournalCredential.ts"]
root --> n10["src/github/governPilotArchiveSource.ts"]
root --> n11["src/github/identityPolicy.ts"]
root --> n12["src/github/identityResolution.ts"]
root --> n13["src/github/installationCapabilityReadiness.ts"]
root --> n14["src/github/installationLiveReadiness.ts"]
root --> n15["src/github/inventory.ts"]
root --> n16["src/github/observeGithubReviewAndCi.ts"]
root --> n17["src/github/projectReality.ts"]
root --> n18["src/github/projectResolution.ts"]
root --> n19["src/github/registry.ts"]
root --> n20["src/github/registryV2.ts"]
root --> n21["src/github/repositoryResolution.ts"]
root --> n22["src/github/runtimeResolution.ts"]
root --> n23["src/github/serverResolution.ts"]
n12 --> n11
n14 --> n0
n14 --> n13
n15 --> n19
n16 --> n3
n17 --> n18
n17 --> n21
n18 --> n19
n18 --> n20
n18 --> n21
n19 --> n2
n19 --> n20
n19 --> n3
n19 --> n6
n21 --> n12
n22 --> n18
n22 --> n19
n23 --> n18
n23 --> n19
n3 --> n1
n3 --> n12
n3 --> n2
n3 --> n6
n4 --> n3
n5 --> n11
n5 --> n12
n5 --> n20
n5 --> n21
n5 --> n3
n5 --> n7
n6 --> n3
n8 --> n18
n8 --> n19
```

- [src/github/appInstallationToken.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/github/appInstallationToken.ts)
- [src/github/authorizationDiagnostics.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/github/authorizationDiagnostics.ts)
- [src/github/connectConsent.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/github/connectConsent.ts)
- [src/github/connection.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/github/connection.ts)
- [src/github/controlOwner.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/github/controlOwner.ts)
- [src/github/credentialAccessProjection.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/github/credentialAccessProjection.ts)
- [src/github/credentialCompletion.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/github/credentialCompletion.ts)
- [src/github/delegatedRepositoryPermissions.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/github/delegatedRepositoryPermissions.ts)
- [src/github/domainResolution.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/github/domainResolution.ts)
- [src/github/e2JournalCredential.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/github/e2JournalCredential.ts)
- [src/github/governPilotArchiveSource.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/github/governPilotArchiveSource.ts)
- [src/github/identityPolicy.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/github/identityPolicy.ts)
- [src/github/identityResolution.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/github/identityResolution.ts)
- [src/github/installationCapabilityReadiness.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/github/installationCapabilityReadiness.ts)
- [src/github/installationLiveReadiness.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/github/installationLiveReadiness.ts)
- [src/github/inventory.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/github/inventory.ts)
- [src/github/observeGithubReviewAndCi.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/github/observeGithubReviewAndCi.ts)
- [src/github/projectReality.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/github/projectReality.ts)
- [src/github/projectResolution.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/github/projectResolution.ts)
- [src/github/registry.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/github/registry.ts)
- [src/github/registryV2.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/github/registryV2.ts)
- [src/github/repositoryResolution.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/github/repositoryResolution.ts)
- [src/github/runtimeResolution.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/github/runtimeResolution.ts)
- [src/github/serverResolution.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/github/serverResolution.ts)

## src/governance

```mermaid
flowchart TD
root["src/governance"]
root --> n0["src/governance/boundedTraceContext.ts"]
root --> n1["src/governance/branchGovernance.ts"]
root --> n2["src/governance/e2AutoActivation.ts"]
root --> n3["src/governance/e2EntryFlow.ts"]
root --> n4["src/governance/e2EntryJournal.ts"]
root --> n5["src/governance/e2GitHubEvidence.ts"]
root --> n6["src/governance/e2LivePreflight.ts"]
root --> n7["src/governance/e2OwnerLifecycle.ts"]
root --> n8["src/governance/e2S1GithubProposal.ts"]
root --> n9["src/governance/mcpS1ReconciliationCycle.ts"]
root --> n10["src/governance/mcpS1ToMainPolicy.ts"]
root --> n11["src/governance/nextWorkProjection.ts"]
root --> n12["src/governance/oauthWriteScopeEnforcement.ts"]
root --> n13["src/governance/operationalDecision.ts"]
root --> n14["src/governance/programBlueprintMaterialization.ts"]
root --> n15["src/governance/provisioningContracts.ts"]
root --> n16["src/governance/resourceClassification.ts"]
root --> n17["src/governance/scopedWriteGate.ts"]
root --> n18["src/governance/toolSurfaceAttestation.ts"]
root --> n19["src/governance/workEntryContinuityIndex.ts"]
root --> n20["src/governance/workEntryTrace.ts"]
n11 --> n14
n13 --> n18
n17 --> n13
n19 --> n20
n2 --> n6
n3 --> n19
n5 --> n19
n5 --> n20
n7 --> n4
n7 --> n6
n9 --> n10
```

- [src/governance/boundedTraceContext.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governance/boundedTraceContext.ts)
- [src/governance/branchGovernance.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governance/branchGovernance.ts)
- [src/governance/e2AutoActivation.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governance/e2AutoActivation.ts)
- [src/governance/e2EntryFlow.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governance/e2EntryFlow.ts)
- [src/governance/e2EntryJournal.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governance/e2EntryJournal.ts)
- [src/governance/e2GitHubEvidence.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governance/e2GitHubEvidence.ts)
- [src/governance/e2LivePreflight.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governance/e2LivePreflight.ts)
- [src/governance/e2OwnerLifecycle.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governance/e2OwnerLifecycle.ts)
- [src/governance/e2S1GithubProposal.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governance/e2S1GithubProposal.ts)
- [src/governance/mcpS1ReconciliationCycle.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governance/mcpS1ReconciliationCycle.ts)
- [src/governance/mcpS1ToMainPolicy.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governance/mcpS1ToMainPolicy.ts)
- [src/governance/nextWorkProjection.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governance/nextWorkProjection.ts)
- [src/governance/oauthWriteScopeEnforcement.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governance/oauthWriteScopeEnforcement.ts)
- [src/governance/operationalDecision.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governance/operationalDecision.ts)
- [src/governance/programBlueprintMaterialization.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governance/programBlueprintMaterialization.ts)
- [src/governance/provisioningContracts.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governance/provisioningContracts.ts)
- [src/governance/resourceClassification.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governance/resourceClassification.ts)
- [src/governance/scopedWriteGate.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governance/scopedWriteGate.ts)
- [src/governance/toolSurfaceAttestation.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governance/toolSurfaceAttestation.ts)
- [src/governance/workEntryContinuityIndex.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governance/workEntryContinuityIndex.ts)
- [src/governance/workEntryTrace.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governance/workEntryTrace.ts)

## src/governedContext

```mermaid
flowchart TD
root["src/governedContext"]
root --> n0["src/governedContext/agentCoordination.ts"]
root --> n1["src/governedContext/candidateContinuity.ts"]
root --> n2["src/governedContext/contextCompletion.ts"]
root --> n3["src/governedContext/dashboard.ts"]
root --> n4["src/governedContext/github.ts"]
root --> n5["src/governedContext/githubFirstOperationalContinuity.ts"]
root --> n6["src/governedContext/missingContext.ts"]
root --> n7["src/governedContext/receiptReferences.ts"]
root --> n8["src/governedContext/service.ts"]
root --> n9["src/governedContext/types.ts"]
n2 --> n6
n3 --> n9
n4 --> n9
n5 --> n9
n6 --> n9
n7 --> n9
n8 --> n2
n8 --> n4
n8 --> n6
n8 --> n9
n9 --> n2
n9 --> n6
```

- [src/governedContext/agentCoordination.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governedContext/agentCoordination.ts)
- [src/governedContext/candidateContinuity.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governedContext/candidateContinuity.ts)
- [src/governedContext/contextCompletion.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governedContext/contextCompletion.ts)
- [src/governedContext/dashboard.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governedContext/dashboard.ts)
- [src/governedContext/github.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governedContext/github.ts)
- [src/governedContext/githubFirstOperationalContinuity.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governedContext/githubFirstOperationalContinuity.ts)
- [src/governedContext/missingContext.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governedContext/missingContext.ts)
- [src/governedContext/receiptReferences.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governedContext/receiptReferences.ts)
- [src/governedContext/service.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governedContext/service.ts)
- [src/governedContext/types.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governedContext/types.ts)

## src/governedWorkflow

```mermaid
flowchart TD
root["src/governedWorkflow"]
root --> n0["src/governedWorkflow/adapters/session.ts"]
root --> n1["src/governedWorkflow/adapters/task.ts"]
root --> n2["src/governedWorkflow/authority/index.ts"]
root --> n3["src/governedWorkflow/contractSubstrate.ts"]
root --> n4["src/governedWorkflow/deploy/index.ts"]
root --> n5["src/governedWorkflow/development/index.ts"]
root --> n6["src/governedWorkflow/executionEngine.ts"]
root --> n7["src/governedWorkflow/governance/effectiveCapabilities.ts"]
root --> n8["src/governedWorkflow/governance/projectCapabilities.ts"]
root --> n9["src/governedWorkflow/governance/projectInheritance.ts"]
root --> n10["src/governedWorkflow/intentCapture.ts"]
root --> n11["src/governedWorkflow/resolvers/domain.ts"]
root --> n12["src/governedWorkflow/resolvers/githubResolvers.ts"]
root --> n13["src/governedWorkflow/resolvers/runtime.ts"]
root --> n14["src/governedWorkflow/resolvers/server.ts"]
root --> n15["src/governedWorkflow/review/index.ts"]
root --> n16["src/governedWorkflow/terminal/index.ts"]
n0 --> n3
n0 --> n6
n1 --> n3
n1 --> n6
n11 --> n3
n12 --> n3
n13 --> n3
n14 --> n3
n15 --> n3
n16 --> n3
n2 --> n3
n2 --> n6
n4 --> n3
n5 --> n3
n6 --> n3
n7 --> n3
n8 --> n9
```

- [src/governedWorkflow/adapters/session.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governedWorkflow/adapters/session.ts)
- [src/governedWorkflow/adapters/task.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governedWorkflow/adapters/task.ts)
- [src/governedWorkflow/authority/index.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governedWorkflow/authority/index.ts)
- [src/governedWorkflow/contractSubstrate.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governedWorkflow/contractSubstrate.ts)
- [src/governedWorkflow/deploy/index.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governedWorkflow/deploy/index.ts)
- [src/governedWorkflow/development/index.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governedWorkflow/development/index.ts)
- [src/governedWorkflow/executionEngine.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governedWorkflow/executionEngine.ts)
- [src/governedWorkflow/governance/effectiveCapabilities.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governedWorkflow/governance/effectiveCapabilities.ts)
- [src/governedWorkflow/governance/projectCapabilities.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governedWorkflow/governance/projectCapabilities.ts)
- [src/governedWorkflow/governance/projectInheritance.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governedWorkflow/governance/projectInheritance.ts)
- [src/governedWorkflow/intentCapture.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governedWorkflow/intentCapture.ts)
- [src/governedWorkflow/resolvers/domain.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governedWorkflow/resolvers/domain.ts)
- [src/governedWorkflow/resolvers/githubResolvers.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governedWorkflow/resolvers/githubResolvers.ts)
- [src/governedWorkflow/resolvers/runtime.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governedWorkflow/resolvers/runtime.ts)
- [src/governedWorkflow/resolvers/server.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governedWorkflow/resolvers/server.ts)
- [src/governedWorkflow/review/index.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governedWorkflow/review/index.ts)
- [src/governedWorkflow/terminal/index.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/governedWorkflow/terminal/index.ts)

## src/infrastructure

```mermaid
flowchart TD
root["src/infrastructure"]
root --> n0["src/infrastructure/resourceClassification.ts"]
```

- [src/infrastructure/resourceClassification.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/infrastructure/resourceClassification.ts)

## src/infrastructureLifecycle

```mermaid
flowchart TD
root["src/infrastructureLifecycle"]
root --> n0["src/infrastructureLifecycle/backupAutomation.ts"]
root --> n1["src/infrastructureLifecycle/backupCoverage.ts"]
root --> n2["src/infrastructureLifecycle/backupReceipt.ts"]
root --> n3["src/infrastructureLifecycle/backupSchedule.ts"]
root --> n4["src/infrastructureLifecycle/backupStore.ts"]
root --> n5["src/infrastructureLifecycle/capacityProbe.ts"]
root --> n6["src/infrastructureLifecycle/containerLogs.ts"]
root --> n7["src/infrastructureLifecycle/dataStores.ts"]
root --> n8["src/infrastructureLifecycle/deletedFiles.ts"]
root --> n9["src/infrastructureLifecycle/dockerInventory.ts"]
root --> n10["src/infrastructureLifecycle/dockerStorage.ts"]
root --> n11["src/infrastructureLifecycle/freeboxCapacity.ts"]
root --> n12["src/infrastructureLifecycle/hostLogs.ts"]
root --> n13["src/infrastructureLifecycle/maintenancePlan.ts"]
root --> n14["src/infrastructureLifecycle/prc17Operation.ts"]
root --> n15["src/infrastructureLifecycle/privateReceiptObservation.ts"]
root --> n16["src/infrastructureLifecycle/scriptCatalog.ts"]
root --> n17["src/infrastructureLifecycle/scriptRevision.ts"]
root --> n18["src/infrastructureLifecycle/scriptValidation.ts"]
root --> n19["src/infrastructureLifecycle/service.ts"]
n0 --> n1
n0 --> n5
n1 --> n3
n1 --> n5
n1 --> n7
n10 --> n5
n11 --> n5
n12 --> n5
n14 --> n13
n14 --> n2
n15 --> n13
n15 --> n2
n15 --> n5
n16 --> n17
n16 --> n18
n18 --> n17
n19 --> n0
n19 --> n1
n19 --> n10
n19 --> n11
n19 --> n12
n19 --> n13
n19 --> n15
n19 --> n18
n19 --> n3
n19 --> n4
n19 --> n5
n19 --> n6
n19 --> n7
n19 --> n8
n19 --> n9
n2 --> n13
n3 --> n5
n4 --> n5
n6 --> n5
n7 --> n5
n8 --> n5
n9 --> n5
```

- [src/infrastructureLifecycle/backupAutomation.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/infrastructureLifecycle/backupAutomation.ts)
- [src/infrastructureLifecycle/backupCoverage.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/infrastructureLifecycle/backupCoverage.ts)
- [src/infrastructureLifecycle/backupReceipt.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/infrastructureLifecycle/backupReceipt.ts)
- [src/infrastructureLifecycle/backupSchedule.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/infrastructureLifecycle/backupSchedule.ts)
- [src/infrastructureLifecycle/backupStore.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/infrastructureLifecycle/backupStore.ts)
- [src/infrastructureLifecycle/capacityProbe.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/infrastructureLifecycle/capacityProbe.ts)
- [src/infrastructureLifecycle/containerLogs.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/infrastructureLifecycle/containerLogs.ts)
- [src/infrastructureLifecycle/dataStores.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/infrastructureLifecycle/dataStores.ts)
- [src/infrastructureLifecycle/deletedFiles.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/infrastructureLifecycle/deletedFiles.ts)
- [src/infrastructureLifecycle/dockerInventory.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/infrastructureLifecycle/dockerInventory.ts)
- [src/infrastructureLifecycle/dockerStorage.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/infrastructureLifecycle/dockerStorage.ts)
- [src/infrastructureLifecycle/freeboxCapacity.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/infrastructureLifecycle/freeboxCapacity.ts)
- [src/infrastructureLifecycle/hostLogs.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/infrastructureLifecycle/hostLogs.ts)
- [src/infrastructureLifecycle/maintenancePlan.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/infrastructureLifecycle/maintenancePlan.ts)
- [src/infrastructureLifecycle/prc17Operation.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/infrastructureLifecycle/prc17Operation.ts)
- [src/infrastructureLifecycle/privateReceiptObservation.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/infrastructureLifecycle/privateReceiptObservation.ts)
- [src/infrastructureLifecycle/scriptCatalog.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/infrastructureLifecycle/scriptCatalog.ts)
- [src/infrastructureLifecycle/scriptRevision.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/infrastructureLifecycle/scriptRevision.ts)
- [src/infrastructureLifecycle/scriptValidation.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/infrastructureLifecycle/scriptValidation.ts)
- [src/infrastructureLifecycle/service.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/infrastructureLifecycle/service.ts)

## src/liveState

```mermaid
flowchart TD
root["src/liveState"]
root --> n0["src/liveState/collect.ts"]
root --> n1["src/liveState/engine.ts"]
root --> n2["src/liveState/provisionedRuntime.ts"]
root --> n3["src/liveState/reconcile.ts"]
root --> n4["src/liveState/runtimeObservation.ts"]
root --> n5["src/liveState/servedDomains.ts"]
root --> n6["src/liveState/store.ts"]
root --> n7["src/liveState/targetProject.ts"]
root --> n8["src/liveState/types.ts"]
n0 --> n2
n0 --> n4
n0 --> n5
n0 --> n7
n0 --> n8
n1 --> n0
n1 --> n3
n1 --> n6
n1 --> n8
n2 --> n7
n3 --> n8
n4 --> n3
n4 --> n8
n5 --> n8
n6 --> n8
n7 --> n8
n8 --> n5
```

- [src/liveState/collect.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/liveState/collect.ts)
- [src/liveState/engine.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/liveState/engine.ts)
- [src/liveState/provisionedRuntime.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/liveState/provisionedRuntime.ts)
- [src/liveState/reconcile.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/liveState/reconcile.ts)
- [src/liveState/runtimeObservation.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/liveState/runtimeObservation.ts)
- [src/liveState/servedDomains.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/liveState/servedDomains.ts)
- [src/liveState/store.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/liveState/store.ts)
- [src/liveState/targetProject.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/liveState/targetProject.ts)
- [src/liveState/types.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/liveState/types.ts)

## src/operationalMemory

```mermaid
flowchart TD
root["src/operationalMemory"]
root --> n0["src/operationalMemory/atomicStore.ts"]
root --> n1["src/operationalMemory/clientPresence.ts"]
root --> n2["src/operationalMemory/config.ts"]
root --> n3["src/operationalMemory/connectionContext.ts"]
root --> n4["src/operationalMemory/eventJournal.ts"]
root --> n5["src/operationalMemory/lockService.ts"]
root --> n6["src/operationalMemory/maintenance.ts"]
root --> n7["src/operationalMemory/operationalAudit.ts"]
root --> n8["src/operationalMemory/resumeProof.ts"]
root --> n9["src/operationalMemory/sessionService.ts"]
root --> n10["src/operationalMemory/targetScope.ts"]
root --> n11["src/operationalMemory/taskLifecycleCoordinator.ts"]
root --> n12["src/operationalMemory/taskQueue.ts"]
root --> n13["src/operationalMemory/transportBindings.ts"]
root --> n14["src/operationalMemory/types.ts"]
n1 --> n4
n12 --> n0
n12 --> n10
n12 --> n14
n12 --> n7
n13 --> n14
n14 --> n10
n14 --> n3
n3 --> n10
n3 --> n9
n5 --> n0
n5 --> n10
n5 --> n13
n5 --> n14
n5 --> n7
n5 --> n9
n7 --> n14
n7 --> n4
n9 --> n0
n9 --> n10
n9 --> n11
n9 --> n13
n9 --> n14
n9 --> n3
n9 --> n7
n9 --> n8
```

- [src/operationalMemory/atomicStore.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/operationalMemory/atomicStore.ts)
- [src/operationalMemory/clientPresence.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/operationalMemory/clientPresence.ts)
- [src/operationalMemory/config.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/operationalMemory/config.ts)
- [src/operationalMemory/connectionContext.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/operationalMemory/connectionContext.ts)
- [src/operationalMemory/eventJournal.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/operationalMemory/eventJournal.ts)
- [src/operationalMemory/lockService.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/operationalMemory/lockService.ts)
- [src/operationalMemory/maintenance.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/operationalMemory/maintenance.ts)
- [src/operationalMemory/operationalAudit.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/operationalMemory/operationalAudit.ts)
- [src/operationalMemory/resumeProof.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/operationalMemory/resumeProof.ts)
- [src/operationalMemory/sessionService.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/operationalMemory/sessionService.ts)
- [src/operationalMemory/targetScope.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/operationalMemory/targetScope.ts)
- [src/operationalMemory/taskLifecycleCoordinator.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/operationalMemory/taskLifecycleCoordinator.ts)
- [src/operationalMemory/taskQueue.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/operationalMemory/taskQueue.ts)
- [src/operationalMemory/transportBindings.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/operationalMemory/transportBindings.ts)
- [src/operationalMemory/types.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/operationalMemory/types.ts)

## src/provisioning

```mermaid
flowchart TD
root["src/provisioning"]
root --> n0["src/provisioning/composePolicy.ts"]
root --> n1["src/provisioning/consent.ts"]
root --> n2["src/provisioning/dockerfilePolicy.ts"]
root --> n3["src/provisioning/existingPleskAuthorityReader.ts"]
root --> n4["src/provisioning/governPilot.ts"]
root --> n5["src/provisioning/governPilotRoutes.ts"]
root --> n6["src/provisioning/governedPleskSubdomainExecutor.ts"]
root --> n7["src/provisioning/pleskE3GovernedConsumption.ts"]
root --> n8["src/provisioning/pleskE3SingleUse.ts"]
root --> n9["src/provisioning/pleskExecute.ts"]
root --> n10["src/provisioning/pleskFoundationCompletionGate.ts"]
root --> n11["src/provisioning/pleskGovernedReleaseGate.ts"]
root --> n12["src/provisioning/pleskGovernedWebExecutionBridge.ts"]
root --> n13["src/provisioning/pleskHttpToMcpAdmission.ts"]
root --> n14["src/provisioning/pleskMcpPairingTool.ts"]
root --> n15["src/provisioning/pleskOwnedWebSession.ts"]
root --> n16["src/provisioning/pleskSite.ts"]
root --> n17["src/provisioning/pleskSshAdapter.ts"]
root --> n18["src/provisioning/pleskSubscriptionReadProbe.ts"]
root --> n19["src/provisioning/pleskWebOauthBridge.ts"]
root --> n20["src/provisioning/pleskWebRoutes.ts"]
root --> n21["src/provisioning/pleskWebTransportLink.ts"]
root --> n22["src/provisioning/pleskWebTransportPairing.ts"]
root --> n23["src/provisioning/projectRuntime.ts"]
root --> n24["src/provisioning/repositoryPleskHostingRoute.ts"]
root --> n25["src/provisioning/revisionAdmission.ts"]
root --> n26["src/provisioning/routes.ts"]
root --> n27["src/provisioning/runtimeExecutor.ts"]
root --> n28["src/provisioning/sourceArchive.ts"]
root --> n29["src/provisioning/universalAdminCapabilityCatalog.ts"]
root --> n30["src/provisioning/universalAdminLiveProbe.ts"]
root --> n31["src/provisioning/universalAutonomyAdvice.ts"]
root --> n32["src/provisioning/universalCapabilityDiscovery.ts"]
root --> n33["src/provisioning/universalDeploymentBlueprint.ts"]
root --> n34["src/provisioning/universalExecutableBindings.ts"]
root --> n35["src/provisioning/universalResumeAdvice.ts"]
root --> n36["src/provisioning/wiring.ts"]
n0 --> n23
n1 --> n23
n10 --> n16
n11 --> n15
n11 --> n19
n11 --> n21
n11 --> n6
n12 --> n16
n12 --> n9
n13 --> n15
n13 --> n19
n13 --> n21
n13 --> n3
n14 --> n22
n15 --> n19
n17 --> n16
n17 --> n9
n19 --> n16
n20 --> n16
n20 --> n17
n20 --> n9
n21 --> n15
n21 --> n19
n26 --> n1
n26 --> n23
n26 --> n27
n26 --> n36
n27 --> n0
n27 --> n2
n27 --> n23
n27 --> n25
n3 --> n6
n30 --> n18
n31 --> n16
n32 --> n29
n32 --> n30
n32 --> n34
n33 --> n29
n33 --> n31
n34 --> n29
n36 --> n23
n36 --> n25
n36 --> n27
n36 --> n28
n5 --> n4
n6 --> n16
n6 --> n17
n6 --> n9
n7 --> n11
n7 --> n8
n9 --> n16
```

- [src/provisioning/composePolicy.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/composePolicy.ts)
- [src/provisioning/consent.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/consent.ts)
- [src/provisioning/dockerfilePolicy.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/dockerfilePolicy.ts)
- [src/provisioning/existingPleskAuthorityReader.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/existingPleskAuthorityReader.ts)
- [src/provisioning/governPilot.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/governPilot.ts)
- [src/provisioning/governPilotRoutes.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/governPilotRoutes.ts)
- [src/provisioning/governedPleskSubdomainExecutor.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/governedPleskSubdomainExecutor.ts)
- [src/provisioning/pleskE3GovernedConsumption.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/pleskE3GovernedConsumption.ts)
- [src/provisioning/pleskE3SingleUse.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/pleskE3SingleUse.ts)
- [src/provisioning/pleskExecute.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/pleskExecute.ts)
- [src/provisioning/pleskFoundationCompletionGate.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/pleskFoundationCompletionGate.ts)
- [src/provisioning/pleskGovernedReleaseGate.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/pleskGovernedReleaseGate.ts)
- [src/provisioning/pleskGovernedWebExecutionBridge.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/pleskGovernedWebExecutionBridge.ts)
- [src/provisioning/pleskHttpToMcpAdmission.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/pleskHttpToMcpAdmission.ts)
- [src/provisioning/pleskMcpPairingTool.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/pleskMcpPairingTool.ts)
- [src/provisioning/pleskOwnedWebSession.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/pleskOwnedWebSession.ts)
- [src/provisioning/pleskSite.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/pleskSite.ts)
- [src/provisioning/pleskSshAdapter.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/pleskSshAdapter.ts)
- [src/provisioning/pleskSubscriptionReadProbe.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/pleskSubscriptionReadProbe.ts)
- [src/provisioning/pleskWebOauthBridge.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/pleskWebOauthBridge.ts)
- [src/provisioning/pleskWebRoutes.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/pleskWebRoutes.ts)
- [src/provisioning/pleskWebTransportLink.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/pleskWebTransportLink.ts)
- [src/provisioning/pleskWebTransportPairing.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/pleskWebTransportPairing.ts)
- [src/provisioning/projectRuntime.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/projectRuntime.ts)
- [src/provisioning/repositoryPleskHostingRoute.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/repositoryPleskHostingRoute.ts)
- [src/provisioning/revisionAdmission.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/revisionAdmission.ts)
- [src/provisioning/routes.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/routes.ts)
- [src/provisioning/runtimeExecutor.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/runtimeExecutor.ts)
- [src/provisioning/sourceArchive.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/sourceArchive.ts)
- [src/provisioning/universalAdminCapabilityCatalog.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/universalAdminCapabilityCatalog.ts)
- [src/provisioning/universalAdminLiveProbe.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/universalAdminLiveProbe.ts)
- [src/provisioning/universalAutonomyAdvice.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/universalAutonomyAdvice.ts)
- [src/provisioning/universalCapabilityDiscovery.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/universalCapabilityDiscovery.ts)
- [src/provisioning/universalDeploymentBlueprint.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/universalDeploymentBlueprint.ts)
- [src/provisioning/universalExecutableBindings.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/universalExecutableBindings.ts)
- [src/provisioning/universalResumeAdvice.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/universalResumeAdvice.ts)
- [src/provisioning/wiring.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/provisioning/wiring.ts)

## src/registryFederation

```mermaid
flowchart TD
root["src/registryFederation"]
root --> n0["src/registryFederation/fromAuthorities.ts"]
root --> n1["src/registryFederation/missionContinuityReadProjection.ts"]
root --> n2["src/registryFederation/missionIdentityCrosswalk.ts"]
root --> n3["src/registryFederation/projection.ts"]
n0 --> n3
n1 --> n2
n1 --> n3
```

- [src/registryFederation/fromAuthorities.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/registryFederation/fromAuthorities.ts)
- [src/registryFederation/missionContinuityReadProjection.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/registryFederation/missionContinuityReadProjection.ts)
- [src/registryFederation/missionIdentityCrosswalk.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/registryFederation/missionIdentityCrosswalk.ts)
- [src/registryFederation/projection.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/registryFederation/projection.ts)

## src/ssh

```mermaid
flowchart TD
root["src/ssh"]
root --> n0["src/ssh/client.ts"]
root --> n1["src/ssh/githubRepositoryAccessRoutes.ts"]
root --> n2["src/ssh/githubRepositoryCaBootstrapRoutes.ts"]
root --> n3["src/ssh/hostKeyPin.ts"]
root --> n4["src/ssh/repositoryAccess.ts"]
root --> n5["src/ssh/repositoryCertificate.ts"]
root --> n6["src/ssh/repositoryGateway.ts"]
root --> n7["src/ssh/repositoryGatewayCli.ts"]
root --> n8["src/ssh/safety.ts"]
root --> n9["src/ssh/writeSafety.ts"]
n0 --> n3
n0 --> n8
n0 --> n9
n1 --> n4
n1 --> n5
n2 --> n4
n5 --> n4
n6 --> n0
n6 --> n4
n7 --> n6
```

- [src/ssh/client.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/ssh/client.ts)
- [src/ssh/githubRepositoryAccessRoutes.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/ssh/githubRepositoryAccessRoutes.ts)
- [src/ssh/githubRepositoryCaBootstrapRoutes.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/ssh/githubRepositoryCaBootstrapRoutes.ts)
- [src/ssh/hostKeyPin.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/ssh/hostKeyPin.ts)
- [src/ssh/repositoryAccess.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/ssh/repositoryAccess.ts)
- [src/ssh/repositoryCertificate.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/ssh/repositoryCertificate.ts)
- [src/ssh/repositoryGateway.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/ssh/repositoryGateway.ts)
- [src/ssh/repositoryGatewayCli.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/ssh/repositoryGatewayCli.ts)
- [src/ssh/safety.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/ssh/safety.ts)
- [src/ssh/writeSafety.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/ssh/writeSafety.ts)

## src/stablecoin

```mermaid
flowchart TD
root["src/stablecoin"]
root --> n0["src/stablecoin/githubFastForward.ts"]
```

- [src/stablecoin/githubFastForward.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/stablecoin/githubFastForward.ts)

## src/tools

```mermaid
flowchart TD
root["src/tools"]
root --> n0["src/tools/amfRegistry.ts"]
root --> n1["src/tools/boundedTrace.ts"]
root --> n2["src/tools/cleanupCacheFunds.ts"]
root --> n3["src/tools/cleanupPlan.ts"]
root --> n4["src/tools/currentState.ts"]
root --> n5["src/tools/durableAccounts.ts"]
root --> n6["src/tools/e2Activation.ts"]
root --> n7["src/tools/e2Entry.ts"]
root --> n8["src/tools/e2OwnerTools.ts"]
root --> n9["src/tools/format.ts"]
root --> n10["src/tools/ggccCoverage.ts"]
root --> n11["src/tools/gitBranchCommitCapability.ts"]
root --> n12["src/tools/gitReadCapability.ts"]
root --> n13["src/tools/gitSyncCapability.ts"]
root --> n14["src/tools/githubAuthorization.ts"]
root --> n15["src/tools/githubControlPlaneRead.ts"]
root --> n16["src/tools/githubInventory.ts"]
root --> n17["src/tools/githubLifecycle.ts"]
root --> n18["src/tools/githubProjectAccess.ts"]
root --> n19["src/tools/githubProjectWorkflows.ts"]
root --> n20["src/tools/githubRegistryV2.ts"]
root --> n21["src/tools/governedContext.ts"]
root --> n22["src/tools/governedSessions.ts"]
root --> n23["src/tools/governedTasks.ts"]
root --> n24["src/tools/iamCapabilities.ts"]
root --> n25["src/tools/infrastructureLifecycle.ts"]
root --> n26["src/tools/legacyFundsScoped.ts"]
root --> n27["src/tools/legacyVhostsScoped.ts"]
root --> n28["src/tools/liveState.ts"]
root --> n29["src/tools/mcpGitSync.ts"]
root --> n30["src/tools/mcpReconcileS1ToMain.ts"]
root --> n31["src/tools/mcpRuntimeDeploy.ts"]
root --> n32["src/tools/mcpS1ExactContentReconcile.ts"]
root --> n33["src/tools/missionContinuity.ts"]
root --> n34["src/tools/nigeriaScoped.ts"]
root --> n35["src/tools/oauthCorrelation.ts"]
root --> n36["src/tools/oauthWriteScope.ts"]
root --> n37["src/tools/observability.ts"]
root --> n38["src/tools/pleskProvisioning.ts"]
root --> n39["src/tools/readOnly.ts"]
root --> n40["src/tools/registrationPolicy.ts"]
root --> n41["src/tools/resourceClassificationTools.ts"]
root --> n42["src/tools/runtimeAttestation.ts"]
root --> n43["src/tools/s2LeafCleanup.ts"]
root --> n44["src/tools/sadiaafDeploy.ts"]
root --> n45["src/tools/sadiaafScoped.ts"]
root --> n46["src/tools/selfManagement.ts"]
root --> n47["src/tools/writeScoped.ts"]
n0 --> n9
n1 --> n9
n10 --> n9
n11 --> n9
n12 --> n9
n13 --> n9
n14 --> n28
n14 --> n9
n15 --> n5
n15 --> n9
n16 --> n9
n17 --> n5
n17 --> n9
n18 --> n9
n19 --> n18
n19 --> n9
n2 --> n9
n20 --> n5
n20 --> n9
n21 --> n22
n21 --> n4
n23 --> n22
n24 --> n9
n25 --> n9
n26 --> n9
n27 --> n9
n28 --> n9
n3 --> n9
n33 --> n23
n34 --> n9
n35 --> n9
n36 --> n9
n37 --> n9
n38 --> n9
n39 --> n1
n39 --> n10
n39 --> n11
n39 --> n12
n39 --> n13
n39 --> n14
n39 --> n15
n39 --> n16
n39 --> n17
n39 --> n18
n39 --> n19
n39 --> n2
n39 --> n20
n39 --> n21
n39 --> n22
n39 --> n24
n39 --> n25
n39 --> n26
n39 --> n3
n39 --> n33
n39 --> n34
n39 --> n35
n39 --> n36
n39 --> n37
n39 --> n4
n39 --> n41
n39 --> n42
n39 --> n43
n39 --> n44
n39 --> n46
n39 --> n47
n39 --> n5
n39 --> n7
n39 --> n8
n39 --> n9
n4 --> n22
n4 --> n23
n41 --> n9
n42 --> n9
n43 --> n22
n43 --> n23
n43 --> n9
n44 --> n9
n45 --> n9
n46 --> n29
n46 --> n30
n46 --> n31
n46 --> n32
n46 --> n9
n47 --> n0
n47 --> n13
n47 --> n17
n47 --> n27
n47 --> n38
n47 --> n43
n47 --> n45
n47 --> n46
n47 --> n9
n5 --> n9
n6 --> n30
n6 --> n9
n7 --> n9
n8 --> n9
```

- [src/tools/amfRegistry.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/amfRegistry.ts)
- [src/tools/boundedTrace.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/boundedTrace.ts)
- [src/tools/cleanupCacheFunds.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/cleanupCacheFunds.ts)
- [src/tools/cleanupPlan.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/cleanupPlan.ts)
- [src/tools/currentState.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/currentState.ts)
- [src/tools/durableAccounts.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/durableAccounts.ts)
- [src/tools/e2Activation.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/e2Activation.ts)
- [src/tools/e2Entry.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/e2Entry.ts)
- [src/tools/e2OwnerTools.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/e2OwnerTools.ts)
- [src/tools/format.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/format.ts)
- [src/tools/ggccCoverage.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/ggccCoverage.ts)
- [src/tools/gitBranchCommitCapability.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/gitBranchCommitCapability.ts)
- [src/tools/gitReadCapability.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/gitReadCapability.ts)
- [src/tools/gitSyncCapability.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/gitSyncCapability.ts)
- [src/tools/githubAuthorization.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/githubAuthorization.ts)
- [src/tools/githubControlPlaneRead.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/githubControlPlaneRead.ts)
- [src/tools/githubInventory.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/githubInventory.ts)
- [src/tools/githubLifecycle.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/githubLifecycle.ts)
- [src/tools/githubProjectAccess.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/githubProjectAccess.ts)
- [src/tools/githubProjectWorkflows.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/githubProjectWorkflows.ts)
- [src/tools/githubRegistryV2.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/githubRegistryV2.ts)
- [src/tools/governedContext.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/governedContext.ts)
- [src/tools/governedSessions.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/governedSessions.ts)
- [src/tools/governedTasks.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/governedTasks.ts)
- [src/tools/iamCapabilities.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/iamCapabilities.ts)
- [src/tools/infrastructureLifecycle.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/infrastructureLifecycle.ts)
- [src/tools/legacyFundsScoped.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/legacyFundsScoped.ts)
- [src/tools/legacyVhostsScoped.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/legacyVhostsScoped.ts)
- [src/tools/liveState.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/liveState.ts)
- [src/tools/mcpGitSync.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/mcpGitSync.ts)
- [src/tools/mcpReconcileS1ToMain.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/mcpReconcileS1ToMain.ts)
- [src/tools/mcpRuntimeDeploy.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/mcpRuntimeDeploy.ts)
- [src/tools/mcpS1ExactContentReconcile.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/mcpS1ExactContentReconcile.ts)
- [src/tools/missionContinuity.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/missionContinuity.ts)
- [src/tools/nigeriaScoped.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/nigeriaScoped.ts)
- [src/tools/oauthCorrelation.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/oauthCorrelation.ts)
- [src/tools/oauthWriteScope.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/oauthWriteScope.ts)
- [src/tools/observability.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/observability.ts)
- [src/tools/pleskProvisioning.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/pleskProvisioning.ts)
- [src/tools/readOnly.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/readOnly.ts)
- [src/tools/registrationPolicy.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/registrationPolicy.ts)
- [src/tools/resourceClassificationTools.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/resourceClassificationTools.ts)
- [src/tools/runtimeAttestation.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/runtimeAttestation.ts)
- [src/tools/s2LeafCleanup.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/s2LeafCleanup.ts)
- [src/tools/sadiaafDeploy.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/sadiaafDeploy.ts)
- [src/tools/sadiaafScoped.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/sadiaafScoped.ts)
- [src/tools/selfManagement.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/selfManagement.ts)
- [src/tools/writeScoped.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tools/writeScoped.ts)

## src/tracing

```mermaid
flowchart TD
root["src/tracing"]
root --> n0["src/tracing/boundedTraceContext.ts"]
```

- [src/tracing/boundedTraceContext.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/tracing/boundedTraceContext.ts)

## src/web

```mermaid
flowchart TD
root["src/web"]
root --> n0["src/web/admissionCatalogue.ts"]
root --> n1["src/web/admissions.ts"]
root --> n2["src/web/cockpitDeployments.ts"]
root --> n3["src/web/cockpitExplorers.ts"]
root --> n4["src/web/cockpitIam.ts"]
root --> n5["src/web/cockpitInfra.ts"]
root --> n6["src/web/cockpitObservability.ts"]
root --> n7["src/web/cockpitOsint.ts"]
root --> n8["src/web/cockpitPrCi.ts"]
root --> n9["src/web/cockpitProgram.ts"]
root --> n10["src/web/cockpitProjectReality.ts"]
root --> n11["src/web/cockpitRoutes.ts"]
root --> n12["src/web/cockpitShell.ts"]
root --> n13["src/web/cockpitToolInspector.ts"]
root --> n14["src/web/consoleUi.ts"]
root --> n15["src/web/escapeHtml.ts"]
root --> n16["src/web/iamCredentialRegistry.ts"]
root --> n17["src/web/infrastructureLifecycle.ts"]
root --> n18["src/web/requestRateLimit.ts"]
n1 --> n0
n1 --> n14
n10 --> n12
n10 --> n15
n11 --> n12
n11 --> n18
n11 --> n7
n12 --> n10
n12 --> n13
n12 --> n14
n12 --> n15
n12 --> n2
n12 --> n3
n12 --> n4
n12 --> n5
n12 --> n8
n12 --> n9
n13 --> n12
n13 --> n15
n16 --> n14
n17 --> n14
n2 --> n12
n2 --> n15
n3 --> n12
n3 --> n15
n4 --> n12
n4 --> n15
n5 --> n15
n6 --> n15
n7 --> n14
n7 --> n15
n8 --> n12
n8 --> n15
n9 --> n15
```

- [src/web/admissionCatalogue.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/web/admissionCatalogue.ts)
- [src/web/admissions.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/web/admissions.ts)
- [src/web/cockpitDeployments.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/web/cockpitDeployments.ts)
- [src/web/cockpitExplorers.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/web/cockpitExplorers.ts)
- [src/web/cockpitIam.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/web/cockpitIam.ts)
- [src/web/cockpitInfra.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/web/cockpitInfra.ts)
- [src/web/cockpitObservability.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/web/cockpitObservability.ts)
- [src/web/cockpitOsint.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/web/cockpitOsint.ts)
- [src/web/cockpitPrCi.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/web/cockpitPrCi.ts)
- [src/web/cockpitProgram.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/web/cockpitProgram.ts)
- [src/web/cockpitProjectReality.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/web/cockpitProjectReality.ts)
- [src/web/cockpitRoutes.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/web/cockpitRoutes.ts)
- [src/web/cockpitShell.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/web/cockpitShell.ts)
- [src/web/cockpitToolInspector.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/web/cockpitToolInspector.ts)
- [src/web/consoleUi.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/web/consoleUi.ts)
- [src/web/escapeHtml.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/web/escapeHtml.ts)
- [src/web/iamCredentialRegistry.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/web/iamCredentialRegistry.ts)
- [src/web/infrastructureLifecycle.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/web/infrastructureLifecycle.ts)
- [src/web/requestRateLimit.ts](https://github.com/Patricked-code/MCP/blob/1143a997e99f0e4442833be89946556ea835b860/src/web/requestRateLimit.ts)
