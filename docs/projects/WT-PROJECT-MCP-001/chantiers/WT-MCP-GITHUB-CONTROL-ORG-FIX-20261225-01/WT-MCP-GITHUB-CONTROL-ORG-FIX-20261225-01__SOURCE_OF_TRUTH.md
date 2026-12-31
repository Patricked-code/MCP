# Autorités à consulter

| Question | Source |
|---|---|
| Quel compte est déclaré actif dans le runtime ? | Fichier résolu par `MCP_GITHUB_ACCOUNTS_FILE`, par défaut `/app/data/github-accounts.json`. Comparer au fichier versionné `data/github-accounts.json`. |
| Quel principal peut sélectionner ce compte ? | `.mcp/identity-policy.json` et politique effectivement chargée par le runtime |
| Quelle opération est permise ? | Garde MCP de l’outil, autorisations GitHub sur la cible exacte et protections applicables |
| Quel serveur a été observé ? | Reçu daté du serveur concerné et projection IAM-09 |
| Quelle révision s’exécute ? | Attestation Governed Deploy et état réconcilié du Bridge |
| Quel dépôt S2 est déclaré ? | `data/mcp-git-registry.json`, entrées `repoMappings` pour S2 et périmètre de l’outil correspondant |

## Architecture de résolution du propriétaire

1. Les outils de [lecture](https://github.com/Patricked-code/MCP/blob/f229298f563701a7ff0b453660548cca72d7c19c/src/tools/githubControlPlaneRead.ts) et de [cycle de vie](https://github.com/Patricked-code/MCP/blob/f229298f563701a7ff0b453660548cca72d7c19c/src/tools/githubLifecycle.ts) passent par [le contrôle de la cible](https://github.com/Patricked-code/MCP/blob/f229298f563701a7ff0b453660548cca72d7c19c/src/github/controlOwner.ts). Il vérifie la forme du propriétaire et du dépôt, la cible retournée et les opérations réservées aux organisations.
2. [Le résolveur du registre](https://github.com/Patricked-code/MCP/blob/f229298f563701a7ff0b453660548cca72d7c19c/src/tools/durableAccounts.ts) refuse les conflits, les doublons et les comptes inactifs. Avec un principal OAuth admis, il exige une entrée de type `user` ou `organization` pour le propriétaire demandé. Le transport historique sans principal vérifié reste borné à l’organisation configurée par `GITHUB_ORG`.
3. [La politique](https://github.com/Patricked-code/MCP/blob/f229298f563701a7ff0b453660548cca72d7c19c/src/github/identityPolicy.ts) et [la sélection IAM](https://github.com/Patricked-code/MCP/blob/f229298f563701a7ff0b453660548cca72d7c19c/src/github/identityResolution.ts) utilisent le principal et le contexte explicite. Une liaison exacte de dépôt prime sur la portée propriétaire. Une interdiction ciblée ne déclenche aucun essai avec un autre compte. L’absence de liaison, une ambiguïté ou une observation périmée interrompt la sélection.
4. Le registre associe `credentialRef` et `tokenFile` à la connexion, y compris via `additionalAccountCredentials`. La sélection d’une référence ne vaut pas permission. Les contrôles d’écriture, protections de branche et droits effectifs sur la cible restent applicables à chaque opération.

La [projection IAM-09](https://github.com/Patricked-code/MCP/blob/f229298f563701a7ff0b453660548cca72d7c19c/src/github/credentialAccessProjection.ts) distingue l’installation sur S2, l’authentification sur S2 et l’égalité entre hôtes. À cette révision, ces trois valeurs restent `UNVERIFIED`. Une lecture depuis S1, une URL Git ou une connexion SSH ne suffit à en établir aucune.
