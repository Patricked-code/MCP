# Suivi d’exploitation

Au contrôle du 27 décembre 2026, le preflight E2 V2007 indiquait GitHub, S1 et runtime alignés sur `b55d76f7cbc9461b44e7a9f7df30c6b4db7f7113`. Les trois contextes répondaient HTTP 200 au diagnostic du Bridge. La configuration secondaire portait toujours l’ancien statut.

Les trois correspondances S2 déclarées en lecture ont été comparées aux dépôts distants observés. L’identité Git utilisée localement reste à attester. Pour toute évolution ultérieure, consulter le [journal de la mission](https://github.com/Patricked-code/MCP/issues/606) et la révision live.

## 27 décembre 2026 · Après #620, #613 et #624

L’observation V2007 ci-dessus précède l’intégration de [#620](https://github.com/Patricked-code/MCP/pull/620). À 05:03 UTC, les six lectures du [journal de recette](https://github.com/Patricked-code/MCP/issues/606#issuecomment-8112452296) ont réussi sur S1. Les [deux fichiers de #613](https://github.com/Patricked-code/MCP/pull/613/files) ont été intégrés à 17:09 UTC. Le déploiement a déclenché [#624](https://github.com/Patricked-code/MCP/pull/624) pour le seul état de production.

À 17:20 UTC, [G1 V2022](https://github.com/Patricked-code/MCP/actions/runs/52143682264/job/161239644338) a constaté l’alignement sur `f229298f563701a7ff0b453660548cca72d7c19c`. Le [rapport documentaire](https://github.com/Patricked-code/MCP/actions/runs/52143682264/artifacts/17989671739) distingue cet alignement de la certification du dépôt. Deux des 24 écarts hiérarchiques concernent ce chantier. La [table des autorités](./WT-MCP-GITHUB-CONTROL-ORG-FIX-20261225-01__DOCUMENT_AUTHORITIES.md) rattache l’architecture et la cartographie à leurs sources locales. Vérifier la disparition de ces deux écarts dans le prochain rapport. La couverture sémantique et celle des registres en service restent à établir à l’échelle du dépôt.

La [publication](https://github.com/Patricked-code/MCP/actions/runs/52143682232) couvre 1 157 fichiers sur 1 157. Les dix empreintes de l’archive générée ont été vérifiées. Dans la branche publiée, le fichier `discovery/TOOL_SOURCE_LINKS.json` est enrichi après cette vérification. La réconciliation de son empreinte relève de la [PR existante #616](https://github.com/Patricked-code/MCP/pull/616). Conserver le suivi de ce point séparément du correctif de taille de #613.

La [qualification S2](./WT-MCP-GITHUB-CONTROL-ORG-FIX-20261225-01__IMPLEMENTATION_PLAN.md) attend encore des preuves indépendantes. La réussite sur S1 ne clôture pas #606.

## 28 décembre 2026 · IAM-09 — observation des routes S2

Le registre des comptes est actif pour les deux utilisateurs ; cela n'atteste pas l'installation ou l'authentification S2. La collecte OIDC existante reçoit le probe borné `mcp_iam09_s2_credential_routes` (cible S2 uniquement). Elle sélectionne les correspondances S2 en lecture du GitRegistry et les comptes utilisateurs du registre canonique ; elle refuse les doublons, les chemins hors périmètre et les références ambiguës. Elle inspecte les déclarations Git sans invoquer de helper, sans lire de magasin de credentials et sans retourner de configuration brute. Un magasin déclaré ne prouve ni sa présence, ni sa séparation, ni son autorisation IAM. Le résultat reste PARTIAL, sans permission accordée, avec `s2Authentication=UNVERIFIED`.

**Critère de clôture indépendant :** l'autorité IAM (#441, commentaire [8085852439](https://github.com/Patricked-code/MCP/issues/441#issuecomment-8085852439)) doit identifier les destinations S2 et leur identité d'exécution réellement approuvées. Après confirmation, un observateur indépendant authentifié sur S2 devra vérifier les deux principaux GitHub (login et identifiant numérique concordants), l'accès en lecture aux correspondances exactes, l'absence de substitution et les refus négatifs, sans exposer de secret ni modifier d'identifiant. Une simple déclaration Git, une preuve S1 ou un transport non attesté ne suffit pas. Ne pas réintroduire `pending_s2_token_sync` comme garde d'admission S1 et ne pas imposer la copie du secret S1 si l'architecture IAM approuvée prévoit une autre source.
