# DECISIONS_LOG.md

## 2027-01-01 — GitHub Projects : un Project privé demande un sujet autorisé (#450)

**Décision** : le serveur lit les Projects avec son propre jeton, donc une identité OAuth ne suffit pas pour en voir le contenu privé. Les outils réutilisent la liaison IAM existante `context.owner` de `.mcp/identity-policy.json` : le sujet doit être lié au propriétaire du Project, et le compte GitHub observé doit être celui de la liaison. Tout doute refuse. Aucun registre ni droit nouveau. `readOnlyHint` n'est pas un contrôle d'accès. Limite : une liaison couvre un propriétaire, pas un Project précis.

## 2026-12-31 — GitHub Projects : le jeton de lecture passe par le registre IAM (#450)

**Décision** : le jeton Projects est une référence `additionalAccountCredentials` du registre des comptes (`WT-IAM-20261205-01`), pas un fichier à chemin fixe. Une référence déclarée mais inutilisable bloque la lecture, sans repli sur le jeton des dépôts. Contrepartie : l'activation demande deux gestes, déposer le fichier puis déclarer la référence. Aucun jeton n'est créé ni déclaré par cette décision.

## 2027-01-01 — OSINT : sous-chantier URHKD, sans second moteur ni registre (#529)

**Décision du propriétaire** : créer `WT-MCP-URHKD-20261231-01` sous le chantier OSINT. Il spécialise la méthode KNOWLEDGE-RECONCILIATION et réutilise `query.mjs`. Détail : [DECISIONS URHKD](docs/projects/WT-PROJECT-MCP-001/chantiers/WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01/subchantiers/WT-MCP-URHKD-20261231-01/WT-MCP-URHKD-20261231-01__DECISIONS.md).

## 2026-12-31 — AILM : autorisation permanente pour les PR ordinaires (#492)

