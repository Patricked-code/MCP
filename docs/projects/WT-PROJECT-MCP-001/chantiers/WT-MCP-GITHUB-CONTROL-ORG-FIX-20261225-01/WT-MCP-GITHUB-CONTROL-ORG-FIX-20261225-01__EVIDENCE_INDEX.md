# Points de contrôle

| Preuve | Portée |
|---|---|
| [W6–W8](https://github.com/Patricked-code/MCP/issues/441#issuecomment-7445036102) | Authentification et inventaire S1 |
| [IAM-09](https://github.com/Patricked-code/MCP/issues/441#issuecomment-7498761417) | Contrats de projection par hôte |
| [Parité des comptes](https://github.com/Patricked-code/MCP/issues/441#issuecomment-7782938689) | Droits rapportés par connexion |
| [Première recette](https://github.com/Patricked-code/MCP/issues/606#issuecomment-8100613969) | Quatre lectures MCP réussies sur six |
| [Checkpoint E2](https://github.com/Patricked-code/MCP/issues/606#issuecomment-8101885636) | Reprise GitHub |
| [Origine du statut](https://github.com/Patricked-code/MCP/issues/606#issuecomment-8108989108) | Séparation entre admission et preuve S2 |
| [Tests sur la base historique](https://github.com/Patricked-code/MCP/commit/fd04e66fa6d6b9b5f0fdbe1c1603b31052a2dfd5) | Reproduction avant correction |
| [Intégration #620](https://github.com/Patricked-code/MCP/pull/620) et [déploiement](https://github.com/Patricked-code/MCP/actions/runs/52059680693) | Activation du compte secondaire et liaison IAM |
| [Recette sur S1](https://github.com/Patricked-code/MCP/issues/606#issuecomment-8112452296) | Six lectures et refus du propriétaire inconnu |
| [Contrôles négatifs](https://github.com/Patricked-code/MCP/issues/606#issuecomment-8109556011) et [tests du registre](https://github.com/Patricked-code/MCP/blob/f229298f563701a7ff0b453660548cca72d7c19c/tests/githubControlRegistry.test.ts) | Distinguer les refus observés en ligne des cas exercés par les tests |
| [Reprise E2](https://github.com/Patricked-code/MCP/issues/606#issuecomment-8125855255) | Intégration de #613 après synchronisation de la branche |
| [Publication #613](https://github.com/Patricked-code/MCP/actions/runs/52142746844) et [déploiement](https://github.com/Patricked-code/MCP/actions/runs/52142746864) | Génération et publication réussies, puis demande de réconciliation G1 |
| [Réconciliation #624](https://github.com/Patricked-code/MCP/pull/624) et [déploiement](https://github.com/Patricked-code/MCP/actions/runs/52143682264) | G1 aligné. Le verdict documentaire global reste distinct. |
| [Publication #624](https://github.com/Patricked-code/MCP/actions/runs/52143682232) et [état publié](https://github.com/Patricked-code/MCP/blob/8d9df3e49c91651e05477be436f019cae9109e75/knowledge/CURRENT_STATE.json) | Projection de `f229298f563701a7ff0b453660548cca72d7c19c` |
| [Demande IAM-09](https://github.com/Patricked-code/MCP/issues/441#issuecomment-8085852439) | Destination et reçus S2 à établir |

## Lectures par propriétaire sur S1

Les identifiants suivants proviennent de la [recette du 27 décembre 2026 à 05:03 UTC](https://github.com/Patricked-code/MCP/issues/606#issuecomment-8112452296). Ils identifient les dépôts, sans attribuer de droits à une identité.

| Propriétaire | Premier dépôt et ID | Second dépôt et ID |
|---|---|---|
| Patricked-code | MCP · 1285534440 | financialdata · 1328416064 |
| chainsolutions-wealthtech | Looping- · 1456213061 | chkc-universal · 1489975112 |
| Wealthtechinnovations | api_opcv · 895977310 | front_end_opcvm · 895972649 |

Les refus réels documentés sont `GITHUB_CONTROL_ORG_NOT_ALLOWED` pour un propriétaire absent et `GITHUB_CONTROL_REPOSITORY_NOT_ALLOWED` pour le dépôt `..`. Le second contrôle est antérieur à #620. Les cas de principal incompatible, de référence ambiguë, de preuve périmée et d’opération réservée aux organisations sont couverts par la suite de tests.
