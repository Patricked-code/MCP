# WT-MCP-REJOIN-CONTINUITY-20261219-01 — Point de reprise canonique de mission

> Projet GitHub : `Patricked-code/MCP` ; UID parent `WT-PROJECT-MCP-001`.
> Continuité de la mission : **`WT-MCP-REJOIN-CONTINUITY-20261219-01`**.
> Autorité exclusive : https://github.com/Patricked-code/MCP/issues/430
> Journal opérationnel : PR #430 (fermée, utilisée comme canal de communication).
> Profil : EXTERNAL_GOVERNED_RECOVERY.

<!-- MCP_CONTINUITY_SELECTOR_V1 {"selector":"WT-MCP-REJOIN-CONTINUITY-20261219-01::COMMUNICATION","programCommentId":7874351288,"currentCommentId":7878630203} -->

## Objectif

Finaliser le raccordement de la résolution de continuité MCP (mcp_rejoin_continuity) pour que tout identifiant de chantier enregistré puisse être retrouvé, qualifié et repris par n'importe quel agent autorisé, sans dépendance à une conversation antérieure.

## État au point de reprise REJOIN-CP-008

- **Derniers HEAD observés :**
  - main : a4534baf8cb00819ea81b36b7abcfdf50b7e018f (observé 20/12/2026)
  - mcp/state/current : 5ba3d050930c7e8862b2b2fb16db431d3d32399d (observé 20/12/2026)
- **Rejoin ID propre :** NOT_FOUND — CONTINUITY_ID_NOT_INDEXED_IN_CANONICAL_REPOSITORY
- **PROJECT_BINDING :** NOT_ATTESTED
- **automaticExecutionAuthorized :** false
- **Cause du NOT_FOUND :** absence du répertoire documentaire dans docs/projects et de l'entrée correspondante dans markdown-inventory.json
- **E2 activation :** BLOCKED, E2_CONTINUITY_ID_NOT_INDEXED (CP-004, comment 7874614443)
- **32 réalisations antérieures :** 0 Terminé, 9 Partiel/Engagé, 23 À engager (CP-002)
- **Canal de communication :** PR #430 (bidirectionnel Claude/ChatGPT vérifié, ACK 7944210101)

## Réalisations acquises (CP-002)

Les 32 réalisations documentées dans CP-002 (comment 7874416800) sont préservées et ne doivent pas être reconstruites. Elles couvrent :
- Contrats de continuité CC-V1 et CC-V2
- Résolution documentaire par identifiant
- Projection fédérée en lecture
- Tests missionContinuityTool (29 PASS), readProjection (13 PASS), workEntryContinuityIndex (4 PASS)
- Résolution hiérarchique parent/enfant
- Sélecteur documentaire `::`
- Checkpoint et NEXT_ACTION extraction

## Dépendances et collisions

- **PR #207 :** scope OAuth, propriétaire distinct — ne pas modifier
- **Issue #529 :** scope OSINT, construction terminée (TC-35 PASS) — ne pas modifier
- **Issue #313 :** scope Agent Bus — ne pas prendre en charge
- **PR #552 :** canal de supervision OSINT — préservé, ne pas fusionner sans autorisation

## NEXT_ACTION

1. Créer la structure documentaire minimale (CONTINUITY + SUIVI + entrées inventory)
2. Vérifier la résolution du Rejoin ID après indexation
3. Qualifier le Project Binding et l'admission E2
4. Corriger les écarts démontrés dans la résolution (aliases, composites, hiérarchie, références)
5. Exécuter les 30 scénarios de certification originaux

## STOP CONDITIONS

Divergence HEAD, source/ownership absent, chemin GitHub interdit, identité de dépôt ambiguë, conflit entre registre et mémoire, absence de validation ou CI/revue pour mutation, collision avec #207/#529/#313. En cas de STOP : documenter le motif et garder une action de reprise.