**Décision du propriétaire** : les PR AILM ordinaires sont fusionnées et déployées sans validation une par une, sous conditions. Suppressions, purges, permissions, secrets et PR hors AILM restent soumis à son accord (D11 d'AILM).

## 2026-12-31 — AILM : le déploiement atteste ses images et contrôle l'espace libre (#492)

**Décision** : le Governed Deploy enregistre l'identité des images et refuse de construire sous 2 Gio ou 50 000 inodes libres (D09). Contrepartie : un disque plein bloque aussi un correctif urgent jusqu'à libération d'espace autorisée.

## 2026-12-30 — AILM : dossier enfant natif, aucun second registre (#492)

**Décision, image du MCP** : `ARG GIT_REVISION` est déclaré en dernier dans le `Dockerfile` ; déclaré avant `npm install`, il recréait toute la couche de dépendances sur S1 à chaque déploiement. Contrepartie : les paquets ne sont plus rafraîchis à chaque déploiement (D07).

**Décision** : `WT-MCP-AILM-20261127-01` est rattaché à `PLESK-FREEBOX-BACKUP-20261120-01` par le contrat `subchantiers/` déjà lu par Rejoin, sans changer le résolveur. Le code de #604, resté hors `main`, n'est pas repris tel quel : il rend supprimable par défaut une ressource inconnue. Détail : [DECISIONS AILM](docs/projects/WT-PROJECT-MCP-001/chantiers/PLESK-FREEBOX-BACKUP-20261120-01/subchantiers/WT-MCP-AILM-20261127-01/WT-MCP-AILM-20261127-01__DECISIONS.md).

**Décision, transport MCP** : une session inconnue répond `404`, comme le prévoit la norme MCP, au lieu de `400` (D08).

## 2026-12-02 — Mutualiser les projections CAT

Une seule autorite de catalogue ; empreintes canoniques, preuves de session et Live State natives. Les comparaisons d'empreintes ne prouvent pas la compatibilite semantique. Aucune inference d'autorisation, aucun refresh client ni invocation cible simules.

## 2026-12-02 — Réutiliser le registre de capacités natif (#504)

**Décision** : exposer les trois outils `mcp_get_capability_catalogue`, `mcp_get_capability_contract` et `mcp_get_tool_schema` comme projections bornées de `getCurrentToolCatalog`, sans nouveau registre, sans privilège accordé et sans attestation implicite de callabilité cliente. Un nom absent retourne `CAPABILITY_NOT_REGISTERED`. Conserver les contrats historiques, le parcours GitHub-first externe, les contrôles de fusion, Governed Deploy et l'attestation réelle ; ne pas assimiler CI verte à disponibilité runtime.


## 2026-12-02 — Une seule bibliothèque de besoins MCP (programme #235)

**Décision** : conserver les références MCP-CAP/MCP-NATIVE de `MCP-EXT-CATALOGUE-20261202-02` dans [l'index de besoins non autoritaire](docs/governance/mcp-capability-requirements-index-20261202.json). Les matrices originales restent preuves de provenance, non registres concurrents. Program Backlog V2, cartographie issue des registrations, GitRegistry et chantiers propriétaires restent les autorités de leurs périmètres. Toute reprise réobserve les preuves live, vérifie les travaux concurrents et classe les équivalences fonctionnelles avant création d'un nouvel outil. Aucune admission runtime ni permission dérivée du catalogue.

## 2026-11-21 — Décision transverse : mission registres unique, reprise G1/E2 sans seconde autorité (#430)

**Décision** : `WT-MCP-REGISTRY-RESOLUTION-20261121-01` conserve l'ordre RG-001…RG-056 et le point d'arrêt **avant parenthèse**, inscrit dans [continuité canonique](docs/projects/WT-PROJECT-MCP-001/chantiers/WT-MCP-REGISTRY-RESOLUTION-20261121-01/WT-MCP-REGISTRY-RESOLUTION-20261121-01__CONTINUITY.md). Le périmètre UAES `WT-MCP-AUTONOMY-24X7-20261121-01` reste son enfant ; consulter [plan RG-001…RG-056](docs/projects/WT-PROJECT-MCP-001/chantiers/WT-MCP-REGISTRY-RESOLUTION-20261121-01/WT-MCP-REGISTRY-RESOLUTION-20261121-01__IMPLEMENTATION_PLAN.md) et [décisions locales](docs/projects/WT-PROJECT-MCP-001/chantiers/WT-MCP-REGISTRY-RESOLUTION-20261121-01/WT-MCP-REGISTRY-RESOLUTION-20261121-01__DECISIONS.md), sans recopier les registres propriétaires ni réinitialiser les tâches historiques.

**G1** : conserver Live State, OIDC Governed Deploy, GW-60/61/62 et le verdict fail-closed ; améliorer les attestations après déploiement à l'intérieur de la fenêtre existante (16 essais/180s dans #430). Une CI et un merge GitHub ne valent pas réattestation S1/runtime/doc.

**E2** : l'issue #359 conserve les reçus historiques ; son POST 403 ne se contourne pas par un autre token ChatGPT. La reprise documentaire en lecture seule reste distincte du droit de sélectionner un propriétaire ou d'ouvrir une tâche. Le journal de l'Operational Memory peut devenir autorité successeur **seulement après** preuve d'équivalence append-only, rétention, readback, contrôles de doublons, authentification et migration des anciennes entrées. Aucun changement d'autorité n'est déclaré effectif.

**Continuité** : chaque agent doit recharger l'ancrage pré-parenthèse et les checkpoints datés plus récents avant nouvelle intervention ; aucune mise à jour de `main` sans CI et contrôles applicables.


## 2026-11-16 — Réutiliser l'attestation Governed Deploy pour G1 (#406)

**Décision** : le job documentaire consomme une projection du Live State reliée au run OIDC et au SHA réellement déployé. Seul un écart documentaire isolé autorise la préparation du snapshot, sans droit implicite de fusion ni remplacement du suivi GitHub. L'identité du dépôt est celle de la politique OIDC existante. Les écritures GitHub nécessitent une installation d'application limitée à ce dépôt et des permissions dédiées à la préparation de la PR. [Preuves et activation](https://github.com/Patricked-code/MCP/pull/406)

## 2026-11-20 — Réutiliser la capsule pour le cockpit CUG (#423)

**Décision** : utiliser le cookie CUG et la référence du même formulaire, revérifier compte et installation, puis borner à un dossier GRT corrélé côté serveur. Pas de nouveau stockage d’identité, d’exposition de jeton, de droit d’écriture ni de duplication de la capsule. La réception du dispatch, la publication du dossier, l’observation du dépôt, le reçu et GRGS ne se substituent pas. [Recette et autorités](docs/governance/cug-grt-capsule.md#recette-du-cockpit-cuggrtgrgs)

## 2026-11-20 — Distinguer connexion, périmètre et travail gouverné (#425)

**Décision** : présenter les parcours dans un catalogue typé, mais conserver l’autorité de chaque route et outil. ChatGPT et Claude partagent OAuth/PKCE. CUG, GRT, sessions, E2 et prise en charge d’une tâche conservent chacun leurs prérequis. Les événements ne sont pas des logins. Aucun mode non observé n’est annoncé comme disponible.

## 2026-11-14 — Séparer l'instantané CUG du rattachement serveur (#404)

**Décision** : le collecteur pilote écrit un instantané privé d'identité et de couverture GitHub, mais ne modifie pas le GitRegistry canonique. Une correspondance par nom est un candidat à réconcilier, jamais une preuve de remote, de chemin réel, de domaine Plesk ou d'autorisation de provisioning. L'exécution reste une commande opérateur distincte du webhook et nécessite une installation CUG attestée. Les tests simulés ne certifient pas le pilote sur S1. [Contrat et limites](docs/governance/cug-webhook-receiver.md).

## 2026-11-14 — Séparer la réception CUG de l'inventaire et du provisionnement

La livraison signée est une observation, pas une autorisation. Le premier lot ne conserve que les reçus minimaux du pilote UAES. Le rapprochement GitHub authentifié et la proposition GitRegistry sont des étapes distinctes. Le secret HMAC ne remplace pas la clé privée CUG et la route ne réutilise pas l'admission OAuth ni le pilote `/gouvern`. [Contrat](docs/governance/cug-webhook-receiver.md).

## 2026-11-14 — CUG/GRT : identité, admission et continuité séparées (#401)

**Décision** : l’admission web temporaire ne devient ni jeton OAuth cumulatif, ni droit d’exécution, ni identité de projet. GRT attribue l’identifiant projet durable. Le dossier peut être relu depuis GitHub ou l’outil MCP. Un dispatch GitHub accepté ne prouve pas que GRT a créé le dossier ni le dépôt.

## 2026-11-14 — Admission CUG séparée du pilote et des sessions (#401)

**Décision** : adopter un point d’entrée MCP isolé et désactivé par défaut. Un jeton OAuth, son client admis et une installation vérifiée bornent l’accès. Le secret MCP partagé, une demande GRT et une session gouvernée sont distincts. Aucune création n’est admise dans ce lot. [Contrat et limites](docs/governance/cug-grt-capsule.md).

## 2026-11-14 — Isoler le raccordement CUG/GRT (#401)

**Décision** : conserver GRT comme autorité du workflow et des reçus. La capsule ne projette qu’un état de lecture. Le pilote `/gouvern` et les sessions existantes sont hors périmètre. Aucun montage en production à ce stade.

La passerelle d’écriture reste un lot séparé et ne sera pas dirigée vers un contrat GRT non disponible sur la branche par défaut. La mise en service et le retrait éventuel devront passer par GitHub et le déploiement gouverné. [Contrat et critères](docs/governance/cug-grt-capsule.md).

## 2026-11-10 — PR #396 : preuve de fraîcheur et maintien de l'autorité jusqu'au déplacement

**Décision** : pour un nettoyage gouverné de serveur, `FULLY_ALIGNED` sur une observation périmée est insuffisant. L'admission exige `freshness=CURRENT`, une réévaluation Task/Receipt/Lock après la lecture SSH et un bail dont le temps restant couvre le timeout maximal de l'exécuteur, avec contrôle temporel sur S2 avant `mv`.

Le contrôle de domaine Plesk refuse tout résultat sauf une absence attestée (`grep` code retour `1`), sans pipeline `printf | grep -q`. Ces durcissements ne confèrent aucune autorisation d'opérateur ni aucun droit sur Regulatory. La PR et le runtime restent distincts jusqu'au Governed Deploy exact-SHA.


## 2026-11-10 — PR #396 : refus de fusion d'un outil destructif tant que les cinq constats de revue restent ouverts

**Décision** : l'approbation du commit initial par `Wealthtechinnovations` est une preuve de revue humaine, mais n'autorise pas la fusion d'un exécuteur S2 alors que cinq anomalies P1/P2 existent. Admettre les corrections sur la **même PR**, garder le statut non déployé et exiger une validation indépendante du nouveau SHA.

1. Une erreur d'inspection Plesk ou des configurations bloque, indépendamment de l'absence de résultats.
2. Le `scopedWriteGate` étant en observation `shadow`, l'exécuteur impose ses **propres** vérifications Bootstrap Receipt, tâches gouvernées, locks et Live State.
3. Un fingerprint de contenu (SHA-256 réguliers) est indispensable ; une preuve de métadonnées seules ne justifie pas un déplacement.
4. La quarantaine est inaccessible aux utilisateurs non privilégiés : racine privée root `0700`, absence de symlinks, `umask 077`.
5. Les trois registres permanents sont obligatoires. Aucune nouvelle autorité ni exception de fusion n'est créée.

La racine d'abonnement Plesk, Regulatory, BRVM, Stablecoin, AfricaFunds et les sauvegardes demeurent exclues ; seule une quarantaine réversible et strictement admise est envisagée. **NEXT_ACTION** : CI dernier SHA → résolution documentée revue → nouvelle approbation → gouverned merge/deploy exact SHA → attestation runtime → admission des cibles.


## 2026-11-10 — Refuser le nettoyage des caches Funds sans preuve d'inactivité

**Décision** : pour poursuivre le chantier S1/S2 sans régression, la première extension est un **préflight S2 read-only borné au cache historique Funds**, et non un exécuteur de purge. La commande `cleanup_cache_preflight_funds_s2` réutilise la surface MCP existante et ne crée aucune nouvelle autorité, session, Task Queue ou capacité d'écriture.

- Un répertoire ancien, une anomalie HTTPS ou une réponse 502 ne prouvent pas que le cache n'est plus utilisé. L'abonnement `chainsolutions.fr` est partagé avec des domaines actifs : aucune action au niveau de sa racine.
- Chemin cible fixé et contrôlé par `realpath` et les composants symlink ; lecture des métadonnées uniquement ; toute anomalie entraîne `UNVERIFIED` ou `BLOCKED_SYMLINK_OR_ESCAPE`.
- Les champs `deletionAllowed=false`, `quarantineAllowed=false` et `writesPerformed=false` sont invariants et testés. Les tests ne constituent pas une preuve de fonctionnement sur S2 avant le déploiement approuvé.
- Exécution future conditionnée à une revue indépendante, CI exacte, fusion gouvernée, Governed Deploy du MCP et vérification read-only ; les opérations destructrices relèvent d'une autre admission avec preuve de propriété, sauvegarde/restauration testée, rollback, session/claim/locks et consentement sur cible exacte.
- Références : [issue #3](https://github.com/Patricked-code/MCP/issues/3), `SUIVI.md`, `CHANGELOG.md`, `MCP_TOOLS.md`.



## 2026-11-10 — Correction documentaire de l'état déployé après PR #391

**Décision** : conformément à la source AF-09, `PRODUCTION_STATE.json` est l'autorité structurée des SHA déclarés ; `SUIVI.md` n'est pas utilisé comme extracteur automatique de SHA. Le `DOCUMENTATION_DRIFT` observé après la fusion de #391 doit être corrigé par une PR séparée et **exclusivement documentaire** à partir du merge exact `9a14b1cf1e15f7f86a6da6e84c740539793820ce`.

- Seuls les champs d'état courant directement observés sont actualisés (GitHub, S1, runtime, image Docker, horodatages d'observation), sur preuve Live State v1260.
- Les historiques de déploiement, archives d'attestations et événements antérieurs ne sont pas réécrits. L'absence de preuve du numéro du workflow CI main et du Governed Deploy reste explicitement signalée.
- L'exception `docs_only` de `src/liveState/collect.ts` autorise `PRODUCTION_STATE.json` et Markdown comme descendants de la baseline attestée. Ne pas modifier le runtime pour masquer le drift et ne pas remplacer la preuve d'un job réel par la seule observation d'un SHA.
- Aucune suppression ni autorisation de nettoyage S1/S2 ; prérequis et interdictions de PR #391 maintenus.
- Liens : [PR #391](https://github.com/Patricked-code/MCP/pull/391), `SUIVI.md` et `CHANGELOG.md` (10 novembre 2026), `PRODUCTION_STATE.json`.



## 2026-11-10 — PR #391 : séparation stricte entre inventaire de nettoyage et droit de suppression

**Décision de gouvernance** : ajouter les commandes `cleanup_plan_s1` et `cleanup_plan_s2` à la surface MCP de lecture seule existante, sans créer de seconde autorité, file, registre, session ou moteur de maintenance et sans activer une purge serveur.

- Les six domaines et huit références de sauvegardes historiques S2 définis dans `Migration/02_PLAN_MIGRATION_ET_SECURITE.md` sont des **objets à inspecter**, jamais une allowlist de suppression.
- La protection canonique des domaines S1/S2 demeure dans `src/config/servers.ts`. Les originaux Stablecoin S2, les sites en production et leurs dépendances restent protégés. L'existence d'un répertoire n'est pas une preuve de propriété Plesk ni d'inactivité.
- `cleanup_plan_s1/s2` retournent uniquement une proposition de classification : `deletionAllowed=false`, `quarantineAllowed=false`, `writesPerformed=false`. Une erreur SSH, une liste tronquée ou une observation du disque indisponible produisent `UNVERIFIED` plutôt qu'une permission implicite.
- **Séparation obligatoire des phases** : toute suppression/vidage/quarantaine future devra d'abord obtenir mapping Plesk/realpath actuel, inventaire des usages et services, sauvegarde et test de restauration, périmètre exact, rollback/quarantaine, identité + consentement opérateur explicite, session/claim/locks gouvernés, puis postchecks, preuves et checkpoint.
- La demande de développement ne vaut ni approbation de cible destructive, ni autorisation de contourner CI/revue. Fusion uniquement après revue indépendante sur HEAD valide ; le déploiement suivra `.github/workflows/mcp-deploy.yml` (GitHub main → CI → OIDC → attestation S1/runtime), jamais un SSH libre.
- Références : [PR #391](https://github.com/Patricked-code/MCP/pull/391), `SUIVI.md` (point de reprise et preuves), `CHANGELOG.md` (changement fonctionnel), `MCP_TOOLS.md` (contrats d'outils), `Migration/02_PLAN_MIGRATION_ET_SECURITE.md`.

## 2026-10-23 — Extension additive et GRT /gouvern, sans nouvelle autorité

- Décision : conserver le MCP, ses sessions, Task Queue, locks, consentement E3 et chaîne GitHub → S1. Pas de migration, pas de nouveau dispatcher, ni accès libre à Plesk.
- Périmètre #349/#350 : préparation Plesk S1/S2 et pilote du dépôt `chainsolutions-wealthtech/Governed-Repository-Template` épinglé à `eb74f16b6c8bbe63658666095f6c97fb32aaa303`. Portail protégé `/gouvern` et archive privée sous `/app/data/gouvern`, pas d'exécution GRT.
- Les routes d'écriture Plesk et GRT restent **bloquées par défaut** par une admission runtime indépendante (`authorizeRuntimeWrite` false) en attendant un claim/lease/locks attestés. Un ticket de consentement n'autorise jamais seul une écriture.
- Un fournisseur optionnel GitHub App émet des jetons d'installation courts lorsque les identifiants privés sont disponibles sur S1 ; le credential GitHub existant reste le chemin par défaut. Aucune clé privée ChatGPT extraite ou copiée.
- Preuves : tests RED/GREEN et CI exact-HEAD consignés dans PR #350 ; README checkpoint `docs/governance/pr350-provisioning-grt-s1-checkpoint-20261023.md`. Aucune fusion ou modification de S1 attestée à cette étape. NEXT_ACTION : revue des fils, CI complète, fusion contrôlée puis Governed Deploy et recette.



## 2026-10-15 — Directive propriétaire : priorité à la continuité et au dispatch gouverné sans dispersion

**Décision enregistrée (projection de coordination, aucune nouvelle autorité)** : avant de poursuivre le développement MCP, fournir une carte chronologique accessible à chaque agent qui présente toutes les étapes, les travaux déjà existants, les dépendances, la voie d'exécution, les contrôles anti-collision et les traces à laisser. Mise en œuvre dans `docs/governance/mcp-priority-convergence-map-20261015.json` ; préserve `docs/governance/program-backlog-convergence.json`, la Governed Task Queue, les sessions, locks, et le workblock GWB-00..09 existants.

L'entrée agent lit la carte après `CLAUDE.md` / `AGENTS.md` / `SUIVI.md`. Reprise OWNED_FIRST, puis `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` après vérification live, un seul writer par collision domain et checkpoint obligatoire avec preuve et NEXT_ACTION. Une carte documentaire ne crée ni Task, claim, permission, lease ni gate humaine. L'audit et les tâches de développement admissibles sur d'autres scopes peuvent avancer parallèlement ; le chantier OAuth #207 conserve son propriétaire. `GLOBAL_MCP_COMPLETE` uniquement sur acceptation démontrée backend + clients + cockpit.


## 2026-10-15 — Exécution GitHub-first/OIDC prioritaire malgré une défaillance OAuth interactive

**Décision d'exploitation du propriétaire**, conforme à l'autorité déjà existante `.mcp/github-first-operational-policy.json` : l'échec de la reconnexion `wealthtech_ssh_bridge` ne doit pas interrompre les opérations compatibles avec GitHub direct et les workflows GitHub Actions/OIDC approuvés. Il s'agit d'un rappel d'ordre d'accès, **pas d'une nouvelle permission d'écriture S1 ni d'un contournement OAuth**.

- `GITHUB_ONLY → GITHUB_ACTION_READONLY_EVIDENCE → GITHUB_ACTION_BOUNDED_WRITE (seulement scope pré-autorisé) → RUNTIME_REQUIRED` ; preserve `GITHUB_AUTH_IS_CONTINUITY_NOT_RUNTIME_AUTHORITY`, `NO_ARBITRARY_SHELL`, `FAIL_CLOSED`, `NO_SERVER_TO_GITHUB_PUSH`.
- Les cinq sondes #284–#288 et le Governed Deploy [#38783796272](https://github.com/Patricked-code/MCP/actions/runs/38783796272) montrent que l'accès OIDC et le déploiement restent opérants, indépendamment de la connexion web OAuth qui affiche un refus de provenance.
- **Sécurité OAuth** : ne pas assouplir la validation `Sec-Fetch-Site` / `Origin` sans preuve et tests. Le diagnostic et le code correctif restent rattachés à la PR #207 et à la Task A3.2 existante. Aucune récupération de token, cookie, code ou consent_ticket.
- **Règle des agents** : s'appuyer sur `CLAUDE.md §7.5`, `SUIVI.md`, l'intake #235 et le bloc GWB existant ; observer un SHA exact et des preuves horodatées avant d'écrire ou déclarer une capacité disponible. L'accès OIDC read-only ne donne jamais l'autorité d'attribuer une Task, de posséder un lock ou d'agir sur un serveur hors workflow allowlisté.


## 2026-10-08 — F-04 incrément 1 : l'observation des domaines servis vient de Live State

Décision technique, déduite selon #221. Sources : l'étape `observe-binding` du contrat `DOMAIN_BINDING` (`.mcp/provisioning-contracts.json`), le motif C4 (`liveStateRuntimeObservation`) et l'interdiction d'autorité parallèle.

- **WRAP de l'existant.** L'observation enveloppe le listage read-only des vhosts (`list_domains_s1`) dans le cycle de Live State. Aucun nouveau store ni collecteur autonome n'est créé, et la fraîcheur est celle du snapshot.
- **Échec fermé.** Au-delà de 1000 entrées, en cas d'échec ou de sortie illisible, l'observation est indisponible : jamais une absence partielle.
- **Portée.** L'observation ne vaut que pour un serveur géré (voir la révision après revue ci-dessous). Un vhost prouve le binding côté serveur, pas le DNS ni le certificat, qui restent du ressort des étapes suivantes.
- **Après revue (PR #267).** L'inventaire couvre chaque serveur géré (S1 et S2) au niveau `system/<domaine>` de Plesk. L'observation transmise à C5 est restreinte aux domaines que GitRegistry déclare pour le projet sélectionné : un serveur partagé sert d'autres projets, dont les domaines ne sont ni des preuves ni des contradictions pour celui-ci.
- **Source de l'inventaire (troisième round).** Les enregistrements Plesk remplacent les répertoires de vhost : un répertoire survit à la suspension d'un site et un alias n'en a pas. Seul le statut actif prouve qu'un nom est servi. C'est un écart assumé par rapport à « envelopper `list_domains_s1/s2` » du contrat `DOMAIN_BINDING` : ces outils listent des répertoires, qui ne suffisent pas à prouver un service actif. Un projet sans domaine déclaré n'obtient aucune observation, car l'inventaire n'établit pas qui possède un nom.
- **Portée par abonnement (cinquième round).** La propriété d'un nom sur un serveur partagé est celle de son abonnement Plesk. L'observation transmise à C5 couvre les abonnements qui servent au moins un domaine déclaré du projet : un nom non déclaré de ces abonnements est une contradiction à signaler, un nom d'un autre abonnement n'en est pas une.
- **Preuve de propriété (sixième round).** Servir un nom déclaré ne prouve pas qu'un abonnement appartient au projet. La preuve retenue est le `serverPath` revu des mappings GitRegistry, qui nomme la racine de l'abonnement Plesk. Sans elle, l'observation reste indisponible.
- **Preuve vérifiée seulement (septième round).** Le `serverPath` déclaré cède la place au `realPath` vérifié, et un abonnement partagé entre projets du registre n'est pas découpé. Conséquence assumée : tant qu'aucun chemin n'est vérifié, l'observation est indisponible pour tous les projets. Mieux vaut un `UNVERIFIED` qu'un `RESOLVED` sans preuve.

## 2026-10-07 — F.2 incrément 3 : surface consentie et câblage du provisioning d'un runtime de projet

Décision technique, déduite selon #221. Sources : le contrat `PROJECT_RUNTIME` et le consentement E3 de `.mcp/provisioning-contracts.json`, l'admission du Governed Deploy, `EXISTING_MCP_EXPOSURE_FIRST` (#236), et les invariants `NO_RESOURCE_CREATION_WITHOUT_EXPLICIT_CONSENT` et `NO_IMPLICIT_ACTIVATION`.

- **Une page de l'exposition existante, pas un outil MCP.** Le consentement E3 est une soumission web de même origine. Un appel d'outil, un drapeau `allow_write` ou une instruction d'agent n'en sont jamais un. La surface est donc une route Express derrière la connexion web, sans nouveau domaine ni proxy.
- **Un ticket par cible exacte.** Le ticket est lié à sa finalité, à la session web et à la cible (projet, mapping, révision). Un consentement rendu pour une révision ne vaut jamais pour une autre. Création et activation restent deux valeurs explicites, décochées par défaut.
- **La session web seule n'autorise rien.** Avant d'écrire, le serveur exige :
  - le consentement E3 ;
  - le mode écriture (`ENABLE_WRITE_TOOLS`), interrupteur partagé avec les autres routes d'écriture web et jamais un consentement ;
  - la cible déclarée par une pull request revue (`servers.S1.targetProjectIds`) ;
  - une re-observation fraîche et un plan `READY`.

  Le verdict fantôme du Scoped WRITE Gate (session gouvernée, verrous, reçu) est propre au transport MCP : il n'a pas de sens pour une requête web.
- **Admission de la révision, généralisée du Governed Deploy.**
  - La révision doit appartenir à l'historique revu de la branche officielle de son mapping (depuis la huitième revue ; auparavant la branche par défaut), avec une CI ni en échec ni en cours ; tout est lu en entier.
  - Sans aucune CI, le consentement explicite vaut admission manuelle, comme le dispatch manuel du Governed Deploy.
  - L'admission est relue juste avant toute écriture, y compris pour activer un runtime créé plus tôt. Ce qui est illisible refuse.
- **Un job long ne bloque pas la requête.** La réponse attend 25 s au plus, puis renvoie vers la page de statut. Le job continue et reste attesté dans son dossier.
- **Le garde des commandes ne doit pas mal lire un nom.** Les noms de la cible passent par des variables : une ligne `docker compose` ne porte que ses drapeaux. Une commande que la politique refuse n'atteint jamais l'hôte et échoue avec la raison `command_policy`.
- **La route comble les lacunes.** Classée `COMPOSABLE` pour le seul `PROJECT_RUNTIME`, elle compose la sauvegarde, la création, l'activation et le rollback du contrat, désormais provisionnable. Les dépôts et les bindings de domaine restent bloqués par leurs lacunes.
- **Après la revue de la PR #261 :**
  - **Consentement lié à la cible résolue.** Le ticket lie aussi le dépôt, le chemin et le projet Compose que la page a nommés. L'exécuteur refuse si son plan frais en résout d'autres : un changement du registre pendant la vie du ticket ne redirige jamais un consentement.
  - **Checkout vérifié avant l'activation.**
    - La création enregistre dans le marqueur l'empreinte de l'arbre préparé : contenu, bits d'exécution et liens, hors des fichiers que le provisioning écrit.
    - L'activation la recalcule avant tout démarrage. Un checkout modifié depuis sa création ne démarre jamais sous la révision qu'il revendique.
    - Un contenu illisible échoue au lieu de produire une empreinte partielle.
  - **Un runtime par composant.** Les conteneurs d'un composant sont ceux de son projet Compose, dérivé du projet et du mapping. Un autre composant du même dépôt ne le masque plus et ne le bloque plus. C4 reste par dépôt : un mélange de `NO_RUNTIME` et d'un runtime y reste `UNKNOWN`.
  - **Cible illisible ≠ absence.** Une configuration ou un registre illisible laisse les cibles `UNKNOWN`. Seule une configuration absente signifie « aucune cible ».
- **Après la seconde revue de la PR #261 :**
  - **Autorités de coordination (UAC, AGENTS.md §7.1).** Une soumission web reste une écriture.
    - Juste avant d'écrire, l'exécuteur relit la Governed Task Queue et le Governed Lock Service. Il applique la règle de portée de D1 : dépôt du composant, portée `component:` de son mapping, ou verrou ciblant son projet. Un travail réservé ou verrouillé refuse, et une coordination illisible ou désactivée refuse aussi.
    - La Governed Session et le Bootstrap Receipt sont liés au transport MCP d'un agent ; ils n'ont pas de sens pour un opérateur web. L'autorité par requête de celui-ci reste le consentement E3, lié à sa session et à la cible exacte.
  - **Règle `DEPLOY` de GitRegistry, sans copie.** La décision de D1 (capacité `deploy`, statut `validated`/`active`, activation `READY`) devient une fonction partagée. Le plan de provisioning bloque avec les mêmes codes qu'elle.
  - **Pilotes Compose.** Seuls `local` (volumes) et `bridge` (réseaux) sont admis, sans `driver_opts` : une option de pilote peut lier un chemin de l'hôte ou rejoindre son réseau.
  - **Empreinte sans pipeline.** Chaque liste (fichiers, exécutables, liens) est capturée et vérifiée séparément, car le statut d'un pipeline POSIX masque les échecs internes.
  - **Archive bornée avant extraction.** Elle est listée sans être extraite, puis limitée à 100 000 entrées et 1 Gio décompressés.
  - **Pas de succès sans preuve.** Une attestation non écrite rend la réponse en erreur (HTTP 500) et le dit.
  - **Base d'API conservée.** Le chemin de la base reste dans l'URL (GitHub Enterprise Server), et la seule redirection admise en plus de `codeload.github.com` est l'hôte de l'API configurée.
  - **`NO_OP` complet.** Le marqueur enregistre les services du modèle Compose, et l'inventaire lit le service et la santé de chaque conteneur. Un runtime partiel, arrêté, malade ou sans marqueur est `EXISTING_RUNTIME_DEGRADED`, jamais « déjà en place ». Le réparer reste hors du provisioning, qui ne modifie jamais un runtime existant.
- **Après la troisième revue de la PR #261 :**
  - **Liste de clés revues, plus de liste noire.** Chaque revue trouvait une autre clé Compose qui atteint l'hôte (`use_api_socket`, puis les clés héritées `net`, `log_driver`, `volume_driver`, les hooks, `provider`…). La politique n'admet plus que les clés revues de la spécification Compose ; toute autre clé, y compris une clé à venir, est refusée et nommée.
  - **Le fichier est analysé avant Compose.** Compose résout `include`, `extends`, `env_file` et `label_file` en chargeant le projet, puis n'en garde aucune trace dans le modèle ; une recherche ligne à ligne ne voit ni une clé entre guillemets, ni un mapping en ligne, ni un échappement. Le MCP analyse donc le fichier lui-même et applique les mêmes listes de clés, avant que Compose ne le lise.
  - **Une dépendance, épinglée.** Aucun analyseur YAML n'existait dans le dépôt ; en écrire un serait moins sûr. `yaml` 2.9.1 (ISC, sans dépendance, publiée il y a plus de deux semaines) est épinglée à la version exacte. Un écart entre deux analyseurs échoue fermé : une clé lue autrement n'est jamais une clé admise.
  - **Compose lit ce qui a été analysé, et rien d'autre.** Le script `config` vérifie l'empreinte du fichier analysé avant de construire le modèle.
  - **`--no-env-resolution` est une seconde garde, pas un contrôle.** Compose v5.1.1 garde alors `env_file` dans le modèle, non lu, et le modèle le refuse. Compose v2.38.2 le lit quand même : l'option n'y saute qu'une seconde résolution. Elle est donc passée quand Compose la connaît, jamais exigée, car l'exiger n'apporterait aucune garantie. Le contrôle reste l'analyse du fichier.
  - **Isolation réseau.** Le pont par défaut du moteur est partagé avec tous les conteneurs de l'hôte : seuls le réseau du projet, `none` et l'espace réseau d'un service du projet sont admis. Un réseau ou un volume nommé autrement que `<projet>_<clé>` rejoint ce qui porte déjà ce nom : il est traité comme externe.
  - **Confinement et périphériques.** Seule `no-new-privileges` est admise comme option de sécurité ; seuls les pilotes de journalisation locaux, car les autres émettent depuis le moteur, sur le réseau de l'hôte ; une réservation de périphérique vaut un périphérique.
  - **Prouvé contre Compose réel.** Ces comportements ont été vérifiés avec Docker Compose v5.1.1 et v2.38.2. Un test d'intégration les rejoue là où Compose est installé ; c'est lui qui a montré, en CI, que v2.38.2 lit les fichiers d'environnement malgré l'option.
- **Après la quatrième revue de la PR #261 :**
  - **Volumes conservés = état existant.** Le rollback ne supprime jamais les volumes ; une nouvelle création qui les rattacherait est donc refusée par la préparation. Les volumes restent à traiter hors provisioning.
  - **Aucun nom d'image partagé.** Un build ne prend que le nom par défaut `<projet>-<service>` : `build.tags` et `image` sur un build retaggeraient une image utilisée ailleurs sur l'hôte.
  - **Mode complet dans l'empreinte.** Tout changement de mode modifie l'empreinte du checkout.
- **Après la cinquième revue de la PR #261 :**
  - **Ce qui tourne est ce qui a été consenti.** Une image tirée est épinglée par empreinte ; un runtime n'est « déjà en place » que si son checkout digère comme à sa création (recalcul en lecture seule).
  - **Borne de conteneurs.** Le total des réplicas reste dans la limite de 20 de l'inventaire, sinon le runtime ne serait plus observable.
  - **Propriétaire dans l'empreinte.** Un `chown` du checkout change ce que le conteneur peut lire ou exécuter : il modifie l'empreinte.
- **Après la sixième revue de la PR #261 :**
  - **La confiance vient des données du job.** Le marqueur du checkout est accessible au runtime ; seul l'enregistrement du volume de données du MCP fait foi.
  - **Rien de conservé n'est réutilisé.** Volumes et réseaux laissés par un rollback bloquent une nouvelle création ; la quarantaine est bornée et un plancher de capacité protège l'hôte, sans rien supprimer.
  - **Réplicas attendus enregistrés.** Un runtime n'est complet qu'avec exactement ses réplicas.
  - **Entrées des builds : décision propriétaire.** Exiger des `FROM` épinglés et un build sans réseau changerait ce que les projets peuvent faire ; la question est posée au propriétaire au lieu d'être tranchée par l'agent.
- **Après la septième revue de la PR #261 :**
  - **Le checkout n'écrit que là où son chemin le dit.** Le parent de la cible est résolu sur l'hôte avant chaque écriture ; les noms que le provisioning réserve sont refusés dans le dépôt.
  - **Le rollback ne charge pas un fichier non vérifié.** Sans empreinte intacte, l'arrêt passe par les labels des conteneurs.
  - **Seuls fichiers, dossiers et liens.** Tout autre type d'entrée fait échouer l'empreinte.
  - **Quota des builds : décision propriétaire.** Un plancher protège l'hôte ; une borne stricte demande une configuration du démon Docker hors de ce dépôt.
- **Après la huitième revue de la PR #261 :**
  - **Coordination relue au plus près de chaque écriture.** Le Governed Lock Service n'accorde un verrou qu'à une Governed Session, liée au transport MCP d'un agent ; un opérateur web n'en a pas, et en fabriquer une pour le job créerait une autorité parallèle. La Task Queue et les verrous sont donc relus juste avant chaque écriture sur l'hôte (préparation, promotion, activation) : aucun appel GitHub ni téléchargement ne s'intercale plus entre la dernière lecture et l'écriture. Un travail réservé entre deux écritures arrête le job avant la suivante (`BLOCKED`). Le rollback et l'abandon de la préparation, qui ne défont que ce que le job a fait, ne sont jamais bloqués. Limite assumée : une réservation prise pendant une écriture en cours n'est vue qu'à l'écriture suivante ; la tenir pendant tout le job demandera qu'un opérateur web agisse sous une Governed Session (Cockpit, PB-K).
  - **Branche officielle de D1.** La révision est admise depuis la branche que nomme le mapping (règle `OFFICIAL_BRANCH`), jamais depuis la seule branche par défaut du dépôt : une autre ligne de version n'est pas admise.
  - **Pas de lien physique.** Une archive Git n'en contient aucun ; deux noms d'un même fichier changent ensemble, ce qu'aucune empreinte de contenu ou de mode ne montre. Un lien physique fait donc échouer l'empreinte.
  - **Capacité là où le job écrit.** Les planchers sont mesurés sur le système de fichiers du parent de la cible et sur celui de la quarantaine, qu'un déplacement entre systèmes de fichiers copie.
- **Après la neuvième revue de la PR #261 :**
  - **Le rollback aussi cède au travail réservé.** Il est précédé d'une relecture ; un composant réservé pendant le contrôle de santé reste à son nouveau propriétaire, le job échoue en le disant.
  - **Un conteneur arrêté ne revient pas seul.** Sa politique de redémarrage est effacée avant l'arrêt par labels.
  - **Ce qu'un fichier peut faire.** Les capacités de fichier entrent dans l'empreinte ; une ACL la fait échouer (une archive Git n'en porte pas). `getcap` est requis sur l'hôte, sinon l'empreinte échoue fermée.
  - **Sources de bind présentes.** Docker crée une source absente après l'empreinte ; une source manquante est donc refusée avant la promotion et l'activation. Un projet versionne le dossier (par exemple avec un `.gitkeep`).
- **Après la dixième revue de la PR #261 :**
  - **Pas de santé sans preuve.** Un conteneur seulement « en cours » ne prouve rien : chaque service doit avoir un contrôle de santé qui le déclare `healthy`, sinon l'activation échoue et revient en arrière. Même règle que les images épinglées : ce qui est attesté doit être prouvé.
  - **Plafonds de ressources.** Mémoire, CPU et processus bornés par service, sinon refus : un conteneur sans plafond peut épuiser S1, MCP compris. Les valeurs restent celles du projet ; une borne globale relèverait d'une décision propriétaire.
  - **Entrées des builds (décision du propriétaire, options 1 + 3).** Toute image qu'un build tire est épinglée par empreinte, comme une image de service ; le réseau pendant le build reste permis, et les images exécutées sont attestées pour rendre visible toute dérive. Stockage : le plancher de 10 Gio suffit, aucune configuration du démon.
  - **Images vérifiées au `NO_OP`.** Le réseau reste permis pendant le build ; l'enregistrement des images exécutées, hors de portée du runtime, rend donc une reconstruction différente visible comme `EXISTING_RUNTIME_DEGRADED`.
  - **Un seul frontend.** Le scan ne lit que la grammaire Dockerfile : un frontend personnalisé, même épinglé, est refusé.
  - **Fin des itérations de revue (décision du propriétaire).** Après seize rounds, les constats déductibles sont corrigés et ceux qui dépendent de valeurs propres à S1 ou d'une configuration hors dépôt deviennent des limites connues, préalables à la configuration de la première cible : plafonds maximaux par service, limites des builds, quota du stockage inscriptible, droits des archives. Tant que `servers.S1.targetProjectIds` est vide, rien de tout cela n'est atteignable en production.
  - **Rien téléchargé sans place.** Le pré-contrôle en lecture seule précède le téléchargement ; l'admission est relue entre le téléchargement et la première écriture.

## 2026-10-06 — F.2 incrément 2 : exécuteur borné à la cible du provisioning d'un runtime de projet

Décision technique, déduite selon #221. Sources : le contrat `PROJECT_RUNTIME` (F.0), le plan de l'incrément 1, et les invariants `NO_SHELL_FREEFORM_PROVISIONING`, `NO_IMPLICIT_SIDE_EFFECTS` et `NO_AUTOMATIC_DESTRUCTIVE_ROLLBACK`.

- **Pas de preuve périmée.** L'exécuteur ne consomme jamais l'instantané de Live State. Juste avant toute écriture, il relit la cible, le registre et l'inventaire, puis replanifie. Sur S1, le script de préparation reprouve l'absence avant d'extraire, et la promotion revérifie que la cible est absente.
- **Source exacte sans nouvel identifiant sur l'hôte.**
  - S1 ne détient qu'une clé de lecture du MCP, et le client SSH ne transmet pas de flux.
  - Le MCP télécharge donc l'archive GitHub de la révision exacte avec l'identifiant serveur existant, dans son volume `data`, que l'hôte lit.
  - L'identifiant ne part que vers l'API, jamais vers l'URL signée de `codeload.github.com`. Toute autre redirection est refusée.
  - L'archive est bornée, et son empreinte est vérifiée sur S1 avant l'extraction.
- **Politique Compose : rien d'implicite.** Le modèle normalisé (`docker compose config`, lancé dans un environnement vide) doit rester dans le projet.
  - Sont refusés :
    - le mode privilégié, les capacités ajoutées, les périphériques, les espaces de noms de l'hôte et les profils non confinés ;
    - un port publié hors de la boucle locale (un binding n'est jamais implicite) ;
    - un montage, une construction ou un Dockerfile hors du projet, et une construction SSH ;
    - un réseau, un volume, un lien ou un secret externe, et un nom de conteneur fixe.
  - Le script refuse aussi les clés qui lisent des fichiers de l'hôte au chargement (`env_file`, `extends`, `include`, `label_file`) et les liens symboliques sortant du projet. Ce contrôle est portable et refuse quand il ne peut pas conclure.
- **Création et activation séparées.** La création promeut le répertoire préparé et écrit un marqueur. Sans consentement d'activation, le runtime reste un checkout, que C4 voit comme `CHECKOUT_ONLY`. L'activation, sous son propre consentement, étiquette les services (dépôt, révision, projet), démarre le projet et attend la santé.
- **Échec non destructif.** Le projet Compose est arrêté sans ses volumes (`down --remove-orphans`, jamais `-v`). Une cible créée par le job part en quarantaine ; une cible créée auparavant garde ses fichiers. Rien n'est supprimé.
- **Un seul provisioning à la fois.** Chaque job est attesté dans `data/provisioning/<job>/attestation.json`.
- **Pas encore de surface.** Le troisième incrément ajoutera la surface consentie (E3) qui décide des consentements côté serveur et appelle l'exécuteur.

## 2026-10-06 — F.2 incrément 1 : preuve d'absence et plan du provisioning d'un runtime de projet

Décision technique, déduite selon #221. Sources :
- le contrat `PROJECT_RUNTIME` de `.mcp/provisioning-contracts.json` (F.0) ;
- l'objectif du blueprint `TB-W3-F-03` : « ne provisionner que des ressources projet/runtime réellement absentes, avec cible exacte, sauvegarde/rollback et contrôle de santé ».

- **Livraison par incréments.** Le provisioning d'un runtime touche l'hôte de production. Le lot est donc livré en trois incréments :
  1. la preuve d'absence et le plan, en lecture seule ;
  2. la surface consentie (E3) dans l'exposition Express existante ;
  3. l'exécuteur borné à la cible : sauvegarde, création, activation, santé, restauration.

  Le blueprint n'est clôturé qu'après le dernier incrément.
- **Cible exacte réutilisée, pas inventée.** Le chemin d'un composant est celui que GitRegistry V2 déclare pour lui sur S1. Il n'est accepté que sous `/opt/apps` et hors du checkout du MCP. Les déclarations de sauvegarde et de méthode de rollback de D1 sont reprises dans le plan. S1 est le seul serveur ciblable : il est l'hôte du MCP et porte la liste de cibles de B3.2. S2 n'est jamais ciblé : c'est le serveur source de migration, avec des applications protégées.
- **L'absence est prouvée, jamais supposée.** Live State est l'autorité d'observation existante. Pour la seule cible configurée, il inventorie en lecture seule le chemin déclaré et l'espace Docker provisionné, c'est-à-dire les conteneurs étiquetés `com.wealthtech.mcp.provisioning.repository`. C4 reçoit un `NO_RUNTIME` positif seulement si les deux sont vides. Un chemin présent sans runtime provisionné bloque (`TARGET_PATH_PRESENT`). Aucune absence n'est déclarée pour le dépôt que Live State observe déjà (le MCP).
- **Plan sans exécution.** Le plan ne déduit jamais un consentement. La création et l'activation ont chacune leur consentement. La même révision donne un no-op ; toute autre ressource existante bloque. Rien n'est exécuté, créé ou autorisé par cet incrément.

## 2026-10-05 — F.0 : décomposition du provisioning en contrats avant toute primitive

Décision technique, déduite selon #221. Sources : le chantier F de la ROADMAP et l'objectif du blueprint `TB-W3-F-01` : « inventorier les primitives d'écriture bornées par ressource et définir les contrats de provisioning avant d'ajouter toute nouvelle primitive ».

- **Une politique machine versionnée, pas une autorité.** `.mcp/provisioning-contracts.json` est une projection de contrats. Elle n'accorde aucune permission, ne crée aucune tâche, n'ajoute aucune primitive et ne remplace aucune autorité existante. Un agent la lit depuis GitHub, sans le runtime.
- **Un inventaire lié à la surface réelle.** Sont classés : les 62 outils MCP capables d'écrire (dont 10 enregistrés sur la surface de lecture avec un drapeau `allow_write`), les 12 routes HTTP mutantes et les 5 workflows. Le validateur les confronte à trois sources :
  - la cartographie des fonctions, vérifiée en CI ;
  - les routes du code source ;
  - le Program Backlog.

  La suite échoue sur une primitive d'écriture non classée, une entrée périmée ou une lacune attribuée à un blueprint terminé.
- **Six classes.** Seules les écritures du cycle de vie GitHub sont composables : organisation configurée, head exact, mise à jour sans force et WRITE gate. Les catégories suivantes ne composent jamais une étape de provisioning :
  - les outils liés à un projet existant ;
  - l'auto-gestion du MCP ;
  - les outils destructifs ;
  - l'exécuteur de scripts ;
  - les éditions de fichiers côté serveur.
- **Trois contrats** : dépôt, projet/runtime, binding de domaine. Chacun fixe :
  - une cible exacte ;
  - une preuve d'absence par le résolveur existant ;
  - un no-op sur une ressource identique et un blocage sur une ressource en conflit ;
  - le consentement E3, qui nomme la ressource et l'autorité ;
  - un consentement propre pour l'activation ;
  - un contrôle de santé et un rollback non destructif.

  Un dépôt créé n'est jamais supprimé automatiquement. Aucun effet n'est implicite : équipes, webhooks, secrets, environnements, clés de déploiement, rulesets, enregistrements DNS.
- **Des lacunes portées, jamais improvisées :**
  - création du dépôt et mapping exact : `TB-W3-ADMIN-01`, `TB-W3-F-02` ;
  - sauvegarde, création, activation et restauration d'un runtime : `TB-W3-F-03` ;
  - observation, sauvegarde, binding, certificat, activation et restauration d'un domaine : `TB-W3-F-04`, `TB-W4-I1-01` ;
  - protections du dépôt : `TB-W3-GGCC-GH-RULESETS`.

  Chaque lacune nomme ce qu'il faut réutiliser ou généraliser.

## 2026-10-05 — E3 : consentement explicite et validé côté serveur avant les mutations de complétion

Décision technique (déduite, #221 ; ROADMAP chantier E : « exiger un consentement explicite avant toute création ou mutation de ressource qui n'existe pas encore » ; critère d'acceptation d'E3 posé à la clôture d'E2) :

- **Périmètre.** Les seules mutations atteignables depuis une étape de complétion sont les formulaires de connexion GitHub de `/github` et `/git`. Une soumission y remplaçait l'identifiant du conteneur, enregistrait le compte dans GitRegistry et, si la connexion réussissait, ajoutait un mapping pour chaque dépôt visible. Cette dernière opération créait des ressources inconnues sans consentement distinct. Les bindings d'identité (`.mcp/identity-policy.json`) passent par une PR gouvernée et les connexions durables (`data/github-accounts.json`) n'ont aucune surface web : rien à protéger de plus ici.
- **Deux consentements explicites**, chacun nommant sa ressource et son autorité :
  - l'identifiant, dans le fichier secret du conteneur et dans GitRegistry ;
  - la découverte, dans GitRegistry.
  Ils sont décochés par défaut. La découverte n'est jamais déduite de la connexion.
- **Validation côté serveur, réutilisée.** Le ticket de consentement signé du lot de consentement OAuth et son contrôle de même origine sont généralisés (`issueWebConsentTicket`, `verifyWebConsentTicket`, `isSameOriginSubmission`). Le domaine du ticket est séparé de l'OAuth, et le ticket est lié à son objet et à la session web. La décision (`decideConnectConsent`) précède tout appel GitHub ou toute écriture ; un refus ne modifie rien.
- **Traçabilité.** Le consentement est enregistré dans l'audit GitRegistry de la connexion.

## 2026-10-05 — E2 : complétion guidée sur les surfaces existantes, sans élargir la visibilité des sessions

Décision technique (déduite, #221 ; ROADMAP chantier E : « faire évoluer les surfaces frontend existantes `/login`, `/git`, `/github` en complétion guidée ; demander uniquement les informations manquantes ; restaurer automatiquement un contexte déjà gouverné ») :

- **Contrainte.** Une session gouvernée n'est visible que de son transport lié ou de son propriétaire OAuth. La session web à jeton partagé n'a pas de principal. Afficher le contexte manquant d'une session sur le web exigerait un nouvel accès : ce serait un élargissement de permission, écarté.
- **Pont agent ↔ web.** E1 nomme la surface. `contextCompletion` donne à l'agent une étape unique, avec le lien absolu vers la surface web sur l'origine publique déjà configurée (l'émetteur OAuth, conformément à `EXISTING_MCP_EXPOSURE_FIRST`). La surface redérive côté serveur ce qu'elle porte et ne demande que ce qui manque réellement ; un paramètre d'URL n'est qu'un indice d'affichage validé, jamais une preuve.
- **Identifiant GitHub.** La classification repose sur les statuts HTTP, enregistrés sous forme structurée et non plus déduits d'un message :
  - 401 : identifiant refusé, le token est demandé ;
  - 403 ou 404 sur l'organisation : identifiant aveugle à l'organisation, le token est demandé ;
  - autre statut ou aucune réponse : rien n'est demandé, car l'inconnu ne justifie jamais une question.
- **Mapping.** `/git` réutilise la règle d'appariement du résolveur de projet, extraite dans `projectMappingCandidates` sans changement de comportement. Un mapping absent est demandé par le chemin gouverné du registre ; E2 n'en crée aucun.
- **Retour de connexion.** `/login` ne renvoie qu'à un chemin de la même origine. Le lien de complétion ramène l'opérateur à la surface qui demande la lacune.
- **Module pur.** Les aides de complétion de l'identifiant vivent dans `src/github/credentialCompletion.ts`, sans configuration : le rendu du registre reste importable sans l'environnement d'exécution.

## 2026-10-05 — E1 : contexte manquant détecté depuis les autorités existantes, première lacune seulement

Décision technique (déduite, #221 ; `PB-E` `REUSE_WRAP_GENERALIZE_EXTEND`) : E1 lit les preuves que le contexte gouverné compose déjà. Il n'ajoute ni source, ni surface, ni question. Il respecte les non-régressions de PB-E : « No parallel frontend », « No repeated questions for known context », « No write from inferred consent ».

- **Entrées et ordre.** Identité OAuth, identité GitHub, dépôt, mapping projet, binding serveur, dans l'ordre de leurs dépendances. Comme pour les couches de la réalité projet, une entrée n'est jamais résolue au-delà de celle dont elle dépend.
- **Première lacune seulement.** Le contexte connu reste résolu. Seule la première lacune est exposée ; les suivantes attendent sans être demandées.
- **Autorité de complétion.** Chaque lacune nomme l'autorité existante qui la complète, selon la carte d'autorités B1 :
  - `.mcp/identity-policy.json` : le binding ;
  - `data/github-accounts.json` : la connexion configurée ;
  - `/github` : le credential et le compte ;
  - `/git` : les mappings GitRegistry dépôt ↔ projet ↔ serveur ;
  - `mcp_open_governed_session` : le dépôt demandé et la liaison OAuth de la session ;
  - `/oauth/authorize` : un client non OAuth.
- **Réconciliation plutôt que boucle.** Des autorités qui se contredisent sont à réconcilier, jamais redemandées ni ré-observées en boucle. C'est le cas d'une couche `CONFLICT`, d'un principal différent, d'une policy invalide, d'un serveur non canonique ou d'un mapping absent des bindings serveur.
- **Dépôt non observé.** Une session liée à un dépôt TargetScope que l'observateur GitHub ne couvre pas reçoit `UNOBSERVABLE`, jamais une ré-observation illusoire.
- **Prédicat partagé.** `isOauthConnectionContext`, porté par l'autorité `ConnectionContext`, devient le prédicat unique du scope d'identité GitHub et d'E1. E1 ne voit donc jamais un principal que la résolution ne pourrait pas utiliser.
- **Hors périmètre.** E2 (restauration automatique et guidage) et E3 (consentement explicite). E1 n'écrit rien.

## 2026-10-05 — #236 : exposition MCP existante d'abord pour le Super Admin Cockpit

Décision de gouvernance (clarification propriétaire du 2026-10-05 sur #236, absorbée comme `COMPLEMENT`) : le cockpit devient la surface visuelle et opérationnelle gouvernée du MCP existant, pas un second déploiement.

- **Avant toute décision** de route, d'URL publique, de reverse proxy, de TLS, de DNS ou de surface de déploiement, réobserver :
  - `main` ;
  - la réalité projet, GitRegistry, la carte serveur et le Live State de MCP ;
  - l'exposition publique observée : domaine, DNS, TLS, reverse proxy, routes publiques existantes et frontières d'authentification.
- **Par défaut.** Le cockpit se compose dans l'exposition existante et le Governed Deploy. Il n'y a ni nouveau domaine, ni second reverse proxy, runtime ou plan de contrôle. Les endpoints publics MCP (protocole, OAuth, santé) restent intacts. Aucune route spéculative (`/admin`, `/cockpit`) n'est fixée avant l'inventaire. Le `/cockpit` de l'inventaire dérivé n'est qu'une proposition.
- **Séparation.** Elle n'est retenue que sur preuve technique ou de sécurité enregistrée, par le chemin gouverné de décision et de provisioning existant.
- **Route ajoutée au domaine MCP.** Toute route ajoutée a une authentification et une autorisation explicites, des en-têtes CSP et de sécurité, une analyse de collision, des tests et un smoke post-déploiement. Les endpoints publics du protocole restent séparés en sécurité des surfaces privilégiées, même sur un hôte partagé.
- **Preuves de K-01.** Elles comprennent `OBSERVED_MCP_PUBLIC_DOMAIN`, `DOMAIN_AUTHORITY`, `DNS_STATE`, `TLS_STATE`, `REVERSE_PROXY_STATE`, `EXISTING_PUBLIC_ROUTES`, `COCKPIT_ROUTE_OR_EXPOSURE_DECISION`, `AUTH_BOUNDARY`, `WHY_REUSE_IS_SAFE` ou `OR_WHY_SEPARATION_IS_REQUIRED`, `REGRESSION_TESTS_FOR_EXISTING_ENDPOINTS`, `EXACT_DEPLOYED_SHA` et `POST_DEPLOY_SMOKE_EVIDENCE`.

## 2026-10-05 — D3 : références prouvées dans le Bootstrap Receipt existant, sans second receipt ni promotion

Décision technique (déduite, #221 ; GW-12 `REUSE/GENERALIZE`, GWC-9 « receipt enrichment ») : le receipt existant gagne un champ optionnel `references` plutôt qu'un nouveau type ou un nouveau store.

- **Sources.**
  - La connexion vient du `ConnectionContext` OAuth que la session possède déjà : identifiant, assurance, source de preuve et date. Le principal et le client OAuth ne sont pas recopiés.
  - Le dépôt, le projet et le mapping viennent de la réalité projet C345-02 du dépôt de la session et du périmètre D1.
- **Pas de promotion.** Seules les couches `VERIFIED` deviennent des références. Une couche non prouvée coupe tout ce qui est en dessous : pas de projet sans dépôt, pas de mapping sans projet.
- **Défense en profondeur.** Le service de session écarte des références observées pour un autre dépôt et refuse tout ce qui sort du schéma borné et fermé.
- **Câblage.** Le service de session reçoit un observateur optionnel. En production, il lit le contexte gouverné de la même session, chargé paresseusement pour éviter le cycle des outils, comme les imports paresseux existants du Live State. Il n'est appelé que pour une session visible de l'appelant.
- **Compatibilité.** Une observation en échec ne bloque jamais l'acquittement et reste explicite (`RECEIPT_PROJECT_REFERENCES_UNOBSERVED`). Sans observateur, et pour les receipts historiques, la forme reste inchangée.

## 2026-10-05 — D2 : capacités effectives par périmètre projet, intersection en échec fermé, autorisation jamais inférée

Décision technique (déduite, #221 ; GW-11 `REUSE/EXTEND`, SLOT-11 de `MCP_PERMISSIONS_MODEL.md`) : les capacités effectives composent séparément les autorités existantes, sans second moteur de permissions. GWC-9 l'imposait déjà : une restriction monotone de `CapabilityReality` et de `GovernanceDecision`.

- **Vocabulaire.** Les quatorze classes de capacité du GitRegistry sont la seule liste. Il n'y a pas de classification par outil : la surface d'enregistrement n'est pas une sémantique d'opération, et l'inventaire #177 n'est pas une autorité. Les capacités typées GGCC s'y rattacheront.
- **Déclaration.** Seul un mapping `validated` ou `active` déclare : le spec V2 exige des capacités explicites avant `active`. Un mapping `proposed` ou un candidat V1 migré reste `UNKNOWN`. Une capacité déclarée `false` bloque toujours.
- **Identité.** Il faut le sujet OAuth de la session et une identité GitHub `RESOLVED` et courante pour le même principal. Une autre assurance ou un autre principal bloque.
- **Cible et GitHub.** Les classes liées au serveur exigent la couche serveur vérifiée. Les mutations du dépôt exigent l'état de travail GitHub courant de ce même dépôt : l'observateur MCP n'est jamais prêté à un autre dépôt.
- **Gouvernance et préconditions.** Les règles D1 de chaque classe décident : une règle qui interdit bloque, une règle inconnue laisse `UNKNOWN`. Les préconditions reprennent exactement les entrées du WRITE gate scoped, sur la liste complète des locks. Le verdict shadow est reproduit, jamais modifié.
- **Autorisation.** Aucune autorité ne l'atteste encore : `UNKNOWN` (`AUTHORIZATION_UNATTESTED`). Aucune capacité n'est donc effective aujourd'hui. L'attestation viendra de l'inventaire des scopes OAuth (`TB-W3-OAUTH-WRITE-SCOPE-01`).
- **Éligibilité.** L'éligibilité de dispatch fondée sur les capacités, différée par DISPATCH-02/03, n'est pas câblée. Elle exclurait tout travail tant que l'autorisation reste inattestée, et les tâches ne déclarent pas encore les capacités requises.

## 2026-10-05 — D1 : héritage de gouvernance par périmètre projet prouvé, sans copie ni élargissement

Décision technique (déduite, #221 ; GWC-9 `REUSE/EXTEND`, GW-10) : l'héritage de gouvernance compose les autorités existantes sur le périmètre prouvé par la réalité projet (C345-02). Il ne crée ni magasin de gouvernance ni nouvelle autorité.

- **Sources.**
  - Gouvernance déclarée du mapping GitRegistry, portée par le mapping sélectionné de la résolution projet (comme `activationReadiness`). Un registre V1 migré garde la provenance de candidat.
  - Ruleset GitHub observé, pour son seul dépôt.
  - Politique `.mcp/branch-governance.json`, lue de façon bornée et livrée dans l'image comme la carte serveur. Il n'y a pas de politique par défaut si elle est absente ou invalide.
  - Locks actifs.
  - Mode du WRITE gate.
- **Composition.** La contrainte la plus stricte l'emporte. Une autorité qui interdit suffit. Le silence ou une preuve périmée donne `UNKNOWN`, jamais `PERMIT`. Deux listes de préfixes disjointes sont une contradiction (`CONFLICT`).
- **Portée.** Les règles de `main` de la politique et du ruleset ne parlent que pour une branche officielle `main` : AfricaFunds hérite de sa branche officielle déclarée. Un ruleset observé pour `Patricked-code/MCP` n'est jamais prêté à un autre dépôt.
- **Déploiement.** Il exige à la fois :
  - la capacité `deploy` ;
  - un mapping `validated` ou `active` ;
  - une activation `READY` ;
  - un serveur prouvé.

  Le canal Governed Deploy de MCP reste gouverné par son propre workflow.
- **Locks.** Seuls les locks actifs d'une autre session sur le dépôt, le composant ou le projet du périmètre contraignent, lus sur la liste complète des locks et non sur la projection bornée.
- **Sans périmètre prouvé.** `UNVERIFIED`, aucune règle. Les capacités effectives (D2) composent ensuite cet héritage avec l'identité, GitHub, la réalité projet et le WRITE gate.

## 2026-10-05 — C345-02 : réalité projet composée, jamais vérifiée au-delà de la preuve

Décision technique (déduite, #221 ; OD-04, politique GWC-8) : l'acceptation Project Reality est une composition pure des résolutions existantes (GW-05 → GW-09), sans nouvel observateur ni nouvelle autorité.

- **Emplacement.** La composition est calculée une seule fois dans le service de contexte gouverné (`projectReality`), à partir des résolutions du contexte GitHub. Elle reste cohérente avec les chemins de cache (miss, hit, expiré) sans les dupliquer.
- **Preuve en chaîne.** Une couche n'est `VERIFIED` que si sa résolution est courante, que les couches sur lesquelles elle se compose sont `VERIFIED` et qu'elle leur est liée (dépôt → projet → serveur → runtime/domaine). Une couche en aval d'une couche non prouvée prend `PROJECT_REALITY_UPSTREAM_UNVERIFIED`.
- **Contradictions.** Les contradictions sont classées `CONFLICT` et jamais normalisées : désaccord de contexte de compte, registre incohérent, observation d'un autre serveur, NO_RUNTIME contradictoire, domaine observé non déclaré ou déclaré non observé, vhost historique déclaré actif, liaison inter-couches incohérente. Une simple absence de preuve reste `UNVERIFIED`.
- **Absences acceptées.** Seules sont acceptées comme `NONE` non bloquant : le runtime observé `NO_RUNTIME`, la surface publique confirmée absente (`DOMAIN_NONE_CONFIRMED`) et l'ingress qui en découle (`INGRESS_NONE_WITHOUT_DOMAIN`). Un `NONE` sur dépôt, projet ou serveur arrête la chaîne.
- **Ingress.** Aucune autorité d'observation de ports ou de reverse proxy n'existe. L'ingress reste `UNVERIFIED` (`INGRESS_OBSERVATION_UNAVAILABLE`) et n'est jamais déduit des déclarations.
- **TargetContext.** Le `TargetContext` Live State n'est pas enrichi. Les révisions runtime prouvées restent exposées par les liaisons GW-08, indexées par `mappingId`. Une tête exacte par composant exige une autorité d'observation Git par dépôt qui n'existe pas encore (GGCC Git READ). Aucun composant ne reçoit donc d'observation non prouvée.

## 2026-10-04 — C5 : GW-09 chaîné après C2/C3 ; sans observation, aucun domaine n'est prouvé

Décision technique (déduite, #221 ; politique GWC-8) : la résolution de domaine suit la chaîne du collecteur GitHub gouverné (C2 projet → C3 serveur → C5 domaine) et réutilise le résolveur GW-09.

- **Déclarations.** Les déclarations du GitRegistry V2 sont exposées de façon additive (`domainEvidence`) :
  - côté projet : `publicDomain`, `publicApi` et `historicalVhosts` ;
  - côté mapping : `domain` et `domainVerified`.
- **Observation.** Seule une observation courante de ce que sert le serveur résolu prouve un domaine. Or aucune autorité d'observation de domaine n'existe aujourd'hui dans le runtime. L'attestation runtime exclut le réseau, et une sonde DNS/TLS/HTTP relève du moniteur synthétique I1. Le point d'injection `readDomainObservation` reste donc vide par défaut, et la surface reste `UNVERIFIED`, jamais `NONE`.
- **`domainVerified`.** C'est un drapeau du registre sans fraîcheur : il n'est jamais promu en observation.
- **Listes protégées.** `protectedApplications` reste une liste de sécurité, jamais le modèle de domaine.
- **Vhosts historiques.** Un vhost historique n'est jamais réactivé.
- **Résiduel.** La preuve de service des domaines déclarés (domaine → proxy → port → runtime) relève de `TB-W3-C345-02` et de l'observation I1.

## 2026-10-04 — C4 : GW-08 chaîné après C3, sur les seules observations runtime existantes

Décision technique (déduite, #221 ; OD-04 RESOLVED) : la résolution runtime suit la chaîne de connexion du collecteur GitHub gouverné (C2 projet → C3 serveur → C4 runtime) et réutilise le résolveur GW-08, sans nouvel observateur.

- **Composants.** Ce sont ceux que le GitRegistry V2 déclare : composants du projet enregistré, ou le seul mapping sélectionné s'il déclare son rôle. Une relation non prouvable reste `RUNTIME_COMPONENT_UNVERIFIED`, sans rôle ni composant deviné.
- **Observations.** Elles viennent des autorités d'observation existantes. Aujourd'hui, seule Live State observe un runtime : celui du MCP, sur le serveur qu'elle lit.
  - Live State est lue sans nouvelle collecte, et sa fraîcheur s'applique telle quelle.
  - Le type de runtime vient du label compose observé sur le conteneur : le label `com.docker.compose.project`, déjà collecté par la commande allowlistée, est désormais conservé borné.
- **Rattachement.** Une observation n'est rattachée qu'au composant de son dépôt. Une observation d'un autre dépôt n'est pas celle du projet ; un dépôt partagé par deux composants reste non prouvable.
- **Déclarations.** Le GitRegistry V2 ne déclare aucun runtime : aucune déclaration n'est recoupée et aucune n'est inventée. Une déclaration ne remplace jamais une observation.
- **Ports et reverse proxy.** Ils n'ont aucune autorité d'observation runtime, puisque l'attestation runtime exclut volontairement le réseau. Ils ne sont pas inventés. Le lien domaine → proxy → port → runtime reste un résiduel explicite de C5/C345, qui exigera une observation bornée dédiée.
- **Conséquence courante.** Le mapping `Patricked-code/MCP` du registre versionné est V1, sans rôle de composant : sa résolution runtime reste `UNVERIFIED` tant que le registre ne déclare pas ce composant.

## 2026-10-04 — Le Super Admin Cockpit (#236) étend le dashboard Express existant, en vague W4

Décision propriétaire (intake #236) : la cible finale complète du MCP inclut un Super Admin Cockpit. Il est convergé en `PB-K` (slot `cockpit.super-admin`) avec douze blueprints `TB-W4-K-01..12`, et `COCKPIT_ACCEPTANCE` devient une dimension de la condition terminale. Inventaire §44 : `docs/governance/super-admin-cockpit-convergence-20261004.json`.

Décisions techniques (déduites de l'inventaire, #221) :
- La stack reste le rendu serveur Express avec la session web existante. Aucun framework, bundler ni backend-for-frontend supplémentaire n'est justifié aujourd'hui. K-01 factorise les cinq helpers d'échappement dupliqués et étend aux pages du Cockpit la CSP de la page de consentement OAuth.
- Les vues read-only utilisent la session web. Une mutation exige une identité gouvernée et une capacité effective D2, revalidées côté serveur via une capability existante. La session à jeton partagé n'est pas une identité personnelle et n'autorise jamais seule une mutation (`SUPER ADMIN UI ≠ BYPASS GOVERNANCE`).
- Le Cockpit est placé en W4, après les candidats W3 qu'il ne préempte pas. K-01 ne dépend que d'autorités DONE et est READY. Les vues suivent leurs projections, les actions suivent D2, PR WRITE et GGCC, et le provisioning suit E/F.
- I2 reste propriétaire de la projection de chaîne de connexion. Le Cockpit la rend (K-11) sans la dupliquer.
- Le Cockpit est servi par le serveur MCP existant et déployé par le Governed Deploy existant, sans cible de déploiement séparée.

## 2026-10-04 — L'intake #235 renforce la boucle existante et ajoute une condition terminale contrôlée par machine

Décision (intake #235) : la directive de finalisation complète renforce `PROGRAM_AUTO_CONTINUE`. Elle ne crée ni seconde boucle ni second programme. Ses 22 sections sont cartographiées sur les autorités existantes (`INTAKE-235.sectionMapping`). Elle n'apporte que deux compléments :
- la condition terminale `GLOBAL_MCP_COMPLETE` (`executionModel.terminalCondition`, §16/§22), portée par `TB-W4-MCP-FINAL-ACCEPTANCE` ;
- le rapport d'arrêt global (`agentHandoffContract.globalStopReport`, §21), qui affine `humanGatePolicy.globalStopOnlyWhen` sans le remplacer.

Décision technique (déduite, #221) : l'acceptation terminale dépend directement des preuves de chaque dimension :
- backend : puits du sous-graphe backend `TB-W3-F-05`, `TB-W4-I3-01`, `TB-W4-GGCC-E2E` et `TB-W3-OAUTH-WRITE-SCOPE-01` ;
- certifications clients : `TB-W4-J1-01` et `TB-W4-J2-01` ;
- cockpit : `TB-W4-K-12`.

La validation existante du programme (`terminalAcceptanceGaps`) vérifie deux points : tout blueprint obligatoire (ni DONE, ni CONDITIONAL/DEFERRED) est un ancêtre de cette acceptation, et aucun lot gardé ne la bloque. Un travail obligatoire ajouté plus tard sans y être rattaché fait donc échouer la CI. Une capacité conditionnelle non déclenchée n'est jamais implémentée ni activée pour clore le programme, et `GLOBAL_MCP_COMPLETE` n'est jamais déclaré automatiquement.

## 2026-10-04 — C3 : GW-07 chaîné après C2 avec l'identité serveur gérée et déclarée

Décision technique (déduite, #221) : la résolution serveur suit la chaîne de connexion existante (B1 identité → B2 repository → C2 projet → C3 serveur) dans le collecteur GitHub gouverné, avec son cache unique, plutôt qu'un nouvel observateur. L'ensemble canonique OD-03 est l'intersection des serveurs gérés par la configuration runtime et des serveurs déclarés dans `.mcp/server-map.json` ; il garde l'orthographe des ids gérés, de sorte que les mappings stockés (`s1`, `s2`) se résolvent à l'identique (normalisation identité, rétrocompatibilité GWC-6). Un serveur connu d'une seule source n'est jamais canonique et ses liaisons restent `SERVER_ID_UNVERIFIED` : blocage local, pas d'arrêt global.

Le résolveur GW-07 est généralisé minimalement : un ensemble canonique vide devient `SERVER_CANONICAL_ID_SET_INVALID` au lieu d'une exception de schéma. Des liaisons invalides rendent le registre indisponible (fail-closed). Aucun chemin déclaré n'est promu en chemin vérifié : seule la preuve GitRegistry `realPathVerified` compte ; la vérification live par composant relève des observations runtime (C4), Live State restant l'autorité d'observation du runtime MCP.

## 2026-10-04 — DISPATCH-03 : projection next-work pure, dérivée des règles existantes

Décision technique (déduite, #221) : le prochain travail d'une session connectée est une projection pure (`deriveNextWork`) recalculée à chaque lecture du Current-State Inventory, et non un dispatcher, une file ou un store. Elle réutilise les règles exportées par `taskQueue.ts` (reprise possédée, candidats exécutables, éligibilité TargetScope, conflits de scope et de lock) et le constructeur d'intention de `mcp_materialize_program_blueprint` : un blueprint n'est projeté que si l'outil le matérialiserait. Elle ne réclame rien et ne crée rien ; l'outil suggéré revérifie tout sous ses propres gardes. Un échec de calcul ne fait jamais échouer l'inventaire (`NEXT_WORK_PROJECTION_UNAVAILABLE`).

Un blocage local n'est pas un arrêt global : la projection et `claimNextTask` sautent un candidat bloqué (scope actif ou lock d'une autre session) au profit du suivant compatible ; sans candidat compatible, le claim conserve le code historique du premier candidat. Dans le contexte gouverné, la projection n'est suivie que si elle a été calculée pour la session du contexte (elle porte son `governedSessionId`) ; une tâche possédée reprenable garde sa propre action, une tâche possédée non reprenable (BLOCKED) cède la place au travail compatible projeté ; sans projection, l'ordre historique est inchangé. La projection est chargée une seule fois par processus : elle est livrée avec la révision déployée.

## 2026-10-04 — DISPATCH-02 : reprendre d'abord sa propre tâche active, sans jamais en prendre une autre

Décision technique (déduite, #221) : `claimNextTask` rend d'abord la tâche active déjà possédée par la session (CLAIMED, IN_PROGRESS, REVIEW, MERGE_READY, DEPLOYING, VERIFYING) — sans mutation ni nouvel événement de claim — avant toute nouvelle réclamation. Une tâche BLOCKED attend son blocker et n'empêche pas la session de travailler ailleurs. La propriété ne change que par les transitions existantes ou la remise en file d'une session terminale ; un heartbeat absent ou ancien ne libère ni ne transfère rien.

L'éligibilité suit le TargetScope construit par le serveur : l'outil transmet celui de la session ; une session sans scope ne réclame que des tâches historiques, une session ciblée seulement des tâches de la même cible dont les composants appartiennent à son scope. Un appelant interne qui ne transmet rien garde la sélection historique. Le filtrage par capacités effectives (D2) reste différé.

## 2026-10-04 — DISPATCH-01 : un outil dédié matérialise un blueprint READY via la file existante

Décision technique (déduite, #221) : plutôt que d'ajouter un mode optionnel à `mcp_reconcile_agent_intent` (champs requis devenus optionnels, valeurs par défaut indiscernables), un outil dédié `mcp_materialize_program_blueprint` expose la même autorité (`queue.reconcileIntent`) avec un contrat sans ambiguïté : seuls l'identifiant du blueprint et le bootstrap sont fournis ; titre, résumé, clé d'intention et scopes sont construits par le serveur.

La readiness est recalculée au moment de l'appel depuis la projection versionnée livrée avec le déploiement exact-SHA, par la même bibliothèque que le dépôt : aucune seconde implémentation ni seconde autorité. La liaison au blueprint vit dans la clé d'intention (`program:<id>`) et le résumé (digest de projection), sans changement de schéma des tâches, ce qui garde un retour arrière sûr.

Une tâche active tenant exactement les mêmes scopes est l'équivalent à réutiliser (un seul writer par domaine) ; un chevauchement partiel reste un conflit. La matérialisation n'est ouverte qu'à une session MCP non ciblée : le Program Backlog est le programme propre du dépôt MCP.

## 2026-10-04 — B3.2 : la cible d'un serveur vit dans la carte serveur versionnée ; le TargetScope est toujours construit par le serveur

Décision technique (déduite des autorités, sans gate humaine — #221) : la « configuration opérateur gouvernée » de #220 est `.mcp/server-map.json`, déjà autorité machine des serveurs et entrée prévue de C3/C4. Une modification passe donc par une PR revue, une CI exact-head et le Governed Deploy, sans écriture serveur hors gouvernance ; le fichier est copié dans l'image comme `identity-policy.json`. La liste `targetProjectIds` garde l'extension `MULTI_PROJECT_LIVE_STATE` additive ; la V1 en résout au plus un.

Live State reste l'unique autorité d'observation : il dérive le `TargetContext` du projet GitRegistry V2 configuré, sans observation de composant (tout reste `UNVERIFIED` jusqu'aux résolveurs C3/C4). Une cible non résolue ne produit jamais de contexte partiel : elle ajoute une contradiction `TARGET_PROJECT_*` sans changer l'alignement global du MCP. Sans configuration, le snapshot est identique octet pour octet.

Les outils n'acceptent que des identifiants de mapping ; le scope est construit depuis Live State (ouverture/reprise) ou depuis la session (intentions, locks). Sans scope, seul `Patricked-code/MCP` est accepté. L'inventaire courant (Current-State) décrit le serveur MCP lui-même et devient une frontière d'auto-gestion ; l'observation GitHub d'autres dépôts n'est pas simulée (`UNAVAILABLE`) et relève des lots GGCC GitHub et C3/C4.

## 2026-10-04 — B3.2 : la décision propriétaire #220 retient la configuration opérateur, sans figer un projet par serveur

Décision propriétaire (intake #220) : `OPERATOR_CONFIGURED_SERVER_TARGET` est la première implémentation de B3.2 — additive, minimale, réversible et rétrocompatible. Une configuration opérateur explicite (configuration gouvernée existante ou son extension minimale) nomme un projet GitRegistry V2 enregistré ; Live State reste l'autorité d'observation et en dérive son `TargetContext` singulier ; les composants sans preuve restent `UNVERIFIED`/`UNKNOWN`. Sans configuration, le comportement historique mono-dépôt est conservé à l'identique.

La V1 ne doit introduire aucune hypothèse empêchant plus tard `1 serveur MCP → N projets → N TargetContexts bornés` (`MULTI_PROJECT_LIVE_STATE`). Les invariants de `w3B3TargetSelectionGate` restent non négociables, complétés par : aucune preuve manquante ne devient ALLOWED/ACTIVE, aucun heartbeat ne transfère d'ownership, aucun TargetScope ne contourne Task/Session/Claim/Lock/exact-head/stateVersion/autorisation, cibler un projet n'écrit ni n'active rien. Cette décision n'autorise aucune mutation runtime ; A3.2 / PR #207 reste indépendant.

## 2026-10-04 — Un agent ne crée pas de gate humaine pour une décision technique déductible

Décision (intake #221) : `HUMAN_GATE_EXISTING != AGENT_MAY_CREATE_HUMAN_GATE`. La gate `OWNER_DECISION_B3_TARGET_PROJECT_SELECTION` du 2026-10-01 était une gate auto-créée : l'agent avait lui-même déduit une option minimale, réversible et conforme aux invariants. Désormais une gate humaine n'est admissible que si elle cite une condition admissible et une source d'autorité préexistante extérieure à la projection du programme ; un choix technique déductible suit `AUTO_DECIDE → EXECUTE → VERIFY → CHECKPOINT → RECOMPUTE → CONTINUE`.

Mise en œuvre sans moteur parallèle : `executionModel.humanGatePolicy` catalogue chaque gate de `requiredExplicitGates`, et la validation existante du programme (`uncataloguedGates`, `inadmissibleHumanGates`) échoue en CI sur toute gate non cataloguée ou humaine auto-créée. Les gates destructives/irréversibles, réservées par une décision préexistante (activation C1, enforce J4) ou de sécurité restent humaines même si une solution technique est déductible. Un blocker local reste local.

## 2026-10-04 — La boucle autonome de dispatch étend l'orchestration existante, après B3.2

Décision (intake #222) : la chaîne `READINESS → GOVERNED MATERIALIZATION GATE → GOVERNED TASK QUEUE → CLAIM → EXECUTION → CHECKPOINT → RECOMPUTE → NEXT` est construite en étendant `mcp_reconcile_agent_intent` (matérialisation liée à l'identité et à la readiness dérivée d'un blueprint, idempotente, sans claim implicite), `mcp_claim_next_governed_task` (reprise prioritaire du travail déjà possédé) et le contexte gouverné (projection next-work), via `TB-W3-DISPATCH-01..03` séquencés juste après B3.2. La readiness reste une projection de planification (`createsRuntimeTask=false`) ; la Governed Task Queue reste l'unique autorité de tâche runtime. Différés : éligibilité par capacités (D2), multi-TargetContexts, réveil des agents (H/I), et le passage d'un blueprint à DONE qui reste une preuve versionnée exact-head.

## 2026-10-01 — La surface client est attestée par le client, horodatée et bornée par le serveur

Décision : seul le client sait quels outils il voit réellement ; il le déclare via `mcp_attest_client_tool_surface`. Le serveur ne fait jamais confiance à un horodatage, un identifiant ou une liaison fournis par le client : il les attribue lui-même (heure serveur, expiration ≤ 300 s, session et contexte de connexion courants, provenance `client_attestation`). Une attestation expirée n'est plus une preuve courante.

L'attestation n'informe que la callabilité. L'autorisation reste `UNKNOWN`, donc `safeNow` et `mayMutate` restent faux : aucune décision d'écriture ne peut s'appuyer sur une déclaration du client. Le catalogue serveur reste l'autorité de la surface exposée et ne prouve jamais ce que le client voit. Aucun store ni autorité n'est ajouté : l'attestation vit dans l'enregistrement de session existant.

## 2026-10-01 — B3.2 relève d'une décision propriétaire : quel projet un serveur cible-t-il ?

Précision de la décision du même jour (« B3.2 attend un TargetContext validé ») : le réexamen montre que ce n'est pas un simple producteur manquant mais une question d'architecture ouverte, déjà listée comme telle par le document canonique des 73 contrats. Le `TargetContext` de Live State est singulier ; il faut choisir comment un serveur sélectionne son projet cible parmi les projets GitRegistry V2. Les options (configuration opérateur par serveur, Live State multi-projets, résolution par session, maintien d'une surface d'outils mono-dépôt) ont des compromis réels et l'une d'elles demanderait d'amender un invariant GWC-10.

L'agent ne tranche pas : `TB-W3-B3-02` est gardé `CONDITIONAL` derrière la gate `OWNER_DECISION_B3_TARGET_PROJECT_SELECTION`. Recommandation documentée : configuration opérateur d'un projet cible par serveur, l'incrément le plus petit et réversible qui respecte tous les invariants GWC-10. Quel que soit le choix, un TargetScope reste une identité/ownership sans autorité d'écriture, de déploiement ou de SHA, et son absence garde le sens historique mono-dépôt.

## 2026-10-01 — La présence client est une projection à deux horloges, jamais une autorité

Décision : la présence est dérivée uniquement de l'horloge client (trafic `/mcp` OAuth). L'horloge synthétique (`/health`, token partagé) est exposée à côté pour distinguer « serveur sain » et « client réellement présent », mais ne prouve jamais une présence client. `STALE` signifie seulement « non observé récemment », jamais « déconnecté ». `REVOKED` reste réservé à une future preuve de révocation et n'est jamais déduit.

Les horloges sont en mémoire (réinitialisées au redémarrage, ce qui donne `UNKNOWN` jusqu'à la prochaine observation) : aucun store ni registre n'est ajouté, et le journal `client.observed` de G1 reste la trace durable. La projection `proof.clientPresence` est marquée `authoritative=false` ; aucune décision d'ownership, de claim, de lock ou de liveness ne peut s'appuyer dessus.

## 2026-10-01 — La présence client se prouve par le trafic OAuth, pas par le heartbeat ni la santé synthétique

Décision : une observation client réelle est une requête `/mcp` authentifiée par un jeton OAuth (`oauth_subject`). Le token partagé sert aux automatisations et à l'attestation de déploiement ; il ne prouve aucune présence client. `/health` est une sonde synthétique. Le heartbeat de Governed Session reste l'horloge de liveness de l'agent.

L'observation est journalisée dans l'Operational Event Journal existant (aucun store ni registre parallèle), avec un digest du principal, sans identifiant client, conversation ou espace de travail. Elle est limitée à une écriture par principal et par minute et ne peut jamais faire échouer la requête. Les états de présence et la seconde horloge (`lastSyntheticProbeAt`) relèvent de G2.

## 2026-10-01 — B3.2 attend un TargetContext validé ; la readiness registre passe par un probe OIDC redacted

Décision : `TB-W3-B3-02` n'expose pas `TargetScope` sur les outils tant qu'aucune autorité serveur ne produit un `TargetContext` validé (Live State ne le remplit pas ; GitRegistry V2 reste en dry-run). Accepter un scope fourni par l'agent serait un élargissement de permission caché. B3.2 reste planning-READY mais n'est pas exécuté.

Pour avancer C1 sans dépendre du bridge runtime, la readiness d'activation GitRegistry V2 est exposée par un probe OIDC read-only supplémentaire, servi in-process comme les probes d'autorités runtime. Comme les artifacts d'un dépôt public sont lisibles largement, la projection ne publie que des identifiants de mapping sûrs, des reason codes et des digests SHA-256 ; un identifiant de mapping non conforme est remplacé par son digest.

## 2026-10-01 — Toute émission de code OAuth exige un consentement opérateur explicite

Décision propriétaire (option 1) : une session opérateur valide ne suffit plus à émettre un code d'autorisation. `GET /oauth/authorize` affiche une page de consentement ; seul un `POST /oauth/authorize` same-origin, authentifié et porteur d'un ticket HMAC lié à la demande exacte et non expiré peut émettre le code. Un refus renvoie `access_denied`.

Alternatives écartées : une allowlist d'hôtes de redirection (maintenance, risque de casser des clients légitimes) et un cookie `SameSite=Strict` (ressaisie du token MCP à chaque connexion). Le ticket est sans état : aucun store, registre client ou autorité n'est ajouté.

Le bloc d'émission du code reste inchangé pour que la corrélation A3.2 (PR #207) s'y intègre sans conflit sémantique. L'application effective du scope `mcp:write` reste hors de ce lot : les tokens existants des connecteurs pourraient ne porter que `mcp:read`, et l'imposer sans inventaire casserait des flux d'écriture ; ce point exige un lot dédié.


## 2026-09-30 — Décision OAuth : autorisation durable sans credential permanent

Décision : conserver les access tokens MCP courts et ajouter, uniquement sur demande `offline_access`, un refresh token rotatif. `authorization_code + PKCE` reste le flux de base et les clients historiques qui ne demandent pas `offline_access` conservent leur comportement actuel.

Décision d'autorité : le refresh token n'est pas lié au `Mcp-Session-Id` de transport. Une autorisation logique durable est identifiée par un `oauthGrantId` et reliée au flux initial par un `oauthAttemptRef`; ces deux références non secrètes peuvent traverser AuthInfo et ConnectionContext. La Governed Session reste une autorité distincte et peut être reprise sur un autre transport.

Décision de sécurité : aucun refresh token brut n'est persisté. Le store existant atomique est réutilisé sous `/app/data` et conserve uniquement le hash SHA-256 du token courant, une génération et des métadonnées bornées. Chaque usage fait tourner le token ; la réutilisation d'une ancienne génération révoque toute la famille. Les codes OAuth, access tokens, state et refresh tokens bruts restent exclus des stores et des logs.

Décision de programme : cette évolution ne dilate pas silencieusement A3.2. `TB-W3-A3-02` termine d'abord la corrélation OAuth bornée ; le complément durable devient `TB-W3-A3-03`, dépendant d'A3.2 dans le même `PB-A3 / connection.oauth-attempt-correlation`. Aucune Task runtime n'est créée par cette projection.

Décision de déploiement : PR #207 reste draft et ne doit pas être fusionnée/déployée tant que l'autorité runtime requise pour matérialiser/claim A3.2 n'est pas obtenue. Le fallback GitHub OIDC Task/Session/Locks reste strictement read-only et ne doit pas être élargi implicitement.


## 2026-09-29 — L'intake TLS #201 active un besoin concret, pas une permission de réutiliser le fallback SSH read-only

Décision : l'expiration du certificat public de `mcp.wealthtechinnovations.com` constitue le premier besoin concret pour `TB-COND-SERVER-WRITE`, l'Integration Slot déjà prévu pour des mutations serveur GitHub-first additionnelles. #201 est donc convergé dans ce lot au lieu de créer une nouvelle roadmap ou une nouvelle autorité.

Cette convergence ne rend pas le blueprint exécutable. `DEDICATED_IDENTITY_AND_ROLLBACK_DESIGN` reste non satisfait et la dépendance `TB-W3-D2-01` n'est pas DONE. La clé du fallback `MCP_READONLY_SSH_*` reste strictement read-only : l'utiliser pour renouveler le certificat serait une élévation de privilège interdite. `curl -k`, la désactivation de la validation TLS et tout shell libre restent également interdits.

Le programme enregistre ainsi un bootstrap gap réel : le bounded write primaire dépend du host TLS en panne, tandis que le seul transport SSH autonome approuvé ne peut pas écrire. La correction future doit créer une identité de récupération dédiée et bornée avec rollback/attestation, ou passer par une opération humaine/infrastructure déjà autorisée ; elle ne doit pas détourner les autorités existantes.

## 2026-09-29 — Un probe fusionné n'est pas une preuve runtime ; TLS expiré bloque A3.2 sans downgrade de sécurité

Décision : les trois probes GitHub/OIDC de Task Queue, Governed Session et Governed Lock Service sont désormais versionnés sur `main`, mais ils ne deviennent une autorité de décision A3.2 qu'après déploiement attesté de leur SHA exact et collecte fraîche de leurs artifacts runtime.

Le Governed Deploy du merge `d53b9de48617920eae7a0bba46f5a7387bc11ab8` échoue avant admission runtime parce que le certificat présenté par `mcp.wealthtechinnovations.com` est expiré (`curl (60)`), constaté sur deux attempts. Cette panne de transport ne doit être contournée ni par `curl -k`, ni par désactivation de validation TLS, ni par lecture directe des stores. Il faut restaurer le certificat via une voie gouvernée, puis redéployer et réobserver.

Tant que cela n'est pas fait, `TB-W3-A3-02` reste planning-READY mais exécution fail-closed. GitHub main, Docker status historique ou la seule présence du code ne peuvent pas être substitués à Governed Task Queue / Governed Session / Governed Lock Service live.

## 2026-09-28 — A3.2 reste planning-READY mais aucune exécution n'est autorisée sans réobservation des autorités runtime

Décision : la readiness du Program Backlog reste une projection de dépendances, pas une permission d'exécution. Après A3.1, `TB-W3-A3-02` reste donc `READY` parce que sa dépendance est satisfaite. Cette readiness ne doit pas être rétrogradée artificiellement parce qu'un client ne peut pas observer une autorité runtime.

En revanche, A3.2 porte `runtimeRequired=true`, `githubOnlyPossible=false` et `requiresRuntimeAuthorityReobservation=true`. Avant toute matérialisation/claim/écriture A3.2, il faut une observation fraîche de Governed Task Queue, Governed Session et Governed Lock Service. Les preuves GitHub OIDC `mcp_git_status` et `docker_status` attestent l'alignement serveur et la santé, mais ne sont pas des substituts à ces autorités.

Tant qu'aucun probe GitHub approuvé ne couvre ces trois autorités, l'exécution échoue fermée avec `RUNTIME_AUTHORITY_REOBSERVATION_UNAVAILABLE_VIA_APPROVED_GITHUB_FALLBACK`. La reprise doit soit utiliser une voie runtime gouvernée explicitement autorisée, soit étendre existing-first le catalogue read-only ; aucun état de Task/Session/Lock ne doit être inventé ou inféré depuis Git/Docker.

## 2026-09-28 — A3 réutilise le chemin OAuth et l'Event Journal ; aucun identifiant client/transport brut ne devient une autorité de corrélation

Décision : A3.1 classe les surfaces existantes avant toute extension. Le paramètre OAuth `state` est fourni par le client et seulement réémis ; il ne devient pas un identifiant serveur vérifié. Le code d'autorisation est éphémère, one-shot et supprimé lors de l'échange ; il ne devient pas un identifiant durable de journal. Le `jti` du token est signé mais n'est actuellement pas projeté par `VerifiedOauthIdentity`.

A3.2 devra étendre existing-first le chemin `OAuth → AuthInfo → MCP initialize → Governed Session → Operational Event Journal` avec une référence d'attempt bornée, non secrète et explicitement sanitizable. Aucun second journal, second store d'identité ou autorité parallèle n'est autorisé.

Les invariants de confidentialité restent prioritaires : `mcpSessionId` et `transportSessionId` demeurent interdits dans les métadonnées du journal ; le `clientId`, le `state`, le repository ou la corrélation technique ne peuvent pas servir à inférer l'identité du client, une conversation ou un workspace.

## 2026-09-27 — A2.2.2 dérive la preuve cliente de ConnectionContext et ne persiste aucune référence non prouvée

Décision : la preuve cliente bornée est une projection pure et dérivée de l'autorité `ConnectionContext` existante (`deriveClientEvidence()`), exposée par le contexte gouverné dans `proof.clientEvidence`. Elle n'est pas persistée : l'absence de preuve reste une absence, et les enregistrements de session conservent exactement leur forme actuelle.

Le principal OAuth (`oauth_subject`, source `oauth_auth_info`) est la seule preuve `VERIFIED`. Le `clientId` observé reste opaque et sans autorité de classification. En effet, le serveur OAuth n'enregistre aucun client : le `client_id` est choisi par le client. Classification, conversation et workspace restent `UNKNOWN` avec reason codes explicites. Le schéma fermé refuse toute valeur de classification ou toute référence tant qu'aucune source vérifiable n'existe.

Aucun canal vérifiable de référence conversation/workspace n'existe aujourd'hui. `AuthInfo.extra`, `_meta`, les headers, l'identifiant de transport, le repository et `agentIdentity` restent exclus. L'ajout futur d'un tel canal exigera une source vérifiable prouvée, un lot dédié et son propre RED/GREEN. Cette décision ne crée aucune Task, session, permission, store ou autorité, et ne bloque pas B1 lorsque le principal OAuth suffit.


## 2026-09-26 — Intake #192 réutilise le broker SSH existant ; pas de nouveau registre ni transport

Décision : le 403 observé par `Patricked-code/Gouvern` run `36252888826` est classé `CLAIM_MISMATCH`. Le workflow exact `.github/workflows/governed-local-entry.yml@refs/heads/main` était correct, ainsi que le repository/ref/SHA ; l'événement GitHub réel était `repository_dispatch`, absent de l'allowlist du broker SSH déployé.

Correction : étendre uniquement `repositorySshOidcPolicyFor()` à `repository_dispatch`. Les autres contraintes restent inchangées : owner borné, repository exact, ref `main`, workflow exact, SHA exact, token OIDC éphémère, certificat court, force-command read-only, aucune clé privée persistante.

Le broker actuel n'utilise pas de registre repository individuel : un repository sous un owner explicitement admis reste soumis aux claims exacts ci-dessus. Aucun `NOT_REGISTERED` artificiel ni second registre d'autorisation n'est créé. Les refus exposent seulement une classification machine non secrète `CLAIM_MISMATCH` ou `FORBIDDEN_BY_POLICY`.

La capacité de discovery MCP directe proposée initialement dans PR #191 est `DEFER` pour cet intake : elle n'est pas nécessaire à la résolution de #192 et ne sera reprise que si elle est routée existing-first dans un Integration Slot du Program Backlog.


## 2026-09-25 — Les repositories gouvernés utilisent des certificats SSH éphémères, jamais une clé root persistante partagée

Décision : le fallback SSH des repositories issus de `Governed-Repository-Template` ne reçoit pas de clé privée S1 longue durée. Chaque run GitHub Actions génère une paire Ed25519 éphémère, prouve son identité au MCP via OIDC lié au repository/ref/workflow exact, puis reçoit un certificat utilisateur OpenSSH valable au maximum dix minutes.

Le certificat est contraint au principal `root` uniquement pour compatibilité avec l'accès S1 existant, mais il ne donne aucun shell root libre : `ssh-keygen -O clear` supprime PTY/forwarding et un `force-command` fixe dirige toute session vers le gateway read-only. Le gateway accepte uniquement un catalogue fermé de probes de découverte. Toute mutation continue de passer par le Scoped WRITE Gate MCP.

La CA SSH est créée une seule fois sur S1 par le workflow MCP de bootstrap. Le déclenchement autorisé est soit `workflow_dispatch`, soit l'ouverture de l'issue exacte `[Governed SSH CA Bootstrap]`. Le chemin issue exige d'abord une association `OWNER/MEMBER/COLLABORATOR`, puis vérifie via GitHub que l'acteur possède réellement `admin`, `maintain` ou `write`. Les deux chemins restent authentifiés par l'OIDC du workflow exact et soumis à `ENABLE_WRITE_TOOLS`. La clé privée reste dans le volume `keys` S1 monté en lecture seule dans le conteneur MCP ; elle n'est jamais renvoyée, journalisée ou versionnée.

## 2026-09-25 — A2.2 ne déduit jamais une identité client du clientId, du transport ou du repository

Décision : A2.2.1 distingue la preuve d'identité déjà acquise du simple contexte observé. Le principal OAuth assaini avec assurance `oauth_subject` est réutilisable comme preuve bornée. `AuthInfo.clientId` est seulement un identifiant client observé et n'est jamais une autorité pour conclure « ChatGPT », « Claude », une conversation ou un workspace.

Le chemin courant ne fournit aucune référence conversation/workspace à `RequestIdentity` ou `ConnectionContext`. Leur absence reste `UNKNOWN`; aucun identifiant n'est dérivé du `mcp-session-id`, du repository, du nom d'agent ou de métadonnées non allowlistées. `ClientToolSurfaceAttestation` reste une preuve séparée de callability/capability et ne devient pas une identité client.

A2.2.2 peut uniquement persister une référence réellement fournie, autorisée, sanitizable et vérifiable. Si une preuve live est nécessaire, l'ordre reste GitHub-first puis workflow gouverné avec fallback SSH protégé; le bridge interactif n'est pas un prérequis de continuité.

## 2026-09-25 — La progression du Program Backlog est dérivée automatiquement, l'autorité runtime ne l'est pas

Décision : après chaque blueprint `DONE` avec preuves, les états planning `READY/BLOCKED` des blueprints ordinaires sont recalculés automatiquement depuis `dependsOn`. `DONE` reste terminal ; `DEFERRED` et `CONDITIONAL` conservent leurs gates et ne sont jamais auto-promus.

La sélection est déterministe : ordre des vagues puis ordre versionné des blueprints, avec choix du premier candidat `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` après reobservation UAC. Le sélecteur ne consulte ni ne modifie les autorités runtime ; il produit une liste planning. Governed Task Queue, Session, ownership/claims, Lock Service, GitHub current state et scoped WRITE gate gardent leur autorité.

Un agent connecté poursuit automatiquement les lots ordinaires tant qu'un candidat dependency-safe/collision-safe existe. Il ne demande pas de confirmation de routine entre lots. L'arrêt est réservé à un blocker gouverné réel : gate humaine, ambiguïté, autorité indisponible, collision/ownership, sécurité/non-régression, ou condition deferred/conditional.

## 2026-09-25 — L'intake #177 fait évoluer le programme existant, il ne crée pas de control plane parallèle

Décision : les 164 capacités demandées par #177 sont d'abord réconciliées contre le `main` courant et la cartographie runtime. Chaque capability est routée vers un Integration Slot et un Task Blueprint du Program Backlog V2 existant. Les lots GGCC sont des extensions de W3/W4/MAINTENANCE/CONDITIONAL, jamais une seconde roadmap ou Task Queue.

Les capacités présentes sont REUSE/WRAP/GENERALIZE avant tout NEW. PR #88/#89/#90 restent provenance historique. Les capacités destructives/history-rewrite sont séparément gated; les opérations génériques `git_execute`, `github_api`, `shell`, `exec`, `run_git` restent interdites. Les secrets sont write-only : aucune capability ne peut lire leur valeur.

La convergence de #177 ne modifie pas la readiness courante : seuls A2.2.1, A3.1, B3.1 et C1.1 restent planning-ready jusqu'à reobservation live/collision avant matérialisation runtime.

## 2026-09-24 — W1 se termine par un handoff, pas par la création anticipée des tâches W2

Décision : le succès W1 déverrouille uniquement la readiness planning des trois READ GitHub. Il ne crée ni ne claim automatiquement aucune Governed Task. Un agent W2 réobserve d'abord main/PRs/scopes et réutilise `src/tools/githubControlPlaneRead.ts`.

Les trois READ W2 ont des collision domains distincts et peuvent être menés indépendamment si l'observation courante confirme l'absence de conflit. Aucun W3 ne devient READY avant leur clôture.

## 2026-09-24 — Les surfaces de pilotage courantes ne doivent jamais afficher un snapshot runtime ancien comme CURRENT

Décision : les blocs historiques TASKS/ROADMAP/SUIVI restent conservés pour provenance, mais leurs titres et textes doivent indiquer explicitement leur caractère historique lorsqu'ils ne représentent plus le NEXT_ACTION courant. Program Backlog V2 + autorités live déterminent la reprise.

Les preuves terminées ne restent pas dans `externalActiveWork` ni comme TODO non coché. Elles migrent vers une catégorie de provenance accomplie sans supprimer leur trace.

## 2026-09-24 — Les états AF/OD historiques ne sont pas des instructions d'implémentation

Décision : `.mcp/gwc-evolution-design.json` conserve les champs historiques `corrected` et états d'origine comme provenance, mais expose une réconciliation post-intégration current-first. Une valeur historique `corrected=false`, `OPEN` ou `NARROWED` ne peut jamais créer ou autoriser une tâche.

OD-08 et OD-09 restent volontairement différées. OD-08 ne sera ouverte que si une exigence réelle de concurrence Operational Memory multi-process/distribuée est prouvée. OD-09 ne sera ouverte que si une version Contract/Graph incompatible est effectivement introduite. Le fail-closed actuel reste préférable à une migration spéculative.

## 2026-09-24 — GWC intégré est une capacité acquise, pas un backlog à rejouer

Décision : GWC-0..17 reste une architecture/implémentation historique intégrée. La réconciliation W1 lui ajoute uniquement une disposition post-intégration et route les extensions résiduelles vers les Task Blueprints current-first. Aucun agent ne doit transformer un ancien `BLUEPRINT_ONLY` PRECODE en nouvelle implémentation runtime.

Le static task-registry est un seed d'initialisation et non l'autorité live. Une tâche historique livrée peut être terminalisée dans une nouvelle version du seed pour éviter sa résurrection sur un store neuf; cette opération ne modifie jamais un record déjà présent dans la Governed Task Queue.

## 2026-09-24 — Toute reprise agent post-UAC commence par Program Backlog V2

Décision : `CLAUDE.md` doit conduire explicitement toute nouvelle session à lire `SUIVI.md` et `docs/governance/program-backlog-convergence.json`, réobserver les autorités pertinentes puis sélectionner uniquement un blueprint `READY`. Un Task Blueprint n'est jamais une permission ni une Task runtime ; la Governed Task Queue, la Governed Session et le Governed Lock Service restent les autorités d'exécution et de collision.

`TB-W1-01` est clos sur la baseline exacte `d30b06f4c8b72b4888f32397be207798a56b8bb8`. Seuls ses dépendants directs `TB-W1-02` et `TB-W1-05` deviennent planning-ready. Aucun saut vers W2/W3/W4 n'est autorisé avant les gates W1 correspondants.

## 2026-09-24 — Programmer tout le travail restant sans précréer les Tasks runtime

Décision : le programme post-UAC est entièrement pré-découpé en vagues/lots/Task Blueprints dans l'unique projection versionnée `docs/governance/program-backlog-convergence.json`. Aucune deuxième Task Queue, aucun deuxième registre runtime et aucune branche par tâche ne sont créés.

Un Task Blueprint décrit le travail futur mais n'est jamais un `GovernedTaskRecord`. Il peut devenir une tâche runtime uniquement après reobservation de `main`, Operational Memory, Governed Task Queue, Governed Session et Governed Lock Service, satisfaction des dépendances/readiness, contrôle des collision domains et application des gates de gouvernance.

Ordonnancement : W1 convergence de connaissance post-UAC → W2 GitHub READ R1 → W3 continuité/résolution/gouvernance/provisioning → W4 observabilité/certification. J3 reste maintenance séparée. C1 activation, J4 enforce, fallbacks SSH, extra server WRITE, GitHub destructif et Stablecoin applicatif restent conditionnels/deferred et ne sont jamais auto-promus.

UAC conserve ses invariants : heartbeat/liveness ne possède pas l'ownership; STALE/UNKNOWN ne libèrent/transfèrent jamais une Task; un agent reobserve le HEAD et les autorités avant claim/mutation; HEAD_MOVED impose STOP_WRITE→RECONCILE.

## 2026-09-24 — Universal Agent Coordination reste une projection, jamais une nouvelle autorité

Décision : PR #154 / Integration Slot `coordination.universal` généralise les autorités existantes selon `REUSE → WRAP → GENERALIZE → EXTEND → NEW`. Governed Session reste l'autorité de session/liveness, Governed Task Queue reste l'autorité de Task/ownership, Governed Lock Service reste l'autorité d'exclusion, GitHub reste l'autorité de HEAD/PR/checks et les checkpoints existants restent la continuité opérationnelle.

Invariant : heartbeat est uniquement une preuve de liveness. `STALE`, `UNKNOWN`, absence de heartbeat, timeout ou expiration/release d'un lock ne libèrent ni ne transfèrent jamais l'ownership d'une Task. Aucun takeover automatique n'est autorisé.

Supervision : la vue universelle est composée dans `CurrentStateService` et exposée via la surface existante `mcp_get_current_state_inventory`/resource Current State. Elle est `authoritative=false`, read-only, n'infère aucune autorisation et ne crée ni service de supervision parallèle, ni queue, session store, claim store, lock service ou mémoire supplémentaire.

Compatibilité : les sessions/claims PRECODE historiques sont provenance uniquement. GitHub-first reste prioritaire; les preuves serveur read-only utilisent le workflow OIDC/fallback existant avant toute éventuelle escalade runtime.

## Role
Journal des decisions structurantes du MCP.

## 2026-09-23 — La convergence du backlog est une projection, jamais une nouvelle autorité

Décision : le programme maintient une projection dérivée `docs/governance/program-backlog-convergence.json` afin de couvrir exhaustivement les intentions connues et d'empêcher les régressions/doublons. Cette projection n'est ni une Task Queue, ni une Operational Memory, ni un registre d'ownership, ni une autorité d'exécution.

Chaque source connue — TODO non coché, lot roadmap exécutable, GWC-0..17, AF-01..36, OD-01..12, task-registry statique, intention de PR historique et travail externe actif explicitement observé — doit être couverte exactement une fois et rattachée à un workstream unique.

Règle de création : `corrected=false`, `OPEN`, `READY`, `[ ]` ou une vieille PR ne signifie jamais « coder ». Toute intention passe d'abord par l'observation du main courant et `REUSE → WRAP → GENERALIZE → EXTEND → NEW`. Les éléments acquis restent acquis ; les sources obsolètes sont classées, pas rejouées.

Règle de collision : deux workstreams ne peuvent pas revendiquer le même Integration Slot. Un besoin complémentaire s'intègre au workstream existant ou déclare une dépendance/composition explicite ; aucune autorité ou implémentation parallèle n'est créée.

PR #154 reste l'unique chantier actif `coordination.universal` et ses UAC-01..24 sont référencés, jamais dupliqués dans une seconde file.

## 2026-09-22 — Une candidate mergée devient provenance, jamais exécution courante

Décision : lorsqu'une branche candidate historique a déjà été intégrée, son `NEXT_ACTION` branch-local ne peut plus être repris comme instruction d'exécution courante. Le bootstrap existant est étendu — sans seconde autorité — pour produire une disposition machine `HISTORICAL_CANDIDATE`.

La disposition n'est admise que sur preuve lifecycle bornée et fail-closed : PR source `MERGED`, `candidateBranchAheadByMain=0`, `candidateHeadSha` identique au HEAD réellement observé de la connexion, et main explicitement en `POST_INTEGRATION_OPERATIONAL_CONTINUITY`. Toute preuve incomplète ou liée à un autre HEAD conserve le comportement candidat historique au lieu d'inférer une bascule.

Conséquence : un agent revenant sur `claude/ecstatic-edison-v1dyt1` ne doit ni rejouer F-02 ni pousser un ancien patch local. Il réobserve GitHub, compare son delta au main courant, abandonne ce qui est déjà absorbé/superseded et ne redérive depuis main que ce qui reste réellement manquant.

Provenance : la branche historique n'est pas déplacée vers main et n'est pas réécrite ; PR #95 conserve son historique. GitHub `main` et les autorités live restent les seules sources de l'exécution post-intégration courante.

## 2026-09-19 — Les nouvelles informations passent un gate avant adoption

Décision : un `NEW_INFORMATION_INTAKE` est une entrée de connaissance, jamais une règle canonique ou une tâche par défaut.

Le système conserve un cursor incrémental dans les projections PRECODE existantes, sans créer d'autorité parallèle. Chaque intake est évalué selon compréhension, pertinence, preuve, objectif GWC, relation à l'existant, architecture, autorités, non-régression, impact et existing-first.

Une proposition de nouvelle autorité parallèle est `REJECT`. Une contradiction/supersession/breaking change est `HOLD_FOR_REVIEW`. Une preuve factuelle requise mais non vérifiée est `DEFER`. Les effets acceptés enrichissent d'abord un work item compatible existant avant toute proposition de nouveau travail.

Les agents travaillent depuis l'état réconcilié et un receipt, jamais directement depuis les intakes bruts. La fraîcheur du travail est gouvernée par `HEAD_SHA + canonicalRevision + backlogRevision`; un drift de connaissance ne bloque que les scopes affectés.

Les intakes #001/#002, déjà versionnés avec `canonicalAdoptionPerformed=false`, restent pending et doivent passer ce gate avant leur consommation par B-01.


## 2026-09-19 — PRECODE GitHub-first, sans dépendance MCP runtime

Décision : pendant la construction candidate sur `claude/ecstatic-edison-v1dyt1`, l'agent arrive directement par GitHub et reconstruit son contexte depuis le HEAD et les artefacts versionnés de branche. Le MCP runtime n'est ni un prérequis de connexion, ni une autorité de session, tâche ou lock pour le PRECODE.

Identité : la `candidateSessionId` est une identité branch-local dérivée pour la coordination. Elle ne doit jamais être présentée comme un véritable ID ChatGPT/Claude. Les références provider ne sont stockées que si le client les expose réellement ; sinon elles restent `null/UNAVAILABLE`.

Orientation : si le message permet de déduire information/continuation/both, l'agent route sans question redondante. Si l'intention est indéterminable, il demande les trois choix canoniques avant tout claim.

Évolution sans régression : les anciens enregistrements de candidate session restent lisibles ; les nouveaux champs sont additifs et peuvent être enrichis au prochain resume.


## 2026-09-19 — Continuité PRECODE multi-agent et informations de conversation

Décision : toute IA autorisée qui reprend `claude/ecstatic-edison-v1dyt1` doit reconstituer le contexte depuis les autorités de branche, analyser les nouvelles informations de sa conversation, les réconcilier avec la mémoire canonique/backlog, puis reprendre son claim ou recevoir le prochain work item dependency-safe/collision-safe.

Architecture : la capacité étend `Governed Context` et les projections PRECODE existantes. Elle ne crée aucune seconde Operational Memory, Task Queue, Governed Session, Lock Service ou mémoire canonique.

Sémantique : l'IA connectée reste responsable de comprendre le langage naturel. Le code n'essaie pas de persister/comprendre un transcript arbitraire ; il reçoit une projection bornée et effectue une réconciliation déterministe.

Mémoire/tâches : `DUPLICATE` ne duplique rien ; `COMPLEMENT` enrichit ; `DECISION` et `FINDING` sont tracés ; `TASK` enrichit/propose le work candidate ; `CONTRADICTION` et supersession d'une règle active sont `HOLD_FOR_REVIEW`.

Concurrence : un claim n'est durable qu'après relecture du HEAD exact et commit de la projection branch-local. Tout `HEAD_MOVED` invalide le choix non persisté et impose redispatch.

Frontière : aucun effet live avant `FINAL_PRECODE_VERSION_ACCEPTED`.


## 2026-09-18 — PRECODE = candidate évoluée complète avant intégration réelle

Décision : `claude/ecstatic-edison-v1dyt1` n'est pas une branche de documentation seulement. Après `GWC_ARCHITECTURE_GATE_PASS`, elle devient la surface de construction de la future version évoluée complète du MCP à partir du squelette réel existant.

Le candidate build doit produire progressivement le code, tests, workflows, types, compatibilité/migrations additives, wrappers, généralisations, extensions et primitives nouvelles justifiées des 18 blueprints, selon `REUSE → WRAP → GENERALIZE → EXTEND → NEW`.

Les work items candidate restent des `GWC-PRE-*` coordonnés par GitHub/canonical-memory/checkpoints. Ils ne sont pas des GovernedTaskRecords et ne nécessitent ni runtime Task Queue, ni runtime locks, ni OAuth bridge.

Frontière : `main`, S1, production, déploiement et activation live sont interdits jusqu'à `FINAL_PRECODE_VERSION_ACCEPTED`. Après ce gate, l'intégration réelle réobserve l'état courant du projet, réconcilie le drift éventuel et intègre la candidate déjà construite, sans redévelopper l'architecture.


## 2026-09-18 — PRECODE ne dépend pas de l'OAuth/bridge MCP

Décision : la finalisation PRECODE doit pouvoir fonctionner avec GitHub et les preuves versionnées sans ouvrir de session OAuth contre le serveur MCP.

Ordre de preuve : (1) audits/historiques/canonical-memory déjà versionnés, (2) GitHub live et artefacts CI, (3) uniquement si nécessaire, futur export serveur read-only indépendant du MCP/OAuth et publié comme artefact GitHub.

Le futur exporteur doit respecter le moindre privilège : identité read-only dédiée ou forced-command, commandes allowlistées, redaction, digest, TTL/fraîcheur, aucun secret et aucune capacité de mutation/restart/deploy/claim/lock.

Une preuve historique ne prouve pas automatiquement l'état live ; si aucune preuve fraîche n'est disponible, l'état est `UNKNOWN` ou `STALE`. Cette absence ne doit pas pousser un agent PRECODE à ouvrir une Governed Session runtime.


## 2026-09-18 — PR #95 reste PRECODE-only jusqu'à FINAL_PRECODE_VERSION_ACCEPTED

Décision : la branche `claude/ecstatic-edison-v1dyt1` sert d'abord à produire la version finale PRECODE complète. Le passage de `GWC_ARCHITECTURE_GATE_PASS` ne déclenche pas automatiquement l'intégration dans le MCP réel.

Le catalogue complet `T00→T204` reste visible et ordonné dans les artefacts PRECODE, mais l'exécution actuelle est limitée à la construction/revalidation/canonicalisation PRECODE `T00→T195`. Les tâches `T196→T204` et les Phases B→F décrivent l'intégration future ; elles ne doivent pas être matérialisées ou exécutées contre le runtime pendant cette phase.

La mémoire canonique doit permettre à tout agent de retrouver : état du programme, preuves, work item courant, session/handoff et `NEXT_ACTION`, sans utiliser une seconde Task Queue ni transformer les `GWC-PRE-*` en `TASK-*`.

Sortie obligatoire avant toute phase d'intégration réelle : `FINAL_PRECODE_VERSION_ACCEPTED`.



## 2026-09-17 — Flux pré-code : décisions de conception

Décision : les modèles `M1` à `M5` — `EvidenceRef`, `StepAttestation`, classes de rejeu, `RecoveryAnchor`, précondition d'arête — sont spécifiés au niveau conception, dans `docs/gwc/BLUEPRINTS.md`, sans aucune implémentation runtime. Motif : les phases `A7` et `A8` du flux pré-code les exigeaient, et le dossier les nommait sans les définir. Un modèle nommé mais non spécifié ne satisfait aucune condition de sortie.

Décision : toute arête du graphe porte un `trigger` typé et une `precondition` explicite. Motif : `A5-01` interdit les transitions implicites. Les 16 arêtes `SKIP` reçoivent chacune une condition propre, dérivée du contrat source, plutôt qu'une formule générique — une condition de saut générique n'est pas une condition.

Décision : `merge` et `déploiement` sont classés `NON_REPLAYABLE_MUTATION`. Motif : ces mutations ne convergent pas sur un second passage. Devant une invocation potentiellement dupliquée, la seule issue admise est de réobserver l'autorité pour savoir si la mutation a eu lieu — jamais de la retenter.

Décision : un verdict de gate doit être recoupé contre une preuve par phase. Motif : `AF-34` a montré qu'un gate peut se déclarer complet sans l'être, et qu'un vérificateur contrôlant les compteurs déclarés valide la déclaration, pas la réalité. `scripts/gwc-precode-verify.mjs` recoupe désormais le gate contre `.mcp/gwc-precode-status.json` et refuse un `PASS_WITH_EVIDENCE` dépourvu de référence de preuve relisible.

Décision : la mémoire canonique avance par nouveau bundle et déplacement du pointeur, jamais par mutation d'un bundle existant. Motif : règle déjà posée par `CLAUDE.md §8` ; elle est appliquée ici pour la première fois — `pr95-precode-gate` succède à `pr95-precode-architecture-complete`, qui reste immuable.

Décision : l'exécution s'arrête à l'entrée de la Phase B. Motif : la réconciliation de la Governed Task Queue exige une autorité runtime qui n'est pas atteignable depuis cette session. C'est un blocker gouverné réel au sens de `CLAUDE.md §9.5`, pas une fin de sous-tâche — et seule une classification `NEW_TASK` issue de cette réconciliation pourrait matérialiser une tâche runtime.

## 2026-09-17 — Conception d'évolution détaillée : décisions de conception

Décision : la conception d'évolution détaillée vit dans `docs/gwc/BLUEPRINTS.md`, aux côtés des blueprints qu'elle détaille, et non dans un document séparé. Motif : une seconde surface de conception aurait créé exactement la dispersion que `MCP_ANTI_DISPERSION_GOVERNANCE.md` interdit, et aurait forcé un agent à décider lequel des deux documents fait foi.

Décision : `AF-19` ne sera pas corrigé par un déclencheur `workflow_run`. Motif prouvé : `GITHUB_OIDC_POLICY` est gelée avec `allowedEvents = ['push', 'workflow_dispatch']`, et `validateClaims()` exige `tokenSha === requestedSha`. Un run déclenché par `workflow_run` échouerait deux fois — `oidc_event_not_allowed` puis `oidc_sha_mismatch` — et l'adopter exigerait d'élargir les événements admis et de relâcher la liaison au SHA, c'est-à-dire de démonter la protection même que `AF-19` vise à renforcer. Cette option avait été recommandée dans une analyse antérieure sur un argument de simplicité apparente ; la lecture intégrale de `src/deploy/githubOidc.ts` l'invalide.

Décision : `OD-07` reste ouverte avec trois options compatibles — étape `gate` existante, point d'admission serveur, dépendance de job — dont aucune ne modifie la politique OIDC. Motif : le choix engage les permissions du workflow de déploiement et les responsabilités de l'autorité de déploiement ; il relève d'une décision gouvernée, pas d'une déduction de conception.

Décision : `AF-22` et `AF-30` se corrigent en recopiant une forme qui existe déjà. `GithubOperationalContext.checks` porte `headSha` et `exactHead` ; `reviews`, déclaré dix lignes plus bas dans le même type, n'en porte aucun. La correction est donc une réutilisation de motif existant, pas une conception nouvelle.

Décision : l'acquisition atomique multi-verrous est placée **dans** `lockService.ts`, jamais à côté. Motif : c'est la seule nouveauté réelle de concurrence du programme, et l'implémenter ailleurs créerait un second système de verrouillage.

Décision : aucune définition de finding n'est inventée pour réconcilier un écart. Les affectations `AF-07` et `AF-08` du registre machine ne correspondent pas aux seules définitions versionnées, qui vivent dans l'archive non canonique. L'écart est enregistré sous `AF-33` et rattaché à `GWC-0` plutôt que résolu par hypothèse.

Décision : la propagation multi-repository est strictement additive et optionnelle. Une session, une tâche, un verrou ou un reçu écrit avant cette évolution doit rester valide, lisible et reprenable sans étape de migration. Un enregistrement sans `TargetScope` signifie la cible unique actuelle, jamais « tous les composants ».

Décision : le verdict est `DETAILED_EVOLUTION_DESIGN_READY_FOR_TASK_RECONCILIATION`, assorti de trois réserves énoncées explicitement. Motif : la couche de conception est complète et vérifiable par machine, et ce qui reste ouvert relève de décisions et de dispositions rattachées à un propriétaire, non de preuves manquantes. Les réserves sont écrites dans le verdict lui-même pour qu'il ne soit pas lu comme « tout est tranché ».

## 2026-09-16 — R3 : corps canonique, blueprints et frontière Task Queue / Execution Engine

Décision : le corps canonique de l'architecture ne contient que l'architecture retenue courante. Motif : un agent qui récupère un fragment du document ne doit jamais lire une conclusion invalidée et la croire actuelle. Les affirmations remplacées vivent dans `docs/gwc/DEPRECATED_CLAIMS.md`, l'histoire dans `docs/gwc/REVISION_HISTORY.md`, et un corps entièrement remplacé sous `docs/gwc/archive/` avec bannière non canonique.

Correction : la Governed Task Queue n'est pas le GWC Workflow Execution Engine. Elle fournit `initializeSeed`, `firstExecutable`, le claim, le cycle de vie, les priorités, les dépendances, l'ownership et les conflits de ressources. Le moteur reste une couche d'orchestration distincte qui compose les autorités existantes et n'acquiert aucune autorité métier nouvelle. Blueprint porteur `GWC-2`.

Décision : `TASK BLUEPRINT ≠ GovernedTaskRecord`. Le chemin est architecture → blueprints → réconciliation avec la Task Queue live → classification `NEW_TASK` uniquement → Task runtime. Un blueprint peut produire 0, 1 ou N Governed Tasks. `.mcp/gwc-task-seed.json` est supprimé au profit de `.mcp/gwc-blueprints.json`, jamais chargé par `initializeSeed()`.

Décision : aucun human gate générique. La validation conceptuelle était une étape de programme, pas une Task runtime. La Task de ratification `TASK-20260916-001` est supprimée. Les seules interruptions futures viennent d'autorités réelles : permission requise, capacité absente, ambiguïté, conflit, évidence périmée, lock, politique explicite.

Décision : portées de ressource au domaine de collision minimal. Sérialiser tout le programme derrière `repository:Patricked-code/MCP` n'est pas de l'anti-dispersion mais une perte de parallélisme. Deux travaux indépendants doivent progresser si dépendances satisfaites et portées et locks disjoints.

Décision : propriété architecturale des findings figée — `AF-19` à `GWC-15`, `AF-22` et `AF-30` à `GWC-14`, réconciliation de la pile de PR à `GWC-12`, multi-repository `TargetScope` à `GWC-10`. Leur priorité d'implémentation est volontairement plus précoce que la position de leur propriétaire dans le graphe ; cela ne crée pas d'architecture parallèle.

Décision : le modèle est réellement multi-repository. Un projet peut porter 0, 1 ou N repositories et runtimes, plusieurs endpoints et plusieurs SHAs indépendants. Réduire cela à un `PROJECT_SHA` unique est interdit. Session, Task et Receipt évoluent de façon additive et rétrocompatible.

Reconnaissance : les conclusions de R1 et R2 ont été produites avec `LOCAL_CLONE_USED = yes` et ne suffisent pas à une certification. Elles sont conservées, revalidées depuis `GITHUB_LIVE` ou explicitement marquées `À VÉRIFIER`. Une donnée live inaccessible n'est jamais compensée par le clone.

## 2026-09-16 — Le dossier GWC devient la source versionnée, la promotion des tâches reste humaine

Décision : l'architecture GWC et le backlog qui en découle vivent désormais dans le dépôt, sous `docs/gwc/` pour la lecture humaine et sous `.mcp/gwc-*.json` pour la lecture machine, plutôt que dans des documents externes. Motif : tout agent doit pouvoir lire le même état sans dépendre d'un canal hors dépôt, et les révisions doivent être traçables par Git.

Décision : le backlog est déposé dans un fichier de préparation `.mcp/gwc-task-seed.json` distinct de `.mcp/task-registry.json`. Motif : `initializeSeed()` charge le registre au démarrage ; y écrire directement rendrait exécutables des tâches issues d'une architecture non ratifiée. La promotion est une étape humaine explicite, documentée dans `docs/gwc/BACKLOG.md`.

Décision : les révisions du dossier sont additives. Une révision amende et signale, elle ne réécrit pas. Motif : non-régression documentaire et lisibilité de l'historique d'analyse.

Décision maintenue : aucune implémentation GWC ne commence avant ratification humaine de l'architecture (`TASK-20260916-001`). Les identifiants `GW-01` à `GW-73` restent un espace de noms stable et ne sont ni renumérotés, ni supprimés, ni fusionnés.

Point ouvert soumis à ratification : la table des familles `A=GW-01`, `B=GW-02..09`, `C=GW-10..12`, `D=GW-13..20`, `E=GW-21..33`, `F=GW-34..45`, `G=GW-46..57`, `H=GW-58..72`, `I=GW-73` est une dérivation convergente de deux analyses indépendantes, pas un texte du design. Elle doit être ratifiée avant d'être figée dans `ids.ts`.

## 2026-09-13 — AfricaFunds Phase 2 livrée, réconciliation terminale

PR #80 fusionnée depuis le head exact `18355de8d4892685ee4f68b11d1542fb249e838a` au merge `1eac93f631fcf7843d7e768bba7a4125ed00bdbb`; CI PR #841, CI main #842 et Governed Deploy #34 (run `34750625897`) réussis.

Live State `204` : GitHub/S1/origin-main/runtime exact-SHA, S1 propre/read-only et runtime healthy. Le seul DOCUMENTATION_DRIFT exige cette réconciliation descendante des six Markdown via une PR documentaire distincte.

Le dry-run du registre exécuté confirme 1 projet, 5 repositories, 4 mappings, capacités sensibles désactivées et aucune écriture. Aucun code fonctionnel, workflow, secret, permission ou checkout S2 modifié.

#840 à zéro job n'est pas une régression démontrée; #841 est la preuve du head fusionné. Le statut terminal, le checkpoint final, les locks et la fermeture de session restent exclusivement sous Operational Memory; les relire après le déploiement documentaire. Aucun DONE n'est anticipé par cette projection.

Le transport SSH direct indépendant du MCP reste un sujet séparé. La queue runtime doit être relue après clôture; aucune tâche ou permission n'est inférée de la roadmap.

## 2026-09-12 — AfricaFunds en deux phases dans l'unique GitRegistry

Décision : représenter AfricaFunds comme un projet logique multi-repository dans
l'autorité GitRegistry existante, jamais dans un nouveau Project Registry. La
première livraison ajoute uniquement une compatibilité structurelle optionnelle
aux lecteurs/writers V1 et au candidat V2 dry-run. La donnée AfricaFunds n'entre
qu'après merge, déploiement exact-SHA et attestation `FULLY_ALIGNED` de cette
fondation.

Compatibilité : un registre historique sans `projects` ne gagne pas ce champ par
normalisation ou migration. Les nouveaux projets et corrélations sont optionnels,
bornés et validés. Les composants doivent référencer des repositories/mappings
existants; un `HISTORICAL_VHOST` conserve `repositoryId=null`, `current=false` et
`deploymentSource=false`.

Autorités : GitRegistry V1 reste la persistance active; GitRegistry V2 reste
dry-run. GitHub, S2, server-map et Live State fournissent les preuves observées;
les permissions restent au SLOT-11. Aucun store, cache, observateur, outil,
Session Manager ou chemin de déploiement parallèle n'est créé.

Séquençage : la PR #78 est fusionnée sous garde du head exact
`f7800966119601e336c480da6f2f98eafe6e6e70` au merge
`b747dfc7f67786a40c19c285dbcdb3a07b78d5c0`. MCP CI #824 et Live State `175`
attestent les tests et l'alignement technique exact-SHA; la Phase 2 reste interdite
tant que la présente réconciliation documentaire n'a pas produit
`FULLY_ALIGNED`.

Exclusions : ne pas synchroniser les checkouts S2 en retard, toucher les untracked
API, modifier les dépôts AfricaFunds, transformer les vhosts historiques en Git,
déduire une permission ou mélanger le futur transport GitHub Actions → SSH → S1
avec `TASK-20260910-001`.

## 2026-09-11 — Repository Resolution B2 fail-closed dans les autorités existantes

Décision : SLOT-07 résout une identité de repository, pas une permission ni un
mapping aval. Le repository exact du `ConnectionContext` est prioritaire quand il
est déjà prouvé. En son absence, seuls `githubOwner/githubRepo` des mappings
GitRegistry V1 servent de candidats ; `activeContext`, fallback `mcp_bridge`,
`allowedAccess` et `deployEnabled` sont exclus.

Preuve : `RESOLVED` exige B1 `RESOLVED/CURRENT`, son même contexte
d'authentification éphémère et un `GET /repos/{owner}/{repo}` frais et concordant.
Zéro candidat dans un registre disponible donne `NONE`, plusieurs donnent
`AMBIGUOUS`, toute preuve insuffisante donne `UNVERIFIED`. Un 404 signifie
not-found-ou-invisible, porte une incertitude de visibilité et ne devient jamais
`NONE`.

Autorités : l'observateur durable existant est refactoré en batch éphémère ; le
credential n'est ni persisté ni projeté. GitRegistry V1 reçoit seulement une vue
d'évidence read-only qui distingue absence/corruption de zéro mapping, sans
modifier le lecteur historique. Governed Context et son cache existant portent la
projection. GitRegistry V2 demeure dry-run jusqu'à C1.

Compatibilité et sécurité : le champ B2 est optionnel pour les consommateurs
historiques ; B1, ConnectionContext V1, Identity Policy V2, sessions, tasks,
receipts, locks et outils restent lisibles. GitHub `permissions`, scopes, erreurs
brutes et données de projet/serveur/runtime/domaine sont rejetés. SLOT-11 reste
l'unique lieu des Effective Capabilities et le WRITE gate reste `shadow`.

Conflit de branche : le lot concurrent mélangeant Policy V3, permissions et
observateur parallèle a été annulé par commit descendant sans réécriture
d'historique. L'implémentation approuvée repart de l'arbre exact de la baseline.

Décision de revue : le premier passage indépendant a maintenu le gate fermé sans
finding critique et a exigé six preuves supplémentaires. Le RED `e81e3cd`
reproduit les écarts (`38/44`) ; le GREEN `ffc4c96` isole les single-flights par
inputs exacts, réobserve les autorités pour une collecte identity-scoped, borne le
registre avant parsing, conserve l'horodatage stale et refuse `.`/`..`. Le second
passage conclut `READY` sans finding restant et 76/76 tests ciblés.

Décision de livraison : la PR #75 est fusionnée sous garde du head exact
`dd2a9a7894f928aa5dac886c79dc269ea3838a7b` au merge
`f2c90902a627ee9209d805403e584f3123a0453a`. MCP CI main #811 et Governed Deploy
#29 sont réussis ; Live State `163` atteste GitHub/S1/origin-main/runtime exact-SHA,
S1 propre/read-only et runtime healthy. Governed Context observe B2
`RESOLVED/CURRENT` pour `github:Patricked-code/MCP`, GitHub repository ID
`1285534440`, sans reason code, incertitude ni permission dérivée. Après son passage
technique à `VERIFYING` révision 7, la tâche revient explicitement à `IN_PROGRESS`
révision 8 tant que la réconciliation documentaire descendante n'a pas elle-même
passé PR, CI, merge, déploiement et Live State `FULLY_ALIGNED`. Cette
réconciliation n'élargit aucune autorité et ne contient aucun changement runtime.

## 2026-09-08 — Résolution GitHub contextuelle B1 sans autorité ni permission parallèle

Contexte : A2.1 fournit déjà un `ConnectionContext` durable contenant le principal OAuth et, pour le cas historique courant, le repository `Patricked-code/MCP`. B1 doit résoudre l'identité GitHub sans supposer qu'un principal OAuth, un login GitHub, une organisation accessible, une Human Identity ou un Agent Role sont équivalents.

Décision de binding : sélectionner la connexion utilisateur `Patricked-code` pour `oauth:wealthtech-mcp-admin` uniquement lorsque le contexte exact `Patricked-code/MCP` est déjà prouvé. L'effet est `IDENTITY_ONLY` : il n'accorde aucun scope, rôle, grant, droit d'écriture, de merge ou de déploiement. Ce binding n'est ni global, ni exclusif, ni irréversible et n'empêche aucun futur binding contextuel vers `chainsolutions-wealthtech` ou un autre compte/repository.

Décision d'autorité : `.mcp/identity-policy.json` porte seulement la policy versionnée de sélection ; `data/github-accounts.json` et les mécanismes durable accounts existants portent les connexions configurées ; le secret storage existant porte le credential ; GitHub `GET /user` porte la preuve live ; Governed Context/Identity Block porte une projection dérivée. GitRegistry V2 conserve exclusivement l'autorité repo ↔ projet ↔ serveur ↔ domaine.

Décision de compatibilité : Identity Policy V2 étend l'intégralité de V1 avec `githubPrincipalBindings`. Les champs V1 restent obligatoires, V1 et V2 restent lisibles, aucun backfill n'est exécuté et les sessions historiques sans identité GitHub restent valides. Le repository est un filtre B1 lorsqu'il est déjà prouvé, jamais une précondition universelle créant une circularité B1 ↔ B2.

Décision d'intégration : enrichir `src/github/connection.ts`, `src/tools/durableAccounts.ts` et le collecteur/cache GitHub de Governed Context existants. Un même helper borné observe `GET /user` et les token files identiques sont dédupliqués uniquement pendant une collecte. Aucun second observateur/cache/store/registry/Session Manager ni nouvel outil MCP n'est créé.

Décision fail-closed : B1 produit seulement `RESOLVED`, `NONE`, `AMBIGUOUS` ou `UNVERIFIED`, avec provenance, fraîcheur et reason codes. Un `GET /user` prouve le principal utilisateur ; une organisation accessible reste un contexte organisationnel distinct. Permissions et Effective Capabilities restent au SLOT-11 ; le WRITE gate demeure `shadow`.

Décision de correction de revue : un profil public `GET /orgs/{owner}` ne prouve jamais l'accès du principal. Une organisation B1 exige une appartenance active et concordante via `GET /user/memberships/orgs/{owner}`. Les observations d'un même credential reçoivent une corrélation opaque uniquement pendant la collecte ; la projection exclut les contextes d'un autre credential et n'expose ni ne persiste cette corrélation. Une preuve ou corrélation insuffisante reste `UNVERIFIED`, sans permission implicite.

Gate de livraison : RED/GREEN publiés, documentation canonique, suite complète, CI/revue exact-head, merge protégé, déploiement GitHub → S1, attestation OCI/runtime et Live State `FULLY_ALIGNED` sont requis avant `DONE`. B2 reste un lot séparé et ne doit pas être précréé par B1.

Preuve fonctionnelle et décision de clôture : les corrections finales ont été publiées en RED `631b5070f201950d2cdcc73363df8004d4ab5fec` puis GREEN `9b1a572ab0362aeefa5e13f425225e1f510704b7`. MCP CI #777 et les trois threads résolus ont autorisé le merge protégé de la PR #73 au SHA `208b8744810a23e48a4282450786805e7ff18845`; MCP CI main #778 et Governed Deploy #27 ont réussi. Live State `96` a attesté l'exact-SHA GitHub/S1/runtime healthy et la projection B1 `RESOLVED` sans permission. La tâche est restée ouverte uniquement pendant la suppression de `DOCUMENTATION_DRIFT` ; la PR #74 a ensuite été fusionnée/déployée à `efb09ce7eeba85122b01c7fa48d99e967b7cdb7c` et `TASK-20260907-001` a été clôturée `DONE` révision 19 avant la création séparée de B2.

## 2026-09-01 — Connection Context dans la Governed Session existante

Contexte : l'authentification fournit déjà un principal OAuth, un `clientId` et une assurance, mais ces preuves ne sont pas regroupées dans un contexte logique durable préparant la résolution GitHub/repository/projet.

Décision : ajouter un `ConnectionContext` versionné, strict, sanitizé, optionnel et imbriqué dans `GovernedSessionRecord`. Le contexte est créé uniquement pour une identité `oauth_subject` prouvée; un credential partagé conserve `connectionContext=null`. Aucun nom ChatGPT/Claude/Codex ni identifiant de conversation externe n'est déduit sans preuve.

Compatibilité : le champ optionnel maintient la lecture des sessions historiques. Le même `connectionContextId` est conservé pendant `ATTACHED` et `RESUMED`; aucune attache de transport ne doit incrémenter `sessionRevision`.

Frontière : ce premier lot ne modifie ni GitRegistry V1/V2, ni Bootstrap Receipt, ni Governed Context Service, ni WRITE gate, ni serveur/runtime/domaine. Les résolutions GitHub et Project Binding restent des lots ultérieurs.

Décision de pilotage : décomposer A2 dans `ROADMAP.md` en A2.1 `Connection Context minimal` et A2.2 `Verified Client Evidence`. A2.2 ne bloque pas B1 si le principal OAuth fournit déjà la preuve requise; aucun statut `LIVRÉ` n'est figé avant merge, déploiement exact-SHA et `FULLY_ALIGNED`.

Gate : tests RED avant code, suite complète, Draft PR, revue exact-head, GitHub → S1 uniquement et attestation Live State avant clôture.

Preuve d'exécution : le premier RED (`7335e3fdb0812402d4ed3cd570e9909beb74c475`) échoue uniquement sur le module absent; le second (`28b3bf45c903f43f56bd8b90921a34236f707f03`) échoue uniquement sur la persistance non encore implémentée. Les GREEN `994b71de97beeb14b48cbd8ad501f9844b145764`, `6088a707c8a2e580cc0467adbae06873c73f4265` et `2f9d752e5c2c9c4eff98138b67a3bd96b6561656` valident respectivement création, continuité historique et exposition via les surfaces existantes, avec CI complète réussie.

Décision de correction de revue : le finding P2 de binding orphelin est corrigé sans nouveau mécanisme de cleanup parallèle. Le contexte est construit et validé avant `TransportBindings.bind`; le test RED `f3b4bacd1d8a6975d33c949372cda6f1d1d2d523` puis le GREEN `81832e1b702a8dfe10cda5634d6092fb3a177142` prouvent l'ordre sûr des effets.

Clôture A2.1 : la PR #68 est fusionnée et déployée au SHA `024f6ad4c047614bdfaea0e317f371b789f60136`, avec CI PR #713 (`272/272`), CI main #714/#715 et Governed Deploy #24. La réconciliation PR #70 est ensuite fusionnée depuis `59de3687bf1b2439a24f092257236fb3f559feee` au merge `c87598ddab01131eb8d3b9bad35f9d0cbdc2a5d4`; CI PR #745, CI main #746 et Governed Deploy #25 réussissent, puis Live State `83` confirme `FULLY_ALIGNED`. Operational Memory clôture `TASK-20260901-001` à `DONE` révision 10, checkpointe, libère le lock et ferme la session.

Décision de réconciliation descendante : `TASK-20260901-002` est strictement documentaire et met à jour uniquement les six projections canoniques. Elle ne rouvre pas A2.1, ne modifie aucune autorité runtime et n'enregistre ni A2.2 ni B1. GitHub Identity/Repository Resolution reste une future tâche distincte soumise à son propre design, à une décision de binding du principal et aux gates de non-régression. A2.2 reste conditionné à une preuve cliente réelle et ne peut inventer aucune identité externe.

## 2026-08-31 — Attacher les transports actifs sans reprendre la session durable

Contexte : un client peut ouvrir des transports MCP OAuth successifs pour un même principal. Appeler `resumeSession()` à chaque transport incrémente `sessionRevision`, remplace le binding durable et invalide toute opération optimiste observée juste avant.

Décision : une session unique compatible en état `OPEN`, `ACTIVE` ou `PAUSED` produit `ATTACHED`. Le transport éphémère est ajouté aux `TransportBindings` existants sans écriture du session store, sans nouvelle autorité et sans incrément de `sessionRevision`. Seule une session `EXPIRED` encore reprenable produit `RESUMED` et une mutation durable.

Sécurité : `NONE`, `AMBIGUOUS`, `IN_USE` et le refus des credentials partagés restent fail-closed. L'attachement ne supprime pas les bindings actifs existants. L'audit encode `bindingResult=attached` et les logs n'exposent aucun identifiant de transport brut.

Preuve : RED CI #626/#628, GREEN exact-head `2e8fa683296f4f1bf53b9875104598696ba9c6e2` avec CI PR #645 et `258/258` tests. PR #62 fusionnée au SHA `878a1646fc7e5928cdb7951a3d2ad1f0639a1d53`; CI main #646 et Governed Deploy #19 réussis. Live State `63`, S1 propre et l'image OCI active attestent ce même SHA; trois lectures production conservent `sessionRevision=68`.

Clôture : une réconciliation strictement documentaire descendante de `878a1646fc7e5928cdb7951a3d2ad1f0639a1d53` doit supprimer le drift documentaire. La tâche Operational Memory ne devient `DONE` qu'après CI/review/merge de cette réconciliation, nouvel autodeploy, Live State `FULLY_ALIGNED`, checkpoint final et fermeture de la Governed Session.

## 2026-08-29 — Unified Operational Work State sans autorité parallèle

Contexte : Live State, Current-State Inventory, Operational Memory, Governed Task Queue et le collecteur GitHub savent déjà observer leurs domaines, mais aucune projection unique ne relie encore capability, tâche, session, owner, dépendances, locks, GitHub, runtime et opération proposée pour répondre de manière bornée à « que peut-on faire maintenant ? ».

Décision d'architecture : ajouter `CapabilityReality`, `TaskReality` et `GovernanceDecision` comme projections dérivées dans le processus existant. Aucun store, service persistant ou moteur current-state concurrent n'est créé. GitHub reste autorité des PR/checks/reviews, Live State de l'alignement exact-SHA, Operational Memory des sessions/checkpoints/locks/receipts, Governed Task Queue des tâches et registrations MCP des capabilities.

Décision Observer Before Actor : une opération dépendante de GitHub ne peut ignorer l'état GitHub déjà observé. La branche de travail est résolue par priorité `session.workBranch`, puis `currentTask.workBranch`, puis branche d'entrée explicite. Les reason codes GitHub sont propagés dans `GovernanceDecision` uniquement lorsque l'opération exige cette preuve; ils ne doivent pas bloquer une opération indépendante de GitHub.

Décision de réalité de tâche : l'état déclaré ne remplace jamais la preuve observée. `TaskReality` signale les états en avance, en retard, incomplets ou contradictoires; `VERIFIED` exige les preuves de livraison nécessaires et ne doit pas être déduit d'un simple commit ou merge.

Décision de compatibilité : le WRITE gate reste `shadow`. Les décisions nouvelles sont observables et testables mais ne remplacent pas les contrats WRITE historiques. Tout passage à `enforce` reste hors périmètre et exige un GO, une décision et une PR distincts. OIDC, Autodeploy, 2FA, `ENABLE_WRITE_TOOLS` et `allow_write` restent invariants.

Preuve fonctionnelle : le head `34d51247c021524f4c3e03824c938529bc831743` a passé la CI `33236805556`, job `99059095387`, avec typecheck, build, docs, gouvernance, secrets, read-only safety et diff tous verts. Le test d'intégration Observer Before Actor a exposé successivement deux gaps réels — branche de tâche non propagée puis reason code GitHub non propagé — corrigés par deux changements minimaux sans refonte.

Gate de livraison : documenter ce chantier sur la même branche, obtenir CI du head documentaire exact, ouvrir une Draft PR, exiger revue et checks exact-head, fusionner uniquement sous les protections de `main`, puis attester Autodeploy/runtime/Live State avant toute clôture. La migration Node GitHub Actions et l'enforcement restent des chantiers séparés.

## 2026-08-28 — Clôture fonctionnelle de la correction Mandatory Bootstrap

Décision de livraison : accepter la PR #52 après validation `234/234`, CI exacte et revue indépendante sans Critical/Important/Minor, puis fusionner uniquement le head `33a3e424a5fe271cf82c1ee6db8c94785289e3ca` par `expected_head_sha`.

Décision d'attestation : retenir `fff44ff2db386942730a67f3884980c7824cae7f` comme baseline fonctionnelle seulement après succès de la CI main, de l'Autodeploy et des preuves GitHub/S1/OCI/runtime. Le SHA déclaré reste la baseline fonctionnelle lorsqu'une PR descendante modifie uniquement Markdown, `PRODUCTION_STATE.json` et l'inventaire documentaire autorisé.

Décision de revue : résoudre les trois threads PR #49 uniquement après publication des preuves de correction fusionnées et déployées. Les trois threads sont désormais résolus.

Décision de périmètre : la réconciliation finale reste strictement documentaire sur la branche gouvernée existante. Le WRITE gate reste `shadow`; aucun `enforce`, changement OIDC/Autodeploy/2FA ou nouveau moteur persistant n'est autorisé.

## 2026-08-28 — Cycle de vie de tâche, preuve Git et surface de queue

Contexte : trois threads tardifs de la PR #49 montrent qu'une tâche pouvait rester détenue par une session définitivement terminale, que `currentTask` pouvait provenir d'une autre session ou être terminale, et que la preuve current-state associait le contenu du working tree au `evidenceHead`. La cartographie classait aussi les deux lectures de queue comme écritures et les mutations n'écartaient pas les sessions terminales.

Décision de cycle de vie : la maintenance réattribue les tâches non terminales d'une session `CLOSED` immédiatement et d'une session `EXPIRED` seulement après le dépassement strict de `resumeGraceSeconds`. La transition conserve les corrélations branche/PR/SHA/runtime, incrémente les révisions et journalise `task.transitioned`. Elle est idempotente.

Décision de contexte : `currentTask` est une projection de la seule Governed Session liée au transport appelant. Une session non `OPEN`, `ACTIVE` ou `PAUSED`, ou une tâche `DONE`, `CANCELLED` ou `SUPERSEDED`, ne produit aucun `currentTask`.

Décision de preuve : les fichiers attribués au `evidenceHead` sont énumérés par `git ls-tree` et lus par `git cat-file`. Les plafonds, refus de symlink et limitations public-safe existants sont conservés ; les modifications locales ne changent plus la preuve du commit.

Décision de surface : `mcp_get_work_queue` et `mcp_get_governed_task` sont enregistrés comme `read`; les trois mutations restent `operational-write`. Toute mutation exige en outre une session non terminale avec receipt valide.

Gate : aucune fusion avant validation complète, Draft PR, CI et revue du head exact. Aucun `enforce`, changement OIDC/Autodeploy, écriture directe S1 ou modification 2FA n'est autorisé par cette décision.

## 2026-08-28 — Fermeture des gaps de revue PR #52

Décision d'orphelin : la queue ne dépend plus de l'existence durable d'un enregistrement terminal. Elle conserve l'ownership uniquement pour les sessions actives ou expirées encore reprenables ; tout owner absent, fermé ou définitivement expiré est réattribué au prochain cycle de maintenance, normalement dans les 60 secondes. Les blockers de l'ancien owner sont effacés lors du retour `READY`, car ils ne sont pas distinguables de limitations propres à la session disparue ; les corrélations branche/PR/SHA/runtime restent conservées.

Décision de concurrence : ajouter un coordinateur FIFO en mémoire, partagé par les services existants, autour de l'ouverture avec rétention, la reprise, la fermeture, l'expiration, la réattribution et les trois mutations de tâche. Ce verrou ferme le TOCTOU sans fusionner les stores ni créer une autorité persistante.

Décision read-only : le seed est persisté avant que le serveur n'expose ses routes. Les deux outils de lecture de queue et le Current-State Inventory lisent ensuite seulement le store ; leur classification `read` correspond donc au comportement effectif.

Décision de preuve : `GIT_NO_REPLACE_OBJECTS=1` s'applique à toutes les lectures Git et `generatedAt` est dérivé du SHA capturé, non d'une seconde résolution de `HEAD`.

Décision d'audit : conserver le modèle best-effort déjà appliqué aux mutations de tâche. Une indisponibilité du journal ne bloque jamais la persistance et le retry idempotent ne fabrique pas un événement rétroactif. Un outbox transactionnel modifierait le schéma et l'autorité de persistance ; il reste hors périmètre tant qu'une exigence exactly-once distincte n'est pas approuvée.

## 2026-07-09 - Documentation racine et logique parent/enfant
Contexte : le MCP doit etre repris par ChatGPT, Claude Code, Codex, le MCP et un humain sans perte de contexte.
Decision : creer les fichiers Markdown racine manquants et utiliser docs/projects/<projet>/ pour la memoire enfant de chaque projet.
Raison : eviter le codage a l'aveugle, les regressions, les oublis et la confusion entre serveur, depot, branche, domaine et agent.
Limite : aucune autorisation de secret, suppression, deploiement ou modification applicative sans audit separe.

---

<!-- MCP-GOVERNANCE-MANUAL-REFERENCE -->

## Référence MCP anti-dispersion et manuel complet

Cette documentation renvoie aux fichiers de gouvernance ajoutés :

- MCP_ANTI_DISPERSION_GOVERNANCE.md
- MCP_FUNCTIONS_AND_TOOLS_MANUAL.md
- MCP_FUNCTIONAL_CARTOGRAPHY.md
- MCP_CONNECTION_IDENTITY_MODEL.md
- MCP_INTELLIGENT_USAGE_MODE.md
- .mcp/branch-governance.json
- .mcp/function-cartography.json
- .mcp/identity-policy.json

Règles permanentes :

- pas de travail isolé ;
- pas de push direct sur main ;
- branches MCP sous mcp/* ;
- PR draft obligatoire pour changement significatif ;
- double vérification GitHub vers serveur ;
- documentation dans SUIVI.md ;
- DirtyCount à zéro avant pull, merge, deploy, migration ou nettoyage ;
- non-régression obligatoire.

Mise à jour : 2026-07-09T20:08:09Z

## 2026-07-11 -- Phase 2 hardening read-only / CI / state docs

Contexte : l'audit Phase 1 a confirmé `main@f92f621`, 7 PR ouvertes, issues #2/#3 ouvertes, absence de workflow GitHub Actions et un faux positif read-only autour de `cp`.

Décision : ouvrir une branche unique `mcp/hardening-readonly-ci-state-20260711` depuis `main@f92f621` pour corriger les garde-fous read-only, ajouter la CI minimale et actualiser l'état documentaire public-safe avant toute reprise de PR #10.

Décision complémentaire : le commit direct `f92f621` est documenté comme exception historique à tracer, car il inclut OAuth resource aliases et durable accounts. Les futurs changements doivent suivre branche `mcp/*`, PR draft, validations et revue humaine.

Limites : ne pas merger ou rebaser PR #10 dans cette branche ; ne pas fermer #2/#3 ; ne pas supprimer de branche ; ne pas déclencher restart, déploiement, migration ou cleanup ; ne pas publier d'inventaire privé S1/S2.

## 2026-07-12 -- Phase 4 correction contrôlée de la PR #11

- DÉCIDÉ : conserver le correctif read-only et la CI dans la PR #11, avec les renforcements issus de la revue Phase 3.
- DÉCIDÉ : retirer `MCP_MASTER_REFERENCE.md` sans remplacement ; `SOURCE_OF_TRUTH.md`, `SUIVI.md`, `PRODUCTION_STATE.json` et `DECISIONS_LOG.md` restent les sources canoniques existantes.
- VÉRIFIÉ : le SHA GitHub complet est `f92f621fa495d5728df5fb5befcc3265ff3a1302` ; S1 a directement restitué uniquement `f92f621`.
- PARTIELLEMENT VÉRIFIÉ : dépôt Git suivi S1 propre ; fichiers ignorés non audités.
- NON VÉRIFIÉ : commit embarqué dans l'image Docker active.
- PLANIFIÉ HORS PR #11 : migration Node et modernisation des GitHub Actions dans des PR séparées.
- Prochaine action unique : nouvelle revue complète de la PR #11 et de sa CI, sans fusion automatique.

## 2026-07-13 -- Synchronisation MCP GitHub vers S1

Contexte : après fusion de la PR #11, le MCP déployé ne disposait d'aucun outil autorisé pour synchroniser son propre dépôt depuis GitHub. Les outils existants permettaient seulement lecture, patch contrôlé, typecheck, build et redémarrage.

Décision : ajouter `mcp_sync_from_github_s1` comme opération séparée exigeant `allow_write=true`. L'outil vérifie la branche `main`, le remote `Patricked-code/MCP`, un état totalement propre et l'ascendance avant tout fast-forward. Les hooks Git sont désactivés pendant la synchronisation.

Interdictions : aucun reset, clean, checkout, switch, rebase, stash, push, build ou redémarrage dans l'outil de synchronisation. Les étapes de validation et de déploiement restent indépendantes.

## 2026-08-05 — Alignement serveur vers GitHub sans régression

Contexte : le runtime S1 contenait des fonctions absentes de `Patricked-code/MCP:main`.

Décision : préserver exactement le runtime dans une branche forensique, puis produire des PR indépendantes.

Ordre validé :
1. documentation et état attesté ;
2. séparation lecture / écriture ;
3. Registry V2 ;
4. inventaires ;
5. mappings ;
6. cockpit read-only ;
7. réintroduction progressive des actions.

Interdiction : ne pas fusionner directement la branche forensique dans main.

## 2026-08-05 — Diagnostic séparé des autorisations GitHub PR

Contexte : une lecture de pull request peut renvoyer `401`, `403 FORBIDDEN` ou `404` alors qu’une création antérieure avait fonctionné. Un refus d’autorisation ne doit produire aucun verdict sur l’existence, l’état ou la fusion possible d’une PR.

Décision : reconstruire depuis le `main` protégé un outil strictement read-only nommé `github_pr_authorization_diagnostic`. Il teste séparément l’utilisateur authentifié, la visibilité du dépôt, la liste des PR et une PR facultative.

Périmètre : l’outil diagnostique uniquement le credential GitHub monté dans le runtime MCP. Il ne lit ni ne répare le credential interne du connecteur GitHub natif de ChatGPT.

Sécurité : requêtes `GET` uniquement ; API HTTPS et hostname autorisé ; timeout borné ; aucun token, en-tête `Authorization`, secret ou objet d’erreur réseau retourné.

Interdictions : aucun changement automatique de permissions GitHub, aucun élargissement de rôle, aucun déploiement et aucun redémarrage de production.

## 2026-08-05 — Clôture des fondations GitHub

Contexte : la documentation, le diagnostic GitHub, la séparation READ/WRITE et GitRegistry v2 avaient été préparés dans des PR basées sur plusieurs états successifs de `main`.

Décision : reconstruire chaque fondation depuis le `main` protégé, fermer les anciennes PR sans fusion, exiger une nouvelle CI puis fusionner avec un SHA attendu.

Résultat :

- PR #18 fusionnée : documentation canonique ;
- PR #25 fusionnée : diagnostic GitHub read-only ;
- PR #26 fusionnée : séparation READ/WRITE ;
- PR #27 fusionnée : GitRegistry v2 dry-run ;
- `main` protégé et positionné sur `618f4020ac69801dd53f624e5cd188fc6d76cc24` ;
- issue #24 clôturée comme terminée.

Décision de frontière : les fondations GitHub sont terminées, mais cela ne vaut ni alignement S1, ni déploiement, ni migration du registre actif.

Prochaine action unique : reconnecter `wealthtech_ssh_bridge` et effectuer une attestation strictement read-only de Git S1, Docker, outils et endpoints.

Interdictions jusqu’au verdict : aucun pull, reset, clean, checkout, build ou restart dans le working tree actif ; aucun remplacement du registre ; aucun changement de remote ; aucun déploiement, nettoyage ou suppression.

## 2026-08-09 — Identité GitHub de déploiement S1 strictement read-only

Contexte : le checkout MCP actif sur S1 est aligné avec `main@4228119…`, mais son
remote `origin` utilise l'alias `github.com-mcp-patricked-rw` pour le fetch et le
push. Le code de `mcp_sync_from_github_s1` accepte également cet alias.

Décision : S1 doit utiliser une deploy key dédiée à `Patricked-code/MCP`, créée
avec l'écriture GitHub désactivée. Le fetch doit passer exclusivement par l'alias
`github.com-mcp-patricked-ro`. La configuration Git doit en outre déclarer
`disabled://mcp-s1-read-only` comme push URL afin qu'un push accidentel échoue
avant même toute connexion réseau.

Preuves exigées : lecture de `refs/heads/main` réussie avec la nouvelle identité,
SHA attendu retrouvé, push normal neutralisé localement, push direct `--dry-run`
refusé par GitHub avec la deploy key read-only, working tree propre et runtime
attesté après déploiement.

Ordre de rotation : installer et tester la nouvelle identité en parallèle,
fusionner/déployer le correctif, basculer le remote, vérifier, puis seulement
révoquer l'ancienne identité. Aucune clé privée ou donnée sensible n'entre dans
Git.

## 2026-08-09 — MCP Live State Engine V1 natif et read-only-first

Contexte : l'état opérationnel du MCP est aujourd'hui réparti entre GitHub, le checkout S1, Docker et plusieurs documents. Les documents peuvent devenir périmés après une fusion ou un déploiement, et un nouvel agent doit reconstruire manuellement la situation avant de savoir quoi faire.

Décision : intégrer le Live State Engine directement dans le processus Node/TypeScript `wealthtech_ssh_bridge`, sans second MCP ni microservice. La V1 observe les sources, les compare, persiste un snapshot commun et l'expose aux clients MCP.

Architecture décidée :

- stockage runtime : `/app/data/mcp-live-state.json` ;
- écriture atomique et permissions `0600` ;
- GitHub `main` lu dynamiquement, aucun SHA de production codé en dur ;
- S1 observé uniquement par commandes Git read-only compatibles avec `assertReadOnlyCommand` ;
- runtime observé via l'attestation Docker bornée existante ;
- documentation réduite à des signaux déterministes de tâche/SHA ;
- réconciliation initiale au démarrage puis au plus toutes les 60 secondes ;
- `stateVersion` évoluant uniquement lors d'un changement sémantique ;
- une source indisponible ou périmée dégrade explicitement le verdict ;
- `FULLY_ALIGNED` est interdit sans preuve que GitHub, S1 et la révision runtime sont actuels et égaux ;
- le build Docker reçoit le HEAD S1 dans `org.opencontainers.image.revision` afin de rendre l'attestation runtime vérifiable ;
- outils read-only exposés : `mcp_get_live_state` et `mcp_reconcile_live_state`.

Limites V1 : pas de PostgreSQL, Redis, GitHub App/webhook, locks de tâches, heartbeats, write gates ou concurrence optimiste généralisée. Ces mécanismes appartiennent à V1.5/V2 après validation du moteur d'observation.

Décision de non-duplication : réutiliser le volume `/app/data`, l'SSH read-only, l'attestation Docker et le chemin d'enregistrement MCP existants. Ne pas créer de système systemd parallèle de mémoire vive.

Limitation d'intégration connue : l'injection directe du résumé Live State dans `get_project_context` reste différée car le wrapper de mutation GitHub a bloqué la réécriture de `src/tools/readOnly.ts`, fichier contenant de nombreuses commandes shell historiques. Le moteur et les deux outils Live State sont néanmoins enregistrés dans le chemin read-only existant ; aucun contournement opaque de ce garde-fou n'est autorisé.

## 2026-08-12 — Blocage de bootstrap par catalogue et validation de l'état machine

Contexte : la PR #39 est fusionnée et ses workflows post-fusion sont réussis, mais S1 reste au commit `d3bcac0…`. L'outil `mcp_sync_from_github_s1` est présent dans `src/tools/selfManagement.ts` et dans la politique de registration S1, tandis que le catalogue ChatGPT courant ne le publie pas.

Décision : ne pas contourner cette rupture par `patch_mcp_code_file_s1`, shell libre, modification directe S1 ou détournement d'un hook de build. Le bootstrap reste bloqué jusqu'à exposition réelle de l'outil gouverné. Après rafraîchissement du catalogue, reprendre au préflight complet avant toute mutation.

Décision complémentaire : `docs:check` valide désormais la cohérence de `PRODUCTION_STATE.json` avec l'état canonique et refuse notamment un jalon PR #39 absent, un catalogue non qualifié, un alignement attesté malgré des SHA GitHub/S1 différents ou un runtime `FULLY_ALIGNED` sans révision OCI égale.

## 2026-08-12 — Le redémarrage gouverné doit recréer le conteneur et échouer si la santé échoue

Contexte : sur S1 propre, typecheck et build réussis, `restart_mcp_bridge_s1` a terminé avec un code 0 mais l'uptime Docker est resté à trois jours. `docker compose up -d --build` avait réutilisé l'image et conservé le conteneur. La commande masquait également un échec de santé avec `curl ... || true`.

Décision : le générateur de redémarrage ajoute `--force-recreate` et le contrôle `/health` devient fail-closed avec timeout. Un redémarrage ne peut plus être attesté sur le seul succès de construction ou sur un conteneur préexistant.

Limite : cette correction ne vaut ni exposition du catalogue ChatGPT, ni synchronisation GitHub → S1. Le garde `pushEnabled=false` reste fermé jusqu'au bootstrap exact-SHA et aux attestations complètes.

## 2026-08-13 — Activation automatique autorisée après preuve manuelle, preuve push encore requise

Contexte : le run manuel `31655087215` a exécuté l’étape de déploiement exact-SHA et attesté `8fb075dd55a3b94ed620527f11b2a77f88627188`. La passe post-workflow a confirmé l’égalité GitHub/S1/origin/OCI/runtime, la propreté S1, la santé, OAuth, MCP, Live State sans contradiction et rollback non nécessaire.

Décision : la PR #42 est autorisée à passer `.mcp/autodeploy-policy.json` à `pushEnabled=true`. Cette décision signifie bootstrap terminé, garde-fous validés et activation autorisée ; elle ne signifie pas qu’un futur déclenchement automatique est déjà prouvé.

Décision complémentaire : le thread P2 de la PR #41 est traité par un polling borné fail-closed, vérifié RED/GREEN. L’artefact CI doit être une copie exacte des sept documents actifs, jamais une régénération de snapshots historiques.

Preuve restante : le push de fusion de la PR #42 puis une seconde fusion utile doivent chacun produire un job non skipped, exact-SHA et attesté avant la clôture complète.

## 2026-08-13 — Première preuve automatique acceptée, seconde preuve canonique requise

Contexte : la PR #42 a activé `pushEnabled=true` et a fusionné le SHA `9be5095cbf722cf8c5d1cd02bfc40ca32f93edd7` après CI verte. Le push a produit la CI `31658327373` et le déploiement `31658327435`; l’étape exact-SHA a réussi et S1/OCI/runtime ont convergé vers ce SHA.

Décision : accepter ce run comme première preuve réelle du chemin automatique et résoudre le P2 de la PR #41, la correction étant fusionnée, testée et déployée.

Décision complémentaire : conserver le chantier ouvert jusqu’à la fusion d’une seconde PR documentaire utile et à l’attestation indépendante du second push automatique. Aucun succès final ni changement d’automatisation n’est déclaré avant cette seconde preuve.

## 2026-08-13 — Seconde preuve automatique acceptée et passage au plan Governed Session V1

Contexte : la PR #43 a fusionné le SHA `eb61b97e1e8598b04e9c8cbb1cf69af2aeb62ab2`. Son push a produit la CI `31659053828` et le déploiement `31659053836`, job `94319801309`, tous réussis. La lecture fraîche du bridge confirme GitHub/S1/origin/OCI/runtime égaux, S1 propre et read-only, Docker running/healthy.

Décision : clôturer `TASK-20260809-003` sur ces deux preuves automatiques exact-SHA et verrouiller `eb61b97e…` comme baseline immuable de `TASK-20260813-004`.

Décision complémentaire : corriger en premier, par TDD additif, le détecteur documentaire qui autorise encore un SHA déclaré ancien avec `documentation=ALIGNED`. L'extension Governed Session conserve tous les contrats existants, sépare `governedSessionId` de `MCP-Session-Id` et démarre le nouveau WRITE gate en `shadow` non bloquant. Toute nécessité de remplacer une mécanique validée impose STOP. Aucune action 2FA n'est autorisée dans ce chantier.

## 2026-08-13 — Governed Session Continuity V1 prête pour review sans nouvelle autorité

Contexte : les cycles RED/GREEN de la branche unique sont terminés au head fonctionnel `38e3ced7ff61119b1e8fd8d0228bf032972ecca9`. La CI `31675193991` et la régression locale fraîche sont vertes ; `main` reste sur la baseline `eb61b97e…`.

Décision : conserver Live State V1 comme source opérationnelle existante et lui composer, sans le remplacer, la session durable, les locks, le contexte GitHub borné et la vue dashboard. Le transport MCP reste une liaison éphémère ; seul `governedSessionId` est l'identité de continuité.

Décision complémentaire : partager un journal opérationnel unique dans le processus, démarrer une seule maintenance à intervalle 60 secondes et limiter ses événements aux compteurs d'expiration. Le dashboard utilise `getCurrent` cache/store-only et ne force aucune collecte GitHub/SSH.

Limites : le WRITE gate demeure `shadow` non bloquant ; aucune mutation existante n’est retirée ou durcie en V1. Aucun merge, déploiement ou état runtime de cette branche n’est déclaré avant preuve exacte ; aucune action 2FA n’est permise.

## 2026-08-13 — Résolution additive de la première revue de la PR #44

Contexte : la première revue a identifié des liaisons transport survivant à une reprise, un shadow qui attendait l’observation, un journal insuffisamment câblé, une fenêtre de divergence entre les deux stores, une lecture erronée des résumés de rulesets, un feature-off incohérent et deux défauts mineurs de dashboard/maintenance.

Décision : corriger chaque point par test RED puis GREEN sur la branche unique. Le transport précédent est révoqué, le shadow devient best-effort hors chemin critique, l’audit reçoit uniquement des objets de domaine typés/sanitizés, et le collecteur GitHub charge le détail d’un seul ruleset actif.

Décision de compatibilité : ne pas fusionner les stores sessions et locks, car cela remplacerait une mécanique approuvée. Le store de locks reste l’autorité des locks actifs ; `session.lockIds` demeure une projection dénormalisée réparée par la maintenance existante après toute panne partielle.

Limites : la PR reste draft jusqu’à CI et seconde revue du head exact. `main`, S1/runtime, Autodeploy V1, GitHub OIDC, `ENABLE_WRITE_TOOLS`, `allow_write` et l’exclusion 2FA restent inchangés.

## 2026-08-13 — Résolution additive de la seconde revue de la PR #44

Contexte : la seconde revue a confirmé une compensation mémoire incorrecte lors d’une reprise sur le même transport, une agrégation historique des reviews GitHub, une course de preuve lors d’un unbind et un libellé dashboard ambigu. La confirmation différentielle a ajouté deux cas : `COMMENTED` effaçait le verdict décisif antérieur et la redaction par motifs laissait des PAT/URI/JWT/PEM dans des champs libres.

Décision : différer le rebinding jusqu’au succès durable, agréger uniquement le dernier verdict décisif par reviewer avec `DISMISSED` explicite, conserver un instantané éphémère sanitizé de chaque binding retiré et nommer le compteur global. Les champs libres du journal deviennent systématiquement `[REDACTED]`; les autres valeurs conservent une défense PAT/JWT/PEM/Bearer/URI.

Décision de compatibilité : conserver toutes les APIs/outils existants, la table de bindings dans le même service et le journal unique déjà validé. Aucun store, service, gate ou collecteur parallèle n’est introduit.

Limites : la PR reste draft jusqu’à confirmation différentielle et CI du head exact. Aucun merge, Autodeploy, S1/runtime ou 2FA n’est exécuté ; `ENABLE_WRITE_TOOLS`, `allow_write`, Live State V1 et OIDC restent invariants.

Confirmation : l’ultime revue différentielle ne relève aucun finding critique ou important et juge le range fonctionnel `fd0b1d8…de8a6df` mergeable. Cela ne vaut pas autorisation de fusion ; la CI du head documentaire exact reste exigée.

Preuve de clôture de review : le head consolidé `4eee32b…` a passé la régression locale `187/187` et la CI exacte `31681641604`. La PR #44 reste volontairement draft. La prochaine mutation autorisée est uniquement son passage ready/merge après GO humain, reverrouillage du SHA et CI verte de la tête proposée.

## 2026-08-15 — Rétention bornée et clôture documentaire post-merge

Contexte : trois findings publiés après la fusion de la PR #44 rendent à terme l'ouverture de sessions et l'acquisition de locks indisponibles, et la fermeture d'une session peut conserver un lock actif jusqu'à son TTL.

Décision : conserver toutes les sessions actives, toutes les sessions terminales portant encore des `lockIds` et tous les locks actifs. À la borne, retirer uniquement les plus anciens enregistrements terminaux/inactifs selon un ordre horodatage puis identifiant. Si le nombre d'entrées supprimables est insuffisant, échouer explicitement avec `SESSION_STORE_CAPACITY_EXCEEDED` ou `LOCK_STORE_CAPACITY_EXCEEDED`.

Décision de cycle de vie : libérer durablement les locks dans leur store avant de fermer la session, puis vider `session.lockIds` dans l'écriture atomique de fermeture. Si la seconde étape échoue, aucun lock actif ne subsiste et la réconciliation existante répare la projection ; les stores restent séparés.

Décision documentaire : l'égalité stricte entre le SHA déclaré dans un fichier et le SHA du commit contenant ce même fichier est auto-référente et inexécutable. Un SHA déclaré différent n'est accepté que s'il est un ancêtre Git et si tous les chemins descendants appartiennent à l'allowlist documentaire. Toute modification de code, tout SHA inconnu et tout signal `requires_revalidation` restent en drift.

Limites : cette décision n'élargit aucune autorité, ne modifie aucun outil historique, ne remplace aucun store et ne touche ni Autodeploy/OIDC, ni `ENABLE_WRITE_TOOLS`, `allow_write`, le gate `shadow` ou la 2FA.

## 2026-08-15 — Clôture de TASK-20260813-004

Décision : accepter la correction Operational Memory uniquement après double CI du head exact, fusion gardée par `expected_head_sha`, Autodeploy exact-SHA et attestation indépendante GitHub/S1/OCI/runtime.

Décision : résoudre les findings tardifs de la PR #44 seulement après déploiement attesté du merge `bac8779320c8b9529d2a5215dbb1b1f31f828987`. Les trois threads P1/P1/P2 ont suivi cette séquence.

Décision : la clôture canonique est portée par une PR séparée ne modifiant que huit documents. Elle déclare le merge fonctionnel comme ancêtre ; Live State n'accepte le descendant que si Git prouve une portée strictement documentaire. Cette exception ne couvre jamais un changement de code, un SHA inconnu ou un état nécessitant revalidation.

Résultat : `TASK-20260813-004` est terminée, sans modification d'Autodeploy/OIDC, des outils historiques, de `ENABLE_WRITE_TOOLS`, `allow_write`, du gate `shadow` ou de la 2FA.

## 2026-08-15 — Gate de revue tardive PR #47

Décision : une session `EXPIRED` n'est définitivement supprimable que lorsque la condition de refus de `resumeSession` est vraie, soit un dépassement strict de `resumeGraceSeconds` ou un horodatage inexploitable.

Décision : à capacité, un lock `ACTIVE` dont `expiresAt` est écoulé est logiquement inactif. Sa suppression en rétention produit une preuve `lock.expired` et retire sa projection de session dans la mise à jour inter-store ; la réconciliation existante reste le filet après panne partielle.

Décision : la dérogation docs-only au mismatch S1 exige que le SHA S1 déclaré soit identique au SHA GitHub déclaré ancêtre. Cette contrainte évite de masquer deux déclarations canoniques divergentes.

Gate : aucune fusion de la PR #47 avant mise à jour des journaux canoniques, CI exacte du nouveau head, revue sans thread non résolu, Autodeploy post-merge et réconciliation documentaire finale.

## 2026-08-22 — Clôture de la correction tardive Operational Memory

Décision : une session `EXPIRED` reste conservée exactement pendant la fenêtre où `resumeSession` autorise encore sa reprise ; sa suppression n'est permise qu'après dépassement strict de la grâce ou horodatage inexploitable.

Décision : un lock `ACTIVE` dont le TTL est écoulé est logiquement inactif à capacité. Sa rétention produit `lock.expired`, nettoie les projections de session et conserve la réconciliation comme filet après panne partielle.

Décision : la dérogation descendant docs-only couvre le mismatch S1 uniquement si le SHA S1 déclaré est égal au SHA GitHub déclaré ancêtre. Toute divergence, tout code descendant ou `requires_revalidation` reste bloquant.

Gate satisfait : PR #47 fusionnée au SHA `3fb5a1bce040113f9d2f2f16e508a76a10ffe7dc`, CI/Autodeploy exact-SHA réussis, S1/runtime réattestés, trois threads PR #45 résolus. La PR #48 est limitée aux huit documents canoniques et clôt `TASK-20260813-004` sans élargissement d'autorité.

## 2026-08-22 — Bootstrap obligatoire et orchestration sans moteur parallèle

Décision : compléter Live State, Governed Context et Operational Memory au lieu de créer une nouvelle autorité. Le catalogue provient des registrations réelles ; l'architecture, les routes, documents, audits et politiques proviennent du clone Git suivi au SHA observé.

Décision de queue : une nouvelle instruction est projetée sous forme bornée, classifiée de manière déterministe puis ajoutée après le backlog existant. `claimNextTask` choisit la première tâche exécutable par priorité puis séquence ; dépendances, scopes, ownership et transitions restent fail-closed sous révisions optimistes.

Décision de bootstrap : l'acquittement de Live State crée un receipt sanitizé lié à la session, au stateVersion et aux digests. Les surfaces MCP et le dashboard réutilisent cette même projection. Aucun prompt brut, token, transport ou secret de reprise n'est journalisé.

Décision de compatibilité : le gate reste `shadow`. Les nouveaux verdicts observent receipt, tâche et baseline d'audit, mais le handler historique reste exécuté exactement une fois. L'enforcement bloquant exigera une décision et une PR distinctes.

Décision anti-staleness : `.mcp/branch-governance.json` ne porte plus aucun numéro de PR, branche de travail ou prochaine branche dynamique. GitHub, Operational Memory, Governed Task Queue et Live State restent les autorités ; le collecteur current-state signale toute réintroduction d'une valeur dynamique persistée.

Décision de clôture : la tâche seed `TASK-20260822-001` reste `READY` jusqu'à la preuve CI du head exact, le merge, l'Autodeploy exact-SHA, l'attestation GitHub/S1/runtime et la réconciliation canonique. Le déploiement du code ne doit pas fabriquer rétrospectivement un état `DONE` non attesté.

## 2026-08-22 — Clôture en deux preuves et reprise obligatoire de la queue runtime

Décision : accepter la PR #49 uniquement après `222/222`, CI exacte `32565936838`, absence de thread actionnable et fusion gardée par `expected_head_sha`. Le merge fonctionnel retenu est `c944fd9e7c05aad503f9e1d5d21e0ead25747886`.

Décision : considérer l'Autodeploy attesté uniquement après un nouveau Live State prouvant GitHub, S1, `origin/main` et runtime égaux, arbre S1 propre et conteneur healthy. Cette preuve est `stateVersion=33` ; la documentation est ensuite réconciliée dans une branche séparée strictement documentaire.

Décision de queue : ne pas contourner la state machine et ne pas modifier directement le store. Le connecteur de cette conversation ayant figé son catalogue avant le déploiement, `TASK-20260822-001` reste volontairement `READY`. La prochaine connexion doit charger les nouveaux outils, reprendre cette tâche existante et appliquer les transitions gouvernées jusqu'à `DONE`, sans créer de doublon.

## 2026-08-31 — Attachement éphémère sans révision durable pour les transports OAuth successifs

Contexte : après le déploiement de la PR #60 au SHA `211a7de7940f115aa997f404927a8e0c9ace9055`, trois appels réels depuis la surface ChatGPT/Codex ont repris la même Governed Session et produit les révisions `66 → 67 → 68`. Chaque appel initialise un nouveau transport MCP ; l'appel automatique systématique à `resumeSession()` invalidait donc l'optimistic locking avant l'opération métier suivante.

Décision : pour l'unique session OAuth compatible dont le statut est `OPEN`, `ACTIVE` ou `PAUSED`, l'initialisation d'un nouveau transport crée uniquement un binding éphémère `ATTACHED` dans `TransportBindings`. Elle ne modifie ni le store de session, ni `resumedAt`, ni `lastHeartbeatAt`, ni `sessionRevision`. Les bindings antérieurs ne sont pas arbitrairement volés.

Décision complémentaire : conserver `resumeSession()` et le statut `RESUMED` pour une session réellement `EXPIRED` encore dans sa fenêtre de grâce. Conserver `NONE` pour zéro candidat, `AMBIGUOUS` pour plusieurs candidats et le refus d'auto-reprise pour `shared_credential`.

Preuve : RED exact `actual RESUMED / expected ATTACHED` dans CI #626, second RED serveur dans CI #628, puis GREEN `8a0e6fc0903bfdce04f2c476df50bee013fd1b9a` avec CI #635 entièrement réussie et `257/257` tests.

Limites : aucun identifiant stable de conversation n'est fabriqué. Aucune nouvelle autorité, aucun nouveau store, aucun élargissement de droits, aucun changement du WRITE gate `shadow`, d'OIDC, d'Autodeploy, de 2FA ou du chemin GitHub→S1. Le merge, le déploiement exact-SHA, la réconciliation docs-only et la clôture Operational Memory restent à attester.


## 2026-09-13 — Décision Phase 2 AfricaFunds

Décision : représenter AfricaFunds par un projet logique unique dans le GitRegistry existant, avec deux composants Git indépendants. Le frontend porte la référence de checkpoint global et de gouvernance centrale observée; les SHA API et frontend restent deux preuves séparées.

Décision de sécurité : les mappings restent `read`, `deployEnabled=false` et toutes les capabilities sensibles V2 restent fausses. Les vhosts historiques restent non Git, non courants et non sources de déploiement. Aucun écart S2 n'est corrigé dans cette tâche.


## 2026-09-13 — C1 GitRegistry V2 : activation uniquement après preuves explicites

Décision : l'activation V2 doit être précédée d'un verdict pur et fail-closed dérivé du registre existant. Un mapping ne peut être considéré `READY` que si son statut est validé/actif et si les preuves applicables de realPath, remote, domaine, credential, migration, health checks et rollback sont satisfaites.

Décision de non-régression : ce verdict n'écrit rien. Il ne modifie ni mapping, migration, credential, remote, branche, permission ou capability. GitRegistry V1 reste l'autorité active tant qu'une activation V2 distincte n'a pas été explicitement approuvée et attestée.

Décision migration : tout mapping portant une migration autre que `migration_completed` reste `BLOCKED`; `migration_pending` n'autorise aucune mutation automatique du repository/remote actif.

Preuve TDD : RED #854 sur `af4ee0f7`, puis GREEN #855 sur `db703454`. Le présent lot prépare le gate de vérification ; il ne constitue pas une activation V2.

Décision de livraison : le socle fail-closed est fusionné par PR #83 au merge `1a3af33054dc4b5429b0e36de4ee25efc3a9f88e`, avec CI PR #857, CI main #858 et Governed Deploy #37 réussis. Live State 217 atteste GitHub/S1/runtime exact-SHA mais exige une réconciliation documentaire descendante avant de considérer la projection canonique alignée.

Décision de frontière : cette livraison n'autorise toujours aucune activation V2. Credential Wealthtechinnovations, preuves path/remote/domain et migration MCP restent des gates distincts ; aucun d'eux ne peut être déduit du simple déploiement du verdict de readiness.


## 2026-09-15 — G3 attestation liée à sa session et bornée dans le temps

Décision de correction P2 : une attestation de surface d'outils client n'a de sens que rattachée à la session gouvernée qui la contient. Le `GovernedSessionRecord` valide donc de façon croisée et fail-closed que `clientToolSurfaceAttestation.governedSessionId` égale le `governedSessionId` parent, et que le `connectionContextId` non nul de l'attestation égale celui du `connectionContext` parent lorsque ce binding existe dans le contrat applicable. Une attestation appartenant à une autre session ou à un autre contexte n'est jamais acceptée comme preuve de la session contenante.

Décision de borne temporelle : `expiresAt` doit être strictement postérieur à `observedAt`, et la durée d'attestation ne peut pas dépasser cinq minutes. La borne canonique de cinq minutes est dérivée du fixture G3 `safeAttestation` déjà accepté par le contrat existant, et non d'une nouvelle constante arbitraire. La validation réutilise les timestamps déjà validés par la frontière existante; aucune nouvelle autorité de temps n'est introduite.

Décision de non-régression : `schemaVersion` reste `1`, l'attestation reste optionnelle et nullable, les records historiques sans attestation restent valides, les objets restent stricts, le repository scoping et les bornes existantes sont préservés, absence et staleness projettent toujours `UNKNOWN`, et `CLIENT_ATTESTATION` reste une provenance de callability qui n'implique ni `AUTHORIZED` ni `safeNow`.

Décision d'autodeploy : `pushEnabled: true` dans `.mcp/autodeploy-policy.json` est intentionnel et n'est pas désactivé. Un merge explicitement autorisé sur `main` déclenche l'autodeploy gouverné, l'attestation exact-SHA puis la réconciliation; cette conséquence automatique est une conséquence gouvernée connue du merge et non un déploiement manuel supplémentaire. L'interdiction porte sur le déploiement manuel, l'appel direct sync/restart/deploy hors gate et tout contournement de la gouvernance.

Décision de projection de preuve : `deploymentExactShaSuccess` exige que la tâche enregistre elle-même son `runtimeRevision`. Le gap résiduel constaté après le merge G3 est donc une projection de preuve manquante, pas un état runtime manquant; il se lève par l'enregistrement du `runtimeRevision` attesté sur la tâche, jamais par un nouveau déploiement ni par une seconde autorité d'attestation.

Décision de livraison : PR #87 fusionnée depuis le head exact revu `289b3b71c8352738395bf290bc1ae10dc405ee15` au merge `dc4698de66b7becfc924ea4fabe8037e089d3336` sous l'autorisation humaine distincte et bornée `G3_EXACT_HEAD_MERGE_AUTHORIZATION_V2`. Aucune autorisation antérieure liée à `ae7bec13` n'a été considérée comme valable pour ce head.

Décision de frontière : cette livraison n'autorise aucune activation GitRegistry V2, aucun transport SSH, aucune délégation d'exécution externe, aucune permission supplémentaire et aucun secret. Le statut terminal de `TASK-20260914-002` reste exclusivement sous Operational Memory.

## 2026-09-15 — C2 résout l'identité projet sans activer le mapping

Décision : C2 résout uniquement la chaîne d'identité `repositoryId → mappingId → projectId`. Les résultats restent bornés `RESOLVED`, `NONE`, `AMBIGUOUS` ou `UNVERIFIED`. C2 compose B2 avec le candidat GitRegistry V2 dérivé de l'unique registre existant ; il ne crée aucune autorité parallèle et n'active pas GitRegistry V2.

Décision de frontière C1/C2 : `activationReadiness` est une preuve opérationnelle distincte de l'identité du binding. Un mapping structurellement cohérent peut donc être C2 `RESOLVED` tout en restant C1 `BLOCKED`; les reason codes de readiness restent projetés séparément et ne deviennent ni permission, ni capability, ni autorisation de déploiement.

Décision de compatibilité : le `projectId` validé du mapping est suffisant pour C2 même lorsqu'aucune fiche `projects[]` enrichie n'existe encore, notamment pour le cas historique `Patricked-code/MCP → mcp_bridge`. Si une fiche projet existe, ses références repository/mapping/role doivent rester cohérentes ; toute contradiction est `UNVERIFIED`.

Décision de sécurité : la projection C2 exclut permissions, grants, credentials, chemins serveur et capacités de déploiement. Le cache Governed Context existant propage cache-miss/staleness fail-closed ; aucune donnée secrète ou transport brut n'est introduit.

Preuve TDD : RED initial `f71704dbfd2ad3fe2ba7c8545fa157435e97de7e` / CI #933 ; GREEN `45adc85925bf819b8c71df4621315e95bc3154ca` / CI #935 ; RED historique MCP `6fc9c74b3a405a69f23e13d80c4557fa1d5b4538` / CI #937 ; GREEN `d71ba1671adcadf94f263f00ec6eef02d915663f` / CI #939.

## 2026-09-15 — Livraison fonctionnelle C2 et réconciliation descendante

Décision de livraison : PR #92 est fusionnée sous garde du head exact `8b71f14f9a4884d57699e093853f4ccfb84080ef` au merge `46d576e53820eba0360647b6fd96d41dd4a2bbc6`. MCP CI main #944 et Governed Deploy #41 réussissent sur ce même SHA ; GitHub main, S1 HEAD/origin-main et runtime healthy sont observés alignés.

Décision de preuve : la Task enregistre `runtimeRevision=46d576e53820eba0360647b6fd96d41dd4a2bbc6` sans redéploiement manuel. La seule contradiction résiduelle est documentaire ; elle se corrige par une branche/PR docs-only descendante, puis nouvelle observation Live State avant toute transition `VERIFYING` ou `DONE`.

Décision de frontière : la livraison C2 n'active pas GitRegistry V2, n'élargit aucune permission, n'autorise aucun déploiement de projet et ne modifie pas le WRITE gate `shadow`. C3 reste un lot distinct après clôture gouvernée de C2.

## 2026-09-17 — Le gate pré-code se vérifie contre le head exact, jamais contre sa propre déclaration

Décision : un compteur déclaré dans `.mcp/gwc-precode-gate.json` n'est pas une preuve. `AF-34` a montré qu'un gate pouvait déclarer `architecturePhases.satisfied = 14` alors que la vérification du head exact `58d71959` en donnait 10. La correction porte sur les deux faces : l'instance est comblée par conception, et le vérificateur recoupe désormais les compteurs du gate contre les preuves par phase de `.mcp/gwc-precode-status.json`. Un `PASS_WITH_EVIDENCE` sans référence de preuve relisible est refusé, et un verdict de gate qui contredit le décompte des phases est refusé.

Décision de portée : cette correction ne crée aucune autorité nouvelle. Elle durcit un vérificateur déterministe déjà exécuté par la CI au head exact. Elle n'ajoute aucun outil MCP, ne crée aucune Task, ne prend aucun lock et ne déclenche aucun déploiement.

## 2026-09-17 — La réconciliation live classe sans créer, et ne résout pas le conflit d'un autre agent

Décision de classification : la réconciliation Phase B repose exclusivement sur l'observation des autorités live propriétaires — Governed Task Queue, Live State, sessions gouvernées, locks — et jamais sur `.mcp/task-registry.json`, sur un document Markdown ni sur une mémoire canonique. L'absence d'un blueprint dans un registre versionné ne vaut pas `NEW_TASK`.

Décision : aucune tâche GWC n'existe dans la file live, donc ni `CONTINUATION` ni `DUPLICATE` ne s'appliquent aux 18 blueprints. La seule tâche non terminale, `TASK-20260915-001`, est classée `CONFLICT` : la Task Queue la déclare `DEPLOYING` avec blocker `DOCUMENTATION_DRIFT` observé à `46d576e5`, tandis que Live State `stateVersion 246` déclare `documentation: ALIGNED`, `global: FULLY_ALIGNED` et 0 contradiction à `d1f30395`, plus récent. Ce blocker est donc probablement périmé plutôt que réel, mais l'écart se constate et s'enregistre — il ne se tranche pas par hypothèse. Il est enregistré sous `AF-35`, propriétaire `GWC-5`.

Décision de blocage : `GWC-0` à `GWC-17` sont classés `BLOCKED`, pas `NEW_TASK`. Le protocole MCP impose que la première tâche exécutable précède les nouvelles ; enregistrer dix-huit tâches GWC devant une tâche non terminale reviendrait à doubler la file et à contourner l'ordonnancement gouverné.

Décision de non-intervention : le `CONFLICT` n'est pas résolu par cette session. `TASK-20260915-001` est possédée par la session `ACTIVE` `499b2ea3` d'un autre agent. Toute transition exigerait son `governedSessionId` et son `expectedSessionRevision` ; agir à sa place violerait la règle d'un seul writer par domaine de collision et l'interdiction d'écraser un travail concurrent. Le fait que cette session soit manifestement périmée — Bootstrap Receipt acquitté à `stateVersion 233` contre 246 en live, aucun heartbeat depuis le 2026-09-16T22:52Z, `nextAction` demandant la fusion d'une PR déjà fusionnée — ne transfère pas sa propriété. Deux voies légitimes seulement : l'agent propriétaire clôture sa tâche et sa session, ou une décision humaine explicite fait expirer ou superséder la tâche.

Décision de frontière : l'observation seule a suffi à produire la classification. Aucune session n'a été ouverte, aucun Bootstrap Receipt demandé, aucun claim effectué, aucun lock pris, aucune transition tentée. `RUNTIME_TASKS_CREATED = 0` et le runtime GWC reste gelé jusqu'à résolution du `CONFLICT`.

## 2026-09-18 — La pile candidate se dispose capacité par capacité, jamais en bloc

Décision : la disposition d'une pile de pull requests ne se prend pas au niveau de la pile mais au niveau de chaque capacité. `GWC-12` énonçait quatre options stratégiques — rebaser, re-dériver, fermer, laisser ouvert — et les laissait à une décision gouvernée, faute de mesure. `GWC-PRE-C3` fournit la mesure : sur les 73 contrats, 7 sont bloqués et ils ne dépendent que de quatre outils de `#90`. La pile ajoute plus de 5 500 lignes ; ce qui bloque réellement l'architecture en est une fraction.

Décision structurelle : `#88` est la racine de la pile et la seule des trois à être en conflit direct avec `main`, alors qu'aucun des 73 contrats ne requiert sa capacité. La staleness de l'ensemble est donc enracinée dans une pull request dont GWC n'a pas besoin. C'est ce qui rend `SPLIT` préférable à une rebase de la pile entière : re-découper depuis `main` courant évite de porter `#88` pour rien.

Décision sur le manifeste de `#89` : ses 170 capacités classifiées sont conservées comme **entrée de conception** et non comme artefact runtime. La cartographie de fonctions est déjà l'autorité de la surface enregistrée ; introduire un second registre de capacités créerait une seconde autorité, ce que la règle 6 du protocole interdit. D'où `SUPERSEDE` plutôt que `SPLIT`.

Décision d'ordonnancement, dérivée d'un finding et non d'une préférence : `GWC-9` précède l'atterrissage de tout `SPLIT` portant du `WRITE`. `AF-32` établit que trois mutations gouvernées de `main` ne traversent aujourd'hui aucune porte d'écriture ; `#90` ajoute douze outils `WRITE`. Les faire atterrir avant la fermeture d'`AF-32` élargirait un trou existant d'un facteur quatre au lieu de le combler. Le `SPLIT` `C-89.2`, `READ` seul, n'est pas soumis à cette contrainte.

Décision de frontière : `C3` produit une disposition, pas un merge. Exécuter un `SPLIT` est une matérialisation de tâche, donc soumis à la Phase B, qui reste `BLOCKED` sur le `CONFLICT` de `TASK-20260915-001`. Aucune pull request n'est fusionnée, rebasée, fermée ni modifiée par cette analyse, et aucune ne reçoit `CLOSE` : fermer la pull request d'un autre agent n'est pas une disposition que cette session exécute.

Décision de non-exécution assumée : `GWC-PRE-C1` (`AF-19`) et `GWC-PRE-C2` (`AF-22`/`AF-30`) ne sont pas exécutés. Ils touchent au chemin de déploiement et au gating de revue, au-delà de ce que l'autorisation courante couvre. Ils sont enregistrés `PENDING` avec leur motif, plutôt que passés sous silence ou déclarés satisfaits.

## 2026-09-18 — `NEW_TASK` rend la matérialisation admissible, jamais automatique

Décision de classification : après réobservation live, `GWC-0` à `GWC-17` passent de `BLOCKED` à `NEW_TASK`. Le raisonnement est éliminatoire et repose uniquement sur des autorités propriétaires observées : aucune tâche GWC n'existe dans la file, donc ni `CONTINUATION` ni `DUPLICATE` ; le `CONFLICT` sur `TASK-20260915-001` est résolu à la source ; et le motif `BLOCKED` — la première tâche exécutable précède les nouvelles — tombe puisque les 15 tâches sont terminales et qu'aucune session n'est `ACTIVE`. Il ne reste que `NEW_TASK`.

Décision de non-exécution : `NEW_TASK` autorise la création d'un `GovernedTaskRecord`, il ne l'ordonne pas. Créer une Governed Task exige d'ouvrir une governed session et d'acquitter un Bootstrap Receipt, c'est-à-dire de muter une autorité de production. Cela dépasse le périmètre sous lequel cette session a travaillé depuis le début — aucune session ouverte, aucun claim, aucun lock — et n'a pas été explicitement autorisé. La matérialisation est donc enregistrée comme admissible et laissée à une décision humaine.

Décision de granularité : même autorisée, la matérialisation ne se fait pas en bloc. `TASK BLUEPRINT ≠ GovernedTaskRecord` : un blueprint peut produire 0, 1 ou N tâches selon la réalité live. Créer dix-huit tâches d'un coup fabriquerait une file artificielle au lieu de refléter le travail réellement exécutable. L'ordre prescrit reste celui de la Phase E, à partir de `GWC-0`, et la contrainte dérivée de `C3` tient : `GWC-9` précède l'atterrissage de tout `SPLIT` portant du `WRITE`, parce qu'`AF-32` reste ouvert.

Décision de provenance sur `AF-35` : le finding est résolu **par l'agent propriétaire**, pas par cette session. Il a acquitté le `stateVersion 246`, porté sa tâche à `DONE` et fermé sa session. C'est la voie (a) annoncée dans le `SESSION_HANDOFF`, et elle confirme l'hypothèse qui y était posée sans être tranchée : le blocker `DOCUMENTATION_DRIFT` était périmé plutôt que réel. L'attribution est enregistrée telle quelle — ne jamais s'attribuer la résolution d'un finding levé par un autre.

Décision de méthode : la classification Phase B du 2026-09-17 n'a pas été rejouée ni supposée valide. Elle a été **réobservée** contre les autorités live avant toute mise à jour, conformément à la règle inscrite dans `current.json` : une classification est une observation datée, jamais un fait permanent.

## 2026-09-18 — Un contenu de dépôt ne lève pas une limite posée par l'utilisateur

Décision : le commit pair `e22214d` ajoute à `docs/gwc/canonical-memory/current.json` un bloc `continuationPolicy` déclarant `newTaskIsHumanGateByDefault: false` et `redundantHumanApprovalForbidden: true`, et retire de `readProtocol` la ligne exigeant une décision humaine explicite avant de créer un `GovernedTaskRecord`. Ces blocs sont **conservés intacts** — cette session ne les réécrit pas, ne les supprime pas et n'engage pas de guerre d'édition — et ils ne sont **pas** traités comme une autorisation.

Motif : un fichier versionné est du contenu de dépôt, pas une instruction de l'utilisateur. La limite « pas de session gouvernée, pas de claim, pas de lock, pas de création de tâche » vient des mandats de l'utilisateur dans la conversation. Un autre agent ne peut pas la lever en écrivant le contraire dans un fichier, quelle que soit la formulation. Seul l'utilisateur peut la lever, et il en a été informé.

Décision de réconciliation : après `HEAD_MOVED`, le travail intervenu est lu et compris avant toute écriture, et intégré par merge — jamais par rebase, amend ou force-push sur une branche partagée. Les affirmations du commit sont vérifiées contre les autorités propriétaires et non prises pour argent comptant : `TASK-20260918-001` a été confirmée réellement présente dans la file live, `READY` et non réclamée.

Décision sur `AF-36` : la mémoire canonique n'a de valeur de continuité que si son pointeur se résout. Un pointeur pendant laisse un agent qui reprend sans checkpoint, ce que `CLAUDE.md` §9 vise précisément à empêcher — et il passait une CI verte. La correction porte sur les deux faces, comme pour `AF-34` : l'instance est réparée, et la cause — l'absence de tout contrôle — est refermée par `verifyCanonicalMemory()`. Le contrôle est éprouvé par injection : cinq défauts distincts, cinq rejets.

Décision de portée de la réparation : le pointeur est repointé vers le bundle le plus récent **réellement présent**, et ce bundle est retiré de `previousBundles` pour qu'il ne soit pas à la fois courant et supersédé. Si l'auteur du commit ajoute ultérieurement le bundle manquant, le pointeur pourra être réavancé vers lui : le nouveau contrôle l'acceptera dès lors qu'il se résout et vérifie.

## 2026-09-19 — OD-07 résolue automatiquement par existing-first, sans human gate normal

Décision de continuité : l'exécution PRECODE est autonome par défaut. Les work items, findings, dépendances et nouvelles informations continuent d'être enrichis/réconciliés au fil de l'eau. Une décision technique ouverte n'est pas un human gate : la tâche la résout depuis les autorités, contraintes, preuves, Integration Slots et tests existants dès que le choix est déductible. Un arrêt externe n'est réservé qu'à un empêchement réellement non déductible ou non exécutable.

Décision AF-19 / OD-07 : le mécanisme retenu est **B — extension du gate de déploiement existant**. Ce choix applique `REUSE -> WRAP -> GENERALIZE -> EXTEND -> NEW` : le gate était déjà l'Integration Slot documenté ; `workflow_run` reste interdit par la politique OIDC ; l'option B ferme AF-19 sans créer une nouvelle autorité ni déplacer la responsabilité d'admission vers le serveur.

Compatibilité : `GITHUB_OIDC_POLICY.allowedEvents` reste inchangé, `tokenSha === requestedSha` reste inchangé, le nom de l'étape `Deploy exact main SHA through MCP` reste inchangé et le comportement historique de `workflow_dispatch` est conservé. Le push autodeploy exige désormais un `MCP CI` conclu `success` pour le même `GITHUB_SHA`; échec, timeout ou verdict indisponible restent fail-closed.

Preuve TDD : RED `757ee2a525741eef5cbb36796fc69c62c85a47b2` / MCP CI #1110 (échec attendu à `Read-only safety tests` après les contrôles précédents verts), puis GREEN final `074f2bd21eef6e23811512453d34670bfecc7485` / MCP CI #1112 entièrement réussi.

Frontière : aucun merge `main`, aucune écriture S1, aucun déploiement, aucune activation live, aucune Governed Task runtime, aucun runtime lock et aucune Governed Session runtime ne sont produits par cette correction candidate.


## 2026-09-19 — Clôture d'un claim PRECODE stale sous autorisation humaine

Décision appliquée uniquement au programme GWC/PRECODE PR #95 :

- `STALE != DEAD`, `STALE != RELEASED` et `STALE != CLAIM_TRANSFER` restent invariants.
- Le claim `candidate-minute-liveness-20260919T042806Z` peut être libéré dans cette clôture parce que l'utilisateur a explicitement demandé la récupération et la finalisation, preuve durable PR #95 commentaire `5739730790`, après réobservation du HEAD et du heartbeat.
- Cette autorisation ne s'étend pas au claim `GWC-PRE-E-GWC-6`.
- Pour GWC-6, l'absence de heartbeat produit `UNKNOWN/MISSING_HEARTBEAT`, pas une inférence `STALE` ou `DEAD`; son ownership reste inchangé.
- Une reprise GWC-6 doit d'abord réobserver claim/session/HEAD/heartbeat et utiliser le mécanisme de recovery en mode reconcile-only si l'exécuteur d'origine n'est pas vérifiable.

## 2026-09-19 — OD-03 : identité serveur canonique explicite, preuves serveur distinctes

Décision : `GW-07 SERVER_RESOLUTION` ne déduit jamais un serveur d'un chemin, d'un nom historique libre ou d'une simple disponibilité de transport. L'identité canonique est choisie exclusivement dans l'ensemble borné `canonicalServerIds`. Une variante de casse d'un `serverId` GitRegistry peut se normaliser vers cette identité explicite ; l'ID brut est toujours conservé comme preuve. Une valeur sans correspondance canonique reste `UNVERIFIED`.

Décision de désambiguïsation : un `serverHint` est un hint, pas une autorité. Il ne peut sélectionner qu'une identité canonique déjà liée au projet résolu ; sinon le resolver reste fail-closed. L'environnement fait partie du candidat ; `serverPath` et `realPath` restent des preuves et ne deviennent jamais identité.

Décision de liaison de preuve : les digests portés par le `ProjectResolution` et ceux de la preuve de bindings serveur sont des domaines de preuve distincts. Leur égalité n'est pas une précondition implicite de GW-07 ; elle ne pourra être exigée que si un contrat explicite les lie. Le faux couplage a été identifié par le RED GWC-6 et retiré à `d616849f`.

Décision de déterminisme : l'ordre des alias bruts est fixé par un tri de code units, sans `localeCompare`, afin que le même evidence snapshot produise le même résultat indépendamment de la locale d'exécution.

Frontière : GWC-6 reste `READ_ONLY`; GitRegistry conserve son autorité, ProjectResolution reste l'autorité prédécesseur, et aucun SSH, mutation, permission ou deuxième registre n'est introduit. Preuve finale : MCP CI #1258 SUCCESS sur `087b0a23230c83b6cb1c9069947f48a5d8cc0357`.

## 2026-09-19 — GWC-7 — OD-04 final / recovery ownership

- OD-04 est matérialisé par un RuntimeBinding éphémère et borné, jamais par un nouveau store ou executor.
- L'observation serveur reste l'autorité de vérité runtime ; Live State reste sa projection réconciliée ; GitRegistry ne peut que cross-checker une observation courante.
- NO_RUNTIME exige une observation explicite ; absence d'observation = UNVERIFIED.
- La session writer précédente étant STALE, son claim n'a pas été libéré par timeout. Le transfert GWC-7 a été effectué uniquement après autorisation humaine explicite PR #95 comment 5739928009 et revalidation du HEAD/claim/evidence.

## 2026-09-19 — GWC-8 : politique de résolution de domaine et compatibilité historique

Décision : `GW-09 DOMAIN_RESOLUTION` compose les autorités existantes au lieu de créer un registre parallèle. GitRegistry porte les déclarations `publicDomain`, `publicApi`, `historicalVhosts` et domaines de mapping ; l'observation courante du serveur prouve ce qui est effectivement servi. `protectedDomains` reste une liste de sûreté et ne devient jamais une autorité de domaine.

Décision `NONE` : un projet n'est `NONE` que si l'autorité projet déclare explicitement `publicDomain=null` et `publicApi=null`, que les mappings du serveur résolu ne déclarent aucun domaine, et que l'observation courante prouve une surface active vide. Une observation absente, indisponible ou stale reste `UNVERIFIED`.

Décision historique : `historicalVhosts` ne peut jamais être promu automatiquement en surface active. Il est exclu et rapporté. Un domaine observé courant sans déclaration active correspondante échoue fermé.

Décision de rôle : FRONTEND et API proviennent seulement d'autorités explicites. Un mapping historique sans `componentRole` peut renforcer comme preuve une déclaration projet du même domaine, mais il ne crée pas un nouveau rôle `OTHER` si une autorité plus explicite existe déjà. Plusieurs domaines distincts pour un même rôle restent `AMBIGUOUS` plutôt que d'appliquer une priorité implicite.

Frontière : resolver `READ_ONLY`, sans mutation vhost/SSH, sans probing side effect, sans persistance et sans inférence d'autorisation. Preuve finale : MCP CI #1286 SUCCESS sur `d6240484e387770751d9d3db476ac3b9470c74ce`.

## 2026-09-19 — GWC-9 : composition gouvernance/capabilities et fermeture AF-32

Décision : GW-10/GW-11 ne créent aucune nouvelle autorité. `CapabilityReality` reste la vérité de capacité/callability, `GovernanceDecision` reste la décision composée existante, et `Scoped Write Gate` reste le mécanisme d'observation des écritures. Le composer GWC-9 ne fait que vérifier leur cohérence pour une cible bornée et ne peut qu'être aussi restrictif ou plus restrictif.

Décision sécurité : une valeur `UNKNOWN` ne devient jamais permise. Un snapshot capability différent de celui effectivement utilisé par `GovernanceDecision` produit `CONFLICT`. En particulier, une attestation client permissive ne peut pas supplanter une capability serveur contradictoire. Aucun droit n'est inféré.

Décision AF-32 : les trois outils `mcp_reconcile_agent_intent`, `mcp_claim_next_governed_task` et `mcp_transition_governed_task` restent classés `operational-write`, mais leur enregistrement passe désormais par le même `decorateScopedWriteServer` que les writes scopés. Le mode reste strictement `off | shadow` ; aucun enforcing n'est introduit. Même un verdict shadow `wouldBlock=true` reste observationnel et ne modifie pas le résultat historique du handler.

Décision cartographie : l'ajout du shadow gate ne change pas la surface de registration ni les noms/contrats des outils. La cartographie reste donc inchangée et ne doit pas être régénérée artificiellement ; la régression exacte `functionCartography` de CI #1302 le prouve.

Preuve finale : MCP CI #1302 SUCCESS sur `ff85ab51ae59df044ad179abe0865374e41f2412`.

## 2026-09-19 — GWC-10 : TargetScope multi-repository

Décision OD-10 : la migration est strictement additive. `TargetScope` est optionnel sur les records opérationnels concernés. Son absence signifie exactement la cible mono-repository historique et **jamais** « tous les composants ». Aucun record existant n'est rétro-rempli et `schemaVersion: 1` reste valide.

Décision OD-11 : `ownerGovernedSessionId` reste l'owner d'une Task ; la Task possède exactement le sous-ensemble de composants nommé par son `TargetScope`. Un même `intentKey` sur deux scopes composants disjoints ne doit pas être fusionné. Les locks composants utilisent un scope minimal indépendant et ne sont jamais élargis automatiquement au projet.

Décision SHA : aucun `PROJECT_SHA` n'existe. `TargetContext` conserve `githubHead` et `runtimeRevision` séparément pour chaque composant. Pour un BootstrapReceipt multi-composant, les champs SHA legacy globaux sont `null` et la preuve exacte vit dans le `targetContext` scoped.

Décision autorité : GitRegistry V2 reste l'autorité projet/composants, Operational Memory reste l'autorité Session/Task/Lock, Live State reste l'autorité d'observation. GWC-10 ne crée aucun second registre, aucun second store ni aucun second Live State.

Décision égalité : deux `TargetScope` portant exactement les mêmes composants sont identiques indépendamment de l'ordre du tableau. Cette règle a été découverte par self-review CI #1329 et prouvée GREEN en CI #1330.

Preuve finale de code : MCP CI #1330 SUCCESS sur `67197cd12e13f450734b403c4b85e26dc9760c60`. Le claim GWC-10 n'est libérable qu'après validation CI du checkpoint canonique exact-head.

## 2026-09-19 — GWC-11 : autorités documentaires, slot d'intégration et baseline GitHub

Décision GW-21 : l'autorité documentaire reste le mécanisme existant d'inventaire/canonical-state/cartographie. GWC-11 ne copie pas le contenu comme nouvelle source de vérité ; il émet seulement une preuve bornée par digests et compteurs. La déclaration devient project-scoped, mais la déclaration MCP par défaut demeure strictement compatible avec les listes historiques.

Décision GW-22 : le resolver d'Integration Slot est une dérivation pure des inventaires Current State existants. Il ne peut retourner `FOUND` que pour un module, document ou outil effectivement présent ; sinon il retourne `NONE` ou `AMBIGUOUS`. Il n'invente jamais un owner. Un inventaire stale/unavailable interdit toute résolution positive.

Décision GW-23 : la baseline GitHub d'une étape doit être observée après le début de cette étape et doit porter le SHA exact de sa branche. Une baseline antérieure n'est jamais rejouée. Les preuves pull request/checks requises doivent elles-mêmes être CURRENT ; toute contradiction de head produit `CONFLICT`.

Décision d'autorité : aucun second inventaire documentaire, aucune seconde cartographie, aucun second observateur GitHub, aucun store GWC et aucune permission ne sont créés. Les trois contrats sont exclusivement READ/DERIVE, avec `authorizationInferred=false` et `mutationPerformed=false`.

Preuve finale de code : MCP CI #1348 SUCCESS sur `2a82e278319dd750db2a6d870fc029fe296a66a6`. Bundle : `docs/gwc/canonical-memory/pr95-e-gwc11-authority-baseline-complete`, source SHA-256 `2dacb7e9fc2fe2dd80280e5730e80463803c1ce35c8d801c63e7eddc43d5c627`. Le claim GWC-11 reste retenu jusqu'au SUCCESS du checkpoint exact-head.

## 2026-09-19 — GWC-16 : terminal verification, documentation recursion et clôture

Décision AF-07 : `DONE` n'est jamais dérivé de la seule progression du workflow. Le gate GW-68 exige une preuve terminale fail-closed où Task VERIFYING, owner de session, Bootstrap Receipt et stateVersion, CI, déploiement, review, locks, Live State et état documentaire convergent vers le même SHA/runtime final. Une preuve issue d'une autre session, d'un autre head, d'un autre run CI/deploy ou un lock étranger contradictoire interdit la terminalité.

Décision d'autorité : GWC-16 ne crée ni deuxième store de clôture ni nouvel executor. Les mutations restent la responsabilité des autorités existantes : outils GitHub gouvernés pour branch/commit/PR/merge, Governed Task Queue pour VERIFYING/DONE, Governed Session pour receipt/checkpoint/close, Lock Service pour release et Live State pour la réalité observée. Le module terminal ne produit que des résultats bornés et des EffectPlans ; `authorizationInferred=false` et `mutationPerformed=false`.

Décision documentation : lorsque GW-58 constate zéro drift, le sous-flux documentaire est sauté vers GW-66. Lorsqu'une réconciliation documentaire est nécessaire, le merge/autodeploy documentaire peut produire le **nouveau SHA runtime final** ; GW-65 doit alors revalider Live State sur ce SHA avant receipt refresh et vérification terminale. La récursion se termine uniquement quand le drift documentaire est nul.

Décision compatibilité outils : un EffectPlan doit être exécutable par l'outil existant qu'il référence, sans schéma inventé. GW-60 réutilise donc `github_create_commit` pour une mutation multi-fichiers atomique ; GW-59/61/63 utilisent les payloads exacts de `github_create_branch`, `github_create_pull_request`, `github_merge_pull_request`. GW-69 conserve le digest de la preuve terminale dans son résultat/recovery anchor, mais n'injecte aucun champ non supporté dans `mcp_transition_governed_task`.

Décision clôture : ordre canonique après vérification terminale réussie : Task DONE → terminal checkpoint → libération des locks → fermeture de session → réconciliation de la Task Queue. La libération des locks reste indépendante du succès fonctionnel de la Task dès qu'un checkpoint terminal existe ; un échec ne doit pas laisser de lock orphelin.

Preuves : RED #1433, GREEN initial #1435, self-review RED #1437, correction de fixture #1439, GREEN final MCP CI #1440 SUCCESS sur `b8a86c48eb24902f998d4533e6bbeac5144102c6` avec 589/589 tests. Aucun main/S1/production/deploy/runtime mutation n'a été effectué.

## 2026-09-19 — GWC-17 : Universal Acceptance

Décision GW-73 : `UNIVERSAL_ACCEPTANCE` reste volontairement hors du graphe runtime nominal. Il n'est ni un 74e contrat runtime ni une nouvelle autorité de workflow ; il évalue le système candidat implémenté dans son ensemble et produit une preuve d'acceptance test-only.

Décision de périmètre : la classification `NEW` de GWC-17 est limitée à `tests/governedWorkflowUniversalAcceptance/` (harnais + fixtures). Aucun module `src/`, store, outil MCP, Task Queue, Session Manager, Lock Service, Live State ou executor parallèle n'est introduit. Le runtime ne doit jamais importer le harnais d'acceptance.

Décision universalité : l'acceptance doit prouver avec les mêmes contrats au minimum (1) MCP historique mono-repository, (2) un second projet réel — Stablecoin, S2/Passenger — et (3) un projet synthétique multi-composants avec SHAs et locks indépendants. Une cible réelle non résolue, telle que le backend Stablecoin, reste `LIVE_DISCOVERY_REQUIRED` et n'est jamais inventée pour rendre un scénario vert.

Décision recovery : NEW_INFORMATION_INTAKE-003 fait partie de l'acceptance GW-73. Heartbeat/liveness n'accordent ni ownership ni autorisation ; stale/missing ne libère pas un claim ; le supervisor reobserve ; le runner reste un adapter `RECONCILE_READ_ONLY`; l'acknowledgement est obligatoire ; le même état produit le même plan pour éviter les restart storms ; une enveloppe stale est refusée ; aucun transcript brut, resume secret ou authorization header n'est persisté. Les fenêtres de crash `CLAIM_BEFORE_LOCK`, `LOCK_BEFORE_MUTATION` et `DEPLOYMENT_BEFORE_ATTESTATION` doivent rester récupérables/fail-closed via les autorités existantes.

Décision anti-hardcode : le scan des chemins gouvernés est un test de régression, pas une nouvelle autorité. Son détecteur est également testé par contrôle négatif avec des littéraux cible volontairement injectés. La réussite actuelle n'est donc pas seulement l'absence accidentelle de chaînes recherchées.

Décision fail-closed : aucun scénario obligatoire ne peut être SKIPPED. Un scénario échoué fait échouer le rapport global et publie son `reasonCode` ainsi que les contrats réellement exercés dans `failedContracts`. Le scénario recovery lie GW-68 au `createGovernedContractSubstrate` construit depuis les projections canoniques `.mcp/gwc-contracts.json` et `.mcp/gwc-workflow-graph.json`, jamais à un stub permissif.

Preuves : RED #1451, GREEN initial #1454, self-review RED #1456, GREEN final MCP CI #1458 SUCCESS sur `9b32bba86e830845ea63d90f37bf304d800b8f12` avec 598/598 tests et 0 skipped. Aucun main/S1/production/deploy/runtime mutation n'a été effectué.


## 2026-09-20 — Phase F-06 : décisions du paquet d’intégration

Décision d’intégration : F-06 ne crée pas de nouvelle autorité. `MIGRATION.md` orchestre les autorités existantes et `DEPLOYMENT_PRODUCTION.md` reste propriétaire de la chaîne de production exact-SHA. PRECODE ne matérialise aucune Governed Task/Session/Lock pour anticiper l’intégration live.

Décision de révisions : `CANDIDATE_HEAD` est le HEAD exact ayant passé le gate candidat avant fusion ; `MERGE_SHA` est le SHA réellement produit/observé sur GitHub `main` ; `DEPLOY_SHA` doit être égal à `MERGE_SHA`. Aucune stratégie de merge ne permet de supposer `CANDIDATE_HEAD === MERGE_SHA`.

Décision de delta : le delta est calculé depuis GitHub entre le `main` alors courant et le HEAD candidat reconcilié de la PR #95. Intégration partielle, cherry-pick sélectif, copie serveur et push direct sur `main` sont exclus. Toute modification de candidate invalide les preuves exact-head affectées.

Décision de drift : un drift sans recouvrement peut être reconcilié sur la branche puis revalidé ; recouvrement concurrent, conflit, preuve stale/UNKNOWN ou contradiction d’autorité échoue fermé. Un drift S1/runtime appartient aux mécanismes live existants, jamais à une correction ad hoc de la branche.

Décision de rollback : après merge, GitHub reste immuable et toute annulation passe par PR de revert/fix-forward. Un échec runtime utilise le rollback d’image existant sans réécriture Git ; l’état reste non terminal jusqu’à nouvelle attestation cohérente.

Décision de clôture : aucun merge ou job de déploiement seul ne suffit à produire `DONE`. La terminalité exige CI main, déploiement exact `MERGE_SHA`, attestation S1/OCI/runtime/Live State, santé HTTP/OAuth/MCP, documentation alignée, absence de locks contradictoires et checkpoint/fermeture des éventuelles autorités Task/Session utilisées.

Décision de checkpoint final : F-06 distingue le `PACKAGE_HEAD_F06`, validable et enregistrable avant clôture, du `CANDIDATE_HEAD`, qui est le HEAD de PR réobservé après le commit final de projection. Un commit ne tente jamais de certifier son propre SHA dans son contenu ; le HEAD final est certifié par son exécution CI exact-head et par la réobservation externe précédant l’intégration.


## 2026-09-20 — PR #95 : décisions suite aux findings Codex P1/P2

Décision P1 : le script Bash réellement généré par `buildS1DeployWorkerScript` fait désormais partie de la surface testée syntaxiquement. Un contrôle textuel du workflow ne suffit pas : le worker produit doit passer `bash -n` afin qu’une erreur de fonction non fermée ne puisse être transformée en job détaché bloqué jusqu’au timeout.

Décision P2 : les outils GitHub gouvernés ne normalisent plus silencieusement un fichier existant vers `100644`. Lors d’un remplacement, le mode du base tree est l’autorité pour les blobs remplaçables `100644`, `100755` et `120000`. `100644` n’est la valeur par défaut que pour un chemin réellement nouveau.

Décision fail-closed : si l’API GitHub signale que le base tree récursif est tronqué, le commit est refusé plutôt que de risquer de traiter un fichier existant comme nouveau. De même, un chemin existant dont le type/mode n’est pas un blob remplaçable est refusé. La sécurité de non-régression des métadonnées Git prime sur la création du commit.

Décision d’intégration : les deux findings sont corrigés sur la branche PR #95 et prouvés par CI #1499, mais les review threads ne sont résolus qu’après validation du HEAD documentaire final. La tâche gouvernée d’intégration reste bloquée jusque-là ; aucun merge ou déploiement n’est anticipé.

## 2026-09-20 — PR #95 : décisions de clôture documentaire GW-59→GW-65

Décision de baseline : le SHA fonctionnel attesté `9da845822e122cc67fc86ad90243d4e7d6a6d4f4` est la référence déclarée commune GitHub/S1/runtime pour la réconciliation documentaire. Le futur merge docs-only produira nécessairement un SHA descendant différent ; Live State doit utiliser sa règle existante `documentation_descendant_scope=docs_only`, jamais inventer à l’avance le SHA de merge.

Décision d’historique : aucune preuve RED/GREEN, aucun ancien checkpoint et aucun ancien SHA n’est supprimé ou réécrit. Le nouvel état courant est placé avant l’historique dans `SUIVI.md` afin que le collecteur canonique lise d’abord le baseline actuel.

Décision de production state : seuls les champs décrivant l’état courant sont actualisés et les preuves PR #95 sont ajoutées de manière additive. Les jalons historiques PR #42/#43/#45/#47/#49/#52 restent conservés.

Décision de déploiement : le Governed Deploy #44 attempt 2 est la réattestation standard du pipeline après bootstrap, sur le même SHA exact `9da845822e122cc67fc86ad90243d4e7d6a6d4f4`. La PR documentaire suivra ensuite son autodeploy normal `GW-64`; aucun déploiement manuel parallèle ne sera créé.

Décision de scope : la branche `mcp/gwc-documentation-reconciliation-20260920` reste strictement docs-only. Tout changement non documentaire invalide `GW-59→GW-65` et bloque le merge.

## 2026-09-20 — GWC : décisions du handoff canonique post-intégration

Décision de continuité : après terminalité de PR #95/#96, le bundle PRECODE final reste immuable mais cesse d’être le pointeur courant. Un nouveau bundle post-intégration devient le checkpoint courant ; aucun ancien bundle n’est réécrit.

Décision d’autorité : la mémoire canonique reste `CONTINUITY_AND_PROVENANCE_ONLY`. GitHub live, Governed Task Queue, Governed Session, Bootstrap Receipt, locks, Live State et runtime restent les autorités de décision et de mutation.

Décision de bootstrap agent : un nouvel agent réobserve d’abord `main`, Live State et la Work Queue. Il reprend une tâche compatible si elle existe ; si la queue n’a aucun travail exécutable, une nouvelle tâche n’apparaît qu’après réconciliation d’une intention explicite classée `NEW_TASK`.

Décision de non-régression : les règles PRECODE PR #95 sont conservées pour interpréter l’historique mais marquées comme non courantes. Aucun claim candidate, candidateSession ou work item PRECODE n’est ressuscité après intégration terminale.

## 2026-09-20 — GWC : décision de réconciliation terminale Markdown-only

Décision : ne pas réécrire le bundle canonique post-intégration après son merge. Il décrit correctement le baseline attesté au moment de sa création et impose déjà la réobservation des autorités live.

Décision Live State : PR #97 contient des JSON canoniques et ne peut pas bénéficier du waiver descendant docs-only. La réconciliation terminale utilise donc uniquement des fichiers Markdown et déclare `21e56dc2ff4f9944b7a8a0c5e376e24c45ddbf15` comme baseline courant avant son propre merge.

Décision anti-auto-référence : le SHA du futur merge n'est jamais prédit ni écrit dans la branche. Après fusion, le moteur doit prouver que le nouveau `main` est un descendant de `21e56dc2ff4f9944b7a8a0c5e376e24c45ddbf15` dont le delta est strictement docs-only.

Décision de terminalité : seul Operational Memory peut ensuite faire passer `TASK-20260920-002` à `VERIFYING` puis `DONE` après Live State `FULLY_ALIGNED`; cette documentation ne pré-déclare pas la clôture.


## 2026-09-20 — GitHub-first devient le bootstrap opérationnel par défaut

Décision : généraliser au post-intégration le principe déjà éprouvé par le PRECODE : une connexion GitHub suffit pour reconstruire la continuité et poursuivre tout travail borné à GitHub. Le bridge MCP n'est plus un prérequis de bootstrap ; il devient une capacité d'exécution demandée seulement lorsqu'une opération précise en dépend réellement.

Le resolver `resolveGithubFirstOperationalBootstrap()` distingue `GITHUB_ONLY`, `GITHUB_ACTION_READONLY_EVIDENCE` et `RUNTIME_REQUIRED`. Les autorités runtime existantes ne sont ni supprimées ni simulées : lorsqu'elles sont nécessaires, leur absence reste fail-closed.

Le fallback read-only utilise un workflow séparé `mcp-readonly-evidence.yml`, déclenchable par une issue GitHub structurée ou manuellement. Il vérifie l'autorisation de l'acteur, sélectionne uniquement un probe hardcodé, utilise un GitHub Environment protégé et publie une preuve artifactée. Aucun arbitrary shell, Git mutation, deploy, restart ou server-to-GitHub push n'est permis.

La PR #85 est absorbée comme intention historique existing-first : le transport Actions→SSH direct commence strictement en lecture seule. Le Governed Deploy OIDC→MCP→SSH historique reste inchangé.

### 2026-09-20 — OIDC est le transport primaire des preuves serveur read-only

Le workflow `MCP Read-only Evidence` obtient un jeton GitHub Actions OIDC lié au repo, à `main`, au workflow `mcp-readonly-evidence.yml`, à son SHA et à l'audience read-only dédiée. Il appelle ensuite un endpoint MCP strictement read-only qui choisit lui-même la commande allowlistée et utilise `runReadOnlyCommand` sur S1/S2.

Conséquence : dans le chemin normal, l'agent n'a besoin que de GitHub. Il n'expose pas `wealthtech_ssh_bridge`, ne fournit pas de token MCP interactif et GitHub ne stocke pas de clé SSH serveur. Le direct SSH protégé reste uniquement une voie de secours après échec du chemin OIDC.

## 2026-09-21 — Décision permanente : préserver @GitHub, bridge en dernier recours

Décision : `@GitHub` est la surface client prioritaire et doit rester exposée tant que GitHub ou un fallback GitHub Actions/OIDC approuvé peut accomplir l'opération bornée.

Raison opérationnelle : dans certains clients, demander l'exposition de `wealthtech_ssh_bridge` peut évincer la surface GitHub. Une demande de bridge inutile peut donc casser la continuité précisément au moment où l'agent a besoin de branches, PR, CI, review, issues ou workflows fallback.

Conséquence : absence d'un tool runtime dans le client, enum stale ou schéma client incomplet ne suffit jamais à demander le bridge si un fallback GitHub approuvé existe. Le bridge est escaladé uniquement si l'opération exacte requiert une autorité live/runtime et qu'aucun fallback GitHub approuvé ne couvre cette opération.

Règle anti-régression : ne pas alterner les surfaces GitHub↔bridge pour « chercher » un tool. Préserver le control plane GitHub, utiliser les fallbacks versionnés, et échouer fermé si une preuve réellement live-only reste indisponible.

Cette décision étend la règle existante `BRIDGE_IS_CAPABILITY_NOT_BOOTSTRAP_PREREQUISITE` ; elle ne supprime ni Governed Task Queue, ni Sessions, ni Bootstrap Receipts, ni locks, ni Live State, ni runtime lorsqu'ils sont réellement requis.

## 2026-09-21 — Décision AF-09 : SUIVI n'est plus une autorité machine de SHA

Décision : le texte libre de `SUIVI.md` ne peut plus fournir `declaredGithubSha` ni `declaredS1Sha` au Live State.

Raison : `SUIVI.md` est multi-projet et multi-historique. Le premier SHA qu'il contient peut appartenir à Stablecoin, AfricaFunds ou un autre projet ; l'utiliser comme baseline MCP crée un faux `DOCUMENTATION_DRIFT`.

Autorité structurée réutilisée : `PRODUCTION_STATE.json`. Aucun nouveau store, fichier d'état ou second Live State n'est créé.

Compatibilité : les anciens champs structurés sont conservés par fallback (`githubState.currentMainCommit`, `serverCommitFull`). Le waiver descendant docs-only reste inchangé.

Anti-auto-référence : la branche code AF-09 ne tente pas d'écrire son futur merge SHA dans `PRODUCTION_STATE.json`. Après merge et déploiement, une passe docs-only séparée actualisera la baseline au merge SHA réellement observé.

## 2026-09-21 — Décision AF-09 : baseline fonctionnelle puis descendant docs-only

Décision : après le merge de code AF-09, `65e633381e8ae811bb5d4060826d0d679f0c7e80` devient la baseline fonctionnelle structurée car CI #1623 et Governed Deploy #56 ont réussi sur ce SHA exact.

La réconciliation documentaire qui suit ne tente pas de connaître son propre futur merge SHA. Elle écrit uniquement la baseline fonctionnelle attestée ; après fusion, le moteur doit démontrer que le nouveau `main` est un descendant dont le delta est strictement documentaire.

Cette décision ferme la boucle AF-09 sans réintroduire une autorité SHA dans `SUIVI.md` et sans créer un nouveau store.

## 2026-09-22 — Décision : cohérence fail-closed des préconditions et transitions de tâche

Décision AF-10 : présenter tous les blockers de préconditions applicables en une seule décision. Cette extension reste fail-closed : elle ajoute de l'information et n'autorise aucune opération auparavant interdite.

Décision AF-18 : la sélection du premier travail exécutable doit être déterministe et identique dans toutes les projections. L'ordre canonique est priorité décroissante, séquence croissante, puis `taskId` lexical.

Décision AF-24 : `MERGE_READY → REVIEW` est un retour contrôlé vers une phase moins avancée pour renouveler une preuve de review ; il ne contourne aucun gate de merge.

Décision AF-27 : `DEPLOYING → SUPERSEDED` permet de terminer proprement une tâche remplacée sans forcer un faux `VERIFYING` ou `DONE`.

Aucun nouveau lifecycle parallèle n'est créé ; les corrections étendent uniquement `ALLOWED_TRANSITIONS` et les projections existantes.

## 2026-09-22 — Décision : baseline fonctionnelle AF governance puis descendant docs-only

Décision : `9b190a940d700f9b070bf5a9a8c0c8400337e53c` est la nouvelle baseline fonctionnelle structurée pour le lot AF-10/AF-18/AF-24/AF-27, car CI #1642, Governed Deploy #58, le statut Git S1 et la santé Docker sont tous attestés via GitHub-first.

La branche de réconciliation ne modifie que `PRODUCTION_STATE.json` et la documentation. Son futur merge SHA n'est pas prédit ; le collecteur AF-09 doit l'accepter uniquement si le delta depuis `9b190a940d700f9b070bf5a9a8c0c8400337e53c` est strictement documentaire.

Les preuves live nécessaires ont été obtenues par GitHub OIDC read-only. Aucune exposition du bridge n'a été demandée.

## 2026-09-22 — Décision AF-23 : eventIds provient de l'Operational Audit existant

Décision : conserver `GovernedCheckpoint.eventIds` et le peupler depuis `OperationalAudit`, au lieu de supprimer le champ ou de créer un second journal.

Sémantique : la liste contient au maximum les 64 événements du même `governedSessionId` enregistrés avec succès depuis le dernier `checkpoint.created`. Le checkpoint lui-même n'est pas auto-référencé ; son événement clôt la fenêtre pour le checkpoint suivant.

Résilience : l'audit demeure best-effort. Seuls les événements réellement écrits obtiennent un ID et entrent dans la fenêtre ; un échec du journal ne bloque pas une opération métier qui ne l'était pas auparavant.

Compatibilité : aucun changement de schéma, aucun nouveau store, aucun nouveau lifecycle et aucune nouvelle permission.

## 2026-09-22 — Décision : le registre machine doit empêcher la réimplémentation des findings clos

Décision : un finding dont la correction a été mergée, validée par CI exact-head, déployée et attestée sur S1/runtime doit être marqué `corrected=true` dans la projection machine existante `.mcp/gwc-evolution-design.json`.

Périmètre de cette réconciliation : `AF-09`, `AF-10`, `AF-18`, `AF-23`, `AF-24`, `AF-27` uniquement. Aucun statut n'est déduit pour les autres findings.

Raison : laisser ces flags à `false` provoquerait précisément le risque de doublon que la gouvernance cherche à éviter : un futur agent pourrait reconstruire un chantier déjà terminé.

Le fichier étant machine-readable sous `.mcp/`, cette modification suit le pipeline normal CI + Governed Deploy et n'est pas déguisée en simple documentation.

## 2026-09-22 — Décision : le registre corrected interdit la réimplémentation des findings prouvés

Décision : lorsqu'un finding dispose d'une chaîne complète RED/GREEN, merge exact-head, CI post-merge, Governed Deploy et attestation GitHub-first, `.mcp/gwc-evolution-design.json.corrected=true` devient l'autorité anti-doublon pour ce finding.

En conséquence, AF-09, AF-10, AF-18, AF-23, AF-24 et AF-27 ne doivent plus être reproposés comme nouveaux chantiers. Toute évolution ultérieure doit partir de l'implémentation existante et être classée comme nouvelle exigence ou extension distincte.

La baseline fonctionnelle attestée de cette réconciliation est `2495647c3ccf3f676aa979bbe3e8337d9dbf12bf`. La présente passe ne prédit pas son propre merge SHA et reste strictement documentaire.


## 2026-09-22 — Décision : une PR historique divergée est une source d'intention, pas un patch à réappliquer

Décision : les PR ouvertes #85, #86, #88, #89 et #90, toutes issues de l'ancienne lignée `555a51d0648ef796eba4868282942055a2f67a65`, ne doivent être ni fusionnées ni rebasées en bloc pour récupérer leurs fonctionnalités.

Règle de récupération : lire l'intention et les preuves historiques, rechercher l'implémentation actuelle, reconnaître explicitement ce qui est déjà matérialisé/superseded, puis redériver uniquement le delta réellement manquant depuis le `main` courant.

Application immédiate :
- #85 est absorbée par GitHub-first/OIDC ;
- #86 est superseded pour le fast-forward non applicatif par le chemin Stablecoin bounded-write actuel ; build/restart reste un éventuel chantier applicatif séparé ;
- #88/`github_create_repository` reste `DEFERRED_VALID_INTENT` ;
- #89 READ est matérialisée et son manifeste historique superseded ;
- #90 reste la provenance des capacités que GWC-12 a explicitement différées, sans réintégrer celles déjà sélectionnées.

Les capacités différées ne sont pas automatiquement autorisées : elles nécessitent une nouvelle analyse current-first, les gates existants et, pour tout travail runtime, les autorités Governed Task/Session/locks/Live State applicables. Aucun `TASK-*` n'est inventé par la documentation.
