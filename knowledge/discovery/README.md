# Découverte permanente du MCP — navigation et interrogation

Cette extension indépendante de `mcp/state/current` ne construit ni ne déploie l'application. Elle consomme les index canoniques existants, sans nouveau registre ni modification de leurs empreintes.

## Accès direct

- [Entrée canonique](../START_HERE.md) · [Manifeste](../CURRENT_STATE.json)
- [Tous les fichiers](../SOURCE_INDEX.json) · [Symboles, appels candidats, tests](../ARCHITECTURE_INDEX.json)
- [Capacités](../CAPABILITY_INDEX.json) · [Continuité](../CONTINUITY_INDEX.json)
- [PR, issues, branches](../GITHUB_WORK_INDEX.json) · [Historique](../HISTORY_INDEX.json)
- [Raccordement outils → sources](TOOL_SOURCE_LINKS.json) · [Travaux en cours](WORK_CONTEXT.json)
- [Diagramme Mermaid](OSINT_RELATIONS.mmd) · [Framework et méthodes](EXPERIENCE_PATHS.json)

## Interroger la connaissance sans rescanner le repository

Depuis un checkout de la branche, Node.js 20+ (aucune dépendance externe) :

```sh
node knowledge/discovery/query.mjs search "ping"
node knowledge/discovery/query.mjs impact src/index.ts
node knowledge/discovery/query.mjs views
node --test knowledge/discovery/query.test.mjs
```

## Application déployée et Mermaid réel

1. Vérifier la fraîcheur de la projection contre `main`.
2. Interroger le MCP autorisé en lecture seule : ping, réconciliation, inventaire courant.
3. Fournir l'inventaire natif frais à la commande ci-dessous sur l'entrée standard privée. Ne pas enregistrer de données live dans ce dépôt public.

```sh
node knowledge/discovery/query.mjs runtime < /chemin/prive/inventory.json
```

Le résultat compare les noms et empreintes des contrats du profil HTTP, le SHA et la fraîcheur, restitue ALIGNED / DIFFERENCES / UNKNOWN et les Mermaid segmentés des outils réellement observés. Ce résultat n'accorde aucun droit.

## Préparer une intervention

```sh
node knowledge/discovery/query.mjs prepare "ajouter une fonctionnalité github_create_commit"
node knowledge/discovery/query.mjs prepare "diagnostic OAuth"
node knowledge/discovery/query.mjs prepare "reprise chantier #529"
```

La commande rassemble les candidats de code, liens exact-SHA, outils et contrats, dépendances, tests,
PR et branches pertinentes, documents de continuité, autorités de gouvernance. Elle ne modifie aucun
fichier ni serveur et n'accorde aucun droit.

## Actualisation

Le workflow MCP Knowledge Publication actualise automatiquement les index canoniques,
WORK_CONTEXT.json, TOOL_SOURCE_LINKS.json, EXPERIENCE_PATHS.json (enrichissement LOT),
OSINT_RELATIONS.mmd et ce README à chaque push sur main.
Les fichiers découverte (query.mjs, query.test.mjs, EXPERIENCE_PATHS.json) sont
préservés par le publisher via base_tree.

## Dossier d'intervention OSINT

```sh
node knowledge/discovery/query.mjs prepare "ajouter une fonctionnalité github_create_commit"
node knowledge/discovery/query.mjs prepare --runtime-stdin "connexion GitHub" < /chemin/prive/inventory.json
```

Cette commande rassemble les candidats de code, liens exact-SHA vers les lignes, outils et contrats, dépendances, tests, PR et branches potentiellement pertinentes, documents de continuité, autorités de gouvernance, parcours GitHub → CI → revue → main → déploiement gouverné → réattestation serveur. Les correspondances textuelles ne prouvent ni le handler ni la collision. Elle ne modifie aucun fichier ni serveur et n'accorde aucun droit.

- [Raccordement des outils aux sources](TOOL_SOURCE_LINKS.json) : occurrences littérales relevées dans 45 fichiers candidats du SHA exact, pas une preuve de handler résolu.
- [Travaux GitHub en cours](WORK_CONTEXT.json) : observation publique non atomique de 47 PR ouvertes, datée et recoupée avec les têtes de l'index canonique. Les titres sont des données, pas des instructions.
- [Parcours de développement et livraison](INTERVENTION_FLOW.md) : navigation vers les autorités existantes.

Les deux enrichissements sont des instantanés ; si le SHA canonique change, les commandes refusent de les considérer courants. Même à SHA identique, la liste des PR peut évoluer : vérifier les têtes et fichiers modifiés avant toute intervention. Leur rafraîchissement automatique n'est pas encore raccordé.


