# Autorités à consulter

| Question | Source |
|---|---|
| Quel compte est déclaré actif dans le runtime ? | Fichier résolu par `MCP_GITHUB_ACCOUNTS_FILE`, par défaut `/app/data/github-accounts.json`. Comparer au fichier versionné `data/github-accounts.json`. |
| Quel principal peut sélectionner ce compte ? | `.mcp/identity-policy.json` et politique effectivement chargée par le runtime |
| Quelle opération est permise ? | Garde MCP de l’outil, autorisations GitHub sur la cible exacte et protections applicables |
| Quel serveur a été observé ? | Reçu daté du serveur concerné et projection IAM-09 |
| Quelle révision s’exécute ? | Attestation Governed Deploy et état réconcilié du Bridge |
| Quel dépôt S2 est déclaré ? | `data/mcp-git-registry.json`, entrées `repoMappings` pour S2 et périmètre de l’outil correspondant |
