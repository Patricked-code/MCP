# WORKERS / GitHub Project n°4 — Diagnostic MCP en lecture seule

## Finalité et autorité
- Cible unique : GitHub Projects moderne, propriétaire **personnel** `Patricked-code`, n° **4** ; visibilité observée mais jamais modifiée.
- Contrainte : ne pas confondre GitHub Project V2 avec le `GithubProjectResolution` applicatif de GitRegistry.
- Priorité projet WORKERS : **mémoire canonique** (sources originales privées et index public contrôlé), pas création automatique de code/agents.
- Cette tranche ajoute seulement un outil de lecture, sans modifier les permissions, sans créer de token, sans accès aux contenus privés.

## Outil MCP
`github_project_access_preflight` passe par `githubJsonRequestWithPersonalProjectsCredential`, limité aux requêtes de lecture de `src/github/projectsReadCredential.ts`. Sans jeton Projects déclaré, il réutilise le jeton serveur existant et les restrictions réseau GitHub du MCP.

La requête GraphQL fixe l'owner, le numéro et vérifie :
- `viewer.login` = `Patricked-code` ;
- `user.projectV2(number:4)` est effectivement résolu ;
- `public` est un booléen attesté (`true` ou `false`), numéro 4 et URL correspondante ;
- `viewerCanUpdate` (indicateur seulement, **pas une autorisation d'écriture**).

Sortie : code de résultat borné, URL, titre, ID GraphQL et indicateur de mise à jour. Jamais de jeton, de réponse brute ni de message d'erreur GraphQL.

## États et conditions de reprise
- `READ_ACCESS_VERIFIED` : l'identité et la lecture sont confirmées, **pas** la permission d'écriture.
- `GITHUB_REQUEST_UNAVAILABLE` : disponibilité ou auth non prouvée, aucun droit présumé.
- `GITHUB_GRAPHQL_REJECTED` : requête refusée ; vérifier la portée du token, ne jamais la modifier automatiquement.
- `GITHUB_PRINCIPAL_MISMATCH` : mauvais compte, arrêt.
- `PROJECT_UNAVAILABLE_OR_UNAUTHORIZED` : absence ou interdiction indiscernables, aucun projet à créer.
- `PROJECT_IDENTITY_MISMATCH` : owner, URL, numéro ou visibilité inattendus, arrêt.

## Gouvernance
1. Exécuter les tests locaux de l'outil, puis la CI complète sur la PR.
2. Faire examiner l'ajout dans le catalogue MCP et la cartographie des fonctions ; la PR reste **Draft**.
3. Ne fusionner ni déployer sans accord explicite et procédure Governed Deploy MCP existante.
4. Après déploiement et attestation S1/main/runtime, appeler l'outil et enregistrer le résultat sans secrets.
5. En cas de réussite seulement, préparer l'adaptateur **d'écriture documentaire gouvernée**, distinct de la lecture et des droits repository.
6. Maintenir `Patricked-code/4` comme cockpit **public** et ne jamais y copier automatiquement les conversations originales.

## Correctif candidat de credential personnel Projects (2026-11-22)

**Constat vérifié :** le propriétaire confirme qu'il ouvre personnellement
`https://github.com/users/Patricked-code/projects/4/` dans son navigateur.
Le jeton serveur existant authentifie `Patricked-code` et lit les dépôts,
mais la requête GraphQL `user.projectV2(number:4)` retourne `null` sans erreur.
Le type exact du jeton existant n'est pas encore attesté.

**Limitation officielle :** GitHub ne prend pas en charge les Projects
appartenant à un utilisateur avec les personal access tokens fine-grained.
Pour la lecture de Projects V2 personnels, GitHub documente le scope minimal
`read:project` d'un **personal access token (classic)**.
Voir https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens
et https://docs.github.com/en/issues/planning-and-tracking-with-projects/automating-your-project/using-the-api-to-manage-projects

**Raccordement au registre IAM (révisé le 31/12/2026, remplace le chemin fixe de novembre) :**
- Le jeton Projects est une référence du registre des comptes existant
  (`MCP_GITHUB_ACCOUNTS_FILE`), sous `WT-IAM-20261205-01`. Il se déclare dans
  `additionalAccountCredentials` du compte `Patricked-code`, sous la référence
  `WT-CRED-GITHUB-S1-PROJECTS-READ`. Aucun second registre, aucun chemin codé en dur.
- Référence non déclarée (état actuel) : le jeton serveur reste utilisé, comme avant.
  Un fichier présent mais non déclaré n'est jamais ouvert.
- Référence déclarée mais fichier absent ou non conforme, compte inactif ou en double,
  registre illisible ou en conflit : la lecture échoue. Le jeton des dépôts n'est pas
  utilisé à sa place.
- Le fichier doit être ordinaire, sans lien symbolique ni droit pour le groupe et les
  autres (0600). Il ne remplace jamais `/app/secrets/github_token`.
- Seules les six requêtes de lecture versionnées passent, comparées en entier. Une
  deuxième opération, un champ ajouté ou un `operationName` est refusé avant tout envoi.
- Aucun jeton, en-tête Authorization ou message GitHub brut n'est renvoyé. La visibilité
  du Project n'est jamais modifiée.

**Activation gouvernée (non réalisée par ce patch) :**
1. Le propriétaire crée, hors conversation, un jeton classique `read:project` seul, sous
   `Patricked-code`, avec une date d'expiration.
2. Il dépose le fichier sur S1 dans `secrets/`, puis la référence est ajoutée au registre
   des comptes par la procédure IAM. Déposer le fichier avant de déclarer la référence.
3. CI, revue indépendante, accord explicite du propriétaire, fusion, Governed Deploy et
   attestation des SHA précèdent tout test de production.
4. Relancer `github_project_access_preflight` puis
   `github_project_v2_inventory`; comparer l'URL, le numéro, l'identité,
   le Node ID et la visibilité observée, sans mutation.
5. En cas d'échec : conserver le résultat en preuve, ne pas promouvoir les
   fonctions d'écriture, ne pas élargir les permissions à l'aveugle.


## Découverte universelle des Projects du propriétaire (extension candidate PR #450)

Nouvelle famille de **quatre outils MCP read-only**, sans nouveau serveur,
sans répertoire canonique concurrent ni registre des tâches supplémentaire :

| Outil | Entrée | Sortie | Limite |
|---|---|---|---|
| `github_projects_discover` | compte connu, pageSize, after | une page des Projects et cursor | max 100 éléments/page |
| `github_projects_inventory` | compte connu, maxPages | liste paginée + preuve complete/partial | max 20 pages |
| `github_project_inspect` | compte connu, numéro | identité, champs, vues, compteurs | 50 champs/vues; statut partiel possible |
| `github_projects_reconcile` | compte connu, maxPages | candidats de jointure avec GitRegistry | preview uniquement |

**Owners autorisés lors de cette tranche :** deux comptes personnels
`Patricked-code`, `Wealthtechinnovations` et l'organisation
`chainsolutions-wealthtech`, conformément aux identités déclarées dans MCP.
La découverte respecte les projets accessibles au credential authentifié ;
la complétude prouve seulement l'exhaustivité *de la visibilité de ce credential*,
pas l'existence ou l'absence de projets privés hors de son périmètre.
Les réponses le disent : `completenessScope=CREDENTIAL_VISIBLE_ONLY`, et
`knownWorkersProject4Observation` vaut `VISIBLE`, `NOT_VISIBLE_TO_CREDENTIAL`
ou `UNVERIFIED`, jamais « absent ».

**API officielles :**
- User : `user(login) { projectsV2(first, after) }`.
- Organisation : `organization(login) { projectsV2(first, after) }`.
- Inspection : `projectV2(number)` avec variables validées, sans interpolation.
- Pagination par `pageInfo.hasNextPage/endCursor`, contrôle des doublons,
  du compte, de l'URL et du total ; arrêt borné explicite si le résultat est partiel.

**Gouvernance :** la réconciliation retourne uniquement des candidats et
`requiresExistingGitRegistryJoin=true`. Aucun enregistrement
GitRegistry, chantier, Issue ou GitHub Project n'est créé. Les originaux des
conversations WORKERS restent privés ; visibilité GitHub Project préservée.
L'accès aux Projects personnels dépend du jeton Projects décrit plus haut, déclaré au
registre IAM ; il nécessite une autorisation de fusion et de déploiement.

## Inventaire en lecture seule des automatisations natives du Project (2026-11-22)

La page du Project personnel `Patricked-code/4/workflows` désigne les
**automatisations natives du GitHub Project** et non les workflows
`/.github/workflows/*.yml` de GitHub Actions, ni les workflows internes
de Loop Engineering/MCP. Ces trois espaces restent distincts.

**GraphQL officiel vérifié :** `ProjectV2.workflows(first: 50)` avec
`totalCount`, `pageInfo { hasNextPage endCursor }` et
`nodes { id number name enabled createdAt updatedAt }`.
Référence : https://docs.github.com/en/graphql/reference/projects

Le même `github_project_inspect(owner, number)` candidat expose désormais
`workflows`, `workflowCount`, `workflowsComplete`,
`workflowsNextCursor`, avec contrôle d'identité de Project, sans afficher
de jeton ni envoyer de mutation. Une réponse contenant plus de 50 workflows
est qualifiée `PARTIAL`, jamais `SUCCESS_READ_ONLY` prétendument exhaustive.
Un champ GraphQL manquant entraîne un échec explicite, pas un inventaire vide.

**Limites de ce lot :** aucun inventaire réel n'a été récupéré du Project n°4
tant que le credential Projects API n'est pas provisionné et que la PR n'est
pas déployée. La documentation publique décrit l'activation des automatisations
natives depuis l'interface GitHub, mais ne documente pas une API GraphQL
générale pour **créer ou modifier** leurs règles complètes. Les
opérations de mutation native et les règles de déclenchement détaillées
restent `NOT_VERIFIED_NOT_IMPLEMENTED`. Ne pas remplacer ces règles
avec des GitHub Actions implicites ; étudier d'abord l'équivalence
fonctionnelle et l'autorité de chaque mécanisme.

## API officielle
https://docs.github.com/en/issues/planning-and-tracking-with-projects/automating-your-project/using-the-api-to-manage-projects

## Composition des capacités GitHub Projects (extension du même périmètre)

Les quatre outils additionnels sont exposés depuis le catalogue de lecture MCP existant,
sans créer de second serveur, de Task Queue, de registre d'autorité ou de pipeline de déploiement :

| Outil | Contrat | Autorité |
| --- | --- | --- |
| `github_project_v2_workflow_catalogue` | Liste statutaire des workflows implémentés et des gaps | Gouvernance MCP existante |
| `github_project_v2_inventory` | Lecture GraphQL bornée (50 champs, 50 vues, compteur d'items) | GitHub Project personnel n°4 |
| `github_project_v2_workflow_preflight` | Vérifie un workflow (accès, identité, pagination, conditions) sans mutation | Identité et client GitHub MCP existants |
| `github_project_v2_workflow_run_readonly` | Composition séquentielle de contrôles de lecture | Contrats MCP, GitHub GraphQL |

Workflows **exécutables en lecture seule** :
`ACCESS_PREFLIGHT`, `PROJECT_INVENTORY`, `CANONICAL_MEMORY_PREVIEW`,
`PROJECT_RECONCILE_PREVIEW`.

Workflows **déclarés mais bloqués** :
`CANONICAL_MEMORY_INGEST` (sources conversationnelles originales non collectées),
`PROJECT_BOOTSTRAP_APPLY` et `PROJECT_SYNC_APPLY` (absence d'adaptateur d'écriture gouverné),
`PROJECT_GOVERNED_DEPLOY` (réutiliser le pipeline existant, aucun second déploiement).

La liste candidate des champs/vues est **une projection publique minimale de comparaison**.
Aucun champ, vue, draft issue, texte de conversation ou enregistrement privé n'est créé
par ces outils. Les sorties sont des preuves de lecture courantes : non persistées,
elles ne constituent pas un registre canonique de mémoire et ne certifient pas les permissions de mutation.

Si l'identité GitHub ne correspond pas exactement à `Patricked-code`, si l'ID/URL/visibilité
ne concordent pas, si la pagination indique une lecture partielle ou si GitHub GraphQL
répond avec une erreur, l'orchestration échoue **fermée**, sans tentative d'écriture.
Les messages d'erreur GraphQL bruts et les jetons ne sont jamais restitués.

## Contrôle de non-régression et déploiement

- Les nouvelles fonctions sont enregistrées sous surface `read`, via `registerReadOnlyTools`.
- Le contrat de catalogue `.mcp/function-cartography.json` est mis à jour avec les outils et digests.
- Les tests simulent les réponses GitHub, dont erreurs GraphQL, identité étrangère, pagination et absence de mutation.
- La CI doit passer intégralement, sur le SHA exact de PR.
- Le déploiement utilise exclusivement `.github/workflows/mcp-deploy.yml`, avec attestation S1 et runtime.
- La mémoire canonique WORKERS (sources privées) reste la première priorité métier.

## Réconciliation canonique de la PR #450 (31/12/2026)

| Élément | Valeur vérifiée |
|---|---|
| Projet parent | `WT-PROJECT-MCP-001` |
| Chantier d'origine | WORKERS, priorité « mémoire canonique commune » : PR #448 (fusionnée le 22/11/2026), puis PR #450 |
| Identifiant de continuité d'origine | Aucun n'est déclaré dans #448 ni #450. Aucun n'est créé ici |
| Autorité actuelle du besoin | Issue #235, dossier D07 de `WT-PROJECT-MCP-001::PROJECT5-FEDERATION` |
| Programme et lot | #177, `TB-W3-GGCC-GH-ISSUES-PROJECTS` (`READY`), recette `TB-W4-GGCC-E2E` (`BLOCKED`) |
| Documents fondateurs | Cette fiche ; #448, commentaires 7078273640 et 7078426368 ; #450, commentaire 7078924531 ; #235, commentaires 7927090260 et 8230574586 |
| Autorité des jetons | #441, `WT-IAM-20261205-01` ; propriétaires GitHub : #606 |

WORKERS reste un périmètre mémoire distinct du Project 5. D07 réutilise la capacité de
lecture ; il ne remplace pas le chantier d'origine.

**Ce que chaque travail apporte**

| Sujet | Déjà sur `main` | Apporté par #450 | Relève d'un autre travail |
|---|---|---|---|
| Project 4 | Cinq outils de lecture ciblés sur le n° 4 | Compatibilité conservée | Mémoire privée WORKERS, écritures |
| Project 5 et autres | Rien de générique | Découverte, inventaire, inspection, candidats de jointure | Items et valeurs de champs, plan et écriture (D07-d/e), `/project5` (D10, #236) |
| Rattachements | GitRegistry, Project Binding | Candidats non persistés | D06, #529 |
| Identité, mémoire, modèles | #397, #555, #621, #648 | Rien | D04, D05, D11 |
| Bus interagents | #313 | Rien | #313 |

**Conditions de recette d'origine (#448) :** identité et Node ID du Project vérifiés
indépendamment, type et portée du jeton vérifiés auprès du fournisseur sans l'exposer, puis
préflight, inventaire et `CANONICAL_MEMORY_PREVIEW`. Les écritures et l'ingestion privée
restent bloquées.

### Lecture réelle possible par propriétaire

Sources : documentation GitHub relue le 31/12/2026, registre versionné et état en direct.
« Attendu » n'est pas « observé » : aucun Project n'a encore été lu par le MCP.

| Propriétaire | Type | Jeton actuel sur cette route | Jeton fine-grained | Jeton classique `read:project` de `Patricked-code` |
|---|---|---|---|---|
| `Patricked-code` | Utilisateur | Observé : Project 4 non visible | Impossible, Projects personnels non pris en charge | Attendu : publics et privés |
| `Wealthtechinnovations` | Utilisateur | Non observé | Impossible, même limite | Attendu : publics, et privés partagés avec `Patricked-code` ; les autres privés demandent un jeton de ce compte |
| `chainsolutions-wealthtech` | Organisation | Non observé | Possible avec la permission d'organisation « Projects » en lecture | Attendu si le membre a accès et si l'organisation admet les jetons classiques |

Le type du jeton serveur n'est pas attesté. L'état en direct ne rapporte aucun scope, ce qui
suggère un jeton fine-grained sans le prouver. Les liaisons IAM par dépôt et par propriétaire
(#606) ne sont pas modifiées ; aucune autre fonction GitHub n'utilise ce jeton.

### Si le jeton classique est créé

- **Raison :** GitHub refuse les Projects personnels aux jetons fine-grained et aux GitHub Apps.
  Les Projects 4 et 5 appartiennent à un compte personnel.
- **Permission minimale :** `read:project` seul. Un jeton classique ne peut pas être limité à un
  Project : il lit tous ceux que le compte peut voir. C'est le risque résiduel à accepter.
- **Rotation :** remplacer le fichier, relancer le préflight, puis révoquer l'ancien jeton sur GitHub.
  Fichier et registre sont relus à chaque appel, sans redémarrage.
- **Révocation :** révoquer sur GitHub, retirer la référence du registre, puis supprimer le fichier.
  Retirer la référence rétablit le comportement actuel.
- **Tests positifs :** préflight et inventaire du Project 4, puis `github_project_inspect` du Project 5 (privé).
- **Tests négatifs :** fichier absent ou en 0640 refusé ; aucune écriture possible ; les outils de
  dépôt continuent avec leur jeton.

### Conditions de fusion, de déploiement et de recette

1. Revue par un agent ou une personne qui n'a pas produit le code, sur le SHA exact.
2. Branche à jour avec `main`, `validate` réussi, fils de revue résolus, accord du propriétaire.
3. Governed Deploy existant, puis attestation `main`/S1/runtime.
4. Sans jeton Projects : les neuf outils répondent et l'écart reste signalé, sans faux succès.
5. Avec le jeton : comparer numéro, URL, Node ID et visibilité des Projects 4 et 5 à l'interface
   GitHub. Ne publier aucune donnée du Project 5, qui est privé.

**Limites connues :** l'inspection lit au plus 50 champs, 50 vues et 50 workflows, et compte les
items sans les lire. La liste des trois propriétaires est fixe ; un test vérifie qu'elle correspond
aux comptes actifs du registre versionné.

## Lecteurs admis pour les Projects privés (01/01/2027)

| Appelant | Project public | Project privé |
|---|---|---|
| Sujet OAuth lié au propriétaire (`context.owner`) | Décrit | Décrit |
| Autre sujet OAuth, jeton MCP partagé, identité absente | Décrit | `PRIVATE_PROJECT_NOT_AUTHORIZED` |

- La liaison vient de la politique IAM existante `.mcp/identity-policy.json`. Liaison absente, désactivée, ambiguë ou politique invalide : refus.
- Le compte GitHub observé doit être celui de la liaison. Les Projects privés de `Wealthtechinnovations`
  partagés avec `Patricked-code` restent donc retenus tant que la lecture passe par ce second compte.
- Aujourd'hui, seul `oauth:wealthtech-mcp-admin` est lié ; `oauth:wealthtech-mcp-c26-agent` ne l'est pas.
- La règle vaut pour les outils Projects qui lisent GitHub, dont ceux du Project 4. Une liste filtrée dit que des Projects
  sont retenus, sans en donner le nombre ; elle est `PARTIAL`.
- Une liaison couvre tous les Projects d'un propriétaire. Son effet déclaré est `IDENTITY_ONLY` : le responsable IAM (#441)
  doit confirmer cet usage, ou prévoir une portée par Project.

Recette à ajouter : avec le jeton partagé puis un sujet non lié, vérifier qu'aucun titre,
identifiant, champ ou vue du Project 5 n'est renvoyé.