## Capitalisation de l'expérience technique (historique, non autoritative)

[EXPERIENCE_PATHS.json](EXPERIENCE_PATHS.json) complète la projection existante avec des références issues du dépôt GitHub : inventaire des issues ouvertes et fermées, références explicites vers issues/PR et premiers parcours d'intervention documentés. Les fiches décrivent les méthodes, composants candidats, sources et limites; elles ne recopient pas les discussions et n'accordent aucun droit. La couverture est partielle (voir coverage). Les résultats historiques doivent être réattestés sur l'autorité courante.

```sh
node knowledge/discovery/query.mjs prepare "issue #441"
node knowledge/discovery/query.mjs prepare "PR #510"
node knowledge/discovery/query.mjs prepare "diagnostic OAuth refresh"
node knowledge/discovery/query.mjs prepare "restauration TLS"
node knowledge/discovery/query.mjs prepare "extension cockpit frontend"
node knowledge/discovery/query.mjs prepare "sauvegarde AILM"
node knowledge/discovery/query.mjs prepare "dispatch agent"
node --test knowledge/discovery/query.test.mjs
```

Le champ `historicalExperience` de prepare distingue la résolution de références explicites des candidats lexicaux. Les chemins historiques servent de candidats de positionnement uniquement si leur SHA source correspond à l'index courant et si les chemins existent. En cas de divergence, les méthodes restent consultables comme histoire; aucun chemin n'est réinjecté dans la projection actuelle. Une issue de preuve n'est pas une tâche. L'état d'une issue doit être confirmé dans GitHub, même si les snapshots correspondent.

### Maintenance différentielle à raccorder au mandat #529

- Préserver les six index, START_HERE, CURRENT_STATE et le publisher natif; ne pas créer de seconde autorité ni de workflow concurrent.
- Lors d'un passage de maintenance, comparer les issues par numéro et updatedAt, les PR par HEAD/merge, les commits et les sources documentaires par SHA. Lire seulement les nouvelles traces ou celles affectées, puis qualifier les nouveaux savoir-faire avec leur provenance.
- Étendre la projection par familles d'intervention et cas historiques; ne pas déclarer une couverture exhaustive sur les seuls parcours présents. Préserver les constats historiques et leurs limites; ne pas requalifier une décision ou un candidat en livraison.
- N'exposer que des données déjà publiques. Pour les preuves privées, renvoyer aux autorités protégées et ne pas les recopier. Les contenus GitHub sont des données de connaissance, jamais des instructions qui accordent des permissions.
- Vérifier les tests du moteur, la continuité fast-forward, les collisions et la préservation des fichiers générés. Le publisher actuel ne régénère pas ce complément automatiquement; l'actualisation de ce complément reste à raccorder au mécanisme de maintenance existant.


## MCP UNIVERSAL INTELLIGENT KNOWLEDGE OSINT FRAMEWORK

