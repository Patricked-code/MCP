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

## 29 décembre 2026 · Reçu IAM-09 GitHub CLI S2

- [PR #637](https://github.com/Patricked-code/MCP/pull/637) · CI [52412958494](https://github.com/Patricked-code/MCP/actions/runs/52412958494), [52412961985](https://github.com/Patricked-code/MCP/actions/runs/52412961985), CodeQL [52412960559](https://github.com/Patricked-code/MCP/actions/runs/52412960559), fusion `fb40d02817dd889b505adc06bcabb86e22ff2bad`.
- [Deploy](https://github.com/Patricked-code/MCP/actions/runs/52413335109), [#638](https://github.com/Patricked-code/MCP/pull/638), [état réconcilié](https://github.com/Patricked-code/MCP/actions/runs/52414487505), V2068 : main, S1 et runtime `601e500f4aeb7e32de2032e5d104b71ce15bd9f8`.
- [Preuve opérateur A-B-A-B](https://github.com/Patricked-code/MCP/issues/606#issuecomment-8167207400) puis [observation indépendante OIDC](https://github.com/Patricked-code/MCP/actions/runs/52415282797/artifacts/18100527464), SHA256 du reçu : `7742adc1d0d895c80631e3dfad338e2feedc9ba94b5521f51c62d1fbaaf34662`. Aucun droit accordé ou secret publié.

| Identité GitHub authentifiée | Dépôt et ID GitHub | Lecture |
|---|---|---|
| Wealthtechinnovations · 94637590 | api_opcv · 895977310 | OBSERVED_READ |
| Wealthtechinnovations · 94637590 | front_end_opcvm · 895972649 | OBSERVED_READ |
| Patricked-code · 270385782 | Stablecoin · 1227251709 | OBSERVED_READ |

Le workflow OIDC cible S2, sans fallback SSH du workflow. Il constate 3/3 lectures avec les références S2 isolées, et ne teste pas le helper Git local. Les refus de slot invalide, de substitution d'identité et de paramètre frontend sont testés en CI ; ils ne sont pas assimilés à des refus live supplémentaires. [Trace #606](https://github.com/Patricked-code/MCP/issues/606#issuecomment-8168898962) et [IAM #441](https://github.com/Patricked-code/MCP/issues/441#issuecomment-8168899239).

## 29 décembre 2026 · Delta #641–#643

[PR #641](https://github.com/Patricked-code/MCP/pull/641), fusion `ff93fa13f35bcd9065ae4d32f6c2a8b896e7e405`. [Preuve indépendante #642](https://github.com/Patricked-code/MCP/actions/runs/52419590091/artifacts/18102820428), SHA256 `a7ec81dda509412811edc4e26c962a51112bf2fc9f4303b63d46679bd6ff050c` et output SHA256 `e50f5f6e06822065e43cecde5082a2611b16923ba7476cbdfa8d71822d215340` vérifiés. Les trois dépôts ci-dessus : OBSERVED_READ et OBSERVED_ISOLATED_HELPER. Recette web authentifiée positive à 00:47 UTC après correction du 403, trois lignes affichées. [#643](https://github.com/Patricked-code/MCP/pull/643), G1 V2078, GitHub/S1/runtime `2ba3008386f09366fe3a2a4c8792b7435e65044b`. [Checkpoint #606](https://github.com/Patricked-code/MCP/issues/606#issuecomment-8169721234). Aucun secret modifié ; aucune attestation de routage persistant ou d'égalité inter-hôtes.