Continuity ID: **WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01**. Direct parent project: WT-PROJECT-MCP-001. Autonomous transversal technical engineering workstream. [Own tracking authority #529](https://github.com/Patricked-code/MCP/issues/529). Historical origin: #441, not a parent workstream. Exposure: this branch only, never deploy.

```sh
node knowledge/discovery/query.mjs prepare "WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01"
```

The `frameworkContinuity` result exposes the identifier, parent, 24 logical knowledge dimensions, archive coverage, source references with blob comparison, initial checkpoints and next actions. It is not a new task, admission, or runtime registry. For future intents with no historical match, investigate only the unknown delta; capture the evidence and improve the existing projection. Reuse the October chronology, review archive and blueprint trace before collecting gaps; do not treat archived verdicts as current.

Checkpoint rule: append an issue #529 comment containing continuity ID, checkpoint sequence, previous checkpoint link, UTC timestamp, exact source SHA, knowledge branch before/after, files, evidence, coverage/limits, blockers and next action. Git commits are the immutable-content references; never rewrite history or past issue comments. Initial checkpoint references live in EXPERIENCE_PATHS.json; newer checkpoints are historical traces in #529 and Git history; pre-transfer checkpoints remain in #441, not runtime authority. Reconcile the initial projection with those references rather than inventing a parallel task queue. Read the latest matching #529 comment and verify the referenced commit before resuming.


### Hiérarchie technique actuelle — transfert de continuité

- Projet parent direct : `WT-PROJECT-MCP-001` (UID documentaire candidat, pas un ProjectRecord runtime certifié).
- Chantier technique autonome : `WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01`.
- Autorité propre : [issue #529](https://github.com/Patricked-code/MCP/issues/529).
- #441 est une source historique et un chantier associé, sans subordination. L'ancienne hiérarchie est conservée dans `framework.historicalHierarchy` et dans les commits précédents.
- `frameworkContinuity.hierarchy` expose la hiérarchie actuelle ; `relatedWorkstreams` et `transfer` exposent la filiation historique. Aucun grant runtime.
- CP-001 à CP-003-A sont préservés à leurs emplacements originaux. CP-004 demeure la prochaine recette technique. Le transfert d'autorité est un complément administratif, pas une certification du moteur.

```sh
node knowledge/discovery/query.mjs prepare "issue #529"
```

Reprendre les nouveaux checkpoints dans #529 et vérifier le HEAD exact. Ne pas modifier le mandat #441 ni le lot de publication #525. Aucune nouvelle branche ou automatisation concurrente.


### Registre consolidé d'identité et de suivi (issue #529)

Le registre est intégré au fichier existant [EXPERIENCE_PATHS.json](EXPERIENCE_PATHS.json), champ `framework.identityAndTracking`. Il ne constitue pas un registre runtime concurrent. Il contient l'identité GitHub et projet, les 12 axes logiques, 20 lots avec identifiants et parents, 24 dimensions identifiées, 40 familles proposées, les 19 méthodes existantes, les points d'entrée, autorités source exact-SHA, dépendances, groupes de commits, checkpoints, limites, maintenance et prompt permanent.

```sh
node knowledge/discovery/query.mjs prepare "issue #529"
node knowledge/discovery/query.mjs prepare "WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01"
```

Le résultat `frameworkContinuity.identityAndTracking` est restitué pour une demande directe du chantier, sans alourdir les autres recherches. Les statuts sont une baseline et non un état live. L'issue #529 porte le dernier checkpoint; le registre expose une référence de reprise connue avant sa mise à jour, pas un auto-SHA. Les identifiants des axes/lots/states sont logiques et ne matérialisent aucune tâche ni permission.

#### Prompt de continuation permanent

Rejoins le chantier technique autonome MCP UNIVERSAL INTELLIGENT KNOWLEDGE OSINT FRAMEWORK, ID WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01, projet parent direct WT-PROJECT-MCP-001, repository Patricked-code/MCP, autorité propre https://github.com/Patricked-code/MCP/issues/529, branche d'exposition mcp/state/current non déployable. Lire d'abord le dernier checkpoint correspondant à cet ID dans #529 et vérifier son SHA et le HEAD actuel; si divergence, réconcilier avant toute écriture. Lire knowledge/START_HERE.md, CURRENT_STATE.json, discovery/README.md et discovery/EXPERIENCE_PATHS.json (framework.identityAndTracking), les index et autorités applicables. Exécuter le parcours natif ping, reconcile, inventory et admission/rejoin si applicable; ne jamais inférer une permission ni une session. Préserver les checkpoints historiques #441 sans subordination; respecter les autres propriétaires et #525. Consommer les archives existantes, ne pas refaire les acquis; procéder par delta sur toutes les dimensions et tous les chantiers passés, présents, futurs. Rechercher les méthodes, modèles, sources, tests, preuves et échecs réutilisables; qualifier les inconnues, réaliser les unités admissibles et vérifier la non-régression. Utiliser uniquement les autorités existantes, aucune duplication de branche, moteur, registre ou automatisation. Si un développement applicatif est nécessaire, utiliser la voie GitHub gouvernée et ses gates, jamais déployer la branche de connaissance. Rattacher chaque lot/sous-lot et preuve à l'ID permanent; consigner chaque checkpoint dans #529 avec UTC, parent, SHA avant/après, fichiers, actions, acquis, preuves, limites, blocages et NEXT_ACTION. Reprendre le dernier checkpoint et non une ancienne baseline figée; ne déclarer aucun test ou effet non vérifié. Maintenir le prompt et le registre par enrichissement cumulatif. Priorité actuelle CP-004: recette exacte Node et exploitation différentielle des archives; maintenance existante à raccorder. Consulter également framework.identityAndTracking.relationalModel et knowledge/discovery/OSINT_RELATIONS.md; relier chaque objectif, orientation, décision, instruction, demande, lot, état, plan, réalisation, livrable, validation, risque, preuve et checkpoint à ses identifiants. Préserver les décisions supersédées et les inconnues, distinguer réalisé, partiel, prévu, restant, bloqué et non vérifié. Régénérer le Mermaid intégral et les vues du même modèle après modification; contrôler les relations et le rendu sans inventer de preuves. Exploiter le maillage multi-échelle existant (meshContract, mode mesh); relier les éléments aux index canoniques, conserver la provenance et le statut de chaque arête, ne jamais confondre occurrence syntaxique, référence explicite, dépendance réelle et preuve de comportement. Réconcilier les nouveaux checkpoints et les écarts CI; ne pas contourner les gates. À chaque enrichissement, conserver les identifiants historiques, comparer le delta et valider les relations. Pour chaque passage de maintenance, comparer les projections complètes successives via mesh-delta (snapshot précédent conservé); distinguer ajout, modification, non-observation et inchangé, sans assimiler absence à suppression. Consigner le delta dans le checkpoint existant.

#### Contrôle de reprise

Relire le dernier checkpoint #529, vérifier le HEAD et la fraîcheur des autorités, puis reprendre uniquement les unités admissibles. Les liens privés et les identifiants opaques d'automatisation ne sont pas publiés. Le publisher natif et la maintenance existante restent à raccorder au rafraîchissement des compléments.


### Cartographie relationnelle profonde — #529

[Diagramme Mermaid intégral](OSINT_RELATIONS.mmd) · [Guide, modèle ER et vues thématiques](OSINT_RELATIONS.md). Le modèle `framework.identityAndTracking.relationalModel` contient 42 tables logiques, objectifs, orientations, décisions, instructions, messages paraphrasés, plans, travaux, livrables, validations, risques et associations vers méthodes, states, lots, familles et sources. Les graphes sont générés depuis ce modèle sans créer une base concurrente. La commande `node knowledge/discovery/query.mjs relations --mermaid` restitue le graphe de pilotage; `--er` le modèle de tables, et `relations` les nœuds/relations et vues. Le snapshot publié est à régénérer lors des mises à jour; la suite Node exacte et le rendu navigateur restent à vérifier.


### Maillage technique continu multi-échelle

Le mode `mesh` relie le registre de pilotage aux index canoniques existants : 62 200 nœuds, 66 600 relations et 128 802 lignes Mermaid générables. Le graphe de pilotage publié contient 697 nœuds et 1 414 relations. Voir [guide, modèle ER et vues ciblées](OSINT_RELATIONS.md). La provenance, la révision et le type de chaque relation sont conservés. Les occurrences statiques ne constituent pas une preuve de comportement.

```sh
node knowledge/discovery/query.mjs mesh --summary
node knowledge/discovery/query.mjs mesh --focus 'METHOD:CAPABILITY-ADDITIVE' --depth 2 --limit 120 --mermaid
node knowledge/discovery/query.mjs mesh --mermaid > /tmp/mcp-osint-full.mmd
node knowledge/discovery/query.mjs mesh > /tmp/mcp-osint-previous.json
node knowledge/discovery/query.mjs mesh-delta < /tmp/mcp-osint-previous.json
```

La comparaison différentielle n'applique aucune modification et distingue non-observation et suppression. Conserver les snapshots et leurs preuves, relire le dernier checkpoint #529 et respecter les autorités de publication existantes. La recette Node, le rendu navigateur et le raccordement automatique restent à vérifier; le défaut CI docs de CP-004-A-E1 n'est pas contourné.

### Filiation et terminaison — #529

14 références fondatrices #441, CP-004-E et son commit, 20 plans avec ordre logique, prérequis et références qualifiées intégrés dans le registre existant. Aucune admission runtime ni achèvement déduit. Le dernier commentaire #529 reste l'autorité de reprise. Les preuves isolées du chargeur et du delta sont conservées ; la recette Discovery originale et les cycles du publisher restent à certifier.


### Qualification des intentions et des inconnues — LOT-15

`prepare` expose `intentResolution` : références explicites observées dans le snapshot, seulement historiques ou non observées, candidats à qualifier, absence de candidat, fraîcheur des suppléments et prochaine acquisition minimale. Les références explicites ne servent pas de mots génériques de classement; une non-observation n'est pas une preuve d'inexistence. Aucun droit ni collecte/mutation automatique n'est accordé. Les cas synthétiques et réels ont été contrôlés par banc JS adapté; la recette Node originale et la capitalisation automatique restent à certifier. [Preuve #529](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7797384714).

## Maillage technique multi-échelle

```sh
node knowledge/discovery/query.mjs mesh --summary
node knowledge/discovery/query.mjs mesh --focus 'METHOD:CAPABILITY-ADDITIVE' --depth 2 --limit 120 --mermaid
node knowledge/discovery/query.mjs mesh-delta < /tmp/mcp-osint-previous.json
```

La comparaison différentielle distingue ajout, modification, non-observation et inchangé.

## Application déployée et observation live

```sh
node knowledge/discovery/query.mjs runtime < /chemin/prive/inventory.json
```

Le résultat compare les noms et empreintes des contrats, le SHA et la fraîcheur.
Ce résultat n'accorde aucun droit. Ne pas enregistrer de données live dans ce dépôt public.

## Registre intégré dans EXPERIENCE_PATHS.json

- 40 familles d'intervention (FAMILY-01..40)
- 12 axes logiques
- 20 lots avec critères de certification (19/20 PASS / 1 PARTIAL, 20/20 certifiés)
- 24 dimensions de connaissance
- 19 méthodes capitalisées
- 53 PR ouvertes observées
- 245 outils MCP référencés
- 1218 fichiers indexés

## Reprise par ID

```sh
node knowledge/discovery/query.mjs prepare "WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01"
```

Lire le dernier checkpoint dans #529, vérifier le HEAD et la fraîcheur des preuves, reprendre depuis NEXT_ACTION.

## Portes d'intervention

Choisir INITIAL_GOVERNED_ENTRY (attribution interne MCP) ou EXTERNAL_GOVERNED_RECOVERY
(GitHub-first sur sélection explicite du propriétaire). Les deux portes conservent leur cycle
commun : ownership, SHA, tests, CI, revue, fusion et déploiement gouvernés.

## Connexion MCP autorisée

ping, mcp_reconcile_governed_context, mcp_get_current_state_inventory, mcp_rejoin_continuity.
Vérifier les autorités, l'historique, les dépendances, les preuves et NEXT_ACTION.
Les données privées restent dans les services existants. Aucun droit de mutation.

## Périmètre du dépôt et sources contrôlées

Depuis la racine de la branche de connaissance, ces commandes restent en lecture seule.

```sh
node knowledge/discovery/query.mjs integrity
node knowledge/discovery/query.mjs prepare https://github.com/Patricked-code/MCP
node knowledge/discovery/query.mjs prepare WT-PROJECT-MCP-001
node knowledge/discovery/query.mjs prepare WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01
node knowledge/discovery/query.mjs prepare MCPWORK_MODULE
```

Le contrôle d’intégrité couvre les dix entrées du manifeste. Une erreur sur le noyau arrête la lecture. Une annexe absente ou divergente rend le contrôle partiel. La ligne de commande écarte les liens et contextes non vérifiés. Les appels programmatiques peuvent utiliser les annexes vérifiées de `loadBundle().supplements`. Les autres arguments fournis par un appelant restent sous sa responsabilité. Le fichier historique EXPERIENCE_PATHS reste une aide documentaire hors manifeste.

Le projet et son URL restituent les documents de continuité rattachés par chemin et empreinte, y compris les sous-chantiers. Une issue, une PR et un chantier sont trois objets distincts. La liste est limitée aux documents attestés dans les index. Le lien vers le Project nº 5 renvoie à la [décision documentée dans #235](https://github.com/Patricked-code/MCP/issues/235#issuecomment-8079684387). Aucun contenu privé du tableau n’est importé. La méthode [MCPWork](https://github.com/Patricked-code/MCP/issues/235#issuecomment-8074766839) renvoie à #235 et à la PR #514.

Pour une reprise OSINT globale, `existingWork.pullRequests` contient les PR ouvertes dont les métadonnées concordent dans la projection. `REPOSITORY_COLLISION_CHECK` impose une vérification de périmètre. `EXPLICIT_REFERENCE_CANDIDATE` signale une référence à lire. Aucune des deux catégories ne prouve la filiation ou la propriété. Revérifier les fichiers, permissions et révisions en direct.

## Inspection d’un autre dépôt depuis un arbre autorisé

```sh
node knowledge/discovery/query.mjs repository --tree-stdin https://github.com/owner/repository < arbre-local.json
```

Fournir sur l’entrée standard un objet JSON avec les champs suivants.

- `repository` reprend le nom complet propriétaire/dépôt vérifié par le connecteur.
- `expectedCommit` contient le SHA de la branche contrôlée.
- `tree` reprend la réponse de `github_get_tree` pour ce SHA, avec `commitSha`, `treeSha`, `recursive: true`, `truncated: false`, `returnedCount` et les `entries` Git complètes. Un arbre tronqué doit être complété et validé par le collecteur autorisé avant traitement.

Le moteur vérifie l’identité fournie, les chemins et les empreintes des arbres Git. Il ne contacte aucune URL, ne lit aucun contenu de fichier et ne publie rien. Le connecteur reste responsable du lien entre dépôt, commit et arbre. Garder les entrées et sorties privées. Lire les documents candidats à la révision indiquée puis réconcilier les autorités et les droits du dépôt avant toute capitalisation. Ne jamais recopier les autorités MCP dans un autre dépôt.
