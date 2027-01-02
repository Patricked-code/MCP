# SUIVI.md

## 2027-01-01 — AILM-01 : S1 ne conserve qu'une nuit de sauvegardes Plesk

- Audit réel à 20:14 UTC : 222 archives candidates sur S1, toutes du 1er janvier, contre 1 554 la veille (depuis le 25/12). S2 garde les siennes depuis le 06/10. Rotation Plesk probable, non vérifiée ; aucune suppression par AILM.
- `backupStore` ajoute `distinctDays` par catégorie, pour que ce cas soit visible : déployé par #702 (`bb9699ec`), 1 jour observé sur S1 et 21 sur S2.
- `backupSchedule` lit la programmation Plesk, sans la modifier : déployé par #709 (`9a7e0055`). Cause établie : S1 ne garde qu'une sauvegarde complète, S2 en garde deux.
- Patrimoine privé rapproché du code : [couverture besoin par besoin](docs/projects/WT-PROJECT-MCP-001/chantiers/PLESK-FREEBOX-BACKUP-20261120-01/subchantiers/WT-MCP-AILM-20261127-01/WT-MCP-AILM-20261127-01__CARTOGRAPHY.md).
- `dataStores` liste les volumes et moteurs de bases par projet : déployé par #727 (`3038ef3a`), observé sur S1 et S2. Il ne dit pas encore ce qui est sauvegardé.
- `candidateArchivesByMonth` sépare les archives par mois : déployé par #728 (`836b7fd2`), observé sur S1 et S2.
- `lastRun` donne l'issue du dernier passage des sauvegardes automatiques de S2 : déployé par #729 (`e0658f29`), observé.
- Robot documentaire G1 : ses corrections périmées n'étaient jamais fermées et bloquaient les suivantes (#681, #724). Corrigé par #730 (`c8eb84aa`) : le robot a fermé #724 puis fusionné #732 seul. Autonomie AILM étendue par le propriétaire : D11.
- `backupCoverage` relie chaque volume et base au mécanisme qui le nomme, « inconnu » par défaut : déployé par #733 (`80832909`), observé sur S1 et S2.
- `containerLogs` mesure les journaux des conteneurs et signale ceux sans limite : déployé par #735 (`712a306b`), observé sur S1 et S2.
- `copyReceipts` compte les reçus écrits par les sauvegardes automatiques de S2 : déployé par #738 (`20050915`), observé.
- `deletedFiles` mesure les fichiers supprimés encore ouverts : déployé par #745 (`2435564d`), observé sur S1 et S2.
- `hostLogs` mesure les journaux hors conteneurs, par famille : candidat, éprouvé en environnement isolé, non déployé.
- Conservation de S1 qualifiée : deux sauvegardes complètes tiennent dans l'espace libre ; décision du propriétaire, réglage inchangé.
- **NEXT_ACTION** : contrôler les passages automatiques de S2 du 02/01/2027 ; capacité Freebox et scripts candidats attendent leur configuration privée.

## 2027-01-01 — OSINT : sous-chantier URHKD inscrit (#529)

- Méthode de découverte historique rattachée au chantier OSINT, 14 domaines rapprochés de l'existant. Aucune tâche runtime créée.
- Écart du dictionnaire introduit par #677 trouvé et corrigé. **NEXT_ACTION** : [SUIVI URHKD](docs/projects/WT-PROJECT-MCP-001/chantiers/WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01/subchantiers/WT-MCP-URHKD-20261231-01/WT-MCP-URHKD-20261231-01__SUIVI.md).

## 2026-12-31 — AILM-05 : arguments typés et relecture du catalogue de scripts (déployé le 01/01/2027 par #683)

- Les valeurs d'arguments sont contrôlées contre le type déclaré ; un catalogue relu obéit aux mêmes règles que sa construction. Aucune exécution, module non raccordé.
- `main` `5d2ebf37`, déployé et sain. `TASK-20261127-002` est BLOCKED : aucun script candidat n'est configuré sur S1.

## 2026-12-31 — AILM-01 : inventaire des sauvegardes Plesk (déployé par #669)

- Observé en direct : `list_backups_s1` et `list_backups_s2` mélangent sauvegardes, journaux et fichiers de dépendances, s'arrêtent à 200 lignes et ignorent les archives `.tzst`. Ils ne prouvent ni la présence ni l'absence de sauvegardes de sites.
- `backupStore` sépare les archives candidates, reconnues à leur nom, les bases internes de Plesk et les squelettes vides. Lecture seule ; la restauration reste non vérifiée.
- Les volumes Docker sont déjà mesurés par `dockerStorage` : aucun sur S1, 6 sur S2 (4,83 Go).
- `main` `ebbb28b8`, déployé et sain. Audit réel à 06:38 UTC : archives candidates du 31/12 vers 01:15 UTC sur S1 (3,34 Go) et S2 (21,52 Go). Ni l'intégrité, ni la couverture par site, ni la restauration ne sont prouvées.
- `TASK-20261127-001` est BLOCKED : il ne manque que la capacité Freebox, faute de configuration privée.

## 2026-12-31 — AILM : #657 et #663 déployées et vérifiées

- `main` `8d95004`, déploiement gouverné réussi. Inventaire Docker `OBSERVED` sur S1 et S2 ; S1 à 68 %, 25,4 Go libres. Le déploiement suivant n'a pris que 90 Ko.
- Rejoin trouve `WT-MCP-AILM-20261127-01`. La session MCP de Claude Code se rétablit seule après un redémarrage.
- #663 (D09), `main` `c9574da8` : le Governed Deploy enregistre l'identité des images active et précédente, et s'arrête sous 2 Gio ou 50 000 inodes libres. Aucune suppression.
- `TASK-20261127-001` reste en cours : la capacité Freebox n'est pas observée. Aucun lot AILM certifié.
- Premier déploiement avec ces contrôles : `b7780c15`, réussi à 05:13 UTC, 25 Go libres. Un refus et un retour arrière réels ne sont pas observés.

## 2026-12-30 — AILM : identité propre, inventaire Docker réparé (déployé le 31/12 par #657)

- Sous-chantier `WT-MCP-AILM-20261127-01`, parent `PLESK-FREEBOX-BACKUP-20261120-01`, issue #492. Dossier de reprise : [SUIVI AILM](docs/projects/WT-PROJECT-MCP-001/chantiers/PLESK-FREEBOX-BACKUP-20261120-01/subchantiers/WT-MCP-AILM-20261127-01/WT-MCP-AILM-20261127-01__SUIVI.md).
- Observé en direct à 21:15 UTC : S1 à 93 % d'octets (5,96 Go libres), S2 à 83 %. Inventaire Docker `INVENTORY_UNVERIFIED` sur les deux hôtes.
- 22:43 UTC : 5,85 Go libres. Cause de croissance trouvée : chaque déploiement recréait `node_modules` ; corrigé dans le `Dockerfile`, non déployé.
- Correctif : une image téléchargée par empreinte n'invalide plus l'inventaire ; cause précise dans `detail` ; limite à 200 ko ; mesure du stockage Docker par hôte. Lecture seule, aucune suppression.
- Session MCP perdue après un déploiement : `404` au lieu de `400`, pour permettre la reconnexion automatique (candidat, non déployé).
- `TASK-20261127-001` en cours. Aucun lot AILM certifié.
- **NEXT_ACTION** : revue et fusion approuvées par le propriétaire, déploiement gouverné, puis audit AILM en direct pour confirmer la cause sur S1 et S2.

## 2026-12-25 — GGCC GitHub complet + Git Sync/Branch + doc drift résolu (PRs #574–#592)

Session continue, profil `EXTERNAL_GOVERNED_RECOVERY`. **22 PRs fusionnées** cette session (#574–#592).

### PRs fusionnées (lot 3)
- **PR #591** (`22664b2`) — Git Sync (fetch_compare, fast_forward, remote_verify) + Branch/Commit (branch_list, stash_list, tag_list, commit_detail, merge_base). 8 outils.
- **PR #592** (`7009ff5`) — 9 outils GitHub read-only : workflow_run_detail, job_logs, branch_protection, repository_topics, issues, issue_detail, ruleset_detail, release_detail, organization_state. 137 primitives provisioning. Fix provisioning 8 outils git manquants après merge #591.

### PRs fusionnées (lot 2)
- **PR #587** (`9769e86`) — SUIVI.md update
- **PR #588** (`dc6288d`) — Git READ capability layer (5 outils) + OAuth attempt correlation
- **PR #589** (`d00879c`) — Cockpit Infrastructure & Capacity (AILM-01) + Programme explorer + OAuth correlation panel
- **PR #590** (`0ef3ae3`) — K-03/K-04/K-05/K-06 : Tool Inspector, PR & CI, Project Reality, Deployments + AILM-03 + H-02

### PRs fusionnées (lot 1)
- **PR #574** (`f1d3005`) — Doc drift fix manuel (PRODUCTION_STATE.json)
- **PR #575** (`b260bf7`) — Fix durable `closeStaleG1Corrections()`
- **PR #577** (`20944b6`) — Super Admin Cockpit shell (TB-W4-K-01)
- **PR #579** (`47de5c1`) — Réconciliation documentaire post-cockpit
- **PR #580** (`9fb390c`) — Cockpit explorers (K-02) + IAM-19
- **PR #581** (`dce3744`) — GGCC Capability Groups
- **PR #582** (`7b377b4`) — Trace Evidence Inventory
- **PR #583** (`1d78d14`) — PR Write Extensions (request_reviewers + update_pr_metadata)
- **PR #584** (`96052f8`) — Governed Private Repository Creation
- **PR #585** (`3ceef48`) — Versioned Script Catalog
- **PR #586** (`de18838`) — IAM cockpit, GGCC 100% catégorisation, env/vars/secrets tools

### État global
- **208 outils** enregistrés, **137 primitives** provisioning, **18 groupes GGCC**
- **Cockpit Super Admin** complet : 15+ sections (Alignement, KPI, Programme, Sessions, Tasks, Locks, GGCC, Tool Inspector, IAM & OAuth, Infrastructure, PR & CI, Project Reality, Deployments, Tracing, Clients)
- **Documentation drift** résolu durablement (PR #574 fix + PR #575 auto-close stale PRs)
- **2387 tests**, 0 régressions, 0 drift

**Bridge MCP** : nécessite ré-authentification. Travaux GitHub-only continuent.

**NEXT_ACTION** : compléter webhooks GGCC, sync S1 dès bridge disponible, blueprints runtime-dépendants (F-04, OAUTH-WRITE-SCOPE-01).

## 2026-12-24 — Cockpit IAM, GGCC 100% catégorisation, outils env/vars/secrets (PR #586)

PR #586 fusionnée (`de18838`). Ajouts :
- **Cockpit IAM & OAuth** : panel complet (capability state, credentials, identity resolution, OAuth health), badges honnêtes, XSS-safe, 6 tests
- **GGCC Coverage Tools** : `mcp_ggcc_get_group_coverage` et `mcp_ggcc_get_full_coverage`, 6 tests
- **GitHub env/vars/secrets** : 5 nouveaux outils read-only (noms uniquement, jamais de valeurs)
- **100% catégorisation** : 184 outils classés dans 16 groupes (mcp.governance 41, infrastructure.s1 48, infrastructure.s2 31, mcp.lifecycle 18, github 43, iam 3), 0 non-catégorisés
- **Cockpit enrichi** : KPI GGCC (groupes, outils, badge 100% CATEGORIZED), fallback local, IAM data wirée
- 2308 tests, 0 régressions, CI verte

PRs précédentes fusionnées cette session : #574 (doc drift manual fix), #575 (closeStaleG1Corrections), #577 (cockpit shell), #579 (doc reconciliation), #580 (cockpit explorers + IAM-19), #581 (GGCC groups), #582 (trace evidence), #583 (PR write extensions), #584 (governed repo creation), #585 (script catalog)

**NEXT_ACTION** : continuer blueprints runtime-dépendants (A3-02 OAuth correlation, F-04 domain provisioning, AILM-01 inventory) dès bridge MCP ré-authentifié. Travaux GitHub-only terminés.

## 2026-12-16 — Durcissement de la connexion OAuth (#207)

Le formulaire de connexion conserve la destination locale après résolution par le navigateur. Les deux redirections utilisent un préfixe fixé par le serveur. La connexion C26 utilise un cookie chiffré et authentifié, limité à `/oauth` et à HTTPS. Le chargement du formulaire de connexion et la vérification des identifiants disposent chacun d’un budget de requêtes par pair réseau, comme la découverte OAuth, le consentement, l’échange de jetons et la déconnexion. La [PR OAuth #207](https://github.com/Patricked-code/MCP/pull/207) et le [journal de continuité #430](https://github.com/Patricked-code/MCP/pull/430#issuecomment-7783349864) portent la validation et la reprise.

## 2026-12-02 — Lot CAT groupe (#235)

Candidat GitHub-only, base aa1985aed1a27d9b136afc90c57e5e4b51d4b95b : huit projections read-only nouvelles, trois outils natifs conserves. Reutilise GD-U, catalogue runtime, Capability Reality, attestation client et Live State ; pas de claim ni execution cible. CI et cartographie runtime a verifier au SHA exact, puis fusion/deploy si admis. Bloc CAT non terminal : invocation, permissions effectives, dependances et refresh du client restent a qualifier.

## 2026-12-02 — Extension du catalogue natif MCP (#504)

- Rattachement au programme #235, parcours `EXTERNAL_GOVERNED_RECOVERY` / `GITHUB_ONLY`, continuité #502. Ajout candidat de `mcp_get_capability_catalogue`, `mcp_get_capability_contract` et `mcp_get_tool_schema` par le registre natif. Aucun claim runtime ni seconde autorité.
- CI de la branche du commit `233866fe85b1595dfe0f1cc0e70d6413bb703152` : [run 46801722792](https://github.com/Patricked-code/MCP/actions/runs/46801722792), 1738 tests réussis, zéro échec ; cartographie conforme au générateur. Ces preuves portent sur le candidat précédent, pas sur le nouveau HEAD documentaire ni sur un déploiement.
- **NEXT_ACTION** : vérifier la CI du HEAD de la PR #504 et résoudre les remarques réelles, fusion protégée si admise, Governed Deploy puis attestation serveur/client des trois outils. Pas de DONE anticipé.


## 2026-12-02 — Rapprochement des bibliothèques de capacités (programme #235)

- Source de besoins commune `MCP-EXT-CATALOGUE-20261202-02` : [index versionné des 1087 identifiants](docs/governance/mcp-capability-requirements-index-20261202.json). Comparaison informatique : les 967 noms candidats de la matrice initiale sont exactement ceux de la consolidation ; 120 autres noms natifs à préserver, 61 groupes et 974 occurrences sources. Les identifiants MCP-CAP/MCP-NATIVE existants sont conservés.
- Les cinq fichiers sources, dont les deux originaux, sont conservés et relus octet pour octet dans le dossier documentaire WealthtechDrive du projet WT-PROJECT-MCP-001. L'index public ne contient que les identifiants, familles et empreintes de provenance ; aucun secret, état d'autorité, Task, claim, lock ou permission n'est créé. Live State V1700 observé FULLY_ALIGNED, 164 outils enregistrés ; les preuves précédentes #502/#504 sont conservées.
- **NEXT_ACTION** : rapprocher chaque lot des implémentations et des chantiers propriétaires avec les autorités Program Backlog V2, PR et checkpoints #235 ; réutiliser avant de créer, déclarer le périmètre indépendant avant écriture, certifier les effets et l'exposition client. Ne pas traiter les 1087 noms comme 1087 nouveaux endpoints ni présumer d'un ACK d'une autre conversation.

## 2026-11-21 — Mission de résolution des registres : ancrage global et reprise sans perte (#430)

- **Projet** : `WT-PROJECT-MCP-001` ; **mission** : `WT-MCP-REGISTRY-RESOLUTION-20261121-01` ; **enfant** : `WT-MCP-AUTONOMY-24X7-20261121-01`, sans second moteur de mémoire, GitRegistry ou Governed Task Queue.
- **Chemin de reprise obligatoire** : [continuité canonique](docs/projects/WT-PROJECT-MCP-001/chantiers/WT-MCP-REGISTRY-RESOLUTION-20261121-01/WT-MCP-REGISTRY-RESOLUTION-20261121-01__CONTINUITY.md) (section **ANCRAGE NON RÉÉCRIVABLE — avant la parenthèse G1/E2**), [plan RG-001…RG-056](docs/projects/WT-PROJECT-MCP-001/chantiers/WT-MCP-REGISTRY-RESOLUTION-20261121-01/WT-MCP-REGISTRY-RESOLUTION-20261121-01__IMPLEMENTATION_PLAN.md), [audit de couverture](docs/projects/WT-PROJECT-MCP-001/chantiers/WT-MCP-REGISTRY-RESOLUTION-20261121-01/WT-MCP-REGISTRY-RESOLUTION-20261121-01__COVERAGE_AUDIT.md). Rattacher toute nouvelle intention aux 56 opérations existantes avant de créer une autre tâche.
- **Périmètre parent conservé** : rapprochement des projets/dépôts, GitRegistry, observations CUG, GRT, P2, dépendances, cockpit multi-projets et GitHub Insights. Le worker UAES est un sous-chantier futur, non attesté opérationnel.
- **Parenthèse G1/E2 distincte** : #434 et #439 fusionnées (SHA `58e9a897…` puis `41a9239a…`) ; la branche #430 propose la reprise G1 après déploiement sur 16 tentatives dans 180 s, sans promotion de `UNVERIFIED`. CI/révision, revue et déploiement final doivent être réobservés ; ne pas annoncer `FULLY_ALIGNED` sur un état ancien.
- **E2 issue #359** : journal historique append-only d'admissions/reprises, POST serveur refusé HTTP 403. La récupération canonique `MCP-PILOT-E2-01-CONT-20261030-ROOT-01` est possible en lecture seule mais `PARTIAL` (`LEGACY_CHECKPOINT_REQUIRES_MANIFEST`). Aucun reçu d'admission nouveau n'est attesté. Une éventuelle migration vers le journal opérationnel existant exige équivalence et readback vérifiés.
- **NEXT_ACTION** : fermer la correction G1 via CI/revue/merge/Deploy/Live State réels, traiter le journal E2 selon son autorité puis **reprendre la mission à l'ancrage pré-parenthèse**, sans mélanger les autres PR. [décisions locales](docs/projects/WT-PROJECT-MCP-001/chantiers/WT-MCP-REGISTRY-RESOLUTION-20261121-01/WT-MCP-REGISTRY-RESOLUTION-20261121-01__DECISIONS.md)


## 2026-11-20 — CUG, B1 attesté et vérification opérateur B2

- **B1 en service sur S1** : [déploiement MCP #206](https://github.com/Patricked-code/MCP/actions/runs/44663633992) sur `ea4d043592df22b9530d0850535815d6091b8dec`. La [preuve opérateur dans #407](https://github.com/Patricked-code/MCP/pull/407) confirme la projection privée du reçu UAES réel et l'arbre Git propre.
- **B2, tranche opérateur** : un dépôt explicitement borné par installation, propriétaire et ID stable. Réutilise le collecteur et le stockage de A sans changer le webhook ni le consommateur B1. La collecte automatique hors UAES reste à traiter et aucun rapprochement n'est un rattachement.
- **NEXT_ACTION** : CI, revue et déploiement sur le SHA exact, puis vérifier un deuxième dépôt CUG par la commande du runbook. Ne pas extrapoler ce résultat à l'ensemble de l'organisation, à S1/S2 ou à la création via GRT.

## 2026-11-20 — CUG, recette du cockpit de preuves GRT/GRGS (#423)

- **Continuité** : `WT-MCP-CUG-GRT-20261114-01`. Le [cockpit finement raccordé](docs/governance/cug-grt-capsule.md#recette-du-cockpit-cuggrtgrgs) lit la capsule depuis une admission CUG prouvée. Le dossier central, l’existence du dépôt, le checkpoint local, le reçu et la classification sont des preuves séparées.
- **Preuves de ce lot** : RED avant ajout du cockpit, puis GREEN sur des comptes et sources GitHub simulés, avec refus d’une autre admission et sans création. La CI, la fusion et Governed Deploy restent des preuves distinctes de la recette réelle.
- **NEXT_ACTION** : vérifier le SHA chargé et lire un dossier déjà autorisé depuis le client OAuth CUG prévu, sans soumission. Une entrée CUG qui répond 404 n’atteste ni admission ni preuve GRGS en production.

## 2026-11-20 — Catalogue d’admission et connexions clientes (#425)

- Le [catalogue CUG/GRT](https://mcp.wealthtechinnovations.com/guide/cug-grt) et la console utilisent une projection commune. Le parcours historique ChatGPT OAuth/PKCE est retrouvé, ainsi que le Bearer, les autres clients et les admissions de travail. Les URL existantes de #426 sont conservées.
- RED/GREEN couvre la visibilité des fiches et leurs barrières. Aucun résultat de fixture ne constitue une admission S1 réelle.
- NEXT_ACTION : après CI et déploiement autorisés, vérifier une connexion ChatGPT depuis un client réel, puis une admission CUG sur un dossier autorisé séparé.

## 2026-11-20 — CUG, clôture A et candidat B1 (WT-MCP-CUG-GRT-20261114-01)

- **A validé sur UAES** — collecteur #404 exécuté sur S1, webhook #403 signé, livraison réelle `202`, rejeu `204` avec reçu unique confirmé. Les preuves et la séparation avec la création GRT sont dans le [runbook CUG](docs/governance/cug-webhook-receiver.md#reprise-wt-mcp-cug-grt-20261114-01--b1-consommateur-automatique-uaes).
- **B1 candidat** — raccord automatique opt-in sur l’installation pilote. Journal existant en lecture seule, publication locale privée reprise par identifiant, aucun effet GitRegistry, Plesk ni GRT. Pas d’activation ni de déploiement dans ce changement.
- **NEXT_ACTION** — CI et revue sur le SHA exact du candidat, puis mise en service gouvernée du consommateur UAES et vérification d’une projection unique. L’élargissement B2, le rapprochement C et le pilote GRT D restent distincts.

## 2026-11-16 — Réconciliation documentaire G1 après déploiement (#406)

- **Raccord** : [PR #406](https://github.com/Patricked-code/MCP/pull/406), basée sur `540a8f0a3b5b15483abb17438e3e74cdb35bcf45`. Après attestation du Governed Deploy, l'observation Live State du même run alimente GW‑60/GW‑61. En cas de dérive documentaire seule et de preuve fraîche, le job peut préparer un commit limité à `PRODUCTION_STATE.json` et ouvrir une PR brouillon, sans fusion. Le suivi de déploiement et le résultat documentaire sont distincts.
- **À distinguer** : [#405](https://github.com/Patricked-code/MCP/pull/405) corrige le snapshot après #404. Elle n'active pas le raccord G1 et ne doit pas être dupliquée. Pas de preuve d'exécution réelle de #406 ni de configuration de son identité d'écriture à ce stade.
- **NEXT_ACTION** : CI et revue du HEAD exact, puis intégration autorisée et vérification sur un déploiement attesté avec l'identité GitHub App bornée. L'acceptation exige une seule PR documentaire ou une reprise explicite d'une PR existante, aucun effet si les preuves divergent, puis une observation sans drift après intégration du correctif.

## 2026-11-14 — Collecteur d'inventaire CUG, pilote UAES (#404)

- **Périmètre** : la [PR #404](https://github.com/Patricked-code/MCP/pull/404) ajoute une commande opérateur indépendante du webhook. Elle vérifie l'appartenance du dépôt UAES à l'installation CUG, conserve un instantané local privé et propose un rapprochement en lecture avec le GitRegistry existant. Les autres GitHub Apps restent non vérifiées.
- **Preuves** : collecteur testé avec des réponses GitHub simulées et [CI de la base de revue](https://github.com/Patricked-code/MCP/actions/runs/43575805313) verte sur `6dfa572b0542ab7837680ba72245a8adb322774f`. Le [déploiement attesté de #403](https://github.com/Patricked-code/MCP/actions/runs/43575654205) concerne le récepteur, pas le collecteur. Ni exécution réelle du collecteur, ni livraison GitHub pilote attestées.
- **NEXT_ACTION** : vérifier la CI et les fils de revue du HEAD exact de #404. Une fois le collecteur déployé, exécuter le [pilote opérateur](docs/governance/cug-webhook-receiver.md#collecteur-pilote-opérateur--aucune-activation-automatique) avec l'installation et la clé CUG attestées. Aucun rattachement S1/S2 ni droit de provisioning n'est déduit du rapprochement.

## 2026-11-14 — Webhook CUG, registre d'entrée extensible (#403)

- **Suite du mandat** : réutilise [la même PR #403](https://github.com/Patricked-code/MCP/pull/403) après CI du premier lot. Reçus v1 compatibles, observations v2 typées et suggestion d'inventaire sans effet. Les métadonnées du pilote sont signalées non vérifiées par API.
- **NEXT_ACTION** : valider la CI du nouvel exact HEAD et la revue, puis attester la réception sur S1 avant de raccorder le collecteur et son candidat GitRegistry. Aucune décision de provisioning ne dérive du webhook seul.

## 2026-11-14 — Webhook CUG, premier lot de réception

- **Origine** : mandat propriétaire pour la collecte GitHub, distinct de l'admission CUG/GRT [#401](https://github.com/Patricked-code/MCP/pull/401). Préflight MCP lecture seule à 08:40 Paris : GitHub, S1 et runtime alignés sur `9e6223f51d320c7bf80a15a7229174db8c655011`. Ce constat est historique et ne vaut pas attestation de ce lot.
- **Périmètre** : route et journal local opt-in, ciblés sur l'identifiant UAES et une installation CUG à vérifier. Pas de collecteur, de claim runtime, de changement S1 ou de réglage de l'app. [Runbook et preuves attendues](docs/governance/cug-webhook-receiver.md).
- **NEXT_ACTION** : vérifier la CI et la revue sur le HEAD exact, puis faire attester un Governed Deploy autorisé avant de configurer une livraison GitHub réelle.

## 2026-11-14 — CUG/GRT : questionnaire et reprise centrale (#401)

- **Continuité** `WT-MCP-CUG-GRT-20261114-01`. Le compte vérifié ouvre le questionnaire CASE 1. Les consentements de publication et de création sont distincts. La soumission et la reprise centrale sont bornées à une cible configurée, sans toucher à `/gouvern`.
- **NEXT_ACTION** : CI/revue exact-HEAD de MCP #401 et admission du contrat GRT #343, puis test séparé sur cible autorisée. Ni activation S1 ni lancement du premier pilote ne sont attestés.

## 2026-11-14 — Raccordement réel de l’admission CUG à MCP (#401)

- **Continuité** `WT-MCP-CUG-GRT-20261114-01`. Le serveur intègre le nouveau point d’entrée MCP et la page App ID + Bearer. Fonction désactivée par défaut. Pas de session gouvernée, de création GRT ou de mutation de `/gouvern`.
- **NEXT_ACTION** : valider la CI et la revue exactes, puis déployer par le circuit existant après admission et vérifier séparément le profil protégé CUG et son test réel. [Contrat et retrait](docs/governance/cug-grt-capsule.md).

## 2026-11-14 — Capsule CUG/GRT, reprise isolée (#401)

- **Continuité** `WT-MCP-CUG-GRT-20261114-01`. Branche `mcp/cug-grt-capsule-20261114`. [Contrat et point de reprise](docs/governance/cug-grt-capsule.md).
- Capsule de lecture testée en isolation. Aucun montage MCP, appel réel CUG, dépôt d’essai ou changement du pilote `/gouvern`. La PR reste distincte de la réconciliation #400.
- **NEXT_ACTION** : valider la CI et la revue du nouveau HEAD, puis tester le raccordement au contrat GRT sans créer de dépôt avant disponibilité et validation du workflow CUG/GRT #343.

## 2026-11-10 — PR #396 : deuxième passe P1/P2 d'admission S2

- Après le correctif des cinq premiers constats, une nouvelle revue du SHA `1828ac3bbe584c1ddfb89db0e9bfdd0ce056066e` a soulevé trois risques : Live State `STALE` malgré un ancien alignement, expiration du verrou pendant les préflights SSH et faux négatif Plesk par `grep -q` + `pipefail`.
- Correctifs candidats : exigence `freshness=CURRENT` à chaque admission ; contrôle de lease > 140 s à l'entrée ET après l'inspection ; délai absolu vérifié sur S2 juste avant `mv` ; contrôle de dérive horloge ; `grep` Plesk via here-string sans pipeline et statut `1` exclusivement pour « absent ».
- Aucune mutation S2, aucun changement de secrets, aucun détachement Regulatory ; pas de fusion ni déploiement revendiqué.
- **NEXT_ACTION** : valider CI sur le nouveau SHA exact, documenter les threads corrigés et obtenir la revue indépendante post-correctif, puis seulement évaluer merge/deploy et admission opérationnelle.


## 2026-11-10 — PR #396 : correction des cinq constats de revue avant fusion du nettoyeur gouverné S2

- **Référence** : [PR #396](https://github.com/Patricked-code/MCP/pull/396), branche `mcp/s2-governed-quarantine-executor-20261110`. Le propriétaire a fait approuver le commit `9973a46803101da74b80479f4fe87420e196b149` par `Wealthtechinnovations`; les commentaires de revue automatique ont identifié cinq défauts. L'approbation de l'ancien commit **ne certifie pas** les corrections ultérieures.
- **Correction P1 / configurations** : distinguer le retour grep `1` (absence vérifiée) de `0` (mapping) et `2+` (échec d'inspection) ; toute erreur de lecture bloque.
- **Correction P1 / admission** : exige un Bootstrap Receipt valide, non expiré, lié à la session/projet/version courante, et une tâche gouvernée `IN_PROGRESS`, possédée par cette session, avec scope exact `resource:s2-cleanup/<key>` et dépendances `DONE`. Le WRITE shadow n'est pas une autorisation.
- **Correction P2 / fingerprint** : ajouter les empreintes SHA-256 du contenu de tous les fichiers réguliers à la preuve des métadonnées ; réobserver sous `flock` juste avant le déplacement.
- **Correction P1 / confidentialité** : `umask 077`, création et vérification de la racine de quarantaine `0700`, propriétaire root et absence de liens symboliques avant le déplacement.
- **Contrat** : cinq chemins enfants S2 seulement, jamais la racine de l'abonnement `wealthtechinnovations.ci` ni les domaines protégés ; ni mots de passe, ni modification de Regulatory, ni purge définitive. Le déplacement sur le même volume n'économise pas d'espace disque.
- **Statut de ce checkpoint** : corrections candidates sur branche, ni merge ni déploiement ni exécution S2 attestés ; pas de nouveau claim runtime revendiqué. **NEXT_ACTION** : confirmer tests CI exact SHA, résoudre les cinq constats, obtenir une revue indépendante sur le dernier commit, puis fusion/déploiement gouvernés autorisés ; préflight live et approbation d'empreinte par cible avant toute action.


## 2026-11-10 — Caches historiques Funds S2 : préflight borné en lecture seule

- **Continuité propriétaire** : `WT-PROJECT-MCP-001`, nettoyage de caches historiques autorisé **comme catégorie de diagnostic** et non comme suppression de chemins présumés inutilisés. Issue d'autorité existante : [#3](https://github.com/Patricked-code/MCP/issues/3), checkpoint antérieur `#issuecomment-6762376212`.
- **Observation S2** : racine disque 96 % ; domaine `funds.chainsolutions.fr` encore servi par Plesk au sein de l'abonnement partagé `chainsolutions.fr` ; certificat HTTPS Funds non conforme, API Funds répond 502 ; erreurs historiques `Primary script unknown`. Cela n'atteste pas l'inactivité du cache ni de l'application.
- **Code candidat** : `cleanup_cache_preflight_funds_s2` est une extension additive du point d'entrée read-only existant, sans shell libre ni chemin paramétrable. Elle mesure uniquement les métadonnées et la taille du cache fixe de l'ancien sous-répertoire Funds, vérifie `realpath` et symlinks, et renvoie toujours `deletionAllowed=false`, `quarantineAllowed=false`.
- **Aucune écriture serveur** : ni cache vidé, ni archive Plesk touchée, ni redémarrage, ni nouvelle session gouvernée, ni interaction avec Regulatory.
- **Règle anti-collision** : PR #392 documente la réconciliation des SHA de production sur une branche distincte ; la présente PR ne peut fusionner sans vérification de base/HEAD, résolution des éventuels conflits documentaires et revue indépendante.
- **NEXT_ACTION** : CI exacte sur ce lot, revue indépendante, merge/deploy gouvernés si admis ; exécuter ensuite le préflight read-only, obtenir le mapping Plesk/runtime et les preuves privées de sauvegarde/rollback avant de proposer le moindre déplacement ou effacement.



## 2026-11-10 — Suite PR #391 : alignement documentaire post-fusion, branche docs-only

- **Entrée :** suite du mandat `WT-PROJECT-MCP-001` ; PR #391 fusionnée à `main` le 2026-11-10 07:52:23Z, merge exact `9a14b1cf1e15f7f86a6da6e84c740539793820ce`.
- **État direct MCP / S1** : `mcp_reconcile_governed_context` à 07:55:02Z, Live State v1260 : GitHub main = S1 main/origin = Docker runtime = SHA `9a14b1cf1e15f7f86a6da6e84c740539793820ce`; conteneur `wealthtech_mcp_ssh_bridge` `running/healthy`, arbre S1 propre, aucune écriture SSH. Le catalogue runtime contient `cleanup_plan_s1` et `cleanup_plan_s2` (plans en lecture seule).
- **Limite de la preuve** : les identifiants du job GitHub Actions CI `main` et du job Governed Deploy OIDC n'ont **pas** encore été récupérés ; l'alignement runtime exact-SHA ne vaut pas reçu de workflow de déploiement. Aucune exécution directe des deux commandes nouvellement exposées n'a été attestée depuis ce client.
- **Écart observé** : Live State = `RECONCILIATION_REQUIRED`, seule contradiction `DOCUMENTATION_DRIFT` ; `PRODUCTION_STATE.json` déclarait encore le SHA historique `82b7b574fe855b71e44bcf1e3f1b0f18aa7cd4d6` (PR #387). Aucun drift fonctionnel GitHub/S1/runtime.
- **Correction candidate** : dans la branche documentaire distincte, actualiser exclusivement les déclarations d'observation vérifiées de `PRODUCTION_STATE.json` vers le merge #391. Les autres champs historiques de provenance restent intacts. Ce commit et ces lignes Markdown sont des descendants `docs_only` au sens de `src/liveState/collect.ts`, sans modification code ni runtime.
- **Gouvernance** : aucune nouvelle session, task, claim, lock, fusion, déploiement, suppression, restauration ou opération sur Regulatory. Les archives Plesk S2 restent protégées.
- **NEXT_ACTION** : valider CI de la PR docs-only, obtenir revue indépendante, fusionner par voie gouvernée, confirmer Governed Deploy exact SHA et Live State `FULLY_ALIGNED`; enfin vérifier l'invocation de `cleanup_plan_s1/s2` sur un client qui découvre leur catalogue actualisé, sans écriture.



## 2026-11-10 — PR #391 : reprise, constat P1 et correction documentaire additive

- **Observation GitHub vérifiée** : PR #391 prête pour revue (`draft=false`), non fusionnée, base `main@b2cdeaa116b22546ca15c2fb9fd6dcc7e215efb7`, HEAD initialement validé `3fd053d329bd462ee09b603357757096639ba3dc` par CI `42772896287` SUCCESS. Cette ancienne CI ne valide pas les nouveaux commits documentaires.
- **Finding P1 de revue** : les deux nouvelles commandes étaient absentes de `CHANGELOG.md` et `DECISIONS_LOG.md`, malgré la règle `AGENTS.md`. Le constat est repris sans déléguer d'exécution à l'auteur du commentaire.
- **Correction** : documentation ajoutée à `CHANGELOG.md` et `DECISIONS_LOG.md` dans la même branche/PR, sans modifier le comportement de `cleanup_plan_s1/s2`, la Task Queue, les sessions, les locks ou le runtime.
- **Réconciliation S1/GitHub** : `main`/S1/runtime `FULLY_ALIGNED` sur `b2cdeaa116b22546ca15c2fb9fd6dcc7e215efb7`. Le contexte MCP retournait encore une session Regulatory et un `bootstrap_expired`; aucune prise de possession ni écriture MCP S1.
- **Audit infrastructure read-only** : S2 : 155 Go, 142 Go utilisés, 7,1 Go disponibles (96 %) ; S1 : 77 Go, 56 Go utilisés, 18 Go disponibles (77 %). Deux archives Plesk S2 `chainsolutions.fr` de ~7,43 Go et ~7,41 Go repérées. **Ni leur redondance, ni leur restauration, ni leur admissibilité à la suppression ne sont vérifiées**.
- **Décision** : `NO_DELETE`, `NO_MIGRATION`, `NO_RESTART` ; conserver toutes les sauvegardes et dépendances actuelles. Aucune commande de purge ajoutée.
- **NEXT_ACTION** : vérifier la CI sur le HEAD issu des corrections P1, obtenir une validation indépendante, puis fusion gouvernée avec HEAD attendu et constater le SHA de merge ; seulement ensuite Governed Deploy MCP et attestation S1/runtime avant utilisation des commandes en lecture seule. L'étude de suppression/quarantaine relève d'un lot gouverné séparé, après preuve Plesk/backup/rollback et consentement ciblé.


## 2026-11-10 — PR #391 : plan de nettoyage S1/S2 non destructif, non fusionné

- **Mandat propriétaire** : ajouter des commandes de nettoyage au MCP. Première tranche additive en lecture seule, sans activation de purge et sans modification des serveurs.
- **Périmètre** : branche `mcp/cleanup-readonly-s1-s2-20261110`, PR #391 DRAFT, base GitHub/S1/runtime `b2cdeaa116b22546ca15c2fb9fd6dcc7e215efb7` observée `FULLY_ALIGNED` avant intervention GitHub.
- **Code** : `src/tools/cleanupPlan.ts` expose `cleanup_plan_s1` et `cleanup_plan_s2`; enregistrement additif via `src/tools/readOnly.ts`; tests `tests/cleanupPlan.test.ts`.
- **Documents** : `MCP_TOOLS.md` précise les états, limites et prérequis ; catalogue `.mcp/function-cartography.json` actualisé pour les deux nouveaux outils (147 enregistrements selon CI). Une entrée additionnelle observée dans le catalogue du runtime, `mcp_issue_plesk_web_pairing_proof`, n'est pas présente dans la génération du code CI et reste hors périmètre de la PR.
- **Protection** : cibles S2 historiques uniquement comme `REVIEW_ONLY_NOT_AUTHORIZED`; domaines protégés S1/S2 et originaux Stablecoin S2 conservés ; aucun effacement, vidage, migration, redémarrage, secret, nouvelle session ni attribution runtime.
- **Statut** : code et tests proposés dans PR ; CI/revue exact-head et déploiement non attestés ; `deletionAllowed=false`.
- **NEXT_ACTION** : contrôler CI et tests de sécurité sur HEAD de PR #391, corriger les écarts, obtenir revue indépendante. Ne pas fusionner sans accord propriétaire ; aucun Governed Deploy sans admission. Définir ultérieurement les exécuteurs destructifs avec inventaire exact, mapping Plesk, sauvegarde/restauration, rollback/quarantaine, autorisation ciblée, session/claim/locks et preuve post-action.

## 2026-10-23 — PR #350 : pilote GRT /gouvern et provisioning S1/S2, non fusionnés

- Mandat : étendre sans migration le MCP existant, point d'ancrage issue #349 et PR #350. Baseline main/S1 `a3df3b0`, GRT `eb74f16b6c8bbe63658666095f6c97fb32aaa303`. Aucun déploiement S1 effectué.
- Implémentation additive : planificateur Plesk S1/S2, aperçu MCP read-only, consentement web signé, portail privé `/gouvern`, staging GRT sous `/app/data/gouvern` (0700/0600, SHA-256 vérifié, exclusion concurrente), fournisseur de jetons GitHub App optionnel.
- Gouvernance : Plesk et GRT n'acceptent pas d'écritures sans admission runtime session/claim/locks attestée ; câblage actuel `authorizeRuntimeWrite: async () => false`. Aucune création Plesk, archive ni changement de production n'a eu lieu. OAuth #346/#207 inchangé.
- Tests : RED → GREEN, CI et analyses de sécurité dans PR #350, notamment refus du consentement non autorisé, concurrence, intégrité et rejet des chemins dangereux. L'approbation ancienne ne certifie pas automatiquement le HEAD nouveau. Les fils et la CI finale restent à recontrôler.
- Traçabilité complémentaire `docs/governance/pr350-provisioning-grt-s1-checkpoint-20261023.md` ; décision associée `DECISIONS_LOG.md` et changements `CHANGELOG.md`.
- NEXT_ACTION : résoudre les fils de revue, actualiser l'approbation du HEAD, obtenir la CI verte, fusionner seulement si le ruleset GitHub l'admet, vérifier Governed Deploy exact SHA, puis préparer l'activation cible avec autorité runtime valide et tests HTTPS /mcp /gouvern.



## 2026-10-22 — PR #329 : primitive de claim ciblé (GitHub-only, non déployée)

- **Portée** : branche `fix/governed-targeted-task-claim-20261022`, PR #329 ; ajout de `claimTaskById` à la Governed Task Queue existante, sans seconde queue, sans nouvelle identité ni session, sans écriture directe sur S1, sans modification de `main` ni de la PR OAuth #207.
- **Sécurité** : taskId exact et compare-and-swap des révisions task/store ; préservation des dépendances, TargetScope, verrous, collisions, ownership de session et de la reprise en lecture seule du même propriétaire. Aucun endpoint OIDC ni acquisition runtime par GitHub Actions à ce stade.
- **Tests** : `tests/governedTaskQueue.test.ts` (révisions périmées, mauvais identifiant, locks, concurrence, propriétaire étranger et reprise idempotente) désormais exécuté explicitement par `.github/workflows/mcp-ci.yml`.
- **Preuves** : GitHub Actions #39726267487 SUCCESS au SHA `d234f48eefb19240dc3d6e6b26a18a83cf39e695` ; le renforcement propriétaire `3ffb84b68fc1029a523dd9e899601b7d2abab935` attend encore son verdict CI exact-head. Une CI verte ne constitue pas une autorisation runtime.
- **NEXT_ACTION** : confirmer CI sur le HEAD final, revue indépendante, corriger les remarques, puis seulement examiner l'admission OIDC bornée par autorités existantes. Ne pas fusionner/déployer sans ces preuves.


## 2026-10-16 — INTAKE commun : publication de la reprise inter-agents et du point d'arrêt réel

- **Directive publiée immédiatement** : [issue #235, commentaire #6203867094](https://github.com/Patricked-code/MCP/issues/235#issuecomment-6203867094) ; elle s'appuie sur les autorités existantes. Intervention GitHub directe uniquement, pas de Codex, de mutation S1/S2, de session ou de Task claim.
- **Baseline recontrôlée** : `main@cc31ce12bea236b4cfb31d99ecee700c543f0c17`, PR #300 MERGED, CI principale #38812707495 SUCCESS, Governed Deploy #38812707629 SUCCESS exact SHA. Les 18 READY ne sont pas automatiquement certifiés ; matrice `docs/governance/gwb04-ready-ownership-20261015.json`.
- **Snapshot runtime récent** : GitHub Actions/OIDC read-only issues #301, #302, #303, vers 00h35 CEST : Governed Sessions révision 803 (0 ACTIVE, 2 EXPIRED), Queue révision 243 (2 READY unowned), Locks révision 301 (0 actifs). Ces valeurs ne sont pas des droits courants et doivent être reobservées pour toute mutation.
- **Amélioration documentaire proposée en PR** : pointer les agents vers un protocole vérifiable depuis `README.md`, `AGENTS.md`, `CLAUDE.md` et `docs/governance/README.md`, sans nouveau mécanisme de dispatch ni modif du programme existant. Vérifier CI exact-head avant toute fusion/déploiement.
- **NEXT_ACTION** : reprise à froid vérifiable par un nouvel agent ; poursuite PCM-03/GWB-04 des vérifications `TB-W4-H-01` puis `TB-W4-K-01` ; activités indépendantes selon `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER`, sans réapproprier PR #207, #88..90 ou les issues #262/#268 ; puis checkpoint.

## 2026-10-15 — PCM-03/GWB04 : candidats READY, scopes et autorités runtime vérifiés

- Cartographie `docs/governance/gwb04-ready-ownership-20261015.json` : 18 READY en ordre officiel du Program Backlog, 15 avec chevauchement possible de PR anciennes, 3 sans PR candidate identifiée (cette donnée n'est pas un état d'ownership).
- Sources : GitHub `main@c7d33d4477db5c6a974a97e4280ab1056efcc5c9`, archives GWB04, six PR ouvertes, sondes GitHub OIDC #297–299 : Queue révision 243, deux Tasks READY sans propriétaire ; Session révision 803, aucune ACTIVE ; Locks révision 301, zéro actif. Hash SHA-256 des trois sorties vérifié. Les capacités runtime de claim restent non disponibles sans propre session autorisée.
- Le chantier OAuth PR #207 conserve son périmètre ; la pile #88→#89→#90 conserve ses PR d'origine et leurs dépendances. Aucun des 18 READY n'est certifié DONE par existence de chemins.
- NEXT_ACTION : vérifier les assertions fonctionnelles W4-H-01, K-01 et les autres READY par programme ; pour toute mutation, reprise/claim sous autorité réelle, pas seulement un commentaire GitHub. Après CI/Deploy du dossier, reobserver la queue avant toute tâche exécutée.


## 2026-10-15 — PCM-02 / GWB03-02 : audit borné des domaines F-04

- Baseline GitHub `main@773abe5542b3cd209943a648e750e2ec863b1e62` ; PR #267 fusionnée historiquement, issue #268 ouverte. GWB03-02 documente **26** constats P1/P2, **18** ancres code/test, **8** non vérifiés individuellement ; aucun certificat runtime.
- Quatre limites existantes (timestamps, abonnements Plesk partagés, `realPathVerified`, schéma SQL) restent des sujets de l'issue #268, sans tâche concurrente. C5 doit demeurer UNVERIFIED si observation/propriété indisponible.
- Sources : `src/liveState/servedDomains.ts`, `tests/servedDomainObservation.test.ts`; archive `docs/governance/gwb03-pr267-domain-evidence-20261015.json` ; test invariant `tests/gwb03Pr267DomainAudit.test.ts`.
- NEXT_ACTION : après exact-head CI et merge de ce dossier, avancer GWB03 autres P1 et GWB04 acceptation comportementale ; vérifier ownership et données live via GitHub/OIDC avant de toucher F-04.


## 2026-10-15 — PCM-02 / GWB03-01 : 73 constats PR #261, deux limites de politique à confirmer

- Base GitHub `main@0817f340dcd57f59b348b8a023082efd472342e3`, CI `38808611902` et Governed Deploy `38808612012` réussis. Les six PR ouvertes #207/#90/#89/#88/#86/#85 restent des scopes historiques indépendants, aucune modification dans leurs branches.
- Analyse additive : `docs/governance/gwb03-pr261-source-policy-evidence-20261015.json` et test `tests/gwb03Pr261AuditEvidence.test.ts`. Les **73** constats de PR #261 ont un référent d'origine ; **17** ont une ancre code/test retrouvée ; **56** restent sans spotcheck individuel et **0** sont déclarés certifiés runtime.
- Risque source **#4216890728** : les limites CPU/RAM/PID exigent des valeurs positives sans maxima adaptés à S1. Ce point est déjà recensé dans l'issue F-03 #262 ; ne pas créer un deuxième lot concurrent.
- Risque source **#4222289799** : la politique `json-file` teste la présence de `max-size` et `max-file` sans plafonner la rétention ; les options `local` ne sont pas bornées par cette condition. Tests RED de politique pure à préparer dans le scope F-03 possédé, sous autorité et sans accès serveur direct.
- Pas de claim/task/session/lock inventé, pas de modification code applicatif, pas de régression OAuth ; la preuve de l'existence d'un contrôle dans le code n'est pas encore la résolution d'un constat. **NEXT_ACTION :** valider par tests négatifs les deux limitations via propriétaire F-03 ; reprendre les P1 de PR #261 par sous-périmètre et GWB03-02 PR #267, puis GWB04. Après chaque PR exact-head CI, checkpoint et recalcul `program:next` sous autorité.


## 2026-10-15 — PRIORITÉ FONDATRICE : carte PCM-00..14 pour ne plus perdre la continuité

- Directive propriétaire : organiser le retour à l'objectif initial par **15 jalons chronologiques** et la liste complète des **94 blueprints** ; toute nouvelle arrivée doit voir immédiatement les tâches, dépendances, résultats, owners réels et scopes de collision, avec preuves de checkpoint avant et après.
- Artefact : `docs/governance/mcp-priority-convergence-map-20261015.json` (machine-readable, NON_AUTHORITATIVE, 15 jalons PCM-00..14 ; 94 blueprints dans l'ordre du Program Backlog à `main@92f4e51c1e7e3489b5d6e5c78369dcf0249e8703`). Index humain dans `docs/governance/README.md` ; liens obligatoires dans `README.md`, `AGENTS.md`, `CLAUDE.md`, `TASKS.md`.
- Priorité d'audit sans répétition : GWB03-01 PR #261 → GWB03-02 PR #267 → autres P1/P2, GWB04 validation fonctionnelle des 94, GWB05 convergence des résidus prouvés ; ne pas comptabiliser automatiquement 158 constats comme bugs actuels.
- Priorité d'exécution parallèle : le parcours OAuth PR #207 et les tâches W3/W4 déjà admissibles ont leurs propres droits. `PCM-09` reprend la queue live dès PCM-00 sans attendre l'audit complet, uniquement si Task/Session/Lock et permissions sont établis. Aucune appropriation du travail d'autrui, ni second dispatcher.
- **NEXT_ACTION** : finaliser la PR gouvernée de cette carte avec tests de DAG, liens et 94 IDs ; vérifier CI exacte, merge/deploy autorisés, puis reobserver readiness/Queue/Locks avant démarrage des chantiers. Ne pas inventer un état runtime de l'agent.


## 2026-10-15 — Audit : reprise inter-agents vérifiée, navigation et checkpoint GWB corrigés

- **Vérification de reprise froide** depuis GitHub, sans conversation : lecture des points d'entrée `README.md`, `AGENTS.md`, `CLAUDE.md`, `docs/governance/README.md`, de `MASTER_RESUME_MEMORY.md`, du bloc `GWB-00..09`, de `Program Backlog V2`, des résultats d'audit et de l'issue #235. Constat : les informations étaient persistées mais les références racine n'orientaient pas suffisamment vers les nouvelles archives ; le checkpoint GWB et le résumé du 5 octobre étaient anciens.
- **Correctif documentaire non régressif** : ajout de l'index de reprise dans `docs/governance/README.md`, pointeurs depuis les entrées `README.md` / `AGENTS.md`, avertissement de fraîcheur dans `MASTER_RESUME_MEMORY.md`, conservation de l'ancien `currentCheckpoint` GWB sous `checkpointHistory` et nouveau `currentCheckpoint` fondé sur les preuves du 15 octobre ; aucune tâche documentaire GWB promue comme tâche runtime.
- **Baseline observée, pas vérité éternelle** : GitHub `main@b187953de89d8f6529e2af97abc1de4570c53146`, CI run `38789597872` SUCCESS et Governed Deploy run `38789597877` SUCCESS ; Program Backlog V2 : 94 blueprints, 36 DONE, 18 READY, 28 BLOCKED, 5 CONDITIONAL, 7 DEFERRED.
- **Audit partiellement réalisé** : GWB-02 corpus livrable PR #291, GWB-04 cartographie des chemins PR #290, GWB-03 triage PR #292 avec trois contrôles sources/tests sur 158 constats historiques, sans certification de résolution. Les commentaires sur commits, la revue complète des symboles/assertions et les tests end-to-end restent à prouver.
- **Pacte conservé** : prioriser GitHub direct et GitHub Actions/OIDC selon la politique existante ; aucune écriture directe S1, aucun nouveau dispatcher, queue, identité, session, Task, Claim, Lock ou gate humaine artificielle. La PR OAuth #207 et son propriétaire restent inchangés ; préserver la page de consentement actuelle en rapprochant l'existant refresh tokens.
- **Traçabilité** : cette PR documentaire, son exact HEAD/CI, l'issue maîtresse #235, `SUIVI.md`, `CHANGELOG.md` et les checkpoints versionnés sont des traces vérifiables. Les lectures simples et actions non instrumentées ne sont pas automatiquement enregistrées comme événements runtime ; aucune preuve non observée n'est inventée.
- **NEXT_ACTION unique** : `GWB03-01` — reconstituer les résolutions réelles des P1 de la PR #261 contre code du HEAD, tests et attestations ; puis `GWB03-02` (#267), certification fonctionnelle GWB-04, réconciliation GWB-05..09 via les seules autorités existantes. Réobserver GitHub et Queue/Session/Locks avant toute mutation.


## 2026-10-15 — GWB-02/GWB-04 : archives de revue et traçabilité 94 blueprints, GWB-03 repris

- **Contexte canoniquement admis** : GitHub main `dec94d9892a1fe56af91845bde4a85f3327f90cb` après [PR #290](https://github.com/Patricked-code/MCP/pull/290) et [PR #291](https://github.com/Patricked-code/MCP/pull/291) ; reobserver HEAD/CI/deploy à chaque reprise. Ne pas présumer l'alignement S1 sans attestation exact-SHA.
- **GWB-04** : PR #290 fusionnée `b3454eab0cdac60332365dc0edabbd93bde514ae`, CI main `38787800931` SUCCESS, Governed Deploy `38787800896` SUCCESS. `docs/governance/gwb04-94-blueprint-source-test-trace-20261015.json` documente les 94 slots et fichiers existants. **C'est une correspondance de chemins, pas une preuve de fonctionnalité ni de tests GREEN** : les 94 implémentations restent `UNVERIFIED_PENDING_SOURCE_REVIEW` dans ce document dérivé.
- **GWB-02** : PR #291 fusionnée `dec94d9892a1fe56af91845bde4a85f3327f90cb`, deux CI PR `38788010095` / `38787999086` SUCCESS. Sources archivées dans `docs/governance/gwb02-*` : 282 commentaires inline, 215 reviews soumises sur 135 PR. Manifest de couverture conservé ; **commentaires directs sur commits non certifiés (endpoint non accessible)**. CI/deploy du merge sont à réobserver avant toute déclaration de déploiement.
- **GWB-03** : [PR #292](https://github.com/Patricked-code/MCP/pull/292) candidate d'analyse des constats historiques : 158 labels de gravité (89 P1, 69 P2). Les comptes n'impliquent pas l'existence de défauts actuels. Les groupes prioritaires proviennent des PR #261 (provisioning) et #267 (F-04), mais aucune correction n'est attribuée sans examen du code courant, des tests et des permissions.
- **Parallélisme gouverné** : revue des PR #261/#267 et vérification exacte des 18 blueprints planning-READY indépendantes en lecture GitHub ; toute écriture exige `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER`, Session/Task/Lock/consentement réobservés. La PR OAuth #207 conserve ses propriétaires et sa Task, sans reprise.
- **NEXT_ACTION** : après validation/fusion de #292, GWB03-01 vérifier les P1 de #261 et leurs tests réels ; GWB03-02 vérifier #267 et F-04 ; poursuivre GWB04 inspection code/test ligne à ligne, puis réconcilier uniquement les résidus prouvés dans le Program Backlog et la Governed Task Queue existants. Pas de nouveau dispatcher ni tâche runtime inventée.


## 2026-10-15 — Transport prioritaire GitHub/OIDC ; OAuth interactif toujours en échec, continuité conservée

- **Décision du propriétaire / règle réutilisée** : le client doit **préférer GitHub + GitHub Actions OIDC** à la reconnexion interactive de `wealthtech_ssh_bridge` lorsque le périmètre dispose d'un fallback GitHub approuvé. Source canonique déjà existante : `.mcp/github-first-operational-policy.json` ; aucune nouvelle autorité ou queue.
- **Incident OAuth (preuve utilisateur, 15/10)** : après saisie du token, `/oauth/authorize` renvoie `403 access_denied` « La décision d'autorisation doit provenir de la page de consentement. ». Dans `src/oauth.ts` ce message est émis par `isSameOriginSubmission`; la cause réelle (en-têtes du POST, `MCP_WEB_BASE_URL`, redirections, contexte du navigateur) est **à vérifier**. Conserver les protections CSRF et l'ownership de la PR [#207](https://github.com/Patricked-code/MCP/pull/207), ne récupérer aucun secret du navigateur.
- **Chemin de repli opérationnel** : issue [#282](https://github.com/Patricked-code/MCP/issues/282), [run OIDC 38782659781](https://github.com/Patricked-code/MCP/actions/runs/38782659781), SUCCESS ; issue [#283](https://github.com/Patricked-code/MCP/issues/283), [run 38783515289](https://github.com/Patricked-code/MCP/actions/runs/38783515289), SUCCESS (disque relevé à 96 %, 3,6 Go libres à ce moment-là) ; [#284–#288](https://github.com/Patricked-code/MCP/issues/284) : observations post-déploiement Git/Docker/Task Queue/Sessions/Locks, SUCCESS et `mutationAllowed=false`. Rapports OIDC horodatés, non substituables à des claims runtime.
- **Réparation de livraison** : PR [#275](https://github.com/Patricked-code/MCP/pull/275) fusionnée dans `main@54ac2edae8701a8adc6f1c3b13088cf0cd6cafb2` ; [CI #38783796158](https://github.com/Patricked-code/MCP/actions/runs/38783796158) **success** et [Governed Deploy #38783796272](https://github.com/Patricked-code/MCP/actions/runs/38783796272) **success avec attestation SHA exact**. L'échec historique HTTP 502 ne prouve pas la cause racine et reste documenté comme incident rétabli, cause exacte indéterminée.
- **NEXT_ACTION** : avancer GWB-02/GWB-04 (audit des revues et crosswalk code/tests 94 blueprints) par GitHub ; poursuivre l'analyse OAuth dans #207 sans claim concurrent ; lire les autorités Task Queue, Sessions, Locks via sondes OIDC avant sélection puis seulement utiliser les mutations autorisées ; ne pas déclarer `GLOBAL_MCP_COMPLETE` prématurément.


## 2026-10-11 — Reprise gouvernée GWB-00/GWB-01, incident déploiement et S1 read-only

- **Source** : [PR #275](https://github.com/Patricked-code/MCP/pull/275), bloc `docs/governance/governed-audit-continuation-workblock-20261009.json`; ce bloc est une projection de planification, non une Task Queue ni un claim.
- **GitHub** : `main@c91c1a1191f40f20a6de841914947e94356658df` (PR #274 fusionnée) ; branche de PR #275 initialement `e66025f...` puis fusion gouvernée non destructive de `main` dans sa branche, nouvel HEAD `ebd087063cd7bd0fc8ad99dc4656f4473484c49e` avant rédaction du présent checkpoint. Les seuls écarts de la branche face à `main` sont le bloc et son test ; recontrôler HEAD, CI et politiques avant fusion.
- **GWB-00, constat exact** : Governed Deploy [run 38158118349](https://github.com/Patricked-code/MCP/actions/runs/38158118349) sur `main@c91c1a...` FAIL ; CI [run 38158118306](https://github.com/Patricked-code/MCP/actions/runs/38158118306) SUCCESS. Journal du job : `curl: (22) The requested URL returned error: 502` à l'appel `/deploy/github/s1/start`, code de sortie 22. `src/deploy/routes.ts` retourne lui-même 502 `s1_deploy_start_failed` si `runWrite` échoue ou a un code non nul ; cela constitue une hypothèse ciblée, pas une preuve de provenance HTTP sans corps de réponse. Aucun accès direct ni mutation S1.
- **GWB-01, sources live** : issues [#276](https://github.com/Patricked-code/MCP/issues/276) à [#280](https://github.com/Patricked-code/MCP/issues/280) : GitHub Actions OIDC read-only SUCCESS et artefacts attestant `mutationAllowed=false`. Le commentaire de preuve [PR #275](https://github.com/Patricked-code/MCP/pull/275#issuecomment-6112019731) rapporte S1 checkout propre `3df9778...`, Docker healthy, Task Queue revision 243 avec deux READY non attribuées, Sessions revision 803 avec deux expirées et aucune active dans la projection, Locks revision 301 zéro lock ; revalider contenu et fraîcheur avant toute attribution. S1 ≠ GitHub `main`.
- **NON VALIDÉ** : cause racine HTTP 502 ; autorisation de déploiement actuel, SHA runtime exact et journal server-side ; existence de sessions runtime utilisables ; finalisation F-04 / `GLOBAL_MCP_COMPLETE`.
- **Contrôle concurrent** : aucun claim runtime créé ; ne pas réattribuer tâches ni sessions. Ne pas contourner le CI ou le Deploy. La PR #275 doit passer les contrôles sur son HEAD mis à jour.
- **NEXT_ACTION** : extraire de manière redacted et bornée le statut/corps d'erreur du endpoint de déploiement ainsi que la provenance serveur du `runWrite` via les canaux d'observation autorisés ; corriger seulement après preuve, tests RED/GREEN et approbation gouvernée applicable ; recontrôler CI PR #275 puis fusion éventuelle ; sélectionner ensuite le premier candidat `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` avec contrôles runtime.


## 2026-10-09 — W3 `TB-W3-F-04` Domain binding, incrément 1 (observe-binding) — fusionné, déployé, attesté

- **Fusion.** PR #267 fusionnée au head exact `6e7417f`, après accord du propriétaire, en `5b631eb5520ed06c52bf18169a38dd22171ba90e`. Neuf rounds de revue Codex.
- **CI main** #2322 `37893614504` : verte.
- **Governed Deploy** #138 `37893614512` : SUCCESS ; « Deployment attested for exact SHA 5b631eb5520ed06c52bf18169a38dd22171ba90e ». Le déploiement est parti de Git, sans action manuelle sur S1.
- **Sondes OIDC en lecture seule sur S1** : toutes en succès (#199 à #203, runs `37893837541`, `37893840236`, `37893843227`, `37893845928`, `37893848542`). Elles couvrent `mcp_git_status`, `docker_status`, `mcp_governed_tasks`, `mcp_governed_sessions` et `mcp_governed_locks`. Le contenu des artefacts n'est pas téléchargeable via le proxy GitHub de cette session : Tasks, Sessions et Locks restent `UNKNOWN` en contenu.
- **Décisions du propriétaire.**
  - Pas de `www.` sur ce Plesk : les projets sont servis en `<domaine>.<ext>` (l'abonnement) ou `<sous-domaine>.<domaine>.<ext>`.
  - L'horodatage commun de Live State est accepté comme limite connue.
- **Limites connues** : issue #268 (horodatage commun, portée par sous-domaine, `realPath` non vérifiés, schéma Plesk à confirmer sur S1/S2).
- **Effet actuel.** Aucun mapping n'a de `realPath` vérifié : C5 reste `UNVERIFIED` pour tous les projets. Aucune écriture S1.
- **`TB-W3-F-04` n'est pas DONE.** Les étapes `backup`, `bind-domain`, `certificate`, `activate`, `health` et `rollback` restent à livrer.
- **NEXT_ACTION.** Incrément 2 de F-04 : portée par sous-domaine (`/var/www/vhosts/<domaine>/<sous-domaine>/…`), puis vérification des `realPath` du registre, avant les étapes de binding consenties.

## 2026-10-08 — W3 `TB-W3-F-04` Domain binding, incrément 1 (observe-binding) — GREEN candidate

- **Reprise depuis `main@bc1d986`.** Les intakes ont été réobservées : aucune nouvelle `[PROGRAM INTAKE]` depuis #235/#236, et l'issue #262 reste ouverte. Les Governed Sessions, claims et verrous runtime sont `UNKNOWN` depuis cette session : le proxy GitHub refuse les artefacts, et le bridge n'est pas requis (GitHub-first). Aucun claim n'est pris ni repris.
- **Sélection `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER`.** `TB-W3-A3-02` reste réservé : il demande un claim runtime et entre en collision avec la PR #207 (`mcp/w3-a3-oauth-continuity`) d'un autre agent. Le lot suivant compatible est donc `TB-W3-F-04`.
- **Livré (incrément 1, étape `observe-binding` du contrat `DOMAIN_BINDING`).**
  - `src/liveState/servedDomains.ts` : Live State fait un inventaire en lecture seule et borné (1000 entrées) des domaines Plesk de chaque serveur géré. Il en tire l'observation de domaine C5.
    - Une lecture en échec, malformée ou hors borne reste indisponible ; elle ne devient jamais une absence.
    - Un serveur non géré n'obtient aucune observation.
    - Un vhost prouve un binding sur le serveur, ni le DNS ni un certificat.
  - `src/governedContext/github.ts` : `readDomainObservation` lit par défaut l'observation de Live State. C5 peut donc conclure `RESOLVED` ou `DOMAIN_NONE_CONFIRMED` au lieu de toujours rester `UNVERIFIED`.
  - Tests : `tests/servedDomainObservation.test.ts`. RED : module absent. GREEN : 5/5. La chaîne CI locale passe (typecheck, build, docs:check, governance, gwc:verify, readonly-safety à 1006 tests).
- **Revue Codex de la PR #267 (cinq constats, tous vérifiés et corrigés).**
  - L'inventaire lit le niveau par domaine de Plesk (d'abord `/var/www/vhosts/system/<domaine>`, puis ses enregistrements au troisième round) : les domaines imbriqués sous une souscription sont vus.
  - La commande n'a plus de pipe : un `find` en échec fait échouer la lecture au lieu de passer pour une absence.
  - Toute entrée qui n'est pas un domaine (marqueur de troncature compris) rend l'inventaire indisponible.
  - Un inventaire par serveur géré (S1 et S2) : un projet résolu sur S2 obtient aussi son observation.
  - L'observation est restreinte aux domaines que GitRegistry déclare pour le projet sélectionné sur ce serveur : un autre locataire du serveur ne passe plus pour non déclaré.
  - RED : 5 tests sur 6 échouent sur l'ancien source. GREEN : 6/6. La chaîne CI locale passe (1007 tests).
- **Second round Codex (quatre constats).**
  - Corrigés :
    - le nom brut est validé avant toute normalisation ;
    - les entrées wildcard sont exclues et ne sont plus prises pour une corruption ;
    - un projet qui ne déclare aucun domaine n'obtient aucune observation (`UNKNOWN`) : l'inventaire n'établit aucune propriété, donc aucun `DOMAIN_NONE_CONFIRMED` supposé.
  - Les alias Plesk n'étaient pas inventoriés ; c'est résolu au troisième round.
- **Troisième round Codex (deux constats, corrigés).**
  - Un site suspendu ou désactivé garde son répertoire `system/<domaine>` : la présence du répertoire ne prouve pas qu'il est servi. L'inventaire lit désormais les enregistrements Plesk (`plesk db`) : domaines au statut actif (`status = 0`) avec un service web (`htype <> 'none'`), et alias web actifs. Cela couvre aussi les alias du round précédent. Les sous-domaines wildcard (`*.`) sont exclus.
  - Les noms internationalisés sont acceptés sous leur forme Punycode, TLD Punycode compris (`xn--…`).
  - **À vérifier** sur S1 et S2 après le déploiement : que `plesk db` est disponible pour l'utilisateur SSH en lecture seule. Sinon l'inventaire est `UNAVAILABLE` et C5 reste `UNVERIFIED`, comme avant cette PR (échec fermé).
- **Quatrième round Codex (quatre constats).**
  - Corrigés :
    - un domaine n'est servi que si son abonnement l'est aussi (`webspace_status = 0`) ; un alias seulement si son domaine l'est ;
    - les labels Punycode sont validés par aller-retour IDNA (`domainToUnicode`/`domainToASCII`), et un faux label rend l'inventaire indisponible ;
    - chaque inventaire vieillit depuis sa propre lecture (`observedAt`), pas depuis la réconciliation du snapshot.
  - **Limite connue** : l'alias `www.` généré par Plesk n'est pas inventorié. Une déclaration `www.<domaine>` reste `DOMAIN_DECLARATION_UNOBSERVED`, donc `UNVERIFIED` : un faux négatif fermé, jamais un faux positif.
- **Cinquième round Codex (un constat, corrigé).** Filtrer l'observation sur les seuls noms déclarés masquait un nom actif non déclaré servi par l'abonnement du projet : GW-09 pouvait conclure `RESOLVED` au lieu de `DOMAIN_OBSERVATION_UNDECLARED`. L'inventaire porte désormais l'abonnement Plesk de chaque nom (`webspace_id`). L'observation garde tous les noms actifs des abonnements qui servent un domaine déclaré du projet ; les autres abonnements sont exclus. Un nom sans abonnement lisible rend l'observation indisponible.
- **Sixième round Codex (cinq constats, corrigés).**
  - **Propriété** : un abonnement n'est plus attribué au projet parce qu'il sert un nom déclaré, car un nom rattaché par erreur à l'abonnement d'un autre client aurait suffi à `RESOLVED`. La propriété vient désormais du `serverPath` revu de chaque mapping GitRegistry (`/var/www/vhosts/<domaine principal>`), et l'inventaire porte le domaine principal de l'abonnement de chaque nom. Sans un tel binding, l'observation est indisponible.
  - La requête est plafonnée à 1001 lignes : un inventaire trop grand est détecté sans être lu entièrement.
  - Les inventaires de domaines sont collectés en même temps que les autres sources de Live State, sans retarder l'horodatage commun.
  - GW-09 compare les déclarations Unicode sous leur forme Punycode (`domainToASCII`).
  - `.mcp/provisioning-contracts.json` décrit l'observation livrée (preuve d'absence, étape `observe-binding`). L'étape reste portée par `TB-W3-F-04` jusqu'au déploiement attesté.
  - RED : 6 tests sur 18 échouent sur l'ancien source. GREEN : 18/18. Chaîne CI locale : 1008 tests.
- **Septième round Codex (trois constats, corrigés en échec fermé).**
  - La propriété exige un `realPath` vérifié (`realPathVerified=true`) sous `/var/www/vhosts/<domaine principal>` : un `serverPath` seulement déclaré n'est pas une preuve.
  - Un abonnement vérifié pour plusieurs projets du registre ne peut pas être découpé par cet inventaire : l'observation est indisponible pour chacun.
  - Un nom n'est servi qu'avec son enregistrement `DomainServices` web actif ; une ligne incohérente n'est pas certifiée.
  - **Effet actuel** : aucun mapping du registre (`data/mcp-git-registry.json`) n'a encore de `realPath` vérifié, et AfricaFunds et Stablecoin partagent l'abonnement `chainsolutions.fr` sur S2. L'observation est donc indisponible pour tous les projets actuels : C5 reste `UNVERIFIED`, comme avant cette PR. Le mécanisme devient effectif dès qu'un chemin réel est vérifié pour un abonnement non partagé.
- **Huitième round Codex (un constat, corrigé).** L'enregistrement web `DomainServices` actif doit aussi être lié à une adresse IP (`IpAddressesCollections` puis `IP_Addresses`, comme la requête d'inventaire de Plesk) ; sans IP, le site ne peut pas être servi. Les colonnes Plesk lues restent **à vérifier** sur S1 et S2 ; une requête en échec rend l'inventaire `UNAVAILABLE`.
- **Aucune écriture S1** : aucun binding, certificat ou DNS n'est créé ou modifié.
- **NEXT_ACTION** : PR draft, CI verte, revue, fusion, Governed Deploy et attestation ; ensuite l'incrément 2 de F-04 (backup et bind-domain consentis).

## 2026-10-08 — W3 F.2 Project runtime provisioning — clôture `TB-W3-F-03` (DONE)

- **Incrément 3 livré.** PR #261 fusionnée au merge `6576b5287f23566684005adf6032734e2ecdea50` (head `d0bc1ee`, CI PR #2309 `37817615298`, 1001 tests). CI main #2310 `37817792888` verte.
- **Governed Deploy** #136 `37817792904` SUCCESS, attesté pour le SHA exact `6576b52` (santé, OAuth et auth MCP vérifiées, rollback non nécessaire).
- **Attestation OIDC read-only** : `mcp_git_status` #193 `37818111681` et `docker_status` #194 `37818115270` réussis (SHA et `mutationAllowed=false` validés par le workflow ; contenu des artefacts non téléchargeable via le proxy GitHub de cette session).
- **Seize rounds de revue Codex** ; décisions du propriétaire : entrées de build épinglées et images attestées, plancher de stockage seul, fusion après le round 16 avec limites connues dépendantes de S1 suivies dans l'issue #262.
- **`TB-W3-F-03` → DONE** (`completionEvidence`, `w3F03ProvisioningHandoff`), readiness recalculée (`npm run program:readiness:write`).
- **Production inerte** tant que `servers.S1.targetProjectIds` est vide ; l'issue #262 doit être réglée avant la première cible.
- **NEXT_ACTION** : `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` après réobservation des intakes et autorités runtime ; candidats : `TB-W3-A3-02` (blocage local connu), puis `TB-W3-F-04`.

## 2026-10-07 — W3 F.2 Project runtime provisioning, incrément 3 — GREEN candidate

- **Incrément 2 livré.**
  - PR #260 fusionnée au merge `73bd0ff908ce53e2f177e1bc246cc62050b47a05`. CI PR `37414479092` (#2289, 958 tests) ; CI main `37414610066` (#2290).
  - Governed Deploy `37414610072` (#135) SUCCESS.
  - Attestation OIDC read-only : `mcp_git_status` `37641494346` (S1 `main@73bd0ff`, worktree propre) ; `docker_status` `37641499894` (conteneur healthy).
- **Reprise.** Aucune nouvelle intake ni consigne propriétaire ; #235 et #236 sont déjà réconciliées. Les notifications en attente concernaient la PR #260, déjà fusionnée.
- **Push.** GitHub a d'abord refusé la mise à jour de la branche (« Internal Server Error », même sans nouvel objet). Le push a réussi au deuxième essai, sans contourner la politique du proxy.
- **Livré (incrément 3).**
  - `src/provisioning/consent.ts` : consentement E3 du contrat `PROJECT_RUNTIME`, création et activation séparées, ticket lié à la session et à la cible exacte.
  - `src/provisioning/revisionAdmission.ts` : admission de la révision, généralisée du Governed Deploy (historique revu de la branche officielle du mapping, CI ni en échec ni en cours ; sans aucune CI, admission manuelle par le consentement).
  - `src/provisioning/runtimeExecutor.ts` :
    - admission relue avant toute écriture, y compris pour activer un runtime créé plus tôt ;
    - aperçu en lecture seule ;
    - noms de la cible hors des lignes `docker compose`.
  - `src/provisioning/wiring.ts` : câblage de production. L'inventaire est en lecture seule et les écritures passent par le canal S1 gardé. L'archive est bornée ; les fichiers de job restent dans le volume de données, sans écrasement.
  - `src/provisioning/routes.ts` et `src/server.ts` : surface `/provisioning/project-runtime` derrière la connexion web (plan, soumission consentie, page de statut).
  - `.mcp/provisioning-contracts.json` : la route est classée `COMPOSABLE` et comble les quatre lacunes du contrat `PROJECT_RUNTIME`, désormais provisionnable.
- **Revue Codex de la PR #261 (cinq constats, tous vérifiés et corrigés).**
  - Le consentement est lié à la cible résolue nommée par la page (dépôt, chemin, projet Compose). L'exécuteur refuse (`TARGET_CHANGED_SINCE_CONSENT`) si son plan frais en résout une autre.
  - Le checkout créé est vérifié avant toute activation : la création enregistre l'empreinte de l'arbre dans le marqueur, et l'activation la recalcule avant de démarrer (`ACTIVATE_CHECKOUT_MODIFIED`). Un marqueur sans empreinte n'est pas un runtime créé.
  - L'inventaire et la préparation ne regardent plus que le projet Compose du composant. Deux composants d'un même dépôt gardent ainsi des runtimes distincts ; avant, le second paraissait déjà en place.
  - Des cibles illisibles s'affichent `UNKNOWN`, jamais « aucune cible ».
  - Une branche par défaut contenant `/` est envoyée comme un seul paramètre encodé.
- **Seconde revue Codex (huit constats, tous vérifiés et corrigés).**
  - **UAC.** La Governed Task Queue et le Governed Lock Service sont relus juste avant toute écriture. Un travail réservé ou verrouillé sur le composant (règle de portée de D1) refuse (`TARGET_CLAIMED_BY_TASK`, `TARGET_LOCKED`). Une coordination illisible refuse aussi (`COORDINATION_UNAVAILABLE`).
  - **Règle `DEPLOY` de GitRegistry.** Elle est extraite de D1 et partagée par le plan : capacité de déploiement déclarée, statut déployable et activation `READY`.
  - **Politique Compose.** Les volumes et réseaux nommés gardent leur pilote par défaut, sans options. Un volume `local` avec des options de bind montait n'importe quel chemin de l'hôte.
  - **Empreinte de l'arbre.** Chaque étape est capturée et vérifiée : un fichier illisible ou disparu fait échouer l'empreinte au lieu de produire un digest partiel.
  - **Archive.** Elle est bornée avant toute extraction : au plus 100 000 entrées et 1 Gio une fois décompressée.
  - **Attestation.** Une attestation non écrite est affichée comme telle (HTTP 500), jamais comme un succès attesté.
  - **GitHub Enterprise Server.** Le chemin `/api/v3` de la base est conservé, et une redirection vers l'hôte de l'API est acceptée.
  - **`NO_OP`.** Il exige le runtime complet : chaque service déclaré par le marqueur tourne, en bonne santé. Sinon le plan est `EXISTING_RUNTIME_DEGRADED`.
- **Troisième revue Codex (trois constats, tous vérifiés et corrigés à la racine).**
  - **Cause commune.** La politique Compose refusait une liste de clés connues, et une recherche ligne à ligne gardait les clés qui lisent des fichiers de l'hôte. Une clé entre guillemets ou dans un mapping en ligne lui échappait ; `use_api_socket` (moteur Docker confié au conteneur) n'était pas refusée.
  - **Fichier Compose analysé avant Compose.** La préparation n'exécute plus Compose : elle imprime le fichier (régulier, jamais un lien, 100 000 octets au plus) avec son empreinte. Le MCP l'analyse avec `yaml` 2.9.1, épinglé, et n'admet que les clés Compose revues, quelle que soit leur écriture YAML. Toute ambiguïté échoue fermée : étiquette inconnue ou binaire, clé dupliquée ou non textuelle, plusieurs documents, trop d'alias.
  - **Modèle construit depuis ce fichier exact.** Le script `config` vérifie l'empreinte du fichier analysé, puis construit le modèle, contrôlé avec les mêmes listes de clés. L'option `--no-env-resolution` est passée quand Compose la connaît, en seconde garde seulement : le contrôle reste l'analyse du fichier, qui refuse `env_file` avant que Compose ne le lise.
  - **Runtime créé plus tôt.** Son fichier Compose est de nouveau analysé, depuis le checkout dont le marqueur garde l'empreinte, avant tout chargement par Compose.
  - **Réseau.** `network_mode: bridge` ou `default` est refusé (`COMPOSE_SHARED_NETWORK`). Un réseau ou un volume nommé hors du projet est traité comme externe.
  - **Même famille, même correction.** Option de sécurité limitée à `no-new-privileges` (un profil seccomp en fichier ou un type SELinux levaient le confinement) ; journalisation locale seulement ; réservation de périphérique refusée. Un constat nomme désormais la clé refusée.
  - **Vérifié avec Compose réel (v5.1.1 en local, v2.38.2 en CI).**
    - Sans l'option, la valeur d'un fichier d'environnement de l'hôte est injectée dans le modèle et `env_file` en disparaît. Avec l'option, v5.1.1 garde `env_file` dans le modèle, non lu ; v2.38.2 le lit quand même (l'option n'y saute qu'une seconde résolution).
    - `label_file`, `extends` et `include` sont lus et ne laissent aucune trace dans le modèle : seule l'analyse du fichier les voit.
    - Un projet typique (build, ports locaux, volumes, `depends_on`, santé, ancres YAML) passe les deux contrôles.
    - Un test d'intégration rejoue ces comportements quand Compose est installé, et se déclare ignoré sinon.
  - **CI #2295 (`37679310603`) rouge sur `3321dde`.** Ce test d'intégration supposait que l'option empêchait toute lecture ; Compose v2.38.2 du runner la lit quand même. L'option n'est plus exigée (elle ne garantissait rien) et le test fixe les deux comportements connus. Échec reproduit en local avec le binaire v2.38.2 officiel (empreinte vérifiée), correction verte avec v2.38.2 et v5.1.1.
- **Quatrième revue Codex (trois constats, corrigés).**
  - Volumes conservés par le rollback d'un job échoué : la préparation refuse désormais toute création tant que le projet Compose a encore des volumes (`compose_project_volumes_present`), sans rien supprimer.
  - Nom d'image d'un build : `build.tags` et `image` sur un service construit sont refusés (`COMPOSE_BUILD_TAG`) ; une image construite garde le nom par défaut du projet.
  - Empreinte de l'arbre : elle inclut le mode complet de chaque fichier et dossier, plus seulement le bit d'exécution du propriétaire.
- **Cinquième revue Codex (quatre constats, corrigés).**
  - Réplicas : `scale` et `deploy.replicas` sont bornés à 20 conteneurs au total (`COMPOSE_REPLICAS`), la limite de l'inventaire.
  - Images tirées : une image sans build doit être épinglée par empreinte (`@sha256:`), sinon `COMPOSE_IMAGE_UNPINNED`.
  - `NO_OP` vérifié : l'inventaire en lecture seule recalcule l'empreinte d'un checkout marqué ; un runtime en cours ne vaut `NO_OP` que si elle égale celle du marqueur.
  - Empreinte : elle inclut aussi le propriétaire et le groupe de chaque fichier et dossier.
- **Sixième revue Codex (six constats : cinq corrigés, un soumis au propriétaire).**
  - Marqueur de confiance : la création enregistre le marqueur dans les données du job (volume du MCP) avant d'écrire le checkout ; un marqueur du checkout ne compte que s'il est identique à cet enregistrement. Un runtime qui réécrirait son propre marqueur n'est plus un runtime créé.
  - Réseaux conservés : la préparation refuse aussi tant qu'un réseau du projet Compose subsiste (`compose_project_networks_present`).
  - Réplicas : le marqueur enregistre les conteneurs attendus par service ; l'activation attend ce nombre et `NO_OP` l'exige exactement.
  - IPAM : pilote par défaut sans options seulement.
  - Capacité : la préparation exige 2 Gio et 200 000 inodes libres sous `/opt/apps` et refuse au-delà de 20 entrées en quarantaine.
  - **En attente du propriétaire** : épingler toutes les entrées d'un build (`FROM`, réseau des `RUN`). Voir le fil de revue ; décision de politique, pas de correction unilatérale.
- **Septième revue Codex (six constats : quatre corrigés, un sans reproduction, un partiel soumis au propriétaire).**
  - Noms réservés : un dépôt contenant `.mcp-provisioning.json` ou `.mcp-provisioning.labels.json` est refusé (`reserved_name_present`).
  - Parents de la cible : chaque script qui écrit résout le parent de la cible ; seul `/opt/apps` peut être un lien sur l'hôte, rien en dessous (`target_parent_outside`).
  - Rollback : Compose ne recharge le fichier que si le checkout a encore son empreinte ; sinon les conteneurs du projet sont arrêtés par label, sans charger un fichier réécrit.
  - Empreinte : un FIFO, socket ou périphérique dans le checkout fait échouer l'empreinte.
  - Profils : non reproduit. Compose v5.1.1 et v2.38.2 retirent du modèle les services d'un profil inactif ; ils ne comptent donc pas dans les conteneurs attendus.
  - Stockage des builds : plancher de 10 Gio libres sur le stockage Docker avant l'activation (`docker_capacity`). Une borne stricte par build relève de la configuration du démon : **décision propriétaire**, comme les entrées des builds.
- **Huitième revue Codex (quatre constats, corrigés).**
  - Coordination : la Task Queue et les verrous sont relus juste avant chaque écriture sur l'hôte (préparation, promotion, activation), plus seulement avant l'admission et le téléchargement. Un travail réservé ou verrouillé entre-temps arrête le job avant l'écriture suivante (`BLOCKED`), sans défaire ce qui est déjà créé ; une préparation non promue est mise en quarantaine. Le Lock Service n'accorde de verrou qu'à une Governed Session : un opérateur web n'en a pas, d'où une relecture au plus près plutôt qu'un verrou tenu (voir DECISIONS_LOG).
  - Branche officielle : la révision est admise depuis la branche que nomme le mapping GitRegistry (règle `OFFICIAL_BRANCH` de D1), jamais depuis la seule branche par défaut (`REVISION_NOT_ON_OFFICIAL_BRANCH`).
  - Liens physiques : un fichier à plusieurs liens fait échouer l'empreinte, donc l'activation et `NO_OP`.
  - Capacité : les planchers (2 Gio, 200 000 inodes) sont mesurés sur le système de fichiers du parent de la cible et sur celui de la quarantaine, au plus proche dossier existant.
- **Neuvième revue Codex (quatre constats, corrigés).**
  - Rollback : la coordination est relue juste avant ; un travail réservé ou verrouillé pendant le contrôle de santé n'est jamais écrasé (rollback non exécuté, job `FAILED` avec la raison).
  - Rollback par labels : la politique de redémarrage des conteneurs est effacée (`docker update --restart=no`) avant leur arrêt ; un redémarrage du démon ne les relance pas.
  - Empreinte : les capacités de fichier (`getcap -r`) y entrent ; une ACL la fait échouer. Sans `getcap` sur l'hôte, l'empreinte échoue (fermé).
  - Sources de bind : chacune doit exister dans le checkout avant la promotion et avant l'activation (`bind_source_missing`) ; Docker ne crée donc plus de dossier après l'empreinte.
- **Dixième revue Codex (cinq constats, corrigés).**
  - Rollback par labels : il voit aussi les conteneurs arrêtés (`docker ps -aq`).
  - Santé : seul un conteneur `healthy` selon son propre contrôle de santé compte, à l'activation comme pour `NO_OP` ; un service sans contrôle de santé n'est jamais déclaré sain.
  - Ressources : chaque service doit borner sa mémoire, son CPU et ses processus (`COMPOSE_RESOURCES_UNBOUNDED`).
  - Pré-contrôle en lecture seule avant le téléchargement (parents, quarantaine, capacité, volume de données du MCP compris).
  - Admission relue après le téléchargement, juste avant la première écriture.
- **Production inchangée tant que S1 n'a pas de cible.** `servers.S1.targetProjectIds` est vide : la page n'offre aucune cible et toute soumission reste bloquée.
- **Preuves.**
  - RED `85a2315` : modules absents ; assertions d'admission, de sûreté des scripts et de la politique en échec.
  - RED de la troisième revue `8e36322` : 12 tests en échec (analyse du fichier, listes de clés, réseau partagé, scripts et parcours).
  - CI exact-head de la seconde revue : `3f1098b`, run `37673610028` (#2294), verte.
  - CI exact-head des revues suivantes, toutes vertes : `372d5f3` run `37680073334` (#2296) ; `dd7746e` run `37703798530` (#2297) ; `c6f8921` run `37705027955` (#2298) ; `cbd93f9` run `37706373960` (#2299) ; `1268e1b` run `37707609873` (#2300).
  - RED de la huitième revue `f7f3296` : 8 tests en échec (relecture de la coordination, liens physiques, capacité, branche officielle). GREEN `80cd60e`, CI run `37709709982` verte.
  - RED de la neuvième revue `b384753` : 4 tests en échec (rollback, redémarrage, capacités et ACL, sources de bind). GREEN `341192e`, CI verte.
  - RED de la dixième revue `cc4845d` : 4 tests en échec (conteneurs arrêtés, santé exigée, plafonds de ressources, pré-contrôle et réadmission).
  - GREEN local après la décision sur les builds : typecheck, build et gates verts ; suite complète 1001/1001 (968 avant les revues), tests de l'exécuteur verts aussi avec Compose v2.38.2. Scripts hôte vérifiés sous `dash` et `bash` (`sh -n`), script `config` exercé contre Compose réel.
- **Décision du propriétaire (2026-10-08)** : entrées des builds, options 1 + 3 ; stockage des builds, le plancher de 10 Gio suffit.
  - Mise en œuvre (`src/provisioning/dockerfilePolicy.ts`) : chaque Dockerfile d'un service construit est lu depuis le checkout digéré (phase `dockerfiles`) ou pris en ligne ; `FROM`, `--from=`, `from=` d'un montage et le frontend `# syntax=` doivent être épinglés par empreinte (sinon `DOCKERFILE_IMAGE_UNPINNED` / `DOCKERFILE_FRONTEND_UNPINNED`), seuls les étapes déjà définies, `scratch` et les contextes nommés sont locaux. Lecture en échec fermé (jointures sous les deux caractères d'échappement et lignes physiques).
  - `build.pull` et les arguments `BUILDKIT_*` sont refusés.
  - Les images que le runtime exécute (`docker inspect`) sont enregistrées dans l'attestation (`builtImages`).
- **Douzième revue Codex (quatre constats : trois corrigés, un soumis au propriétaire).**
  - `NO_OP` compare les images exécutées à l'enregistrement de l'activation (`images.json` dans les données du job) ; sans enregistrement ou avec d'autres octets, le runtime est dégradé.
  - Frontend : seul `docker/dockerfile` épinglé est admis (`DOCKERFILE_FRONTEND_UNSUPPORTED` sinon).
  - L'attestation garde l'admission relue après téléchargement, celle qui autorise l'écriture.
  - Ressources CPU et mémoire des builds : configuration du builder ou du démon sur S1, hors dépôt ; soumis au propriétaire.
- **Treizième revue Codex (six constats : quatre corrigés, deux soumis au propriétaire).**
  - Admission relue avant la promotion et avant l'activation, pas seulement avant la préparation.
  - Empreinte recalculée après le contrôle de santé : un service qui réécrit le checkout au démarrage n'est jamais un succès.
  - Une image valide exigée pour chaque conteneur attendu, sinon échec (`images_unknown`).
  - Après une collision de coordination, plus aucune écriture, même le déplacement de la préparation en quarantaine.
  - Soumis au propriétaire : plafonds maximaux de ressources par service (valeurs propres à S1) et droits des archives de sources (utilisateur du canal S1 à vérifier).
- **Quatorzième revue Codex (six constats, corrigés).**
  - Journaux bornés : pilote nommé, `local` ou `none`, ou `json-file` avec `max-size` et `max-file`.
  - Plages d'adresses : `ipam.config` refusé.
  - `no-new-privileges:false` refusé.
  - Enregistrement des images non écrit : activation en échec et retour arrière.
  - Marqueur comparé à l'enregistrement de confiance après le contrôle de santé (`marker_modified`).
  - Cible et runtime replanifiés avant la promotion et avant l'activation.
- **Quinzième revue Codex (trois constats, corrigés).**
  - Branche officielle relue à chaque replanification (aussi avant la préparation) ; un changement arrête le job (`GOVERNANCE_OFFICIAL_BRANCH_CHANGED`).
  - Réactivation : l'enregistrement d'images existant ne vaut que s'il est identique aux images exécutées, sinon échec et retour arrière.
  - `NO_OP` vérifie les limites réelles de chaque conteneur (mémoire, CPU, PID) via `docker inspect`.
- **Seizième revue Codex (sept constats : cinq corrigés, deux en limites connues).**
  - Images enregistrées et comparées par service Compose (`service=sha256:…`), plus comme simple ensemble.
  - `stop_grace_period` limité à 60 s, sous le budget du rollback (`COMPOSE_STOP_GRACE_PERIOD`).
  - Un nom de chemin contenant un caractère de contrôle (saut de ligne) fait échouer l'empreinte.
  - Activation d'un runtime créé : enregistrement de marqueur illisible → échec (`MARKER_RECORD_UNREADABLE`).
  - L'abandon de la préparation relit la coordination ; si le composant est réservé entre-temps, la préparation reste en place.
- **Décision du propriétaire (2026-10-08) : corriger ce round puis fusionner ; points dépendant de S1 en limites connues.** À vérifier avant de configurer la première cible S1 : plafonds maximaux par service (mémoire, CPU, PID), limites CPU et mémoire des builds, quota du stockage inscriptible des conteneurs et volumes, droits `0600`/`0700` des archives et dossiers de job selon l'utilisateur du canal S1. Les rounds Codex suivants alimentent une issue de suivi.
- **NEXT_ACTION** : CI exact-head de la PR #261 et nouvelle revue Codex ; décisions du propriétaire puis leur mise en œuvre ; merge exact-head, Governed Deploy et attestation. Ensuite, PR de clôture de `TB-W3-F-03` : completionEvidence, handoff, readiness de PB-F.

## 2026-10-06 — W3 F.2 Project runtime provisioning, incrément 2 — GREEN candidate

- **Incrément 1 livré.**
  - PR #259 fusionnée au merge `0d4f3d429026cc84dff340fada64bd3a5aec2b61`. CI PR `37392438549` (#2286, 948 tests) ; CI main `37392611476` (#2287).
  - Governed Deploy `37392611525` (#134) SUCCESS.
  - Attestation OIDC read-only : `mcp_git_status` `37392814336` (S1 `main@0d4f3d4`, worktree propre) ; `docker_status` `37392816627` (conteneur healthy).
- **Reprise.** Aucune nouvelle intake ni consigne propriétaire. Les commentaires du bot Codex ne signalent qu'une limite d'usage.
- **Livré (incrément 2, non relié à une surface).**
  - `src/provisioning/runtimeExecutor.ts` :
    - re-observation et replanification avant toute écriture ;
    - préparation (absence reprouvée sur S1, empreinte vérifiée avant extraction, clés Compose lisant l'hôte et liens sortants refusés) ;
    - création avec marqueur, puis activation sous son propre consentement avec contrôle de santé ;
    - rollback non destructif (arrêt sans volumes, quarantaine) ;
    - un seul job à la fois, chaque job attesté.
  - `src/provisioning/composePolicy.ts` : politique de sûreté du modèle Compose.
  - `src/provisioning/sourceArchive.ts` : archive GitHub de la révision exacte. L'identifiant ne part que vers l'API ; seule une redirection vers `codeload.github.com` est suivie ; taille bornée, empreinte calculée.
  - `src/provisioning/projectRuntime.ts` : marqueur d'un runtime créé (`CHECKOUT_ONLY` pour C4) ; plan `ACTIVATE` pour un runtime créé, sous son seul consentement d'activation.
- **Contrôle du garde des liens symboliques** : exécuté sous `dash` et sous `bash`. Un lien interne passe, un lien sortant bloque (`symlink_outside`).
- **Preuves.**
  - RED `0882f82` : modules absents.
  - GREEN local : typecheck, build et gates verts ; suite complète 958/958.
- **NEXT_ACTION** : CI exact-head de la PR #260, merge exact-head, Governed Deploy, attestation, puis incrément 3 de `TB-W3-F-03` : surface consentie (E3) et câblage de l'exécuteur.

## 2026-10-06 — W3 F.2 Project runtime provisioning, incrément 1 — GREEN candidate

- **Reprise current-first.** `main=3700bcb48188c1134d948d03504e94e6e905134c` (F.0 clôturé, PR #258). Aucune nouvelle intake ni consigne propriétaire. Les commentaires du bot Codex sur #256, #257 et #258 ne signalent qu'une limite d'usage, sans aucun constat. `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` : A3.2 reste un blocage local (claim runtime) ; `TB-W3-F-03` est retenu.
- **Préflight runtime (00:03Z)** :
  - tasks `37391887896` (révision 242 : `TASK-20260920-003` BLOCKED, `TASK-20260929-001` READY) ;
  - sessions `37391890259` (2 EXPIRED) ;
  - locks `37391892666` (0 actif).
  Aucune collision sur `provisioning:project-runtime`.
- **Constat.**
  - Live State n'observe que le runtime du MCP lui-même. Pour un projet cible, C4 reste `UNVERIFIED`, et l'absence exigée par le contrat `PROJECT_RUNTIME` est donc improuvable.
  - S1 n'a aucun identifiant pour récupérer un autre dépôt que le MCP, et le client SSH ne transmet pas de flux. L'exécuteur sera traité dans un incrément distinct.
- **Livré (incrément 1, lecture seule).**
  - `src/provisioning/projectRuntime.ts` :
    - chemin gouverné (`/opt/apps`, hors checkout du MCP) ;
    - inventaire en lecture seule du chemin déclaré et de l'espace Docker provisionné ;
    - observations pour C4 (`NO_RUNTIME` positif, runtime provisionné ou indisponible) ;
    - plan `BLOCKED`, `NO_OP`, `CONSENT_REQUIRED` ou `READY`, aux étapes alignées sur le contrat.
  - `src/liveState/provisionedRuntime.ts` et Live State : l'inventaire n'est collecté que pour la cible configurée, et transmis à C4 avec la fraîcheur du snapshot.
- **Preuves.**
  - RED `86e8d1e` : module absent.
  - GREEN local : typecheck, build et gates verts ; suite complète 948/948.
- **NEXT_ACTION** : CI exact-head de la PR #259, merge exact-head, Governed Deploy, attestation OIDC read-only, puis incrément 2 de `TB-W3-F-03` : la surface consentie.

## 2026-10-05 — W3 F.0 Provisioning capability decomposition — DONE et attesté

- **Fusion et CI** : PR #257 fusionnée sous garde exact-head depuis `fe7b3024b5f00bc946b1bd6886edd1d24e3597f3` au merge `d34899b7ed72d7345af1d8ce88cdbe06fe8a7ad1`.
  - RED CI #2279 (1 échec attendu) ; CI PR `37390269900` (#2280, 941 tests) ; CI main `37390441248` (#2281).
  - Governed Deploy `37390442113` (#132) SUCCESS, « Deployment attested for exact SHA ».
- **Attestation OIDC read-only** :
  - `mcp_git_status` run `37390662478` : S1 `main@d34899b`, worktree propre, push désactivé.
  - `docker_status` run `37390664427` : conteneur healthy (redémarré par le deploy #132).
- **Program Backlog** :
  - `TB-W3-F-01 = DONE` ; `PB-F` passe à `PARTIALLY_IMPLEMENTED` (F.0 livré, aucun type de ressource encore provisionnable).
  - Les contrats F.0 sont transmis à ADMIN-01, F-02 à F-05 et K-10. Deviennent READY : `TB-W3-ADMIN-01` (primitive de création de dépôt), `TB-W3-F-03` (projet/runtime) et `TB-W3-F-04` (binding de domaine). `TB-W3-F-02` attend ADMIN-01.
  - Limite connue : toute nouvelle primitive d'écriture, route mutante ou workflow fait échouer la suite tant qu'elle n'est pas classée dans `.mcp/provisioning-contracts.json`.
  - Aucun Task, session, lock ou mutation.
- **Intakes** : aucune nouvelle intake ni consigne propriétaire.
- **NEXT_ACTION** : `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` → `TB-W3-F-03` (A3.2 reste un blocage local).

## 2026-10-05 — W3 F.0 Provisioning capability decomposition — GREEN candidate

- **Reprise current-first.** `main=bf7312e6e8f52e660f2743b8ba40c779e98fe8d0` (E3 clôturé par la PR #256 ; `PB-E` DONE). Aucune nouvelle intake ni consigne propriétaire. `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` : A3.2 reste un blocage local (claim runtime) ; `TB-W3-F-01` est retenu.
- **Préflight runtime (23:29Z)** :
  - tasks `37388743442` (révision 242 : `TASK-20260920-003` BLOCKED, `TASK-20260929-001` READY) ;
  - sessions `37388745496` (2 EXPIRED) ;
  - locks `37388747546` (0 actif).
  Aucune collision sur `provisioning:design`.
- **Constat.** Il n'existait ni inventaire des primitives d'écriture ni contrat de provisioning.
  - 62 outils MCP peuvent écrire, dont 10 enregistrés sur la surface de lecture avec un drapeau `allow_write`. Seules les écritures du cycle de vie GitHub sont génériques et bornées à une cible. Les autres sont liées à un projet, gèrent le MCP lui-même, sont destructives ou relèvent de la coordination.
  - 12 routes HTTP mutent et 5 workflows s'exécutent.
  - Les résolveurs C4 et C5 ne prouvent une absence que par une observation positive, et C5 n'a encore aucune autorité d'observation.
- **Livré.**
  - `.mcp/provisioning-contracts.json` : classement des 89 primitives et trois contrats (dépôt, projet/runtime, binding de domaine).
  - `src/governance/provisioningContracts.ts` :
    - `validateProvisioningContracts` échoue fermé sur : primitive non classée ou périmée, étape non composable, consentement absent, activation implicite, lacune non portée ou portée par un blueprint terminé, absence non observée en premier, santé, rollback ou sauvegarde manquants ;
    - `deriveProvisioningCapabilities` montre qu'aucun type de ressource n'est provisionnable aujourd'hui.
- **Preuves.**
  - RED `5d8b93c`, CI #2279 (`37389622528`) : 938 tests, 1 échec attendu (module et politique absents).
  - GREEN local : typecheck, build et gates verts ; suite complète 941/941.
- **NEXT_ACTION** : CI exact-head de la PR #257, merge exact-head, Governed Deploy, attestation OIDC read-only, puis clôture de `TB-W3-F-01`.

## 2026-10-05 — W3 E3 Consent & Validation — DONE et attesté ; `PB-E` DONE

- **Fusion et CI** : PR #255 fusionnée sous garde exact-head depuis `855e2954a912d98ad136f5ab0c6e229eda6c56a5` au merge `61b90a1eca532b088ec213b7ae6ad9e2241eece4`.
  - RED CI #2273 (1 échec attendu) ; CI PR `37359371129` (#2274, 935 tests) ; CI main `37359562990` (#2275).
  - Governed Deploy `37359563522` (#130) SUCCESS, « Deployment attested for exact SHA ».
- **Attestation OIDC read-only** :
  - `mcp_git_status` run `37359797521` : S1 `main@61b90a1`, worktree propre, push désactivé.
  - `docker_status` run `37359801316` : conteneur healthy (redémarré par le deploy #130).
- **Program Backlog** :
  - `TB-W3-E3-01 = DONE` ; c'était le dernier lot de `PB-E`, d'où `PB-E = DONE` (22 work items DONE).
  - Deviennent READY : `TB-W3-F-01` (décomposition du provisioning, qui réutilise le consentement E3) et quatre couches GGCC GitHub (rulesets, webhooks, environnements/variables/secrets, organisation).
  - Limite connue : un ticket de consentement reste réutilisable par la même session web pendant sa validité.
  - Aucun Task, session, lock ou mutation.
- **Intakes** : aucune nouvelle intake ni consigne propriétaire.
- **NEXT_ACTION** : `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` → `TB-W3-F-01` (A3.2 reste un blocage local).

## 2026-10-05 — W3 E3 Consent & Validation — GREEN candidate

- **Reprise current-first.** `main=fecbb6fe178ef1ffd74416b565081ef1f299678e` (E2 clôturé, PR #254). Aucune nouvelle intake ni consigne propriétaire. `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` : A3.2 reste un blocage local (claim runtime) ; `TB-W3-E3-01` est retenu.
- **Préflight runtime (18:49Z)** :
  - tasks `37358791835` (révision 242 : `TASK-20260920-003` BLOCKED, `TASK-20260929-001` READY) ;
  - sessions `37358795511` (2 EXPIRED) ;
  - locks `37358798532` (0 actif).
  Aucune collision sur `context:guided-completion:consent`.
- **Constat.** Les formulaires de connexion GitHub de `/github` et `/git` sont les seules mutations atteignables depuis une étape de complétion. Une soumission y remplaçait l'identifiant, enregistrait le compte et découvrait automatiquement un mapping pour chaque dépôt visible, sans consentement distinct.
- **Livré.**
  - `src/github/connectConsent.ts` : deux consentements explicites, décochés par défaut, chacun nommant sa ressource et son autorité (identifiant dans le fichier secret du conteneur et dans GitRegistry ; découverte dans GitRegistry), et la décision `decideConnectConsent`.
  - `src/oauth.ts` : le ticket de consentement OAuth est généralisé (`issueWebConsentTicket`, `verifyWebConsentTicket`). Le ticket signé et expirant est séparé du domaine OAuth et lié à son objet et à la session web ; `isSameOriginSubmission` est exporté.
  - `/github/connect` et `/git/connect` décident du consentement avant tout appel GitHub ou toute écriture ; un refus (403) ne modifie rien. `recordGithubConnection` ne découvre qu'avec son consentement et l'enregistre dans l'audit.
- **Preuves** : RED `3444400`, CI #2273 (`37359005082`) : 931 tests, 1 échec attendu (module absent). GREEN local : typecheck et build verts ; suite complète 935/935.
- **NEXT_ACTION** : CI exact-head de la PR #255, merge exact-head, Governed Deploy, attestation OIDC read-only, puis clôture de `TB-W3-E3-01` (dernier lot de `PB-E`).

## 2026-10-05 — W3 E2 Context Completion Wizard — DONE et attesté

- **Fusion et CI** : PR #253 fusionnée sous garde exact-head depuis `ec6f47342d9b7bd7b5c83f56478f112c6bb795b6` au merge `e51e9958b211186560b2054595fe7bc3fc564d19`.
  - RED CI #2267 (1 échec attendu) ; CI PR `37357705265` (#2268, 928 tests) ; CI main `37357946975` (#2269).
  - Governed Deploy `37357947034` (#128) SUCCESS, « Deployment attested for exact SHA ».
- **Attestation OIDC read-only** :
  - `mcp_git_status` run `37358211199` : S1 `main@e51e995`, worktree propre, push désactivé.
  - `docker_status` run `37358214601` : conteneur healthy (redémarré par le deploy #128).
- **Program Backlog** :
  - `TB-W3-E2-01 = DONE` ; `PB-E` reste `PARTIALLY_IMPLEMENTED` (E3 reste à livrer).
  - Report : le consentement explicite de toute création ou mutation atteinte depuis une étape de complétion (mapping GitRegistry, connexion durable, binding d'identité, découverte automatique de dépôts) est porté par `TB-W3-E3-01`, qui devient READY ; son critère d'acceptation consomme la complétion E2.
  - Limite connue : la session web à jeton partagé n'a pas de principal ; les surfaces web n'affichent donc jamais le contexte manquant d'une session.
  - Aucun Task, session, lock ou mutation.
- **Intakes** : aucune nouvelle intake ni consigne propriétaire.
- **NEXT_ACTION** : `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` → `TB-W3-E3-01` (A3.2 reste un blocage local).

## 2026-10-05 — W3 E2 Context Completion Wizard — GREEN candidate

- **Reprise current-first.** Le travail reprend après la réinitialisation de la limite d'usage, sur `main=59d02d590b0baeca8f5d5f75f90c9131e46aeff0` (E1 clôturé, PR #252).
  - Réobservation à 18:25Z : aucune nouvelle intake ni consigne propriétaire depuis 14:00Z ; les PR ouvertes sont d'anciens brouillons d'autres lots.
  - `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` : A3.2 reste un blocage local (claim runtime) ; `TB-W3-E2-01` est retenu.
- **Préflight runtime (18:24Z)** :
  - tasks `37355631550` (révision 242 : `TASK-20260920-003` BLOCKED, `TASK-20260929-001` READY) ;
  - sessions `37355635567` (2 EXPIRED) ;
  - locks `37355639794` (0 actif).
  Aucune collision sur `context:guided-completion:wizard`.
- **Contrainte de conception.** Une session n'est visible que de son transport lié ou de son propriétaire OAuth. La session web à jeton partagé ne voit donc jamais le contexte manquant d'une session, et E2 n'élargit pas cette visibilité : E1 nomme la surface, la surface redérive ce qu'elle porte.
- **Livré.**
  - `GovernedOperationalContext.contextCompletion` (`src/governedContext/contextCompletion.ts`) donne l'étape unique de la lacune : `CALL_TOOL`, `ASK_OPERATOR` (lien absolu de `/github` ou `/git?repository=` sur l'origine de l'émetteur OAuth), `PROPOSE_GOVERNED_CHANGE`, `RECONCILE` ou `UNAVAILABLE`, avec `doNotAsk`.
  - `/github` et `/git` (`src/github/credentialCompletion.ts`) ne demandent le token que s'il est absent, refusé (401) ou aveugle à l'organisation (403/404). Un identifiant valide est restauré et son remplacement devient facultatif ; une observation impossible ne demande rien. `validateGithubToken` enregistre les statuts HTTP.
  - `/git?repository=Owner/Name` montre le mapping GitRegistry du dépôt avec la règle du résolveur (`projectMappingCandidates`).
  - `/login` ne renvoie qu'à un chemin de la même origine.
  - La liste fixe de questions de `/github` est remplacée par un renvoi vers `/git`.
- **Preuves** : RED `a5e0186`, CI #2267 (`37356773083`) : 920 tests, 1 échec attendu (module absent). GREEN local : typecheck et build verts ; suite complète 928/928.
- **NEXT_ACTION** : CI exact-head de la PR #253, merge exact-head, Governed Deploy, attestation OIDC read-only, puis clôture de `TB-W3-E2-01`.

## 2026-10-05 — W3 E1 Missing-context Detection — DONE et attesté

- **Fusion et CI** : PR #251 fusionnée sous garde exact-head depuis `33803ec191dbbe92fca726017cb7ffc1b2c9f3d6` au merge `4dcc90d4296e380574acd0da68001b586992d5b5`.
  - RED CI #2261 (1 échec attendu) ; CI PR `37321306246` (#2262, 917 tests) ; CI main `37321550003` (#2263).
  - Governed Deploy `37321550025` (#126) SUCCESS, « Deployment attested for exact SHA ».
- **Attestation OIDC read-only** :
  - `mcp_git_status` run `37321828298` : S1 `main@4dcc90d`, worktree propre, push désactivé.
  - `docker_status` run `37321832535` : conteneur healthy (redémarré par le deploy #126).
- **Program Backlog** :
  - `TB-W3-E1-01 = DONE` ; `PB-E` passe `PARTIALLY_IMPLEMENTED` (E2 et E3 restent à livrer).
  - Résiduel porté par `TB-W3-GGCC-GH-REPO-BRANCH` : les entrées d'une session liée à un dépôt TargetScope non observé (B3.2) restent `UNOBSERVABLE` jusqu'à l'observation de ce dépôt.
  - `TB-W3-E2-01` (Context Completion Wizard) devient READY ; son critère d'acceptation consomme `missingContext` : restauration automatique sans question, seule la lacune `next` est demandée sur la surface existante nommée, les conflits vont à la réconciliation.
  - Aucun Task, session, lock ou mutation.
- **Intakes** : aucune nouvelle intake ni consigne propriétaire depuis la clarification #236 convergée.
- **NEXT_ACTION** : `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` → `TB-W3-E2-01` (A3.2 reste un blocage local).

## 2026-10-05 — W3 E1 Missing-context Detection — GREEN candidate

- **Reprise current-first.** `main=df4a99e5e3b953a595a7c3defc33471538b0dc57` (clarification #236 convergée, PR #250). Réobservation à 13:57Z : aucune nouvelle intake ni consigne propriétaire ; les intakes ouvertes #177, #235 et #236 sont réconciliées. `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` : A3.2 reste un blocage local (claim runtime) ; `TB-W3-E1-01` est retenu.
- **Préflight runtime (13:40Z)** :
  - tasks `37318531228` (révision 242 : `TASK-20260920-003` BLOCKED, `TASK-20260929-001` READY) ;
  - sessions `37318535138` (2 EXPIRED) ;
  - locks `37318539233` (0 actif).
  Aucune collision sur `context:guided-completion:detection`.
- **Livré.** `GovernedOperationalContext.missingContext` (`src/governedContext/missingContext.ts`) donne, dans l'ordre des dépendances, l'état des entrées obligatoires `OAUTH_IDENTITY`, `GITHUB_IDENTITY`, `REPOSITORY`, `PROJECT_MAPPING` et `SERVER_BINDING` :
  - seule la première lacune est exposée (`next`), le contexte connu reste `RESOLVED`, l'aval attend (`BLOCKED_UPSTREAM`) ;
  - nature de la lacune : `MISSING`, `AMBIGUOUS`, `CONFLICT` ou `UNOBSERVED` ; statut `COMPLETE`, `AUTOMATIC`, `INPUT_REQUIRED`, `RECONCILIATION_REQUIRED` ou `UNOBSERVABLE` ;
  - autorité existante qui complète chaque lacune : `/oauth/authorize`, `.mcp/identity-policy.json`, `data/github-accounts.json`, `/github`, `/git`, `mcp_open_governed_session` ou `mcp_reconcile_governed_context` ;
  - un dépôt TargetScope non observé (B3.2) est `UNOBSERVABLE`, jamais ré-observé en boucle ; seuls des codes de raison circulent.
- **Réutilisation.** `isOauthConnectionContext` (autorité `ConnectionContext`) devient le prédicat unique du scope d'identité GitHub et d'E1.
- **Preuves** : RED `b08dca3`, CI #2261 (`37320386619`) : 911 tests, 1 échec attendu (module absent). GREEN local : typecheck et build verts ; suite complète 917/917.
- **NEXT_ACTION** : CI exact-head de la PR #251, merge exact-head, Governed Deploy, attestation OIDC read-only, puis clôture de `TB-W3-E1-01`.

## 2026-10-05 — Intake #236 : clarification propriétaire `EXISTING_MCP_EXPOSURE_FIRST` réconciliée

- **Source.** Commentaire propriétaire du 2026-10-05T09:16Z sur l'issue #236 (`issue:236#issuecomment-5991560741`), observé à la reprise après D3. Il affine PB-K sans créer de chantier, d'architecture, de cible de déploiement, de domaine, de Task, de session, de claim ou de lock.
- **Verdict.** `COMPLEMENT`, absorbé dans le slot existant `cockpit.super-admin` :
  - l'entrée `CLARIFICATION-236-20261005` de `programIntakes` (comme `SUPERVISION-219-20261002`) porte la clarification, sa règle d'intégration et les 13 champs de preuve de déploiement attendus ; `INTAKE-236.refinedBy` y renvoie et `sourceCoverage.programIntakes` la rattache à PB-K ;
  - `PB-K.nonRegression` gagne `EXISTING_MCP_EXPOSURE_FIRST`, `NO_NEW_DOMAIN_REVERSE_PROXY_RUNTIME_OR_CONTROL_PLANE_BY_DEFAULT`, `EXISTING_MCP_PUBLIC_ENDPOINTS_PRESERVED`, `NO_SPECULATIVE_ROUTE_BEFORE_ROUTE_AUTH_SECURITY_INVENTORY` et `PUBLIC_MCP_PROTOCOL_AND_PRIVILEGED_COCKPIT_SURFACES_SECURITY_SEPARATED` ;
  - `TB-W4-K-01` gagne trois critères d'acceptation (réobservation de l'exposition avant toute décision de route, de domaine, de TLS ou de déploiement ; pas de domaine, reverse proxy ou route spéculative par défaut ; preuves de déploiement), un test RED (inventaire d'exposition et tests de régression des endpoints publics absents) et un critère de clôture.
- **Supersession explicite.** Le `proposedRouteNamespace` `/cockpit` de l'inventaire dérivé du 2026-10-04 n'est qu'une proposition : la route ou l'exposition est décidée par K-01 après l'inventaire des routes, de l'authentification et de la sécurité.
- **Effets.** Aucune readiness modifiée (drift vide), aucun Task, session, lock ou mutation. `CLAUDE.md` §7.4 rappelle l'invariant.
- **NEXT_ACTION** : `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` → `TB-W3-E1-01` (A3.2 reste un blocage local).

## 2026-10-05 — W3 D3 Bootstrap Receipt Enrichment — DONE et attesté

- **Fusion et CI** : PR #248 fusionnée sous garde exact-head depuis `884414ff68b7e4b381f99252cab55f9cdaad7011` au merge `7c9331695b034dea1c9f1fecfab775ff0e328358`.
  - RED CI #2252 (1 échec attendu) ; CI PR `37316739836` (#2253, 905 tests) ; CI main `37317001429` (#2254).
  - Governed Deploy `37317001064` (#123) SUCCESS, « Deployment attested for exact SHA ».
- **Attestation OIDC read-only** :
  - `mcp_git_status` run `37317336321` : S1 `main@7c93316`, worktree propre, push désactivé.
  - `docker_status` run `37317340325` : conteneur healthy (redémarré par le deploy #123).
- **Program Backlog** :
  - `TB-W3-D3-01 = DONE` ; c'est l'unique lot de `PB-D3`, d'où `PB-D3 = DONE` (21 work items DONE).
  - Résiduel porté par `TB-W3-GGCC-GH-REPO-BRANCH` : les références prouvées d'une session liée à un dépôt TargetScope non observé (l'observateur GitHub ne couvre que MCP, B3.2) ; d'ici là son receipt garde `RECEIPT_REPOSITORY_UNVERIFIED` à côté de sa TargetScope.
  - Deviennent READY : `TB-W3-E1-01` (Missing-context Detection) et `TB-W4-H-01` (Trace evidence inventory).
  - Aucun Task, session, lock ou mutation.
- **Intake #236** : une clarification propriétaire (`EXISTING_MCP_EXPOSURE_FIRST`, 2026-10-05T09:16Z) est à réconcilier avant toute nouvelle sélection.
- **NEXT_ACTION** : réconcilier la clarification #236 dans PB-K / `TB-W4-K-01`, puis `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` → `TB-W3-E1-01`.

## 2026-10-05 — W3 D3 Bootstrap Receipt Enrichment — GREEN candidate

- **Reprise current-first.** `main=a22293fc78212e0375569c628af9964de2a28960` (D2 clôturé, PR #247). Aucune nouvelle intake ni consigne propriétaire, y compris après la reprise de limite d'usage. `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` : A3.2 reste un blocage local (claim runtime) ; `TB-W3-D3-01` est retenu.
- **Préflight runtime (09:05Z)** : tasks `37287663409` (révision 242 : `TASK-20260920-003` BLOCKED, `TASK-20260929-001` READY), sessions `37287666548` (2 EXPIRED), locks `37287669617` (0 actif). Aucune collision sur `bootstrap:receipt-enrichment`.
- **Livré (GW-12).** `BootstrapReceipt.references`, optionnel, borné et fermé, dans le receipt existant :
  - `connection` : le `ConnectionContext` OAuth de la session (identifiant, assurance, source de preuve, date), sans principal ni client ;
  - `repository`, `project`, `mapping` : `src/governedContext/receiptReferences.ts` ne les tire que des couches `VERIFIED` de la réalité projet du dépôt de la session et du périmètre D1, avec provenance et heure d'observation ; pas de projet sans dépôt, pas de mapping sans projet ;
  - codes explicites : `RECEIPT_CONNECTION_UNVERIFIED`, `RECEIPT_REPOSITORY_UNVERIFIED`, `RECEIPT_PROJECT_UNVERIFIED`, `RECEIPT_MAPPING_UNVERIFIED`, `RECEIPT_REFERENCE_BINDING_MISMATCH`, `RECEIPT_PROJECT_REFERENCES_UNOBSERVED`.
- **Câblage.** Le service de session reçoit un observateur optionnel, appelé seulement pour une session visible. En production, les outils de session lisent paresseusement le contexte gouverné de la même session. Une observation en échec ne bloque jamais l'acquittement ; sans observateur, la forme historique est inchangée.
- **Preuves** : RED `fbcb140`, CI #2252 (`37288080576`) : 901 tests, 1 échec attendu (module absent). GREEN local : typecheck, build, docs, gouvernance, GWC, secrets, readiness et `git diff --check` verts ; suite complète 905/905.
- **NEXT_ACTION** : CI exact-head de la PR #248, merge exact-head, Governed Deploy, attestation OIDC read-only, puis clôture de `TB-W3-D3-01`.

## 2026-10-05 — W3 D2 Effective Capabilities — DONE et attesté

- **Fusion et CI** : PR #246 fusionnée sous garde exact-head depuis `28c1e0ca82892c20db731c050f68f1d8be2a50f8` au merge `1e4b78fd0c7958d4a1b6becc8a9f59f320836e5a`.
  - RED CI #2246 (1 échec attendu) ; CI PR `37286750114` (#2247, 898 tests) ; CI main `37286964026` (#2248).
  - Governed Deploy `37286964083` (#121) SUCCESS, « Deployment attested for exact SHA ».
- **Attestation OIDC read-only** :
  - `mcp_git_status` run `37287158288` : S1 `main@1e4b78f`, worktree propre, push désactivé.
  - `docker_status` run `37287161565` : conteneur healthy (redémarré par le deploy #121).
- **Program Backlog** :
  - `TB-W3-D2-01 = DONE` ; c'est l'unique lot de `PB-D2`, d'où `PB-D2 = DONE` (20 work items DONE).
  - Portés par `TB-W3-OAUTH-WRITE-SCOPE-01` : l'autorisation attestée (preuve de scopes OAuth de la connexion ; d'ici là, chaque capacité reste `AUTHORIZATION_UNATTESTED`) et l'éligibilité de dispatch fondée sur les capacités (différée par DISPATCH-02/03 vers D2).
  - Limite connue : le registre V1 migré (`migration_pending`) laisse les lectures déclarées `UNKNOWN` et `readLogs` et toutes les mutations `BLOCKED` jusqu'à un mapping validé.
  - Deviennent READY : `TB-W3-D3-01`, `TB-W3-PRW-01`, `TB-W3-PRW-02` et les couches GGCC GitHub `REPO-BRANCH`, `COMMIT-FILE`, `PR-REVIEW`, `ACTIONS`, `RELEASES-DEPLOYMENTS`, `ISSUES-PROJECTS`. Restent READY : `TB-W3-A3-02` (blocage local), `TB-W3-GGCC-GIT-READ`, `TB-W4-K-01`.
  - Aucun Task, session, lock ou mutation.
- **NEXT_ACTION** : `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` → `TB-W3-D3-01`, Bootstrap Receipt Enrichment : références prouvées de connexion, dépôt, projet et mapping dans le receipt existant, sans secret.

## 2026-10-05 — W3 D2 Effective Capabilities — GREEN candidate

- **Reprise current-first.** `main=9936325c773de58c9e1114f0094b2e477a6fde12` (D1 clôturé, PR #245). Aucune nouvelle intake ni consigne propriétaire (#235/#236/#177 déjà réconciliées). `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` : A3.2 reste un blocage local (claim runtime) ; `TB-W3-D2-01` est retenu.
- **Préflight runtime (08:38Z)** : tasks `37284843087` (révision 242 : `TASK-20260920-003` BLOCKED, `TASK-20260929-001` READY), sessions `37284845657` (2 EXPIRED), locks `37284848385` (0 actif). Aucune collision sur `governance:effective-capabilities`.
- **Livré (GW-11, SLOT-11).** `GovernedOperationalContext.effectiveCapabilities` (`src/governedWorkflow/governance/projectCapabilities.ts`) : une entrée par classe GitRegistry du périmètre prouvé (`READ`, `WRITE`, `PRODUCTION_EFFECT`, `DESTRUCTIVE` ; dépôt ou serveur), intersection en échec fermé de sept dimensions :
  - `DECLARED` : mapping `validated`/`active` seulement ;
  - `IDENTITY` : sujet OAuth et identité GitHub courante du même principal ;
  - `TARGET` : couches de réalité ;
  - `GITHUB` : état de travail de ce dépôt, pour les mutations du dépôt ;
  - `GOVERNANCE` : règles D1, avec règles bloquantes et obligations nommées ;
  - `PRECONDITIONS` : entrées exactes du WRITE gate, sur la liste complète des locks ;
  - `AUTHORIZATION` : `UNKNOWN`, faute d'autorité qui l'atteste.
- **Résultat sur MCP** (registre V1 migré, `migration_pending`) : lectures déclarées `UNVERIFIED` (déclaration non validée, autorisation inattestée), `readLogs` et toutes les mutations `BLOCKED`. Aucune capacité n'est effective ; le gate reste shadow.
- **Preuves** : RED `699aaad`, CI #2246 (`37286285263`) : 892 tests, 1 échec attendu (module absent). GREEN local : typecheck, build, docs, gouvernance, GWC, secrets, readiness et `git diff --check` verts ; suite complète 898/898.
- **NEXT_ACTION** : CI exact-head de la PR #246, merge exact-head, Governed Deploy, attestation OIDC read-only, puis clôture de `TB-W3-D2-01`.

## 2026-10-05 — W3 D1 Existing Governance Inheritance — DONE et attesté

- **Fusion et CI** : PR #244 fusionnée sous garde exact-head depuis `57a5ef852c9412a8bb3447f3991b8921be7c8abf` au merge `87109f4153cea8d208c861e7ba456e617e3e4d24`.
  - RED CI #2240 (1 échec attendu) ; CI PR `37283787763` (#2241, 889 tests) ; CI main `37284001092` (#2242).
  - Governed Deploy `37284001114` (#119) SUCCESS, « Deployment attested for exact SHA » (un 502 transitoire pendant le redémarrage, puis succès).
- **Attestation OIDC read-only** :
  - `mcp_git_status` run `37284270816` : S1 `main@87109f4`, worktree propre, push désactivé.
  - `docker_status` run `37284273785` : conteneur healthy (redémarré par le deploy #119) ; l'image embarque désormais `.mcp/branch-governance.json`.
- **Program Backlog** :
  - `TB-W3-D1-01 = DONE` ; c'est l'unique lot de `PB-D1`, d'où `PB-D1 = DONE` (19 work items DONE).
  - Résiduels sans autorité d'observation portés explicitement : rulesets et protections des dépôts cibles par `TB-W3-GGCC-GH-RULESETS` (règles PR/checks/revues héritées `UNKNOWN` avec `GOVERNANCE_RULESET_NOT_OBSERVED` jusque-là) ; canal Governed Deploy du MCP par `TB-W3-GGCC-GH-RELEASES-DEPLOYMENTS`.
  - Limite connue : le registre V1 migré déclare des capacités candidates conservatrices (ni écriture ni déploiement) et un mapping MCP `migration_pending` ; `DEPLOY` et `WRITE_*` hérités restent `FORBID` tant que le registre ne déclare pas autre chose.
  - `TB-W3-D2-01` devient READY. READY : `TB-W3-A3-02` (blocage local), `TB-W3-D2-01`, `TB-W3-GGCC-GIT-READ`, `TB-W4-K-01`.
  - Aucun Task, session, lock ou mutation.
- **NEXT_ACTION** : `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` → `TB-W3-D2-01`, Effective Capabilities : intersection fail-closed de l'identité, du contexte GitHub, de la réalité projet, de la gouvernance héritée et du WRITE gate.

## 2026-10-05 — W3 D1 Existing Governance Inheritance — GREEN candidate

- **Reprise current-first.** `main=c4fb286efb38bb084013b62c6bdce533725021aa` (C345-02 clôturé, PR #243). Aucune nouvelle intake ni consigne propriétaire, y compris après la pause de limite d'usage (réobservé à 08:24Z, HEAD inchangé). `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` : A3.2 est un blocage local (claim runtime), `TB-W3-D1-01` est retenu.
- **Livré (GW-10, extension GWC-9).** `GovernedOperationalContext.governanceInheritance` projette, sur le périmètre prouvé par `projectReality`, les contraintes des autorités existantes, sans copie :
  - Gouvernance déclarée du mapping GitRegistry : `GitRegistryProjectEvidence.governanceEvidence` (additif), portée par `selectedMapping.governance`, avec provenance candidate pour un registre V1 migré.
  - Ruleset GitHub observé, pour son seul dépôt.
  - `.mcp/branch-governance.json` : lecteur borné `src/governance/branchGovernance.ts`, livré dans l'image (`Dockerfile`), sans politique par défaut.
  - Locks actifs (liste complète) et WRITE gate.
- **Règles.** 17 règles (branche, PR, checks, revues, déploiement, écriture, locks, worktree), chacune `REQUIRE`/`FORBID`/`PERMIT`/`UNKNOWN` avec ses autorités.
  - La contrainte la plus stricte l'emporte.
  - Le silence ou une preuve périmée donne `UNKNOWN`.
  - Des préfixes disjoints donnent `CONFLICT`.
  - Le déploiement n'est hérité que sur un serveur prouvé.
  - Sans périmètre prouvé : `UNVERIFIED`, aucune règle.
- **Réalité courante.**
  - MCP (`mcp-s1-production`) : branche `main`, push direct interdit (mapping, ruleset, politique), PR et brouillon requis, checks du ruleset, `DEPLOY`/`WRITE_*` interdits (capacités candidates par défaut).
  - AfricaFunds : hérite de sa branche officielle déclarée `claude/code-review-improvements-ikvuj`, sans ruleset prêté (`GOVERNANCE_RULESET_NOT_OBSERVED`).
- **Préflight runtime OIDC.**
  - 04:10Z, puis rafraîchi à 08:25Z après la pause (`workflowSha=c4fb286`, `truncated=false`).
  - File `storeRevision=242` (`37283486704`) ; 2 sessions EXPIRED (`37283489776`) ; 0 lock (`37283492893`).
  - Aucune collision sur `governance:inheritance` ; aucun claim, session ou lock créé.
- **Tests.**
  - RED `15c0f88` : modules D1 absents.
  - 8 tests d'acceptation, dont un lock de projet situé au-delà de la projection bornée.
  - Suite locale verte ; gates typecheck, build, docs, gouvernance, GWC, secrets et readiness vertes.
- **NEXT_ACTION.**
  1. CI exact-head, merge, Governed Deploy (image avec la politique), attestation OIDC S1.
  2. PR terminale D1 DONE.
  3. Recalcul : `TB-W3-D2-01` devient READY.

## 2026-10-05 — W3 C345-02 Project Reality acceptance — DONE et attesté

- **Fusion et CI** : PR #242 fusionnée sous garde exact-head depuis `9baa2da768c7f904a67bf74fe812092111045659` au merge `d4a98988b6e5327cb1b802a3d2099f634d29b82d`.
  - RED CI #2234 (1 échec attendu) ; CI PR `37261237037` (#2235) ; CI main `37261351989` (#2236).
  - Governed Deploy `37261351824` (#117) SUCCESS, « Deployment attested for exact SHA ».
- **Attestation OIDC read-only** :
  - `mcp_git_status` run `37261508259` : S1 `main@d4a9898`, worktree propre, push désactivé.
  - `docker_status` run `37261509926` : conteneur healthy (redémarré par le deploy #117).
- **Program Backlog** :
  - `TB-W3-C345-02 = DONE` ; tous les lots `PB-C345` sont DONE, d'où `PB-C345 = DONE` (18 work items DONE).
  - Résiduels sans autorité d'observation portés explicitement : observation d'ingress (domaine → reverse proxy → port → runtime) et service des domaines par `TB-W4-I1-01` ; tête exacte des composants du TargetContext par `TB-W3-GGCC-GIT-READ`.
  - `TB-W3-D1-01` devient READY. READY : `TB-W3-A3-02` (blocage local), `TB-W3-D1-01`, `TB-W3-GGCC-GIT-READ`, `TB-W4-K-01`.
  - Aucun Task, session, lock ou mutation.
- **NEXT_ACTION** : `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` → `TB-W3-D1-01`, Existing Governance Inheritance (GW-10) sur la réalité projet prouvée.

## 2026-10-05 — W3 C345-02 Project Reality acceptance — GREEN candidate

- **Reprise current-first.** `main=9afadd753e9c4d4cf882ad5fc7e0d4154cb4a25d` (C5 clôturé, PR #241) ; CI main #2233 et Governed Deploy #116 réussis. Aucune nouvelle intake ni consigne propriétaire (#235/#236/#177 déjà réconciliées). `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` : A3.2 est un blocage local (claim runtime) ; `TB-W3-C345-02` est retenu.
- **Livré.** `src/github/projectReality.ts` compose les résolutions existantes en une réalité projet. Le service de contexte gouverné la projette (`GovernedOperationalContext.projectReality`), calculée une seule fois quel que soit le chemin de cache.
  - Couches : `REPOSITORY` (GW-05), `PROJECT` (GW-06), `SERVER` (GW-07), `RUNTIME` (GW-08), `INGRESS` (sans autorité), `DOMAIN` (GW-09).
  - États : `VERIFIED`/`UNVERIFIED`/`STALE`/`AMBIGUOUS`/`CONFLICT`/`NONE`, avec codes et provenance du résolveur, première couche bloquante, contradictions, et identifiants issus des seules couches vérifiées.
- **Preuve en chaîne.** Une couche n'est `VERIFIED` que si sa résolution est courante, que les couches amont sont `VERIFIED` et qu'elle leur est liée. Sinon, `PROJECT_REALITY_UPSTREAM_UNVERIFIED` ou un `CONFLICT` sur `PROJECT_REALITY_*_BINDING_MISMATCH`. Les contradictions des résolveurs restent visibles.
- **Acceptation sur fixtures réelles.**
  - Registre versionné et carte serveur réels.
  - AfricaFunds multi-dépôts (`api_opcv` + `front_end_opcvm` sur `s2`, MULTI_RUNTIME, surface API + FRONTEND observée) : les deux dépôts composent la même réalité. Elle reste `UNVERIFIED` sur `INGRESS`.
  - Chaîne MCP réelle (mapping V1 sans rôle) : `RUNTIME_COMPONENT_UNVERIFIED`, domaine `DOMAIN_OBSERVATION_UNAVAILABLE`, ingress `INGRESS_OBSERVATION_UNAVAILABLE`.
  - Chaîne MCP de bout en bout (session → service → collecteur) : miss, rafraîchissement, hit (`memory_cache`) et expiré (`STALE`).
  - Session liée à un autre dépôt (B3.2) : aucune réalité empruntée.
  - Absence prouvée (`NO_RUNTIME`, `DOMAIN_NONE_CONFIRMED`, `INGRESS_NONE_WITHOUT_DOMAIN`) : `VERIFIED`.
- **Résiduels C4/C5.**
  - Ingress `UNVERIFIED` faute d'autorité.
  - Domaines prouvés seulement par observation courante.
  - `TargetContext` Live State inchangé : aucun composant ne reçoit d'observation non prouvée. La tête exacte par composant relève d'une autorité Git par dépôt (GGCC Git READ).
- **Préflight runtime OIDC** (03:48Z, `workflowSha=9afadd7`, `truncated=false`) :
  - file `storeRevision=242` (`37260856626`) ;
  - 2 sessions non closes, toutes EXPIRED (`37260858362`) ;
  - 0 lock (`37260859925`).
  - Aucune collision sur `project:reality-e2e` ; aucun claim, session ou lock créé.
- **Tests.**
  - RED `1556dfa` : module absent.
  - 8 tests d'acceptation.
  - Suite locale 879/879 ; gates typecheck, build, docs, gouvernance, GWC, secrets et readiness vertes.
- **NEXT_ACTION.**
  1. CI exact-head, merge, Governed Deploy, attestation OIDC S1.
  2. PR terminale C345-02 DONE.
  3. Recalcul : `TB-W3-D1-01` devient READY.

## 2026-10-05 — W3 C5 Domain Resolution — DONE et attesté

- **Fusion et CI** : PR #240 fusionnée sous garde exact-head depuis `12dda80aa3bbb6f3097a9aa1be3a4f5ba8b932ba` au merge `9131bd8c2983377a62afbdb559bc3cf2392f1b5d`.
  - RED CI #2228 (1 échec attendu) ; CI PR `37259206625` (#2229) ; CI main `37259332125` (#2230).
  - Governed Deploy `37259332214` (#115) SUCCESS, « Deployment attested for exact SHA ».
- **Attestation OIDC read-only** :
  - `mcp_git_status` run `37259482198` : S1 `main@9131bd8`, worktree propre, push désactivé.
  - `docker_status` run `37259484407` : conteneur healthy.
- **Program Backlog** :
  - `TB-W3-C5-01 = DONE` ; `PB-C345` reste `PARTIALLY_IMPLEMENTED`.
  - Le résiduel « service des domaines » (aucune autorité d'observation de domaine) est porté explicitement par `TB-W3-C345-02` et `TB-W4-I1-01`.
  - `TB-W3-C345-02` devient READY. READY : `TB-W3-A3-02` (blocage local), `TB-W3-C345-02`, `TB-W3-GGCC-GIT-READ`, `TB-W4-K-01`.
  - Aucun Task, session, lock ou mutation.
- **NEXT_ACTION** : `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` → `TB-W3-C345-02`, acceptation Project Reality (repository → project → server → runtime → domain sur fixtures MCP et multi-dépôts, avec les résiduels C4/C5).

## 2026-10-04 — W3 C5 Domain Resolution — GREEN candidate

- **Reprise current-first.** `main=538394a290c6f461f3d6c87a173ef87d08751f56` (C4 clôturé, PR #239). Aucune nouvelle intake ni consigne propriétaire. `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` : A3.2 est un blocage local (claim runtime), `TB-W3-C5-01` est retenu.
- **Livré (chaîne C2 → C3 → C5 du collecteur GitHub gouverné).** `domainResolution` est projeté après les résolutions projet et serveur.
  - `GitRegistryProjectEvidence.domainEvidence` (additif) porte les déclarations du GitRegistry V2 :
    - côté projet : `publicDomain`, `publicApi`, `historicalVhosts` ;
    - côté mapping : `domain`, `domainVerified`.
  - `src/github/domainResolution.ts` appelle le résolveur GW-09 (`resolveDomain`) avec ces déclarations et l'observation courante du serveur résolu.
- **Observation absente.** Aucune autorité d'observation de domaine n'existe dans le runtime. Le point d'injection `readDomainObservation` ne répond rien par défaut, d'où `DOMAIN_OBSERVATION_UNAVAILABLE` (`UNVERIFIED`, jamais `NONE`). Le résiduel est porté par C345-02 et I1.
- **Fail-closed.**
  - Projet `NONE`/`AMBIGUOUS`/non vérifié.
  - Serveur non résolu → `DOMAIN_SERVER_UNVERIFIED`.
  - Déclarations absentes ou invalides → `DOMAIN_REGISTRY_UNAVAILABLE`.
  - Observation malformée → `DOMAIN_OBSERVATION_UNAVAILABLE`.
  - Observation périmée → `DOMAIN_EVIDENCE_STALE`.
  - Serveur observé différent → `DOMAIN_SERVER_MISMATCH`.
  - Domaine observé non déclaré ou déclaré non observé → `UNVERIFIED`.
  - Vhost historique déclaré actif → `DOMAIN_HISTORICAL_DECLARATION_CONFLICT`.
  - `protectedApplications` n'est jamais lu.
  - Cache : miss → `DOMAIN_PROJECT_UNVERIFIED` ; expiré → `UNVERIFIED/STALE` sans surface.
- **Réalité courante (registre versionné).** Le mapping MCP migré `mcp-s1-production` déclare `mcp.wealthtechinnovations.com` ; AfricaFunds et Stablecoin déclarent leurs domaines publics. Tous restent `UNVERIFIED` faute d'observation.
- **Préflight runtime OIDC** (23:22Z, `workflowSha=538394a`, `truncated=false`) : file `storeRevision=242` (`37243482320`) ; 2 sessions non closes, toutes EXPIRED (`37243484120`) ; 0 lock (`37243485726`). Aucune collision sur `project:domain-resolution` ; aucun claim, session ou lock créé.
- **Tests.** RED `b02b58e` (module C5 absent). 6 tests ciblés : preuve registre, composition GW-09, absence d'autorité, fail-closed, lecture seule et listes protégées, collecteur miss/hit/stale/absence. Suite locale 869/869 ; gates typecheck, build, docs, gouvernance, GWC, secrets et readiness vertes.
- **NEXT_ACTION.**
  1. CI exact-head, merge, Governed Deploy, attestation OIDC S1.
  2. PR terminale C5 DONE.
  3. Recalcul : `TB-W3-C345-02` devient READY.

## 2026-10-04 — W3 C4 Runtime Resolution — DONE et attesté

- **Fusion.** PR #238 fusionnée sous garde exact-head : head `130a839d94eeacd521b9dde41ac75fba19c9215f`, merge `4654c9edb57e37806eb9783f2b5d863301b50d01`.
- **CI et déploiement.** RED CI #2222 (1 échec attendu) ; CI PR `37242618489` (#2223) ; CI main `37242741995` (#2224) ; Governed Deploy `37242742016` (#113) SUCCESS, « Deployment attested for exact SHA ».
- **Attestation OIDC read-only.**
  - `mcp_git_status` run `37242868231` : S1 `main@4654c9e`, worktree propre, push désactivé.
  - `docker_status` run `37242870056` : conteneur healthy, publié sur `127.0.0.1:8787` (preuve côté agent uniquement).
- **Program Backlog.**
  - `TB-W3-C4-01 = DONE` ; `PB-C345` reste `PARTIALLY_IMPLEMENTED`.
  - Résiduels explicites portés par `TB-W3-C345-02` : lien d'ingress domaine → proxy → port → runtime, et composants TargetContext non déclarés.
  - READY : `TB-W3-A3-02` (blocage local), `TB-W3-C5-01`, `TB-W3-GGCC-GIT-READ`, `TB-W4-K-01`.
  - Aucun Task, session, lock ou mutation.
- **NEXT_ACTION.** `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` → `TB-W3-C5-01` (résolution domaine GW-09, après C2/C3).

## 2026-10-04 — W3 C4 Runtime Resolution — GREEN candidate

- **Reprise current-first.**
  - `main=e6ea0d853e03f3100c0cd13fad297650f688e936` : convergence #235/#236 fusionnée, CI main #2221 et Governed Deploy #112 SUCCESS.
  - Commentaires de convergence postés sur #235 et #236, qui restent ouvertes ; aucune nouvelle intake.
  - `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` : `TB-W3-A3-02` reste un blocage local (`TASK-20260929-001` READY non réclamée, mais un claim exige une session runtime) ; `TB-W3-C4-01` est retenu.
- **Livré (chaîne B1 → B2 → C2 → C3 → C4 du collecteur GitHub gouverné).** `runtimeResolution` est projeté après `serverResolution`.
  - `src/github/runtimeResolution.ts` appelle le résolveur GW-08 (`resolveRuntime`) avec :
    - les composants du projet déclarés par le GitRegistry V2 (projet enregistré, ou mapping sélectionné s'il déclare son rôle) ;
    - les observations des autorités d'observation existantes, rattachées au composant de leur dépôt.
  - Live State fournit l'observation du runtime MCP (`src/liveState/runtimeObservation.ts`, lu sans nouvelle collecte). `parseRuntimeObservation` conserve le label compose borné (`composeProject`), d'où `DOCKER_COMPOSE` ou `DOCKER`. L'identifiant du serveur lu par Live State devient une constante partagée.
  - Le GitRegistry V2 ne déclare aucun runtime : rien n'est recoupé ni inventé.
  - Ports et reverse proxy : aucune autorité d'observation runtime (l'attestation exclut le réseau). Résiduel explicite pour C5/C345.
- **Fail-closed.** Chaque cas reste `UNVERIFIED`, jamais `NO_RUNTIME` :
  - serveur non résolu → `RUNTIME_SERVER_UNVERIFIED` ;
  - composant non prouvable (mapping V1 sans rôle, projets multiples, dépôt partagé par deux composants) → `RUNTIME_COMPONENT_UNVERIFIED` ;
  - aucune observation pour le projet → `RUNTIME_OBSERVATION_MISSING` ;
  - observation illisible ou malformée → `RUNTIME_OBSERVATION_UNAVAILABLE` ;
  - Live State périmée → `RUNTIME_EVIDENCE_STALE` ;
  - serveur du registre différent du serveur observé → `RUNTIME_SERVER_MISMATCH` ;
  - cache miss → `RUNTIME_SERVER_UNVERIFIED` ; cache expiré → `UNVERIFIED/STALE` sans liaisons.
- **Réalité courante.** Le mapping `Patricked-code/MCP` du registre versionné est V1, sans `componentRole` ni projet enregistré : sa résolution runtime reste `RUNTIME_COMPONENT_UNVERIFIED` tant que le registre ne déclare pas ce composant. Les projets S2 n'ont aucune autorité d'observation runtime.
- **Préflight runtime OIDC** (22:55Z, `workflowSha=e6ea0d8`, `truncated=false`) :
  - file `storeRevision=242` (`37241845033`) ;
  - 2 sessions non closes, toutes EXPIRED (`37241846646`) ;
  - 0 lock (`37241848464`) ;
  - aucune collision sur `project:runtime-resolution`. Aucun claim, session ou lock créé.
- **Tests.**
  - RED `5957c69` : modules C4 absents.
  - 7 tests ciblés : label compose, adaptateur Live State, composants, composition GW-08, fail-closed, lecture seule, collecteur miss/hit/stale/indisponible.
  - Suite locale 861/861 ; gates typecheck, build, docs, gouvernance, GWC, secrets et readiness vertes.
- **NEXT_ACTION.**
  1. CI exact-head, merge, Governed Deploy, attestation OIDC S1.
  2. PR terminale C4 DONE.
  3. Recalcul : C345-02 dépend de C4 et C5 ; prochain lot `TB-W3-C5-01`.

## 2026-10-04 — Convergence des intakes #235 (finalisation continue) et #236 (Super Admin Cockpit) — GREEN candidate

- **Reprise current-first** (`main=0ac9ecf70adab117f2175ef2451fc62fe15abac7`, C3 clôturé ; CI main #2218 `37239857289` et Governed Deploy #111 `37239857290` SUCCESS).
  - Réobservation des intakes : #235 et #236 ouvertes et non consommées. CLAUDE.md §7.1 étape 3 impose de les réconcilier avant tout autre lot ; C4 attend donc cette convergence.
  - PR ouvertes : #207 (A3.2, autre session) et des drafts historiques, sans collision.
- **#235** (`INTAKE-235`, `ACCEPT_WITH_ADAPTATION`) : renforcement de `PROGRAM_AUTO_CONTINUE`, sans seconde boucle.
  - Les 22 sections sont cartographiées sur les autorités existantes : 19 `DUPLICATE`, 3 `COMPLEMENT`.
  - Complément §16/§22 : `executionModel.terminalCondition`, dont la déclaration est `GLOBAL_MCP_COMPLETE`. Elle compte 4 dimensions et 13 critères de succès. Le chemin positif et les chemins négatifs y sont explicites.
  - Complément §16 : `PB-MCP-TERMINAL` / `TB-W4-MCP-FINAL-ACCEPTANCE`, qui dépend des preuves des dimensions : `TB-W3-F-05`, `TB-W4-I3-01`, `TB-W4-J1-01`, `TB-W4-J2-01`, `TB-W4-K-12`, `TB-W4-GGCC-E2E` et `TB-W3-OAUTH-WRITE-SCOPE-01`.
  - Complément §21 : `agentHandoffContract.globalStopReport`, avec 17 champs obligatoires et 7 conditions d'arrêt. Il affine `globalStopOnlyWhen` sans le remplacer.
- **#236** (`INTAKE-236`, `ACCEPT_WITH_ADAPTATION`) : `PB-K` (slot `cockpit.super-admin`, mode `EXTEND`) reçoit `TB-W4-K-01..12` en W4. Chaque lot a un collision domain `cockpit:*` dédié.
  - K-01 (shell, design system, baseline sécurité, Command Center read-only) est READY : il ne dépend que de `TB-W3-DISPATCH-03` et `TB-W4-G3-01`, tous deux DONE.
  - Vues read-only après leurs projections : K-05 après C345/GGCC Git READ, K-06 après C4, K-07 après D2/A3.2/`mcp:write`.
  - Actions après D2/PRW/GGCC (K-08/K-09), provisioning après E/F (K-10), observabilité après H/I/audit GGCC (K-11), acceptation E2E en K-12.
  - Inventaire §44 : `docs/governance/super-admin-cockpit-convergence-20261004.json`. Stack Express SSR conservée : 5 helpers d'échappement à factoriser, CSP seulement sur la page de consentement OAuth, aucun script client. Déploiement : serveur MCP existant via le Governed Deploy.
- **Contrôle machine** : `validateProgramBacklogConvergence` → `terminalAcceptanceGaps`. Il signale :
  - un blueprint obligatoire qui n'est pas un ancêtre de l'acceptation terminale ;
  - un lot `CONDITIONAL`/`DEFERRED` qui la bloquerait ;
  - un blueprint terminal absent.
  L'extracteur ROADMAP couvre aussi `CHANTIER K` (`ROADMAP:34`).
- **Program Backlog** : 94 blueprints (25 DONE, 5 READY, 52 BLOCKED, 7 DEFERRED, 5 CONDITIONAL) ; 41 work items (17 DONE). Contrôle structurel : aucun blueprint ni work item existant modifié.
  - READY dérivés : `TB-W3-A3-02` (blocage local), `TB-W3-C4-01`, `TB-W3-C5-01`, `TB-W3-GGCC-GIT-READ`, `TB-W4-K-01`.
  - Aucun Task, session, claim, lock ou mutation serveur.
- **Tests** : RED `cfc922c` (`tests/programIntakes235to236Convergence.test.ts`, 7/7 en échec attendu) ; GREEN 7/7 en local.
- **NEXT_ACTION** :
  1. CI exact-head, puis merge.
  2. Commentaires de convergence sur #235 et #236, qui restent ouvertes : #235 jusqu'à `GLOBAL_MCP_COMPLETE`, #236 jusqu'à `PB-K` DONE.
  3. Ensuite `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` → `TB-W3-C4-01`.

## 2026-10-04 — W3 C3 Server Resolution — DONE et attesté

- PR #233 fusionnée sous garde exact-head depuis `eaacf048f50ab9ecbaec252b55b0492a43ff0629` au merge `dbc5a5062716ae2fd186d36c4f54e97204ede9a3` ; RED CI #2213 (1 échec attendu), CI PR `37224921479` (#2214), CI main `37225005005` (#2215), Governed Deploy `37225005052` (#110) SUCCESS (« Deployment attested for exact SHA »).
- Attestation OIDC read-only : `mcp_git_status` run `37225118082` → S1 `main@dbc5a50`, worktree propre, push désactivé ; `docker_status` run `37225120093` → conteneur healthy.
- Program Backlog : `TB-W3-C3-01 = DONE` ; `PB-C345` passe `PARTIALLY_IMPLEMENTED` ; dépendants directs recalculés : `TB-W3-C4-01` et `TB-W3-C5-01` READY (`TB-W3-C345-02` reste BLOCKED). READY : `TB-W3-A3-02`, `TB-W3-C4-01`, `TB-W3-C5-01`, `TB-W3-GGCC-GIT-READ`. Aucun Task, session, lock ou mutation.
- NEXT_ACTION : `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` → `TB-W3-C4-01` (résolution runtime GW-08 consommant `serverResolution`), A3.2 restant réservé à une session runtime.

## 2026-10-04 — W3 C3 Server Resolution — GREEN candidate

- Reprise current-first : `main=9a79c7a1b822e5717f2931c069369516f94a241a` (DISPATCH-03 et `PB-DISPATCH` clôturés, #222 fermée). Réobservation des intakes : aucune intake ouverte ni supervision nouvelle. `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` : A3.2 écarté (claim runtime local), `TB-W3-C3-01` retenu.
- Livré (chaîne B1 → B2 → C2 → C3 du collecteur GitHub gouverné existant) : `serverResolution` est projeté juste après `projectResolution` en appelant le résolveur GWC GW-07 (`resolveServer`) ; `src/github/serverResolution.ts` compose les liaisons serveur du GitRegistry V2 (`GitRegistryProjectEvidence.serverBindings`, additif), l'identité serveur canonique (serveurs gérés par le runtime également déclarés dans `.mcp/server-map.json`, sans renommer les ids stockés) et la preuve registre lue en direct. Chemin déclaré ≠ chemin vérifié : seul `realPathVerified` du registre atteste un chemin réel ; un registre V1 migré en mémoire est signalé (`git_registry_v2_candidate_from_v1`).
- Fail-closed : registre absent ou invalide → `SERVER_REGISTRY_UNAVAILABLE` ; serveur inconnu ou non déclaré → `SERVER_ID_UNVERIFIED` ; carte serveur absente → `SERVER_CANONICAL_ID_SET_INVALID` (le résolveur GW-07 retourne désormais cette raison pour un ensemble canonique vide au lieu d'une exception) ; cache miss → `SERVER_PROJECT_UNVERIFIED` ; preuve expirée → `UNVERIFIED/STALE` sans serveur ni candidats. Aucun appel SSH, aucune écriture GitRegistry, aucune autorisation inférée, aucune donnée de connexion projetée.
- Préflight runtime OIDC (18:29Z, `truncated=false`) : file `storeRevision=242` (`37224598839`), 2 sessions non closes toutes EXPIRED (`37224600485`), 0 lock (`37224602027`) ; aucune collision sur `project:server-resolution`. Aucun claim/session/lock créé.
- Tests : RED `a8b8670` (CI #2213 : 839/840, 1 échec attendu) ; 6 tests ciblés (preuve registre, composition GW-07, désaccord registre/configuration, fail-closed, lecture seule, collecteur miss/hit/stale) ; suite locale 845/845.
- NEXT_ACTION : CI exact-head, merge, Governed Deploy, attestation OIDC S1, PR terminale C3 DONE, puis recalcul (C4/C5 dépendent de C3).

## 2026-10-04 — W3 DISPATCH-03 Connected-agent next-work projection — DONE et attesté ; PB-DISPATCH DONE

- PR #231 fusionnée sous garde exact-head depuis `ed100d68e7d8204c5c66761f5efe3c8055f86099` au merge `6df23b91551a97cdf10968c22071036d5942f11b` ; RED CI #2207 (1 échec attendu), CI PR `37223273561` (#2208, 837/837), CI main `37223380722` (#2209), Governed Deploy `37223380611` (#108) SUCCESS (« Deployment attested for exact SHA »).
- Attestation OIDC read-only : `mcp_git_status` run `37223532065` → S1 `main@6df23b9`, worktree propre, push désactivé ; `docker_status` run `37223533843` → conteneur healthy.
- Program Backlog : `TB-W3-DISPATCH-03 = DONE` ; `PB-DISPATCH = DONE` (DISPATCH-01..03 attestés) ; couverture `issue:222` DONE ; READY recalculés : `TB-W3-A3-02`, `TB-W3-C3-01`, `TB-W3-GGCC-GIT-READ`. Évolutions différées conservées chez leurs propriétaires (D2, MULTI_PROJECT_LIVE_STATE, H/I, DONE runtime → blueprint). Aucun Task, session, lock ou mutation.
- NEXT_ACTION : clôturer l'intake #222 après fusion, puis `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` → `TB-W3-C3-01` (A3.2 restant réservé à une session runtime).

## 2026-10-04 — W3 DISPATCH-03 Connected-agent next-work projection — GREEN candidate

- Reprise current-first : `main=3177919faabc2fe4615746651d1ab26de9b62682` (DISPATCH-02 clôturé). Réobservation des intakes : aucune nouvelle intake ni supervision propriétaire (#222 ne porte que le commentaire de convergence). `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` : A3.2 écarté (claim runtime local), `TB-W3-DISPATCH-03` retenu.
- Livré : `src/governance/nextWorkProjection.ts` (`deriveNextWork`, fonction pure) projette pour la session demandeuse, dans l'ordre, la reprise de sa tâche active, le claim de la première tâche exécutable compatible, puis la matérialisation du premier blueprint READY sans collision ; un candidat bloqué localement (scope actif, lock d'une autre session, intention terminale ou équivalente active) est sauté et listé (20 au plus). Les règles de sélection sont celles de la file (exports partagés de `taskQueue.ts`) et l'intention est celle de `mcp_materialize_program_blueprint` : aucune logique parallèle.
- Current-State Inventory : champ `nextWork` (projection chargée une fois par processus depuis la révision déployée ; échec → `PROGRAM_PROJECTION_UNAVAILABLE`, jamais d'inventaire en échec) ; `mcp_materialize_program_blueprint` ajouté à `bootstrap.order` avant le claim. `claimNextTask` saute un candidat bloqué localement si un autre est compatible et conserve sinon `TASK_RESOURCE_CONFLICT` / `TASK_LOCK_CONFLICT`. Le `nextAction` du contexte gouverné suit `nextWork` lorsqu'il a été calculé pour sa session ; une tâche possédée reprenable garde sa propre action, une tâche possédée BLOCKED ne bloque plus la session ; sans `nextWork`, comportement historique.
- Préflight runtime OIDC (17:58Z, `truncated=false`) : file `storeRevision=242` (`37222548025`), 2 sessions non closes toutes EXPIRED (`37222549516`), 0 lock (`37222551125`) ; aucune collision sur `orchestration:task-dispatch`. Aucun claim/session/lock créé.
- Tests : RED `8e772a9` (CI #2207 : 826/827, 1 échec attendu) ; 11 tests ciblés (projection pure, cohérence avec l'outil de matérialisation, file atomique réelle bout-en-bout, inventaire, contexte gouverné) ; suite locale 837/837.
- NEXT_ACTION : CI exact-head, merge, Governed Deploy, attestation OIDC S1, PR terminale DISPATCH-03 DONE (et `PB-DISPATCH` DONE), fermeture de #222, puis `TB-W3-C3-01`.

## 2026-10-04 — W3 DISPATCH-02 Resume-owned-first governed claim — DONE et attesté

- PR #229 fusionnée sous garde exact-head depuis `95783727c9c18ee48846a02d4a4d1a1b1aad8af3` au merge `870305fc814773d8fb10f0a4fc2480a74885e46f` ; RED CI #2201 (4 échecs attendus), CI PR `37221364113`, CI main `37221468356` (#2203), Governed Deploy `37221468346` (#106) SUCCESS.
- Attestation OIDC read-only : `mcp_git_status` run `37221611227` → S1 `main@870305f`, worktree propre, push désactivé ; `docker_status` run `37221613056` → conteneur healthy.
- Program Backlog : `TB-W3-DISPATCH-02 = DONE` ; `PB-DISPATCH` reste `PARTIALLY_IMPLEMENTED` ; `TB-W3-DISPATCH-03` devient READY. Aucun Task, session, lock ou mutation.
- NEXT_ACTION : `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` → `TB-W3-DISPATCH-03` (projection next-work), A3.2 restant réservé à une session runtime.

## 2026-10-04 — W3 DISPATCH-02 Resume-owned-first governed claim — GREEN candidate

- Reprise current-first : `main=ef22f55ed715c664154f1b9ee550888a82654f00` (DISPATCH-01 clôturé). `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` : A3.2 écarté (claim runtime local), `TB-W3-DISPATCH-02` retenu ; aucune nouvelle intake.
- Livré (extension de `queue.claimNextTask` / `mcp_claim_next_governed_task`) : une session reprend d'abord sa tâche active possédée (CLAIMED à VERIFYING) — lecture sans mutation — avant tout nouveau claim ; une tâche possédée BLOCKED ne la bloque pas ; aucune tâche possédée n'est prise par une autre session ; l'outil transmet le TargetScope de la session (sans scope : tâches historiques seulement ; avec scope : tâches incluses dans le scope). Appel interne sans option : comportement inchangé.
- Préflight runtime OIDC (17:37Z, `truncated=false`) : file `storeRevision=242` (`37221201045`), aucune session active (`37221202752`), 0 lock (`37221204492`) ; aucune collision sur `orchestration:task-dispatch`. Aucun claim/session/lock créé.
- Tests : RED `fd1bfdd` (4 échecs ciblés, 1 garde-fou déjà vert) ; 5 tests ciblés sur une vraie file atomique ; suite locale 825/825.
- NEXT_ACTION : CI exact-head, merge, Governed Deploy, attestation OIDC S1, PR terminale DISPATCH-02 DONE, puis `TB-W3-DISPATCH-03`.

## 2026-10-04 — W3 DISPATCH-01 Blueprint-bound governed materialization — DONE et attesté

- PR #227 fusionnée sous garde exact-head depuis `66bd5b768296217a195fc5119e3b778e87a2f348` au merge `c5fc1d78ea4213791fa38ba67f3fcf4b7ed535d0` ; RED CI #2195 (2 échecs attendus), CI PR `37220630483`, CI main `37220729943` (#2197), Governed Deploy `37220729894` (#104) SUCCESS.
- Attestation OIDC read-only : `mcp_git_status` run `37220863383` → S1 `main@c5fc1d7`, worktree propre, push désactivé ; `docker_status` run `37220865029` → conteneur healthy.
- Program Backlog : `TB-W3-DISPATCH-01 = DONE` ; `PB-DISPATCH = PARTIALLY_IMPLEMENTED` ; `TB-W3-DISPATCH-02` devient READY. Aucun Task, session, lock ou mutation.
- NEXT_ACTION : `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` → `TB-W3-DISPATCH-02` (claim resume-owned-first), A3.2 restant réservé à une session runtime.

## 2026-10-04 — W3 DISPATCH-01 Blueprint-bound governed materialization — GREEN candidate

- Reprise current-first : `main=21dc3e43984fd684f5013991dc4de57885b9fd4e` (B3.2 clôturé, #220 fermé). `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` : A3.2 écarté (claim runtime local), `TB-W3-DISPATCH-01` retenu ; aucune nouvelle intake ni consigne propriétaire.
- Livré (intake #222, EXPOSE sur l'autorité existante) : outil `mcp_materialize_program_blueprint` → `queue.reconcileIntent` avec une intention construite par le serveur (`intentKey = program:<id>`, scopes = collision domains du blueprint, résumé portant le digest de la projection). La readiness est recalculée depuis la projection déployée avec la bibliothèque du dépôt (copiées dans l'image) ; BLOCKED/DEFERRED/CONDITIONAL/DONE/inconnu/sans domaine → refus fail-closed.
- Idempotence : relance → `CONTINUATION` ; tâche active équivalente (même ensemble exact de scopes) réutilisée ; tâche terminale → `DUPLICATE` ; tâche tenue par une autre session → `CONFLICT`. Jamais de claim implicite ; session MCP non ciblée et bootstrappée exigée.
- Préflight runtime OIDC (17:23Z, `truncated=false`) : file `storeRevision=242` (`37220297251`), aucune session active (`37220298984`), 0 lock (`37220300886`) ; aucune collision sur `orchestration:task-dispatch`. Aucun claim/session/lock créé.
- Tests : RED `63ebe38` (module et outil absents) ; 7 tests ciblés sur une vraie file atomique ; suite locale 819/819 ; cartographie régénérée (137 outils) ; liste AF-32 des mutations observées en shadow mise à jour.
- NEXT_ACTION : CI exact-head, merge, Governed Deploy, attestation OIDC S1, PR terminale DISPATCH-01 DONE, puis `TB-W3-DISPATCH-02`.

## 2026-10-04 — W3 B3.2 Operator-configured server target — DONE et attesté ; PB-B3 DONE

- PR #225 fusionnée sous garde exact-head depuis `2d3d6ab4cae9ba65d80bab52066da2f8ddd84f14` au merge `93d631e5dbc61354047f0847b96d23d5cb23ba21` ; RED CI #2189 (2 échecs attendus), CI PR `37219464215`, CI main `37219562852` (#2191), Governed Deploy `37219562851` (#102) SUCCESS.
- Attestation OIDC read-only : `mcp_git_status` run `37219684472` → S1 `main@93d631e`, worktree propre, push désactivé ; `docker_status` run `37219686641` → conteneur healthy (redémarré par le déploiement).
- Program Backlog : `TB-W3-B3-02 = DONE`, `PB-B3 = DONE` (DONE 16) ; aucune cible n'est configurée sur `main` (`targetProjectIds: []`), le runtime reste donc historique jusqu'à une PR de configuration revue. Couverture multi-dépôt : acceptance GW-73 + tests B3.2. Résidus routés : observation GitHub multi-dépôt (GGCC GitHub, C3.1), preuves de composants (C3/C4), multi-projet (`MULTI_PROJECT_LIVE_STATE`).
- READY recalculé : `TB-W3-A3-02` (claim runtime `TASK-20260929-001`, local), `TB-W3-DISPATCH-01`, `TB-W3-C3-01`, `TB-W3-GGCC-GIT-READ`.
- Aucun Task, session, lock ou mutation.
- NEXT_ACTION : `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` → `TB-W3-DISPATCH-01` (matérialisation liée au blueprint, intake #222), A3.2 restant réservé à une session runtime.

## 2026-10-04 — W3 B3.2 Operator-configured server target — GREEN candidate

- Reprise current-first : `main=5bf4b799e2feefd4ddff82d525177d04b9e3fe8c` (convergence #220/#221/#222 fusionnée, CI main #2188 et Governed Deploy #101 SUCCESS). `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` : A3.2 écarté (claim runtime `TASK-20260929-001` / PR #207), `TB-W3-B3-02` retenu.
- Préflight runtime OIDC (16:57Z, `truncated=false`) : S1 `main@5bf4b79` propre (`37218643822`) ; file `storeRevision=242`, 2 tâches non terminales hors périmètre (`37218645430`) ; aucune session active (`37218647193`) ; 0 lock (`37218648802`). Aucune collision sur `context:multi-repository`. Aucun claim/session/lock créé.
- Livré (décision #220, V1 additive) : `.mcp/server-map.json > servers.S1.targetProjectIds` (vide = comportement historique, copié dans l'image comme `identity-policy.json`) ; `src/liveState/targetProject.ts` dérive le `TargetContext` singulier depuis le projet GitRegistry V2 configuré (composants non observés `UNVERIFIED`) ; cible non résolue → pas de `TargetContext` + contradiction `TARGET_PROJECT_*` ; snapshot inchangé octet pour octet sans configuration.
- Surface d'outils : `targetMappingIds` sur ouverture/reprise de session et réconciliation d'intention, scope de lock `component` — le `TargetScope` est toujours construit par le serveur (Live State ou session), jamais fourni par l'agent ; sans scope, seul `Patricked-code/MCP` est accepté (`REPOSITORY_OUT_OF_SCOPE`). Attestations client limitées au dépôt MCP ou au scope de session. Contexte gouverné : état GitHub `UNAVAILABLE` (`github_target_repository_not_observed`) pour une session sur un autre dépôt.
- Classification : `docs/governance/multi-repository-target-scope-20261004.json` remplace la classification B3.1 pour le garde-fou des littéraux (inventaire B3.1 conservé immuable) ; `currentState/service.ts` reclassé frontière d'auto-gestion ; observation GitHub multi-dépôt routée vers les lots GGCC GitHub et C3/C4.
- Tests : RED `5f14005` (module producteur et `narrowTargetScope` absents) ; 17 tests ciblés ; suite locale verte ; cartographie régénérée (136 outils, schémas open/resume/lock/intent/attestation élargis).
- NEXT_ACTION : CI exact-head, merge, Governed Deploy, attestation OIDC S1, puis PR terminale B3.2 DONE et recalcul (C3.1, GGCC-GIT-READ, DISPATCH-01).

## 2026-10-04 — Intakes #220/#221/#222 et supervision #219 — convergence dans le Program Backlog

- Reprise current-first : `main=0f8ceebbae386832f66028fd9163e81871e746f0` (HEAD des intakes : `52f6129`, seule la PR documentaire #223 est intervenue). Trois intakes ouverts le 2026-10-01 et un commentaire de supervision (#219, 2026-10-02 00:01Z) n'avaient pas été consommés ; la PR #223 consignait encore B3.2 comme « décision propriétaire en attente ».
- Classification #219 (preuves dans `SUPERVISION-219-20261002`) : `ENROLMENT_WAKE_REOBSERVE_GAP` — l'accès GitHub était disponible, mais ni `CLAUDE.md` §7.1 ni `agentHandoffContract.steps` n'imposaient de relire les issues `[PROGRAM INTAKE]` ouvertes. Correction : étape `REOBSERVE_PROGRAM_INTAKES` et §7.1 enrichi. État runtime des autres agents : `UNKNOWN`.
- #220 (`ACCEPT`) : décision propriétaire enregistrée dans `w3B3TargetSelectionGate` (`OWNER_DECISION_RECORDED`) — `OPERATOR_CONFIGURED_SERVER_TARGET` en V1 additive, minimale, réversible et rétrocompatible, sans figer « un serveur = un projet », extensible vers `MULTI_PROJECT_LIVE_STATE`. `TB-W3-B3-02` repasse en readiness dérivée : **READY**.
- #221 (`ACCEPT`) : règle `NO_SELF_CREATED_HUMAN_GATE_FOR_DEDUCIBLE_TECHNICAL_DECISIONS` (`CLAUDE.md` §7.3, `executionModel.humanGatePolicy`). Les 22 gates existantes sont cataloguées (6 `HUMAN_DECISION` avec condition admissible et source préexistante, 16 preuve/besoin/politique) ; `validateProgramBacklogConvergence` échoue désormais sur une gate non cataloguée ou une gate humaine auto-créée. La gate B3.2 est consignée comme finding de gate auto-créée ; `mcp:write` est requalifié en lot technique (`TB-W3-OAUTH-WRITE-SCOPE-01`, après A3.2), pas en décision propriétaire.
- #222 (`ACCEPT_WITH_ADAPTATION`) : cartographie existant/partiel/gaps/différé ; `PB-DISPATCH` et `TB-W3-DISPATCH-01..03` (matérialisation liée au blueprint via `mcp_reconcile_agent_intent`, claim resume-owned-first, projection next-work) séquencés juste après B3.2. `createsRuntimeTask=false` inchangé.
- Readiness : `TB-W3-A3-02`, `TB-W3-B3-02`. Aucun Task, session, lock ou mutation runtime.
- NEXT_ACTION : CI exact-head et merge de la convergence, puis `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` → `TB-W3-B3-02` (A3.2 reste réservé à une session runtime capable de réclamer `TASK-20260929-001`).

## 2026-10-02 — Lecture intégrale read-only et mémoire maître de reprise

- Lecture seule de l'intégralité du dépôt (`main@52f6129`, 599 fichiers suivis), classée en autorité actuelle / projection / provenance historique / superseded / projets spécifiques.
- Livré : `docs/governance/MASTER_RESUME_MEMORY.md` (projection non autoritative) et son entrée dans `markdown-inventory.json`. Aucun code, Task, session, lock ou mutation runtime.
- Findings consignés : `PRODUCTION_STATE.json` figé à `ba9acd1` ; `ACTIVITY_LOG.md` arrêté au 2026-08-28 ; `.mcp/agents.json` (`canDeploy=false`) à réconcilier avec le Governed Deploy (À vérifier) ; 20 doublons `docs/*.md` périmés.
- NEXT_ACTION : inchangée — décision propriétaire B3.2 (`OWNER_DECISION_B3_TARGET_PROJECT_SELECTION`) et décision `mcp:write` ; A3.2 via session runtime réclamant `TASK-20260929-001` / PR #207.

## 2026-10-01 — W4 G3 Tool Surface Attestation — DONE et attesté ; PB-G3 DONE

- PR #218 fusionnée sous garde exact-head depuis `603bd4810902402da408aa4ffb736a814da26cb5` au merge `02f2da91741da4ff36eea3f138b00155ff49bad7` ; CI PR `36941087506`, CI main `36941224841`, Governed Deploy `36941224817` SUCCESS.
- Attestation OIDC read-only : `mcp_git_status` run `36941423280` → S1 `main@02f2da9`, worktree propre, push désactivé ; `docker_status` run `36941426233` → conteneur healthy.
- Program Backlog : `TB-W4-G3-01 = DONE`, `PB-G3 = DONE` (DONE 15) ; le lien à un « head » Git n'est pas applicable à une surface d'outils client (liaison session/contexte/heure serveur, validité ≤ 300 s, comparaison au digest courant du catalogue). Ses dépendants (I1, J1, J2) restent bloqués par la chaîne H/B3.2.
- État du programme : seul `TB-W3-A3-02` reste READY, mais sa tâche runtime `TASK-20260929-001` n'est réclamée par personne et sa réclamation exige la Governed Task Queue runtime, indisponible pour cet agent GitHub-only ; la PR draft #207 porte le travail. `TB-W3-B3-02` attend la décision propriétaire `OWNER_DECISION_B3_TARGET_PROJECT_SELECTION`. Aucun autre lot n'est exécutable.
- Aucun Task, session, lock ou mutation.
- NEXT_ACTION : décision propriétaire sur B3.2 (option recommandée : configuration opérateur d'un projet cible par serveur) ; reprise de A3.2 par une session runtime capable de réclamer `TASK-20260929-001` (ou relance de la PR #207) ; puis recalcul du programme.

## 2026-10-01 — W4 G3 Tool Surface Attestation (résiduel) — GREEN candidate

- Reprise current-first : `main=ba950c51462e7e2076afaafe412429860ff744ae`. Sélection : A3.2 (collision PR #207), B3.2 (gate propriétaire) écartés ; `TB-W4-G3-01` retenu.
- Préflight runtime OIDC (runs `36940483774` / `36940487533` / `36940490728`, 23:23Z, `truncated=false`) : 0 lock, aucune session active, aucune collision sur `attestation:tool-surface`. PR #207 ne modifie que le type `RequestIdentity` et `requestIdentity()` : aucun chevauchement avec ce lot. Aucun claim/session/lock créé.
- Réconciliation de G3 V1 (PR #87) : le schéma d'attestation et les contrats `CapabilityReality` existaient, mais rien n'écrivait ni ne consommait l'attestation.
- Livré : outil `mcp_attest_client_tool_surface` (le client déclare la surface et la callabilité par outil ; le serveur fixe identifiant, horodatage, expiration ≤ 300 s, liaison session/contexte de connexion et provenance) ; méthode de session avec révision attendue et événement d'audit `client.tool_surface_attested` ; fusion de la callabilité attestée dans la réalité des capacités (périmée → `UNKNOWN`) ; projection `proof.toolSurface` (catalogue serveur vs attestation client). Une attestation ne vaut jamais autorisation : `safeNow` et `mayMutate` restent faux.
- Catalogue : 135 → 136 outils, cartographie régénérée avec l'outillage du dépôt.
- Tests : RED vérifié pour les bonnes raisons (module absent, projection absente, 12e outil absent) ; suite locale 785/785 ; tous les gates verts.
- NEXT_ACTION : CI exact-head, merge, Governed Deploy, attestation OIDC S1, PR terminale G3 DONE.

## 2026-10-01 — B3.2 : gate de décision propriétaire (sélection du projet cible)

- Reprise current-first : `main=18e227fa08178272c0f5d678379351377425af0a`. Réexamen de B3.2 (finding d'interblocage) avant toute exécution.
- Constats : (1) le document d'architecture canonique classe « B3 TargetScope migration pour Session/Task/Receipt » en **question ouverte** ; (2) GWC-10 a livré les primitives (TargetScope/TargetContext, optionnels) mais aucun producteur ne remplit le `targetContext` de Live State et aucun outil n'expose de scope ; (3) le registre S1 (C1.1) contient des projets applicatifs, le dépôt MCP y est un mapping mais pas établi comme composant de projet, donc un producteur « projet contenant le dépôt observé » ne produirait rien ; (4) exiger des mappings activés crée un interblocage avec `TB-COND-C1-ACTIVATE`.
- Conclusion : le choix du projet cible d'un serveur est une décision d'architecture non déductible. `TB-W3-B3-02` passe `CONDITIONAL` (`autoPromotable=false`, gate `OWNER_DECISION_B3_TARGET_PROJECT_SELECTION`), avec 4 options documentées et une recommandation dans `w3B3TargetSelectionGate`. Blocage local uniquement : `TB-W4-G3-01` reste exécutable.
- Aucun Task, session, lock ou mutation ; aucune modification runtime.
- NEXT_ACTION : obtenir la décision du propriétaire sur la sélection du projet cible ; en attendant, `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` → `TB-W4-G3-01` (A3.2 reste en collision avec PR #207).

## 2026-10-01 — W4 G2 Two-clock Presence — DONE et attesté ; PB-G12 DONE

- PR #215 fusionnée sous garde exact-head depuis `15320ecc925aae36fafd56ee19d6a16cd6ad3a82` au merge `e21320990a4e8534f4c261b3bec6021417b4efb6` ; CI PR `36938833569`, CI main `36938973433`, Governed Deploy `36938973474` SUCCESS.
- Attestation OIDC read-only : `mcp_git_status` run `36939139244` → S1 `main@e213209`, worktree propre, push désactivé ; `docker_status` run `36939142926` → conteneur healthy.
- Program Backlog : `TB-W4-G2-01 = DONE` ; `PB-G12 = DONE` (tous ses blueprints attestés, sous-objectifs et non-régressions couverts) ; compteurs de disposition recalculés (DONE 14). `TB-W4-G3-01` (Tool Surface Attestation) devient READY. Aucun Task, session, lock ou mutation.
- Finding de planification à réconcilier : B3.2 est en amont de presque tout le reste du programme (C3→C4/C5→C345→D→E→F, H, I, J). Ma condition « TargetContext validé par le registre » ne peut être satisfaite qu'après `TB-COND-C1-ACTIVATE`, qui dépend lui-même de C345-02, donc de B3.2 : la lecture stricte crée un interblocage. À réexaminer avant toute exécution de B3.2.
- NEXT_ACTION : réexaminer B3.2 (sens de « validated » vs autorité GitRegistry V2 et absence d'élargissement de permission) ; sinon `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` → `TB-W4-G3-01`.

## 2026-10-01 — W4 G2 Two-clock Presence — GREEN candidate

- Reprise current-first après une interruption d'environ 4 h (limite d'usage) : `main=261d2976bf373a097a080becda48f5df1c97c84d` inchangé, PR #207 inchangée, aucune nouvelle PR. Sélection : A3.2 (collision PR #207), B3.2 (attente TargetContext validé) écartés ; `TB-W4-G2-01` retenu.
- Préflight runtime OIDC **rafraîchi** (runs `36938631259` / `36938634495` / `36938636965`, 23:03Z, `truncated=false`) : 0 lock, aucune session active, file inchangée (`storeRevision=242`), aucune collision sur `presence:two-clock`. Le préflight de 19:00Z n'a pas été réutilisé comme preuve courante. Aucun claim/session/lock créé.
- Implémentation : deux horloges en mémoire, séparées. `lastClientObservedAt` n'avance que sur le trafic `/mcp` OAuth ; `lastSyntheticProbeAt` n'avance que sur `/health` et sur le token partagé (automatisation, attestation de déploiement). États dérivés : `ACTIVE_OBSERVED` (≤ 5 min), `RECENTLY_OBSERVED` (≤ 60 min), `STALE` (jamais « déconnecté »), `UNKNOWN`, `AUTH_EXPIRED` (dernier jeton observé expiré) ; `REVOKED` n'est jamais produit sans preuve de révocation.
- Projection lecture seule `proof.clientPresence` dans le contexte gouverné, pour le principal OAuth propriétaire de la session ; `authoritative=false`, aucune décision d'ownership, de claim ou de liveness n'en dépend.
- Tests : 5 tests ciblés (RED : fonctions absentes) ; suite locale verte ; tous les gates verts.
- NEXT_ACTION : CI exact-head, merge, Governed Deploy, attestation OIDC S1, PR terminale G2 DONE, puis recalcul du programme.

## 2026-10-01 — W4 G1 Client Presence — DONE et attesté

- PR #213 fusionnée sous garde exact-head depuis `4d8009bbb9ba15fc04902a7ee859e7b7fdcacb46` au merge `90df50b2497cdc17eb01a60c9223ca06fc715893` ; CI PR `36909784123`, CI main `36909975085`, Governed Deploy `36909975077` SUCCESS.
- Attestation OIDC read-only : `mcp_git_status` run `36910252863` → S1 `main@90df50b`, worktree propre, push désactivé ; `docker_status` run `36910256304` → conteneur healthy.
- Program Backlog : `TB-W4-G1-01 = DONE` ; `TB-W4-G2-01` (Two-clock Presence) devient READY. Aucun Task, session, lock ou mutation.
- NEXT_ACTION : `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` → A3.2 (collision PR #207), B3.2 (attente TargetContext validé), puis `TB-W4-G2-01`.

## 2026-10-01 — W4 G1 Client Presence (observation client réelle) — GREEN candidate

- Reprise current-first : `main=1a2303722b4e30f02d056c455ff5088739bd57ac`. Sélection : A3.2 (collision PR #207), B3.2 (attente TargetContext validé) écartés ; `TB-W4-G1-01` retenu.
- Préflight runtime OIDC (runs `36909543905` / `36909548006` / `36909552129`, `truncated=false`) : 0 lock, aucune session active, aucune collision sur `presence:client-observation`. PR #207 ne touche ni `server.ts`, ni le journal. Aucun claim/session/lock créé.
- Constat : aujourd'hui, `heartbeat` met à jour ensemble `lastHeartbeatAt` (liveness agent) et `currentTransport.lastSeenAt` ; aucune preuve ne distingue un client réel d'un appel d'automatisation ou d'une sonde.
- Implémentation : `src/operationalMemory/clientPresence.ts` classe chaque requête `/mcp` ; seules les requêtes OAuth (`oauth_subject`) sont une observation client réelle. Le token partagé (automatisation, attestation de déploiement) et `/health` ne le sont jamais. Événement `client.observed` dans le journal opérationnel existant (digest du principal, une écriture par principal et par 60 s, best-effort sans jamais bloquer la requête).
- Reporté à G2 : horloge `lastSyntheticProbeAt`, états de présence et projection dans le contexte gouverné.
- Tests : 7 tests ciblés (RED : module absent) ; suite locale 767/767 ; tous les gates verts.
- NEXT_ACTION : CI exact-head, merge, Governed Deploy, attestation OIDC S1, PR terminale G1 DONE, puis G2.

## 2026-10-01 — W3 C1.1 GitRegistry V2 readiness evidence — DONE et attesté

- PR #211 fusionnée sous garde exact-head depuis `fe4331f64674915f290bb0452e974625f999fc51` au merge `e7143506ea30acc666805f67f3a186eea4d1060b` ; CI PR `36908240855`, CI main `36908452378` et Governed Deploy `36908452245` SUCCESS.
- Probe `mcp_git_registry_readiness` run `36908751224` (`mutationAllowed=false`, `truncated=false`) : registre S1 encore en schéma V1 ; 5 mappings, 2 projets, 0 READY, 5 BLOCKED. Raisons : statut non validé, chemin, remote, credential et rollback non vérifiés (5/5), health checks (4/5), domaine et migration en attente (1/5). 4 identifiants de mapping non conformes publiés uniquement en digest.
- `mcp_git_status` run `36908755029` : S1 `main@e714350`, worktree propre, push désactivé.
- Program Backlog : `TB-W3-C1-01 = DONE` ; dépendants réévalués sans promotion : `TB-COND-C1-ACTIVATE` reste CONDITIONAL (aucun mapping READY, dépend aussi de C345-02), `TB-W3-C3-01` et `TB-W3-GGCC-GIT-READ` restent BLOCKED (B3.2). Aucun Task, session, lock ou mutation.
- NEXT_ACTION : `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` → `TB-W3-A3-02` (collision PR #207), `TB-W3-B3-02` (attente TargetContext validé), puis `TB-W4-G1-01` (Client Presence).

## 2026-10-01 — W3 C1.1 GitRegistry V2 readiness evidence probe — GREEN candidate

- Reprise current-first : `main=153ef45218285bbfe9586755854e2937a021d85e`. Sélection `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` : `TB-W3-A3-02` écarté (collision `TASK-20260929-001` / PR #207) ; `TB-W3-B3-02` écarté pour autorité manquante (`NO_VALIDATED_TARGET_CONTEXT_PRODUCER`) ; `TB-W3-C1-01` retenu.
- Constat B3.2 : Live State ne remplit jamais `targetContext` et GitRegistry V2 n'est disponible qu'en dry-run ; exposer `TargetScope` sur les outils accepterait un scope fourni par l'agent (élargissement de permission caché, interdit par l'acceptance B3.2). B3.2 reprend après qu'un TargetContext validé par le registre existe (chemin C1).
- Préflight runtime OIDC read-only (runs `36907737336` / `36907741192` / `36907744688`, `truncated=false`) : 0 lock, aucune session active, tâches non terminales `TASK-20260920-003` (BLOCKED, écriture `gitregistry:stablecoin`, session expirée) et `TASK-20260929-001` (READY non claimée). Aucune collision sur `project:gitregistry-verification` ; aucun claim/session/lock créé.
- Implémentation : probe OIDC `mcp_git_registry_readiness` (S1 uniquement, lecture in-process via `readGitRegistryProjectEvidence`, jamais via SSH ; fallback SSH fail-closed). Sortie bornée : digests registre/candidat, compteurs, totaux de reason codes, et par mapping `mappingId` + digest du dépôt + statut + reason codes ; aucun nom de dépôt/projet, chemin, domaine ni référence de credential ; 200 mappings max avec `truncated`.
- Tests : 5 tests ciblés (RED : module absent) ; suite locale 759/759 ; typecheck, build, docs, gouvernance, GWC, secrets verts.
- NEXT_ACTION : CI exact-head, merge exact-head, Governed Deploy, exécuter `mcp_git_registry_readiness` sur S1 et enregistrer les reason codes ; puis PR terminale C1.1 DONE.

## 2026-10-01 — W3 B3.1 multi-repository residual inventory — GREEN candidate

- Reprise current-first : `main=661a0517aebb3bc6dafe4eec4afc3677820ed510`. Sélection `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` : `TB-W3-A3-02` écarté pour collision (tâche runtime `TASK-20260929-001` + PR #207 d'un autre agent sur `connection:oauth-attempt-correlation`) ; `TB-W3-B3-01` retenu (GitHub-only, `runtimeRequired=false`).
- Constat : les autorités cœur (Governed Session, Task Queue, Lock, Bootstrap Receipt, Governed Context) acceptent déjà `TargetScope`, mais aucun outil MCP ne l'expose ; les entrées `mcp_open/resume_governed_session`, `mcp_acquire_governed_lock` et `mcp_reconcile_agent_intent` figent `Patricked-code/MCP`.
- Inventaire `docs/governance/multi-repository-inventory-20261001.json` : 8 consommateurs résiduels (5 `GENERALIZE_IN_B3_2` : outils session/lock, outil tâche, attestation client, Current State, observateur GitHub du contexte ; 3 défauts historiques conservés : task queue sans scope, auto-reprise transport, repli du contexte) et 7 frontières d'auto-gestion acceptées (OIDC/deploy/Live State/self-management/git sync/candidate PRECODE).
- Le test vérifie par machine que chaque littéral `Patricked-code/MCP` de `src/` est classé exactement une fois ; tout nouveau littéral non classé fera échouer la CI.
- Program Backlog : `TB-W3-B3-01 = DONE`, `TB-W3-B3-02` READY ; aucun Task, session, lock ou mutation.
- NEXT_ACTION : CI exact-head, merge ; puis `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` (B3.2 ou C1.1 selon l'ordre et les collisions).


## 2026-10-01 — OAuth authorization consent — DONE et attesté

- PR #208 fusionnée sous garde exact-head depuis `ee78ec1cecea5d21de9f2fbccfdfaa5a53140945` au merge `2febc46dda1ddfbe275658957ebfd8c5bdbc7128` ; `main=9511d43` et PR #207 réobservés inchangés juste avant.
- CI PR #2158 / run `36905443559` SUCCESS ; CI main #2159 / run `36905634628` SUCCESS ; Governed Deploy #88 / run `36905634643` SUCCESS (révision runtime, santé, OAuth, auth MCP attestés).
- Attestation OIDC read-only : `mcp_git_status` run `36905914920` → S1 `main@2febc46`, worktree propre, push désactivé ; `docker_status` run `36905918563` → healthy. Observation publique : `POST /oauth/authorize` sans session → 401.
- Program Backlog : `TB-W3-OAUTH-CONSENT-01 = DONE`, `PB-OAUTH-CONSENT = DONE`. Aucun Task runtime, session ou lock créé.
- Impact utilisateur : la prochaine connexion ChatGPT/Claude affiche « Autoriser une connexion MCP ».
- NEXT_ACTION : PR #207 (A3.2/A3.3) doit fusionner `main` (le bloc d'émission est inchangé) puis suivre son gate runtime `TASK-20260929-001` ; prochains READY sans collision : `TB-W3-B3-01`, `TB-W3-C1-01`, `TB-W4-G1-01`. Lot séparé à décider : application réelle du scope `mcp:write`.


## 2026-10-01 — OAuth authorization consent (option 1 propriétaire) — GREEN candidate

- Reprise current-first : `HEAD_MOVED` constaté (`eb1667d` → `9511d434f3a66a2b92e847eabfd26596200e5f5c`, 19 commits) ; lecture complète des lots A3.1, A3.2 (probes runtime #200, TLS #201/#203) et de la PR draft #207 (refresh tokens / corrélation A3.2) avant toute écriture.
- TLS public rétabli : `/health` répond 200 avec un certificat valide ; le Governed Deploy est de nouveau opérationnel (Deploy #87 selon la PR #207).
- Décision propriétaire : option 1 — consentement explicite avant toute émission de code OAuth. Convergence existing-first : `INTAKE-OAUTH-CONSENT-20260930` → `PB-OAUTH-CONSENT` / `TB-W3-OAUTH-CONSENT-01` (`connection.oauth-authorization-consent`), sans programme, store, registre client ni autorité parallèle.
- Préflight runtime GitHub OIDC read-only (runs #71–#75, `truncated=false`, `mutationAllowed=false`) : Task Queue = `TASK-20260929-001` (A3.2, READY, non claimée, `connection:oauth-attempt-correlation`) + une tâche Stablecoin BLOCKED ; aucune session active ; 0 lock ; S1 `main@9511d43` propre ; conteneur healthy. Aucun conflit sur `connection:oauth-authorization-consent`. Aucun claim/lock/session créé (pas de voie runtime gouvernée disponible depuis cet agent) ; même modèle que A2.2.2.
- Implémentation : GET `/oauth/authorize` authentifié rend une page de consentement (no-store, non framable, CSP) au lieu d'émettre un code ; POST `/oauth/authorize` exige session opérateur, soumission same-origin et ticket HMAC (10 min) lié à la demande exacte ; `approve` émet le code par le bloc d'émission inchangé, `deny` renvoie `access_denied` ; ticket absent/altéré/expiré → 400.
- Compatibilité PR #207 : le bloc d'émission du code reste textuellement identique ; #207 pourra fusionner `main` et conserver sa référence d'attempt dans la branche approuvée.
- Non-régression : échange `authorization_code` + PKCE inchangé et testé de bout en bout ; redirection login et validations existantes inchangées ; aucun code/state/verifier/token persisté ou journalisé.
- Tests : 10 tests OAuth ciblés (8 RED attendus + 2 garde-fous) et convergence backlog ; suite locale 750/750, tous les gates verts.
- NEXT_ACTION : CI exact-head verte, merge exact-head, Governed Deploy, preuves OIDC S1, PR terminale DONE ; les connecteurs ChatGPT/Claude afficheront désormais un écran « Autoriser » à la prochaine connexion.


## 2026-09-30 — W3 A3.2 — RUNTIME TASK MATERIALIZED / claim intentionally pending

- Runtime current-first : Live State réconcilié à `stateVersion=847`; GitHub/S1/runtime tous alignés sur `9511d434f3a66a2b92e847eabfd26596200e5f5c`, conteneur healthy.
- Le transport courant était déjà lié à la Governed Session Stablecoin `663c4f8d-d1a2-4bca-b30b-bffbdaf5cfdb`; tentative d'ouverture d'une seconde session refusée correctement par `TRANSPORT_BINDING_CONFLICT`.
- Aucun transfert, fermeture, pause ou réaffectation de cette session/tâche Stablecoin n'a été effectué.
- Le Bootstrap Receipt ancien a été refusé comme base d'action ; la session authentifiée a explicitement acquitté le Live State frais `847`, receipt `5d0c9ee3-2f38-4312-afff-24f6520f5966`, session revision `49`.
- Matérialisation A3.2 effectuée par l'autorité runtime existante `mcp_reconcile_agent_intent` : classification `NEW_TASK`, `TASK-20260929-001`, sequence 20, priority 95, status `READY`, taskRevision 1, storeRevision 242, owner null, scope unique `connection:oauth-attempt-correlation`, nextAction `claim_governed_task`.
- Aucun claim ni lock n'a été pris : le `taskScope` de la session transport courante reste Stablecoin et n'est pas détourné pour A3.2.
- NEXT_ACTION : depuis une Governed Session dédiée A3.2 sur un transport non conflictuel, réobserver Live State/Task Queue/locks, acquitter le receipt frais, puis claim `TASK-20260929-001`. Ensuite rattacher PR #207 et poursuivre review/merge/deploy/attestation sous exact-head.


## 2026-09-30 — W3 A3 OAuth continuity — TLS REMEDIATED / candidate PR #207 / runtime claim pending

- Baseline current-first : GitHub `main=9511d434f3a66a2b92e847eabfd26596200e5f5c`; aucun mouvement de main pendant la construction candidate.
- Incident TLS #201 remédié par la voie infrastructure autorisée : certificat public réémis dans Plesk ; Governed Deploy #87 attempt 2 SUCCESS sur le SHA exact `9511d434f3a66a2b92e847eabfd26596200e5f5c`; issue #201 fermée `completed`.
- Réobservation runtime post-TLS par le fallback GitHub OIDC read-only approuvé : `mcp_governed_tasks` issue #204/run #68 SUCCESS, `mcp_governed_sessions` issue #205/run #69 SUCCESS, `mcp_governed_locks` issue #206/run #70 SUCCESS ; `truncated=false` partout, aucun lock actif et aucune collision sur `connection:oauth-attempt-correlation`.
- La réobservation lève le blocker TLS/runtime-observation mais ne crée aucune permission de mutation : le fallback GitHub reste read-only et aucune voie GitHub approuvée ne matérialise/claim une Governed Task. A3.2 reste donc planning READY mais exécution `BLOCKED_PENDING_RUNTIME_MATERIALIZATION_AUTHORITY`.
- Demande propriétaire de continuité OAuth durable convergée existing-first dans `PB-A3`, sans programme parallèle : `TB-W3-A3-03` est ajouté après A3.2 et dépend de lui. A3.3 ajoute `offline_access` + rotation de refresh token seulement après la corrélation A3.2.
- Candidate uniquement : branche `mcp/w3-a3-oauth-continuity-20260930`, draft PR #207. RED `b94efc4d62cb3a112c3a48f56bb53d9aa1aafedb`; implémentation additive : access token court inchangé, refresh opt-in, store persistant hash-only dans `/app/data`, rotation par génération, révocation de famille sur replay, propagation uniquement de `oauthAttemptRef` / `oauthGrantId` vers AuthInfo/ConnectionContext.
- Compatibilité : sans `offline_access`, `authorization_code + PKCE` et la forme historique de réponse restent inchangés ; les anciens access tokens sans nouvelles références restent acceptés. Aucun state/code/access/refresh token brut n'est persisté.
- GREEN de code avant la réconciliation documentaire : exact head `9d44a619a459de694e9c503b096863ae0b952955`, MCP CI push #2134 SUCCESS et PR #2135 SUCCESS. Les commits documentaires/tests ultérieurs doivent obtenir leur propre CI exact-head avant toute revue terminale.
- Aucun Task runtime, Governed Session, claim, lock, merge ou déploiement n'est créé par la construction candidate. La voie interactive runtime précédemment refusée n'est pas réessayée.
- NEXT_ACTION : obtenir par une voie runtime autorisée une Governed Session/bootstrap valide puis matérialiser/claim A3.2 dans la Governed Task Queue ; ensuite revalider le HEAD exact de PR #207, review/merge/deploy/attest A3.2. A3.3 ne devient READY qu'après A3.2 DONE avec preuves.


## 2026-09-29 — Intake #201 TLS recovery — CONVERGED / REMEDIATION STILL GATED

- Intake GitHub #201 lu current-first : le programme `Governed-Repository-Template` / `Patricked-code/Ekyc` confirme le même certificat public expiré sur `mcp.wealthtechinnovations.com`, y compris avant l'acquisition du certificat SSH éphémère du mode BOTH.
- Convergence existing-first : #201 est rattaché à `PB-GITHUB-FIRST-WRITE / TB-COND-SERVER-WRITE` (`github-first.server-write-extensions`), sans nouveau programme, blueprint parallèle, Task runtime, Governed Session, lock ou autorité d'écriture.
- Le gate `CONCRETE_BOUNDED_OPERATION_REQUIRED` est désormais prouvé par #201 pour l'opération bornée `s1_public_tls_certificate_restore`.
- `DEDICATED_IDENTITY_AND_ROLLBACK_DESIGN` reste NON satisfait et `TB-W3-D2-01` n'est pas DONE ; le blueprint reste donc `DEFERRED` et non auto-promotable.
- Bootstrap gap explicite : les writes gouvernés actuels dépendent du host TLS en panne, alors que le fallback SSH protégé est strictement read-only. La règle `READONLY_FALLBACK_NEVER_AUTHORIZES_SERVER_WRITE` reste inchangée ; aucune réutilisation de cette clé pour muter S1, aucun shell arbitraire et aucun bypass TLS ne sont autorisés.
- A3.2 reste planning `READY` mais exécution `BLOCKED_PENDING_RUNTIME_REOBSERVATION`.
- RED : `ec3807695bccc926716b11a26369a603819c1555`, MCP CI push #2108 : exactement 2 échecs ciblés parce que #201 et ses gate evidences n'étaient pas encore convergés.
- NEXT_ACTION : définir/approuver une identité de récupération TLS dédiée et un rollback borné dans l'Integration Slot existant, ou faire restaurer le certificat par une voie humaine/infrastructure déjà autorisée. Une fois TLS valide : redeploy exact-main → trois probes runtime OIDC → collision/ownership → seulement ensuite A3.2.

## 2026-09-29 — W3 A3.2 runtime-authority evidence path — MERGED / DEPLOY BLOCKED BY EXPIRED TLS

- Reprise current-first : `main=54f195973362da30d0e03c6623bbe6bb7e39f4ea`; A3.2 planning-ready mais exécution fail-closed faute de preuve fraîche Governed Task Queue / Governed Session / Governed Lock Service.
- Existing-first : PR #200 étend uniquement le workflow/endpoint GitHub OIDC read-only existant avec `mcp_governed_tasks`, `mcp_governed_sessions`, `mcp_governed_locks`. Les lectures sont faites in-process via les autorités existantes ; aucun raw store read, `docker exec`, shell libre, second store, seconde queue/session/lock authority ou mutation runtime.
- Projection bornée : tâches non terminales = taskId/repository/status/owner governed-session/resourceScopes/révision ; sessions non closes = governedSessionId/repository/status/heartbeat/expiration/révision/lockIds ; locks actifs = lockId/scope/governedSessionId/expiration/révision. Textes libres, identité principale/agent, transport, resume secret et reason de lock sont exclus. Toute troncature est explicite et doit rester fail-closed.
- RED exact-head `fe30066342dcb36abab2f29560f289ccd5d00bac` : MCP CI push #2094 + PR #2095 en FAILURE avec exactement 3 échecs ciblés sur probes/allowlist/fail-closed absents.
- GREEN exact-head `34e265430ba152f595f22b92ddbc11edd3f46468` : MCP CI push #2100 et PR #2101 SUCCESS ; typecheck/build/docs/governance/GWC/secret scan/read-only safety/whitespace verts.
- PR #200 fusionnée sous garde exact-head au merge `d53b9de48617920eae7a0bba46f5a7387bc11ab8`; MCP CI main #2102 SUCCESS.
- Governed Deploy #85 : FAILURE attempt 1 puis FAILURE attempt 2 avant création d'un job de déploiement ; cause exacte `curl: (60) SSL certificate problem: certificate has expired` sur `https://mcp.wealthtechinnovations.com/deploy/github/s1`.
- Aucun contournement TLS (`-k`, désactivation de validation ou baisse de sécurité) n'est autorisé. La voie runtime interactive a demandé une approbation/connexion qui n'a pas été accordée ; elle n'a pas été réessayée.
- L'inventaire GitHub du dépôt ne contient aucune procédure de renouvellement TLS/ACME/Plesk existante à réutiliser ; aucune nouvelle voie parallèle n'a été créée.
- A3.2 reste `READY` au niveau planning mais `BLOCKED_PENDING_RUNTIME_REOBSERVATION` en exécution. La présence du code des probes sur `main` ne constitue pas une preuve runtime tant que le SHA n'est pas déployé et que les trois artifacts OIDC n'ont pas été collectés et contrôlés.
- NEXT_ACTION : renouveler/rétablir de façon gouvernée un certificat TLS valide pour `mcp.wealthtechinnovations.com`; relancer Governed Deploy #85 (ou le deploy exact-SHA équivalent) sans modification applicative ; exécuter ensuite les trois probes OIDC sur S1 et vérifier `truncated=false`, ownership et collision sur `connection:oauth-attempt-correlation`. Seulement alors matérialiser/claim A3.2.

## 2026-09-28 — W3 A3.1 OAuth attempt correlation inventory — DONE / post-merge handoff

- Baseline live réobservée avant écriture : `main=eb1667d2a377a6fd2d15f715a6fcedd819386f0c` ; aucune PR/branche A3 active sur le collision domain `connection:oauth-correlation:inventory`.
- Exécution GitHub-first uniquement : `TB-W3-A3-01 runtimeRequired=false`, `writeAuthorities=[]` ; aucune dépendance au bridge interactif et aucune mutation serveur/runtime.
- RED : `be1200c15392af40f47e0d84d3cb509a461f4da5`, MCP CI #2082 / run `36458111487` : tous les gates jusqu'au secret scan verts, puis exactement 2 FAIL attendus dans la suite read-only — inventaire absent et A3.1 encore READY/A3.2 BLOCKED.
- Inventaire current-first : le `state` OAuth est fourni par le client et seulement réémis ; le code d'autorisation est un handle aléatoire one-shot en mémoire ; le token signé possède un `jti`, mais `VerifiedOauthIdentity` ne le projette pas.
- Le chemin `OAuth → AuthInfo → MCP initialize → Governed Session → Operational Event Journal` transporte le principal OAuth et le `clientId` opaque, mais aucun identifiant borné d'auth attempt de bout en bout.
- Le journal existant corrèle les événements gouvernés par `governedSessionId`, `eventId` et `processSequence`; il n'a aucun type d'événement OAuth et interdit explicitement `mcpSessionId` / `transportSessionId` dans les métadonnées.
- Projection machine : `docs/governance/oauth-correlation-inventory-20260928.json`.
- GREEN exact-head validé : `90d8116bdc112afc5374b411a461c84ef26ef680`, MCP CI #2086 / run `36459037790` SUCCESS ; typecheck, build, docs, gouvernance, GWC, secret scan, suite read-only complète et whitespace tous verts.
- Fermeture : PR #196 fusionnée sous garde exact-head depuis `54b400b48f0a053471550c07ee6d600b1f389da7` au merge `c65a83f203932ee2c464eb2116c02b0204216fd0` ; MCP CI main #2088 / run `36459581811` SUCCESS ; Governed Deploy #83 / run `36459581847` SUCCESS.
- Attestation GitHub OIDC read-only post-deploy : issue #197 / run #65 `mcp_git_status` SUCCESS → S1 `main@c65a83f203932ee2c464eb2116c02b0204216fd0`, worktree=0, fetch via identité read-only et push `disabled://mcp-s1-read-only`; issue #198 / run #66 `docker_status` SUCCESS → `wealthtech_mcp_ssh_bridge` healthy. Les deux preuves sont `mutationAllowed=false`.
- Recalcul post-merge : `TB-W3-A3-02` est le premier blueprint planning-ready, suivi de B3.1, C1.1 et G1.
- Gate d'exécution A3.2 : la gouvernance exige de réobserver Governed Task Queue, Governed Session et Governed Lock Service avant toute matérialisation/claim. Le fallback GitHub approuvé couvre Git/Docker mais n'expose actuellement aucun de ces trois états ; l'exécution A3.2 est donc fail-closed sans modifier sa readiness planning `READY`.
- Program Backlog : `TB-W3-A3-01 = DONE`; `PB-A3 = PARTIALLY_IMPLEMENTED`; `TB-W3-A3-02 = READY`; B3.1, C1.1 et G1 restent planning-ready.
- Correction de non-régression : le test historique A2.2.2 ne fige plus un snapshot READY éternel ; il accepte qu'un blueprint déjà débloqué soit ensuite `DONE`, comme le précédent W2/A2.2.1.
- Aucun Task runtime, Governed Session, lock, permission, store, endpoint, outil ou code runtime n'est créé par A3.1.
- NEXT_ACTION : obtenir une preuve fraîche et bornée de Governed Task Queue + Governed Session + Governed Lock Service par une voie runtime gouvernée approuvée, ou étendre le catalogue GitHub read-only pour ces trois probes ; puis recontrôler collision/ownership et seulement alors matérialiser A3.2. Ne pas utiliser Git/Docker comme substitut à ces autorités et ne pas coder A3.2 sur un état runtime supposé.

## 2026-09-27 — W3 A2.2.2 Verified Client Evidence — DONE et attesté

- PR #194 fusionnée sous garde exact-head depuis `a63198fa4525e5489d01142480bb300f42804e50` au merge `70ee280c89d5ca3747f762a89287923dde320add` ; `main=b3eb823` réobservé juste avant le merge, sans drift.
- CI main #2078 / run `36292779495` SUCCESS ; Governed Deploy #81 / run `36292779401` SUCCESS : déploiement attesté pour le SHA exact (révision runtime, santé, OAuth, auth MCP), sans rollback ; un 503 transitoire pendant le redémarrage a été absorbé par la boucle de statut.
- Attestation OIDC read-only (workflow_dispatch, `mutationAllowed=false`) : `mcp_git_status` run `36292897917` → S1 `main@70ee280c89d5ca3747f762a89287923dde320add`, working_tree_changes=0, fetch read-only, push désactivé ; `docker_status` run `36292899030` → `wealthtech_mcp_ssh_bridge` healthy.
- Program Backlog : `TB-W3-A22-02 = DONE` avec `completionEvidence` ; `PB-A2.2 = DONE` ; recalcul dérivé : seul le dépendant direct `TB-W4-G1-01` passe READY ; set READY courant `TB-W3-A3-01`, `TB-W3-B3-01`, `TB-W3-C1-01`, `TB-W4-G1-01`.
- TODO A2.2 coché ; couverture `todoUnchecked` réconciliée à 35 items (le compteur de synthèse affichait 40 pour 39 items réels ; il est réaligné sur la couverture).
- PR terminale #195 : RED `41d74ea` (729 tests, exactement 3 échecs ciblés), puis GREEN documentaire ; aucun changement `src/`.
- Aucun Task runtime, Governed Session, lock, permission, store ou champ persisté créé par A2.2.
- NEXT_ACTION : après merge de #195, `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER` → `TB-W3-A3-01` (inventaire des surfaces de corrélation OAuth, GitHub-only).


## 2026-09-27 — W3 A2.2.2 Verified Client Evidence — GREEN candidate PR #194

- Reprise current-first : `main=b3eb823429a4357b3a7abc49421bd8bd5cbf232a` (merge PR #193), MCP CI #2074 et Governed Deploy #80 SUCCESS ; `program:readiness` OK sans drift ; `program:next` sélectionne `TB-W3-A22-02` (`FIRST_COLLISION_FREE_IN_PROGRAM_ORDER`).
- Collision check : aucune PR/branche active sur `connection:client-evidence` ; les PR #85/#86/#88/#89/#90 restent provenance historique. Écriture sur la branche de session `claude/trusting-ride-knf5tu`, PR draft #194 ; HEAD `main` réobservé avant chaque push.
- Exécution GitHub-first : aucune dépendance au bridge interactif ; aucun Task runtime, Governed Session, lock, permission, store ou mutation serveur créé par ce lot.
- RED : `6b8b84c346eaeb73c9862a4efaf90f2a0ddeaa36`, MCP CI #2075 / run `36292027817` : 726 tests, 719 PASS, exactement 7 FAIL attendus (projection absente du module ConnectionContext et de `proof`). Deux garde-fous passent déjà sur la base : `ConnectionContext` ne persiste que les champs prouvés ; `RequestIdentity` ignore les indices conversation/workspace venant de `AuthInfo.extra`, `_meta` ou des headers.
- GREEN : `69add8179ab6f3d6ea72d8251a83932c13e35953`, MCP CI #2076 / run `36292162709` SUCCESS ; local : typecheck, build, docs:check, governance, gwc:verify, secrets, read-only safety 726/726, whitespace.
- EXTEND existing-first : `deriveClientEvidence()` et `ClientEvidenceSchema` fermé dans `src/operationalMemory/connectionContext.ts` ; projection dérivée `GovernedOperationalContext.proof.clientEvidence`.
- Preuve acceptée : seul le principal OAuth (`oauth_subject` / `oauth_auth_info`) est `VERIFIED` ; le `clientId` observé reste opaque (`classificationAuthority=false`) ; classification, conversation et workspace restent `UNKNOWN` avec reason codes ; contexte absent/invalide → `UNKNOWN` fail-closed ; le schéma ne peut représenter ni classification ni référence non prouvée.
- Constat : aucun canal vérifiable ne fournit aujourd'hui de référence conversation/workspace (OAuth sans enregistrement client : le `client_id` est choisi par le client). Aucune référence n'est donc persistée ; A2.2 reste non bloquant pour B1 (identité GitHub `RESOLVED` en test).
- Non-régression : aucun nouveau champ persisté (enregistrements de session identiques et relisibles après rollback), audit `context.read` inchangé (allowlist), aucun outil/endpoint/autorité.
- Program Backlog : `TB-W3-A22-02` reste `READY` (lot runtime-affecting) jusqu'au merge exact-head, au Governed Deploy et à l'attestation post-deploy ; aucun DONE anticipé.
- NEXT_ACTION : décision propriétaire de merge exact-head de la PR #194 ; ensuite Governed Deploy du merge, attestation OIDC read-only S1/runtime, PR terminale `TB-W3-A22-02 = DONE`, recalcul (`TB-W4-G1-01` dépend de A2.2.2) puis `TB-W3-A3-01`.


## 2026-09-26 — Repository SSH / intake #192 — DONE et E2E attesté

- PR #191 fusionnée sous garde exact-head depuis `b121b867c948c4981912a3b79e57252514e88467` au merge `0eb55a511c821bb4082e147325cf211404a8e5f6`.
- CI exact-head PR `36254828240` et push `36254826124` : SUCCESS ; CI main `36255009457` : SUCCESS.
- Governed Deploy `36255009423` : SUCCESS sur le merge exact ; le bootstrap CA antérieur reste attesté par run `36130501105`.
- Retry gouverné lancé depuis Governed-Repository-Template via run central `36255225239` vers `Patricked-code/Gouvern@74ebe14783285285143a3556c37a55693f3cc6e1`.
- E2E Gouvern run `36255238655` : SUCCESS ; `BOTH` reste explicitement dégradé côté DIRECT MCP (`GOVERNED_MCP_AUTH_TOKEN_MISSING`) mais le fallback `GITHUB_OIDC_EPHEMERAL_SSH_CERTIFICATE` est `PASS`.
- Certificat SSH éphémère : durée 600 s, `mutationAllowed=false`; probes `ping`, `get_project_context`, `list_domains_s1`, `list_domains_s2`, `get_write_tools_context` : PASS.
- Le pilote a quitté `MCP_DISCOVERY_FAILED_RETRYABLE` et atteint `WAITING_FOR_SETUP_ANSWER / Q_DOMAIN_BINDING`, revision 28.
- Program Backlog : `PB-SSH-ACCESS=DONE`, `TB-W3-SSH-ACCESS-01=DONE`, intakes SSH/#192 `CONVERGED_CURRENT_MAIN`; aucun Task runtime ou programme parallèle créé.
- NEXT_ACTION MCP : recalculer/reprendre W3 selon `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER`; planning-ready restant : `TB-W3-A22-02`, `TB-W3-A3-01`, `TB-W3-B3-01`, `TB-W3-C1-01`.


## 2026-09-26 — Intake #192 repository SSH OIDC 403 — convergé / GREEN candidate PR #191

- Reprise current-first : `main=31f47325f92b9652d0564ebc66131d7bd3cca397`; PR #191 était Draft, base exacte main, sans drift, mais non convergée au programme et CI rouge.
- Intake #192 lu sans créer Task/Session/Claim/Lock/permission : pilote `Patricked-code/Gouvern@a8a8e04d16c5bb4347bed5b5f9ce0caf0efff728`, workflow run `36252888826`, événement réel `repository_dispatch`.
- Diagnostic : le broker SSH `main` exigeait déjà repository/ref/workflow/SHA exacts mais n'autorisait que `issue_comment|workflow_dispatch`; le 403 est donc `CLAIM_MISMATCH`, pas une absence de CA ni un besoin de secret.
- Registration : le contrat courant n'impose pas d'enregistrement repository individuel ; il borne les owners autorisés puis exige les claims GitHub OIDC exacts. Aucun nouveau registre d'autorisation n'est créé.
- PR #191 adaptée existing-first : la voie `repository-mcp/discovery` non programmée a été retirée du diff ; elle reste différée jusqu'à routage explicite dans un Integration Slot existant.
- RED : `e5c450a1bd69ccc2c3c340fbd49f1995330b6a5a` exige `repository_dispatch` + refus machine borné ; `a34cca5878a6396ee94a6332937e52ce7ee7e653` exige la convergence Program Backlog de #192.
- GREEN code : `0263c764d7f77aa8e93cc9e8f8c2296e4de26868` ajoute uniquement `repository_dispatch` à la policy SSH exacte ; `d02692f71b61947807f0cc4550fe30a99d786b5c` ajoute `authorizationStatus=CLAIM_MISMATCH|FORBIDDEN_BY_POLICY` sans exposer les claims bruts.
- Program Backlog : `INTAKE-192` → `PB-SSH-ACCESS / TB-W3-SSH-ACCESS-01`, verdict `COMPLEMENT`, aucun programme parallèle ; compteur workItems réconcilié 36/36 et les cinq READY W3 sont explicitement conservés.
- NEXT_ACTION : obtenir CI exact-head verte sur PR #191, self-review/revue, fusionner sous garde HEAD, Governed Deploy du merge, puis rerun E2E Governed-Repository-Template/Gouvern. Le blueprint SSH reste non-DONE tant que ce rerun n'a pas prouvé le transport BOTH.


## 2026-09-25 — Governed repository SSH certificate provisioning — candidate

- Demande propriétaire intégrée dans le Program Backlog V2 existant : `PB-SSH-ACCESS` / `TB-W3-SSH-ACCESS-01`, sans programme parallèle ni nouvelle Task Queue.
- Baseline d'implémentation : `main=5c08e865eef7877f5450262db726b17fe2110a2e`; branche `mcp/repository-ssh-access-provisioning-20260925`; collision domain SSH reobservé libre vis-à-vis de la branche de preuve SSH existante.
- RED : `18bff6c0c48981e89a680bf3af465d56a4f8d005`, MCP CI run `36123311069` ; 705 tests historiques passent et le seul échec attendu est l'absence du nouveau module SSH.
- Architecture retenue : GitHub Actions génère une clé Ed25519 éphémère ; OIDC exact repo/ref/workflow demande au MCP un certificat OpenSSH <= 10 minutes ; aucune clé privée cliente n'est transmise ou persistée.
- Le certificat utilise principal `root` mais `-O clear` + `force-command` fixe vers `governed-repository-ssh-gateway.sh`; aucun shell libre, PTY ou forwarding.
- Gateway allowlist : `ping`, `project-context`, `list-domains-s1/s2`, `docker-status-s1/s2`, `write-tools-context` uniquement ; `mutationAllowed=false`.
- CA S1 : bootstrap idempotent via `workflow_dispatch` ou issue exacte `[Governed SSH CA Bootstrap]`; l'issue exige `OWNER/MEMBER/COLLABORATOR` puis une permission GitHub courante `admin|maintain|write`. Dans les deux cas, OIDC exact workflow + `ENABLE_WRITE_TOOLS` restent obligatoires. La clé privée reste sous `/opt/apps/wealthtech-mcp-ssh-bridge/keys`, montée read-only dans le runtime sous `/app/keys`.
- Le broker retourne le certificat public et la clé hôte publique S1 épinglée pour `StrictHostKeyChecking=yes`; aucun secret `known_hosts` requis côté repo.
- NEXT_ACTION candidate : obtenir MCP CI exact-head verte, ouvrir/reviewer/merger la PR sous garde HEAD, Governed Deploy du merge, bootstrap CA explicite, puis intégrer et tester `Governed-Repository-Template` V2.6 / `Gouvern`.

## 2026-09-25 — W3 A2.2.1 Verified Client Evidence inventory — GREEN candidate

- Baseline live réobservée avant écriture : `main=001ed65dc84d9f70694d2b2ceea84b3b1fc82523`; aucune PR/branche W3 A2.2 active sur le collision domain `connection:client-evidence:inventory`.
- Exécution GitHub-first uniquement : `TB-W3-A22-01 runtimeRequired=false`, aucune dépendance au bridge interactif et aucune mutation serveur/runtime.
- RED : commit `25bef169b1c74f8a856da5440323ed6c2a6bcc10`, MCP CI #1938 / run `36103455616` : 706 tests, 704 PASS, exactement 2 FAIL attendus — inventaire absent et A2.2.1 encore READY ; typecheck/build/docs/governance/GWC/secrets antérieurs verts.
- Inventaire current-first : `RequestIdentity = { principalId, clientId, assurance }`; le principal OAuth assaini est une preuve vérifiable, le `clientId` reste opaque et ne classe aucun client.
- Aucune référence conversation ou workspace n'est fournie au chemin courant `AuthInfo → RequestIdentity → Governed Session → ConnectionContext`; elles restent donc `UNKNOWN`, sans inférence depuis le transport, le repository ou le clientId.
- `ClientToolSurfaceAttestation` est conservé comme autorité séparée de callability/capability et n'est pas réinterprété comme preuve d'identité client.
- Projection machine : `docs/governance/client-evidence-inventory-20260925.json`.
- Program Backlog : `TB-W3-A22-01 = DONE`; `PB-A2.2 = PARTIALLY_IMPLEMENTED`; `TB-W3-A22-02` devient planning-ready avec A3.1/B3.1/C1.1.
- GREEN validé : `d976a4e2b13159e28135452a25415550c123d7c9`, MCP CI #1947 / run `36104100336` SUCCESS ; typecheck, build, docs, gouvernance, GWC, secrets, suite complète et whitespace tous verts.
- Aucun Task runtime, Governed Session, lock, permission, store, endpoint, outil ou code runtime n'est créé par A2.2.1.
- NEXT_ACTION : valider le GREEN exact-head et la PR; après merge, reobserver le programme puis traiter `TB-W3-A22-02`. Toute preuve serveur/client requise par A2.2.2 doit passer par le workflow GitHub gouverné et son fallback SSH protégé, pas par une dépendance de bootstrap au bridge interactif.

## 2026-09-25 — Program Backlog auto-continuation — DONE / handoff W3

- Baseline : `main=574dccb1eefd4562e72788ea075456261058cd9a`, intake #177 déjà convergé dans Program Backlog V2 ; 75 blueprints, 10 DONE, 65 restants.
- Objectif : faire progresser automatiquement le programme après chaque lot sans demander une confirmation de routine, tout en conservant les autorités runtime et les gates existantes.
- TDD RED : `8db1b8058e00adcf90278307a71381c1fcaecc37`, MCP CI #1927 / run `36099756288`, échec ciblé parce que `deriveProgramReadiness` n'existait pas ; validations antérieures intactes.
- Existing-first : extension de `scripts/program-backlog-convergence-lib.mjs` et du Program Backlog V2 ; aucune deuxième queue, session, claim, lock, scheduler runtime ou store.
- Readiness dérivée : DONE reste terminal ; DEFERRED/CONDITIONAL ne sont jamais auto-promus ; sinon READY iff toutes les dépendances sont DONE, BLOCKED sinon.
- Sélection : `FIRST_COLLISION_FREE_IN_PROGRAM_ORDER`; `npm run program:next` ne claim ni ne mute et exige ensuite reobservation UAC/Task Queue/Session/locks.
- CI : `docs:check` inclut désormais `program:readiness`, donc un DONE qui oublie de promouvoir/rebloquer correctement ses dépendants échoue en CI.
- Continuation : après checkpoint, recalcul → premier candidat collision-safe → exécution → preuve → checkpoint → recalcul, jusqu'à blocker gouverné réel.
- GREEN exact-head : `eb2aff8ef30ed349cc8d477cb23e7e364ae088df`, MCP CI push #1930 / run `36100202989` et PR #1931 / run `36100259427` SUCCESS.
- PR #181 fusionnée sous garde exact-head ; `main=df34fd24e6dd7863b54e2f17b5a295b09997471b`.
- MCP CI main #1932 / run `36100364890` SUCCESS ; Governed Deploy #74 / run `36100364880` SUCCESS.
- OIDC post-merge : issue #182 / run `36100492906` (`mcp_git_status`) SUCCESS, issue #183 / run `36100495144` (`docker_status`) SUCCESS, `mutationAllowed=false`.
- S1 attesté : `main@df34fd24e6dd7863b54e2f17b5a295b09997471b`, worktree propre, fetch read-only, push désactivé ; Docker `wealthtech_mcp_ssh_bridge` healthy.
- NEXT_ACTION : à toute reprise, `program:readiness` → `program:next` → reobservation UAC/runtime → premier blueprint READY collision-safe. Les quatre candidats actuels restent A2.2.1, A3.1, B3.1 et C1.1 ; aucune confirmation de routine n'est requise entre lots ordinaires.

## 2026-09-25 — Intake #177 Git/GitHub Capability Completion — convergence current-first matérialisée

- Baseline observée : `main=c104e24259232dced2a24a7397640747c052d140`; W1 et W2 DONE, MCP CI #1919 et Governed Deploy #72 SUCCESS.
- Intake humain #177 lu comme source de programme uniquement : aucune Task/Session/Claim/Lock/permission n'est créée par l'issue.
- RED `7f9826fb69f6924b6aea849c51108e00c22f6659`, MCP CI #1921 / run `36097710012` : 6 échecs ciblés intake #177, tous les tests antérieurs restant verts.
- Matrice current-first créée : 164 capacités uniques (81 Git local, 83 GitHub), chacune avec statut, implémentation courante, Integration Slot, autorités, risque, gates, tests et blueprint destination.
- W2 `github_get_commits`, `github_get_tree`, `github_get_required_checks` et les lifecycle GitHub déjà présents sont REUSE/ABSORBED ; `github_create_repository` reste MISSING sur main avec PR #88 comme provenance et `TB-W3-ADMIN-01` comme destination.
- Git local actuel est partiel/projet-spécifique (`mcp_git_status_s1`, `mcp_git_diff_s1`, `git_status_project_s2`, `mcp_sync_from_github_s1`) : les lots GGCC généralisent ces gardes au lieu d'exposer un shell Git libre.
- Les résiduels sont intégrés dans W3/W4/MAINTENANCE/CONDITIONAL ; aucun blueprint GGCC n'est auto-promu READY.
- Les seuls planning-ready restent `TB-W3-A22-01`, `TB-W3-A3-01`, `TB-W3-B3-01`, `TB-W3-C1-01`.
- Invariants : NO FREE SHELL, NO RAW GITHUB API, NO SECRET READ, NO PARALLEL AUTHORITY, NO SILENT HISTORY REWRITE, NO IMPLICIT DESTRUCTIVE OPERATION.
- NEXT_ACTION : valider GREEN exact-head et le graphe sans cycles/dépendances inconnues, self-review, fusionner sous expected-head puis attester main/S1/runtime; ensuite sélectionner un seul lot W3 READY collision-safe.

## 2026-09-24 — W2 GitHub READ R1 — DONE / handoff W3

- Base attestée avant W2 : `main = 3d5dd39f4342290fd6ddb9f2fbc4cbadd13b870e`, issue OIDC #175 / run `36051505985`, S1 propre, fetch read-only et push désactivé.
- RED fonctionnel : `6dc54eb63a2142876bc546bae949c213e3697095` ; 4 échecs ciblés (trois handlers absents + partition READ), aucun test antérieur en régression.
- GREEN fonctionnel exact : `3904d22d033671b3b7fd13ebf428dbcad018faad` ; MCP CI push #1911 / run `36052669788` et PR #1912 / run `36052673702` SUCCESS, avec typecheck/build/docs/governance/secrets/read-only/whitespace verts.
- `TB-W2-01 github_get_commits` : pagination interne bornée, limite explicite et projection de commits sans write authority.
- `TB-W2-02 github_get_tree` : arbre borné, troncature upstream/locale explicite, aucune expansion implicite des blobs.
- `TB-W2-03 github_get_required_checks` : réutilise/généralise l'autorité ruleset/checks existante et lie les checks au HEAD exact de la branche.
- RED handoff : `6a53f70163c0155425d5277312dd5163dc56a293`, MCP CI #1913/#1914 : 691 tests, 690 pass, 1 fail ciblé sur l'absence du checkpoint W2.
- W2 crée 0 runtime Task, 0 Governed Session et 0 runtime Lock ; aucune branche historique #85/#86/#88/#89/#90 n'est reprise.
- `TB-W2-01..03 = DONE`; seuls `TB-W3-A22-01`, `TB-W3-A3-01`, `TB-W3-B3-01`, `TB-W3-C1-01` deviennent planning-ready.
- NEXT_ACTION : valider le head exact de ce handoff, self-review PR #176, fusionner sous garde exact-head, attester main/S1/runtime via Governed Deploy + OIDC, puis reobserver les autorités live avant de sélectionner un seul lot W3 READY collision-safe.

## 2026-09-24 — W1.7 — readiness handoff publié

- RED `7af6f9551db29f9d1d2823787d021c7a74f8abd7`, MCP CI #1894 : un seul échec ciblé, absence du handoff W1.
- Pré-handoff exact validé : `0ca92d34ca5ba9f8e5656205d4c340614ac5736b`, MCP CI push #1892 / run `36046502620` et PR #1893 / run `36046505705`, tous gates SUCCESS.
- `TB-W1-01..07 = DONE`; W1 est COMPLETE.
- Seuls `TB-W2-01 github_get_commits`, `TB-W2-02 github_get_tree`, `TB-W2-03 github_get_required_checks` passent READY.
- Aucun blueprint W3 ne devient READY; maintenance/conditional/deferred conservent leurs gates.
- W1 a créé 0 runtime Task, 0 Governed Session et 0 runtime Lock; aucune ancienne branche #85/#86/#88/#89/#90 n'a été reprise.
- NEXT_ACTION : valider ce head exact, self-review PR #174, fusionner sous garde exact-head, attester main/S1/runtime, puis commencer W2 dans l'Integration Slot existant `src/tools/githubControlPlaneRead.ts`.

## 2026-09-24 — W1.6 — planning/document coherence gate

- RED `0e831debd7c5b4226c20deedc6de93700db615a9`, MCP CI #1886 : échec ciblé sur la contradiction TODO `PB-UAC=ACTIVE` alors que UAC est terminal.
- TODO workstream dispositions sont resynchronisées depuis Program Backlog V2; le probe `mcp_git_status` OIDC S1 est désormais coché acquis.
- Les entrées UAC ne sont plus dans `externalActiveWork`; elles sont conservées comme `completedExternalWork` avec la preuve OIDC Program Backlog V2.
- TASKS ne présente plus C2/G3 historiques comme états runtime « courants » et route le résiduel G3 vers `TB-W4-G3-01`.
- ROADMAP expose `TB-W1-01..06 DONE` et `TB-W1-07 READY`.
- Les registres GWC conservent leurs champs PRECODE historiques mais exposent explicitement `postIntegrationStatus` / `postIntegrationVerdict` current-first.
- `TB-W1-06 = DONE`; `TB-W1-07` devient le seul blueprint planning-ready; W2 reste BLOCKED.
- NEXT_ACTION : valider exact-head, exécuter TB-W1-07 comme handoff/readiness gate, puis seulement déverrouiller W2.

## 2026-09-24 — W1.3/W1.4 — AF-01..36 + OD-01..12 reconciled

- RED `2d4129904c9bcf08724ad09a28dd0845d409f0bc`, MCP CI #1880 : 2 échecs ciblés seulement — matrice AF post-intégration absente et matrice OD/résiduels deferred absente.
- Les 36 findings sont maintenant classés current-first sans écraser leurs champs historiques : RESOLVED, ABSORBED, ACCEPTED_BOUNDARY ou DEFERRED. Aucun `corrected=false` historique ne crée automatiquement une Task.
- Résiduels structurants : AF-01..05 → B3 current-main residuals ; AF-06 → provisioning project/runtime policy ; AF-14 → activation GitRegistry V2 conditionnelle. Les autres findings sont résolus/absorbés/acceptés avec preuves ou frontières explicites.
- AF-19, AF-22, AF-30, AF-31, AF-32, AF-35 et AF-36 sont explicitement RESOLVED par leurs corrections/tests/autorités intégrés.
- OD-01/02/03/04/05/06/07/10/11/12 = RESOLVED depuis les implémentations GWC intégrées et DECISIONS_LOG.
- OD-08 reste DEFERRED : le modèle actuel garantit l'atomicité dans l'autorité process/store existante, pas une concurrence multi-process distribuée non demandée.
- OD-09 reste DEFERRED : le substrate échoue fermé sur une version incompatible ; une migration n'est justifiée que lorsqu'une nouvelle version incompatible existe réellement.
- Deux blueprints planning-only sont ajoutés : `TB-COND-OD08` et `TB-COND-OD09`, tous deux non auto-promotables et gardés par un trigger explicite.
- `TB-W1-03 = DONE`, `TB-W1-04 = DONE`; `TB-W1-06` devient planning-ready. W2 reste bloqué jusqu'à W1-07.
- NEXT_ACTION : valider exact-head puis exécuter TB-W1-06 pour réconcilier ROADMAP/TODO/TASKS/backlog/canonical projections, sans modifier l'historique immutable PR95.

## 2026-09-24 — W1.2/W1.5 — GWC + static task-registry reconciled

- RED `4309473f8e5b0235756b36b964cf40b426ff1a56`, MCP CI #1872 : 2 échecs ciblés seulement — GWC sans disposition post-intégration et `TASK-20260822-001` seed encore READY.
- W1-02 : les 18 GWC disposent de checkpoints historiques PASS_WITH_EVIDENCE et leurs modules/tests existent dans le main observé. Aucun GWC-0..17 n'est rejoué.
- GWC sans delta direct = DONE ; GWC-6/7/8/9/10/12 = ABSORBED avec résiduels explicitement routés vers les Task Blueprints W2/W3 actuels.
- GWC-6→C3, GWC-7→C4, GWC-8→C5, GWC-9→D1/D2/D3, GWC-10→B3, GWC-12→GitHub READ R1 + PR-WRITE/admin bornés.
- W1-05 : `.mcp/task-registry.json` passe en registryVersion 3 et le seed historique `TASK-20260822-001` devient DONE/nextAction=null. Cela évite qu'un store neuf ressuscite le bootstrap livré.
- Cette modification du seed ne réécrit aucune Governed Task live existante : `initializeSeed()` ignore les IDs déjà présents et la Governed Task Queue reste l'autorité runtime.
- `TB-W1-02 = DONE`, `TB-W1-05 = DONE`; `TB-W1-03` (AF-01..36) et `TB-W1-04` (OD-01..12) deviennent planning-ready. W1-06 et W2 restent bloqués.
- NEXT_ACTION : réobserver HEAD puis exécuter TB-W1-03 + TB-W1-04 sur la même PR #174; ne créer aucune implémentation pour un finding/décision déjà absorbé.

## 2026-09-24 — W1.1 / TB-W1-01 — baseline post-UAC figée

- Baseline current-first : `main=d30b06f4c8b72b4888f32397be207798a56b8bb8`.
- Preuves associées : MCP CI main #1867 / run `36032772266` SUCCESS ; Governed Deploy #70 / run `36032772198` SUCCESS.
- OIDC read-only : issue #172 / run `36033010867` pour `mcp_git_status` et issue #173 / run `36033024534` pour `docker_status`, tous deux SUCCESS, `mutationAllowed=false`, SSH fallback SKIPPED.
- S1 attesté sur le même SHA, worktree propre, fetch read-only, push désactivé ; Docker healthy.
- Aucune PR W1 concurrente observée. Les PR #85/#86/#88/#89/#90 restent ouvertes physiquement mais classées provenance historique uniquement.
- TDD RED `2e92a7aa08a181b3451e8b311995363743a23d16`, MCP CI #1869 : 2 échecs ciblés (baseline W1 absente + porte d'entrée agent Program Backlog V2 non explicite), tous les tests antérieurs verts.
- GREEN : `TB-W1-01 = DONE`; `TB-W1-02` et `TB-W1-05` deviennent les seuls dépendants directs planning-ready ; W2 reste bloqué.
- `CLAUDE.md` charge désormais explicitement Program Backlog V2 et impose `SELECT_READY_BLUEPRINT`, reobservation live, collisions et `HEAD_MOVED → RECONCILE`.
- Aucun `TASK-*`, Governed Session ou runtime lock n'a été créé par W1-01.
- NEXT_ACTION : poursuivre sur la même branche W1 avec `TB-W1-02` (GWC-0..17) et `TB-W1-05` (static task-registry), après reobservation du HEAD et des scopes.

## 2026-09-24 — Program Backlog V2 — lancement W1 post-UAC

- Baseline observée avant le chantier : `main=ebc7443513627450643d46c8e676b795cc3aa03a`, UAC-01..24 terminal.
- Décision utilisateur : programmer à l'avance l'ensemble des chantiers/lots/tâches futures afin qu'un agent puisse reprendre de manière autonome, tout en conservant la Governed Task Queue comme seule autorité runtime.
- Existing-first : extension du seul `docs/governance/program-backlog-convergence.json`; aucun nouveau registre de tâches, queue, session manager, claim store ou lock service.
- TDD RED `3ba4baff4130e1682d05a71d76e7c72bd294f7b7`, MCP CI #1860 / run `36031235310` : 7 échecs ciblés Program Backlog V2; les 616 tests précédents sont restés verts.
- GREEN candidat : schema V2, vagues W1/W2/W3/W4 + maintenance/conditional, Task Blueprints non exécutables, dépendances, readiness/gates, collision domains, autorités, tests et DONE; UAC devient provenance DONE.
- Premier lot planning-ready : `TB-W1-01`. Toute matérialisation runtime exige reobservation Task Queue/Session/locks et ne peut jamais être déclenchée par heartbeat/stale.
- NEXT_ACTION : valider le GREEN exact-head, self-review du graphe/programme, ouvrir une PR et fusionner uniquement si CI/revue exact-head sont vertes.

## 2026-09-24 — Universal Agent Coordination — terminal merge/deploy/attestation

- PR #154 fusionnée sous garde exact-head avec merge commit `ba9acd1cb15942f37aba2b9a0a45b267ec50d5b4`; candidate head fusionné `9100ab750472124d0a7b696f37b1f56e687f63ca`.
- MCP CI main #1852 / run `36028205563` = SUCCESS sur le merge SHA exact.
- MCP Governed Deploy #68 / run `36028205582`, job `107730012049` = SUCCESS; le gate a attendu la CI main avant d'exécuter le déploiement OIDC exact-SHA.
- Attestation Git S1 GitHub-first : issue #166 / run `36028435204` = SUCCESS via `github_oidc_mcp_readonly`, SSH fallback SKIPPED, `mutationAllowed=false`; S1 `main@ba9acd1cb15942f37aba2b9a0a45b267ec50d5b4`, worktree propre, fetch `github.com-mcp-patricked-ro`, push `disabled://mcp-s1-read-only`.
- Attestation Docker S1 : issue #167 / run `36028438729` = SUCCESS via OIDC, SSH fallback SKIPPED, `mutationAllowed=false`; `wealthtech_mcp_ssh_bridge` est `healthy`.
- UAC-23 est GREEN : GitHub main = S1 main = runtimeRevision attestée par Governed Deploy sur le même SHA fonctionnel; health/OAuth/MCP et rollback `not_needed` sont des conditions obligatoires du verdict SUCCESS du workflow.
- UAC-24 : aucun `TASK-*` runtime, Governed Session, claim ou Governed Lock UAC n'a été créé par ce programme GitHub; il n'existe donc aucun ownership/lock UAC live à libérer artificiellement. PRECODE reste provenance historique uniquement.
- La sous-section Live State de `PRODUCTION_STATE.json` n'est pas promue à CURRENT : aucun probe GitHub-first allowlisté ne fournit directement Live State dans cette passe. La clôture conserve cette preuve historique telle quelle et enregistre séparément les attestations exact-SHA réellement observées.
- La présente branche est strictement documentaire/état déclaré et prend `ba9acd1...` comme baseline fonctionnelle. Son futur merge est un descendant docs-only accepté par la logique Live State; aucun SHA futur n'est prédit.
- NEXT_ACTION : valider cette réconciliation terminale par CI exact-head, self-review du diff documentaire, fusionner si les gates restent verts, puis observer la CI/deploy du descendant documentaire sans rouvrir le chantier fonctionnel UAC.

## 2026-09-23 — UAC-01 authority inventory + HEAD reconciliation

- `HEAD_MOVED` traité avant tout nouveau développement : PR #154 était à `a158b1dd269666e6565b32e31827d479f3d21b2f`, 14 commits derrière `main@84bbe9b1684f5f6be73eaf2d6aa21063fb62697a`.
- Réconciliation Git non destructive effectuée par merge à deux parents, sans force-push : `c967a068a683033580b091405a5e8b7a837d4ecb`; les quatre fichiers UAC existants sont préservés et le delta #159 est intégré.
- Handoff PR #159 / commentaire #5786329078 réobservé : PR #154 reste l'unique owner ACTIVE de `coordination.universal`; aucune absence/expiration de heartbeat n'a servi à transférer un claim.
- Les PR historiques #85/#86/#88/#89/#90 restent des intentions déjà réconciliées par le suivi courant ; leur simple ouverture GitHub n'est pas interprétée comme un claim actif UAC.
- UAC-01 cartographié existing-first dans `docs/governance/universal-agent-coordination-plan.md` : Session → `sessionService/types`; Task + claim → `taskQueue/types`; collisions → `resourceScopes + activeScopeConflict + locks`; heartbeat courant → `GovernedSessionRecord.lastHeartbeatAt`; locks → `lockService`; GitHub → `GithubOperationalContext`; checkpoint/NEXT_ACTION → records Session/Task existants.
- Finding structurel : aucun claim store séparé n'existe ni ne doit être créé. L'ownership de claim est dérivé du Governed Task Queue record `status + ownerGovernedSessionId`.
- Les helpers heartbeat PRECODE de `candidateContinuity.ts` restent historique/compatibilité uniquement ; ils ne deviennent pas l'autorité post-intégration.
- MCP CI #1771 sur le HEAD de réconciliation `c967a068...` a confirmé typecheck + build puis échoué uniquement sur l'inventaire Markdown attendu : le nouveau plan UAC était le 219e Markdown mais le baseline en déclarait 218.
- Correction de gouvernance incluse dans ce lot : `docs/governance/markdown-inventory.json` suit désormais le plan UAC comme `documentation`, avec compte total 219.
- MCP CI #1773 / run `35800139450` : 657/657 tests, typecheck/build/docs/governance/GWC/secrets/read-only tous PASS ; seul `git diff --check` a détecté deux espaces finaux historiques sur les lignes d'en-tête du plan UAC. Correction whitespace bornée appliquée dans le commit suivant.
- Aucun code comportemental, aucun runtime, aucune Task/Session/Lock live et aucune mutation S1/production dans UAC-01.
- MCP CI #1775 / run `35800290757` = SUCCESS exact-head sur `9ec4b491b558dfc7bf71889e4ed76fe384c4a08b` ; UAC-01 est validé, y compris 657/657 tests et whitespace gate.
- UAC-03 RED ouvert ensuite sans implémentation : tests exigent une projection pure du `GovernedSessionPublicRecord` existant, les cinq statuts `OPEN/ACTIVE/PAUSED/EXPIRED/CLOSED`, aucune mutation, aucune autorisation et aucun claim ownership inféré.
- UAC-03 RED prouvé par MCP CI #1777 / run `35800450921` sur `eb1a1ace0cbc716e568bf775533f525df1607578` : échec ciblé `projectGovernedSessionForCoordination is not a function`, puis rejet attendu de `OPEN/PAUSED`; aucun autre défaut UAC n'a été introduit.
- GREEN minimal : `src/governedWorkflow/adapters/session.ts` projette désormais le `GovernedSessionPublicRecord` existant en lecture seule (`authorizationInferred=false`, `mutationPerformed=false`, `claimOwnershipInferred=false`) et `agentCoordination.ts` accepte additivement les cinq statuts Session autoritatifs.
- MCP CI #1779 / run `35800616051` = SUCCESS exact-head sur `6c0b83735a3ba0f6d6060055557e89ab6d4aa0ea`; UAC-03 validé.
- Fallback GitHub-first réobservé sans bridge : issues #162/#163 → runs OIDC `35800800997`/`35800806867`, tous deux SUCCESS, `collect_ssh_fallback=skipped`, `mutationAllowed=false`. Preuve S1 : `main@84bbe9b...`, worktree propre, fetch read-only, push désactivé. Preuve Docker : `wealthtech_mcp_ssh_bridge` healthy.
- UAC-04 RED ouvert : le test exige une projection pure du `GovernedTaskRecord` existant avec tous les statuts autoritatifs, phase courante, owner, scopes, branche/PR/HEAD et révision, sans mutation ni transfert de claim.
- UAC-04 RED prouvé par MCP CI #1781 / run `35800964317` sur `6cb37ad36aa2f0e678c65714d7678549df6a770d` : échec ciblé `projectGovernedTaskForCoordination is not a function`; le reste des contrôles précédents reste compatible.
- GREEN minimal : `src/governedWorkflow/adapters/task.ts` projette le `GovernedTaskRecord` existant (task/status/phase/owner/resourceScopes/branch/PR/HEAD/revision) avec `authorizationInferred=false`, `mutationPerformed=false`, `claimTransferAllowed=false`; le fixture UAC utilise désormais le statut canonique `IN_PROGRESS` au lieu de l'ancien libellé libre `IMPLEMENTING`.
- MCP CI #1783 / run `35801173447` = SUCCESS exact-head sur `7fafd622be9360becc9b69cc154fae07cbaed272`; UAC-04 validé.
- UAC-05 RED ouvert : ownership dérivé uniquement de `ownerGovernedSessionId`, lifecycle conservé séparément, collision domains dérivés de `resourceScopes`; aucune libération déduite d'un statut terminal, aucun claimId fabriqué, aucun takeover automatique.
- UAC-05 RED prouvé par MCP CI #1785 / run `35801351086` sur `5221545ac30dea68bc20a18479c6e5096a22fd66` : échec ciblé `projectGovernedTaskClaimForCoordination is not a function`; UAC-03/UAC-04 restent verts.
- GREEN minimal : ownership = présence réelle de `ownerGovernedSessionId`; lifecycle de tâche conservé séparément; collision domains = `resourceScopes` dédupliqués/triés; `claimId=null`; `releaseInferred=false`; `transferAllowed=false`; `takeoverAllowed=false`. Même une tâche terminale encore owner n'est pas déclarée released.
- MCP CI #1787 / run `35801497797` = SUCCESS exact-head sur `f55346a1c16d1a90a218eb0b519f3c61945d516d`; UAC-05 validé.
- UAC-06 RED ouvert : FRESH/STALE depuis `GovernedSession.lastHeartbeatAt`; absence d'une session autoritative observable ou heartbeat futur/incohérent => UNKNOWN; liveness ne libère/transfère jamais ownership.
- UAC-06 RED prouvé par MCP CI #1789 / run `35801667360` sur `1f3a0c24e241e6c39fb6e8ceabca61ab05a280b1` : échec ciblé `projectGovernedSessionLivenessForCoordination is not a function`; UAC-03/04/05 restent verts.
- GREEN existing-first : l'ancienne logique privée `deriveLiveness` devient `deriveAgentLivenessFromHeartbeat()` partagée; l'adapter Session la réutilise. Aucune nouvelle persistance heartbeat; `releaseAllowedByLiveness=false` et `transferAllowedByLiveness=false` invariants.
- MCP CI #1791 / run `35801832179` = SUCCESS exact-head sur `fb3ac57b2353aad8b14c68c8c995ee16d6687779`; UAC-06 validé.
- UAC-07 RED ouvert : projection des `GovernedLockRecord` existants, lock actif seulement si `status=ACTIVE` et `expiresAt > observedAt`, collision domains issus uniquement de ces locks réellement actifs. RELEASED/EXPIRED ou expiration temporelle ne valent jamais release du claim de tâche.
- Le RED exige aussi la normalisation des autorités du snapshot : supprimer l'étiquette fictive `Claim` (ownership reste Governed Task Queue) et utiliser le nom canonique `Governed Lock Service`.
- UAC-07 RED prouvé par MCP CI #1793 / run `35802081944` sur `45bc17555aa36f4a476eca92e771ef25b9f2a79d` : deux échecs ciblés seulement — `projectGovernedLocksForCoordination is not a function` et autorités legacy `Claim`/`Lock Service`; UAC-03→06 restent verts.
- GREEN minimal : projection read-only de chaque `GovernedLockRecord`; un lock n'est `activeAtObservation` que si son statut est `ACTIVE` et `expiresAt > observedAt`, conformément à `listActiveLocks()`. Les collision domains ne viennent que de ces locks courants. RELEASED/EXPIRED ou expiration temporelle conservent leur état mais `claimReleaseInferred=false`.
- Autorités universelles normalisées : `Governed Session`, `Governed Task Queue`, `Governed Lock Service`, `GitHub`. L'étiquette fictive `Claim` est supprimée sans supprimer l'observation d'ownership dérivée de la Task Queue.
- MCP CI #1795 / run `35802235503` = SUCCESS exact-head sur `8388b367306d7e8fcdb33e7849de3bcdb2c27100`; UAC-07 validé.
- UAC-08 RED ouvert : projection du `GithubOperationalContext` existant + repository gouverné englobant; branche/HEAD/PR/checks/reviews/exact-head/reasonCodes doivent être conservés sans upgrade de fraîcheur ni autorisation implicite.
- Premier essai RED UAC-08 / CI #1797 run `35802395304` non retenu comme preuve comportementale : l'import direct de `github.ts` déclenche la validation des variables runtime avant le test (`MCP_AUTH_TOKEN`, S1/S2), donc l'échec ne portait pas sur l'adapter attendu.
- Correction test-only : UAC-08 cible désormais `githubFirstOperationalContinuity.ts`, module pur existant déjà identifié par UAC-01 pour le wrapping GitHub-first; aucun code GREEN ajouté dans ce commit.
- RED UAC-08 valide prouvé par MCP CI #1799 / run `35802556111` sur `f26ff6d4cf9d3f4ee07f981fd1272329a2f6ee5b` : échec ciblé uniquement `projectGithubExecutionForCoordination is not a function`; UAC-03→07 restent verts.
- GREEN existing-first dans `githubFirstOperationalContinuity.ts` : repository gouverné + `GithubOperationalContext` sont projetés en lecture seule; branche/HEAD/PR/checks/reviews et les marqueurs `exactHead`/`requiredSatisfied` sont conservés tels quels, y compris `false` ou `null`; reason codes inchangés; aucune autorisation ni mutation inférée.
- MCP CI #1801 / run `35802717434` = SUCCESS exact-head sur `220ca673e3cf88c227e837d3e42b678fdf4083ef`; UAC-08 validé.
- UAC-09 RED ouvert : projection pure de `GovernedSession.lastCheckpoint` + Task courante; current step = statut Task autoritatif; blockers et nextAction restent séparés par source Session/Task/Checkpoint afin de ne pas inventer une nouvelle priorité ou mémoire.
- UAC-09 RED prouvé par MCP CI #1803 / run `35802857494` sur `cea4c10dfe0cd3586ed09a771d1ccd9b2e2a937e` : échec ciblé `projectCoordinationCheckpoint is not a function`; UAC-03→08 restent verts.
- GREEN minimal dans l'adapter Session : dernier checkpoint Session, Task courante, blockers et NEXT_ACTION sont projetés séparément par source. `currentStep` reprend uniquement le statut Task autoritatif; aucune priorité/effective action n'est inventée, aucune création ou mutation de checkpoint.
- MCP CI #1807 / run `35802998473` = SUCCESS exact-head sur `645b7ad7dd55f6f9ea555a8ec58907d8a079a61e`; UAC-09 validé.
- UAC-10 audit existing-first : aucun nouveau code requis. `resolveGithubFirstOperationalBootstrap()` couvre déjà `GITHUB_ONLY` et `GITHUB_ACTION_READONLY_EVIDENCE`; `tests/githubFirstOperationalContinuity.test.ts` prouve que le fallback configuré évite l'exposition bridge; `tests/githubReadonlyEvidenceWorkflow.test.ts` prouve schéma fermé, OIDC primaire, fallback SSH conditionnel et `mutationAllowed=false`.
- Preuve E2E réelle déjà acquise : issues GitHub #162/#163 → runs `35800800997`/`35800806867` SUCCESS via `github_oidc_mcp_readonly`, `collect_ssh_fallback=skipped`, aucune mutation. UAC-10 est donc REUSE/GREEN et non une nouvelle surface parallèle.
- MCP CI #1811 / run `35803144917` = SUCCESS exact-head sur `64953736ab260259adbdda392eba5108c5d26960`; UAC-10 validé.
- UAC-11 RED ouvert sur les primitives PRECODE déjà présentes (`CandidateSession`, `CandidateWorkClaim`, `CandidateWorkItem`) : même une session/claim historique encore marquée `ACTIVE` doit rester provenance uniquement, avec réactivation session/claim, takeover, écriture et autorisation tous à `false`.
- UAC-11 RED prouvé par MCP CI #1817 / run `35803319656` sur `f1a83c5a49e677fc4b845701e188a6a613d86940` : échec ciblé `projectHistoricalCandidateCoordination is not a function`; les lots antérieurs restent verts.
- GREEN existing-first dans `candidateContinuity.ts` : projection immutable de `CandidateSession` / `CandidateWorkClaim` / `CandidateWorkItem` avec `historical=true`, `sessionReactivationAllowed=false`, `claimReactivationAllowed=false`, `takeoverAllowed=false`, `currentOwnershipAuthority=false`, `authorizationGranted=false`, `mayWrite=false`, `mutationPerformed=false`.
- MCP CI #1829 / run `36025194071` = SUCCESS exact-head sur `df092e00011cc17174d86bb99a671c3f902c423e`; UAC-11 validé.
- `HEAD_MOVED` traité avant UAC-12 : `main` avait avancé à `327379a782a7f13940f0edf302dced833b326dca`. Réconciliation non destructive à deux parents `3c6fc979055922fbb24ea48a86ecbf1516b96d3c`, sans force-push; PR #154 = 27 commits devant `main`, 0 derrière.
- MCP CI #1831 / run `36025562064` = SUCCESS exact-head sur `3c6fc979055922fbb24ea48a86ecbf1516b96d3c`; typecheck/build/docs/governance/GWC/secrets/read-only/whitespace tous verts après réconciliation.
- UAC-12 = REUSE/GREEN sans nouveau mécanisme : `GovernedTaskQueue.reconcileIntent()` refuse un `active_resource_scope_conflict` ou `active_lock_scope_conflict`; `claimNextTask()` refuse `TASK_RESOURCE_CONFLICT`/`TASK_LOCK_CONFLICT`; `transitionTask()` refuse `TASK_NOT_OWNED_BY_SESSION`; les tests existants prouvent qu'un conflit de lock ne modifie aucun store et qu'aucun second writer ne reçoit l'ownership.
- UAC-13 test-only : projection Session `STALE` + Task `IN_PROGRESS` encore owned par la même Governed Session; ownership observé avant/après identique, `releaseAllowedByLiveness=false`, `transferAllowedByLiveness=false`, `releaseInferred=false`, `takeoverAllowed=false`; aucune mutation runtime.
- MCP CI #1835 / run `36026030682` = SUCCESS exact-head sur `a07c55badfd8f9b84a2e3ce5e59811c1775f7060`; UAC-13 validé sans régression.
- UAC-14 vérification ouverte en test-only : liveness `UNKNOWN` par absence de session heartbeat observable doit rester fail-closed et ne jamais modifier l'ownership Task existant.
- MCP CI #1837 / run `36026360164` = SUCCESS exact-head sur `3549f8e4d7399592f239b379996c72731a7d290a`; UAC-14 validé : `UNKNOWN` reste fail-closed et ne change jamais l'ownership Task.
- UAC-15 = REUSE/GREEN : `GovernedSessionService.resumeSession()` conserve le même `governedSessionId` sur nouveau transport, incrémente la révision et invalide l'ancien binding; `autoResumeCompatibleSession()` reprend seulement un principal OAuth compatible/non ambigu. Comme l'ownership Task référence `ownerGovernedSessionId`, aucune nouvelle claim authority ni transfert n'est créé.
- UAC-16 = REUSE/GREEN avec preuve live : `main` avait avancé à `327379a782a7f13940f0edf302dced833b326dca`; PR #154 a été réconciliée par merge deux parents `3c6fc979055922fbb24ea48a86ecbf1516b96d3c`, sans force-push, puis CI #1831 SUCCESS. Le chemin `HEAD_MOVED → RECONCILE → exact-head CI` est donc réellement éprouvé.
- UAC-17 = REUSE/GREEN : checkpoint exige un contexte/stateVersion acquitté et est persisté; un échec atomique de resume conserve store/binding; requeue de Task après owner terminal est persistée et idempotente même si audit échoue; `reconcileSessionLockIds()` répare une panne inter-store sans dupliquer de mutation.
- UAC-18 = REUSE/GREEN : close Session est gouverné/idempotent et bloque heartbeat; `releaseLocksForSession()` libère les locks et rend le scope réacquérable; la Task Queue requeue uniquement depuis l'autorité de rétention Session, jamais depuis liveness seule.
- UAC-19 RED prouvé par MCP CI #1841 / run `36026895680` sur `6685e5a6f577e76b4bc66b345a4b00875b7c956c` : échec ciblé uniquement sur la nouvelle attente `coordination` absente (`projectionKind` lu sur `undefined`); typecheck/build/docs/governance/GWC/secrets restent verts.
- GREEN existing-first candidat : `CurrentStateService` compose désormais les adapters UAC Session/Task/ownership/liveness/locks/checkpoint dans un champ additif `coordination`; `mcp_get_current_state_inventory` et la resource existante restent l'unique surface, et `getCurrentStateService()` réutilise le `Governed Lock Service` déjà instancié.
- La vue est explicitement `authoritative=false`, `READ_ONLY_AGENT_COORDINATION_SUPERVISION`, `authorizationInferred=false`, `mutationPerformed=false`; aucune Task/Session/Lock n'est mutée et les dépendances de test incomplètes échouent en projection bornée plutôt que d'inventer de l'évidence.
- MCP CI #1843 / run `36027183893` = SUCCESS exact-head sur `c747f9d6f58fcebe0f123fd32c2c4197c892b8b6`; UAC-19 validé avec typecheck/build/docs/governance/GWC/secrets/read-only/whitespace tous verts.
- UAC-20 réconcilie uniquement les projections documentaires : `CHANGELOG.md` décrit le delta fonctionnel UAC, `DECISIONS_LOG.md` fixe les invariants liveness/ownership/supervision existing-first, et `TASKS.md` référence PR #154 comme chantier GitHub non-runtime sans inventer de `TASK-*`.
- Le snapshot `docs/governance/program-backlog-convergence.json` reste une projection historique datée de sa génération; il n'est pas réécrit artificiellement pour simuler une autorité live. PB-UAC continue d'indiquer PR #154 comme Integration Slot unique.
- MCP CI #1845 / run `36027431353` = SUCCESS exact-head sur `35476f46ad140069d9b8634d9d89318cd990da9a`; UAC-21 full non-régression validé, tous gates verts.
- UAC-22 self-review : deux incohérences résiduelles reproduites en RED sur `2bc3a3c3e9aea1a70c2b9d15171a53c8a603a999` par MCP CI #1847 / run `36027602685` : (1) `claimId` restait obligatoire dans le contrat universel malgré l'absence de claim store; (2) `collisionDomains` du snapshot universel omettait les domaines de locks.
- GREEN candidat backward-compatible : `claimId` devient nullable sans casser les anciens IDs fournis; `collisionDomains` agrège et déduplique désormais les scopes Task/claim et lock. Aucune nouvelle autorité, aucune mutation.
- Aucun review GitHub ni thread non résolu observé sur PR #154 avant cette correction; la protection `main` n'est pas lisible par l'intégration, donc les gates GitHub seront laissés à GitHub/merge endpoint plutôt qu'inférés.
- MCP CI #1849 / run `36027808496` = SUCCESS exact-head sur `49f54683051a9969237cb8a22f5bc97209c69684`; les deux findings UAC-22 sont fermés et toute la non-régression reste verte.
- Réobservation pré-merge : `main=327379a782a7f13940f0edf302dced833b326dca`, PR #154 head exact `49f5468...`, mergeable=true, aucun review et aucun review thread. La protection main n'est pas inférée; le merge endpoint GitHub reste le gate final.
- NEXT_ACTION : publier ce checkpoint exact-head, obtenir sa CI verte, sortir PR #154 du draft puis fusionner sous garde du HEAD courant; ensuite observer CI main + MCP Governed Deploy et attester S1/Docker via GitHub OIDC read-only pour UAC-23.

## 2026-09-23 — Universal Agent Coordination — lot 1 read-only

- Autorisation utilisateur : généraliser heartbeat/claim à l'ensemble du flux post-intégration sans créer d'autorité parallèle.
- Baseline initiale du lot : `main@cda7610e1dcd5bc56511f0b42f372f68058ca2fb`; réconciliée non destructivement avec `main@84bbe9b1684f5f6be73eaf2d6aa21063fb62697a` via `c967a068a683033580b091405a5e8b7a837d4ecb`.
- Branche gouvernée : `mcp/universal-agent-coordination-20260923`; PR draft #154.
- Existing-first : réutilisation des Governed Sessions, Governed Task Queue, claims, collision domains, locks, GitHub et du modèle heartbeat/liveness existant.
- Nouveau contrat pur/read-only : `src/governedContext/agentCoordination.ts` produit un `READ_ONLY_AGENT_COORDINATION` snapshot non autoritatif.
- Invariant : `STALE` ou `UNKNOWN` heartbeat ne libère ni ne transfère jamais un claim; liveness et ownership restent séparés.
- TDD : le premier commit `41ab9e9d...` introduit uniquement les tests RED; le commit `91b56861...` introduit l'implémentation candidate.
- Aucun store, Task Queue, session manager, lock service ou ownership authority supplémentaire; aucune mutation S1/production.
- CI exact-head du premier lot : MCP CI #1739 / run `35792426991` = SUCCESS.
- Plan d'exécution supervisé matérialisé dans `docs/governance/universal-agent-coordination-plan.md` : UAC-01..UAC-24, incluant adapters runtime, GitHub-first read-only, multi-agent/collision, stale/unknown heartbeat, reconnect, HEAD_MOVED, crash recovery, fermeture terminale, non-régression, merge/deploy et attestation.
- Boucle de supervision obligatoire inscrite : reobserver main/HEAD/CI/claims/liveness/collisions avant mutation, réconcilier HEAD_MOVED, ne jamais reprendre le claim d'un autre writer par inférence, mettre à jour checkpoint/NEXT_ACTION après chaque étape.
- NEXT_ACTION : UAC-01 cartographie source→autorité, puis UAC-03..UAC-10 par incréments TDD sans dupliquer les autorités existantes.

## 2026-09-22 — Handoff automatique des candidates historiques vers main

- Gap confirmé sur le bootstrap PRECODE : les règles documentaires imposaient la réconciliation d'une branche candidate déjà intégrée, mais `bootstrapCandidateConnection()` ne matérialisait pas encore cette disposition.
- PR #146 fusionnée sous garde exact-head : candidate `8ab1bb9d354e601ba59f76cc83d234ca15232624`, merge fonctionnel `38f7ab60b4fa30db50536278d2b34ddbcfe2c204`.
- TDD : RED #1715 / run `35788513173`; self-review RED #1719 / run `35788767978`; GREEN final #1721 / run `35788911248`.
- Le bootstrap retourne désormais `HISTORICAL_CANDIDATE`, `resumeCandidateWork=false`, `currentExecutionRef=main` et aucun dispatch PRECODE uniquement si la preuve lifecycle est bornée : PR source mergée, branche candidate sans commit unique devant main, candidate HEAD lié au HEAD observé et main en `POST_INTEGRATION_OPERATIONAL_CONTINUITY`.
- MCP CI main #1722 / run `35789164585` = SUCCESS ; Governed Deploy #63 / run `35789164675` = SUCCESS.
- Preuves GitHub OIDC fonctionnelles : S1 run `35789394632` = `38f7ab60...`, worktree propre, push désactivé ; Docker run `35789399187` = healthy.
- PR #149 a réconcilié uniquement `PRODUCTION_STATE.json` sans prédire son merge ; merge documentaire/état réel `3933852cdb40b05b59b06460faa9116715d597a9`, CI #1727 SUCCESS, Governed Deploy #64 SUCCESS.
- Preuves finales du descendant documentaire : S1 run `35790116600` = `3933852c...`, worktree propre, push désactivé ; Docker run `35790119730` = healthy.
- La branche historique `claude/ecstatic-edison-v1dyt1` n'a pas été réécrite. PR #95 porte un handoff durable indiquant aux agents revenants de comparer tout ancien delta local au `main` courant avant action.
- PR #145 a été resynchronisée avec le `main` courant par merge non destructif, sans overlap de fichiers et sans force-push ; son backlog current-first reste inchangé.
- NEXT_ACTION : valider/merger PR #145 exact-head, puis ouvrir le premier lot READ current-first uniquement pour `github_get_commits`, `github_get_tree` et `github_get_required_checks`.

## 2026-09-22 — Réconciliation des intentions des PR historiques ouvertes

- Baseline GitHub observée avant écriture : `main@87deb6311e13a37f09f6570a78c2f502df12a240`, merge de la PR #142.
- PR historiques inspectées : #85, #86, #88, #89, #90. Elles divergent toutes de `main` depuis l'ancienne base `555a51d0648ef796eba4868282942055a2f67a65` et ne sont pas des candidats à fusion en bloc.
- #85 : intention Actions/SSH absorbée par le modèle GitHub-first/OIDC actuel ; provenance seulement.
- #86 : fast-forward Stablecoin non applicatif superseded par PR #117 et les exécutions SUCCESS #118/#121 ; son ancien build/restart n'est pas réactivé.
- #88 : `github_create_repository` reste un intent différé valide ; aucun module #88 n'est présent sur `main`.
- #89 : les 12 READ sont matérialisés dans `githubControlPlaneRead.ts`; son manifeste historique est superseded.
- #90 : GWC-12 a matérialisé le sous-ensemble sûr/current-first et conserve explicitement dix capacités en `DEFER`.
- Audit durable : `docs/audits/2026-09-22-legacy-open-pr-intent-reconciliation.md`.
- Aucun `TASK-*` runtime n'est créé par cette passe ; aucune mutation S1/S2/production ; aucune ancienne PR n'est fermée ou fusionnée.
- Audit de chevauchement terminé : `github_get_mergeability` = doublon ; `github_get_commit_diff` = composable sans nouvelle primitive ; READ réellement complémentaires = commits/tree/required-checks ; PR-WRITE = request-review + update à redessiner ; admin = create-repository ; destructif = delete-file/delete-branch.
- Matrice détaillée : `docs/audits/2026-09-22-deferred-github-capability-overlap.md`.
- NEXT_ACTION : après validation documentaire de cette réconciliation, ouvrir le premier lot current-first READ uniquement pour `github_get_commits`, `github_get_tree` et `github_get_required_checks`; ne pas ressusciter #90.


## 2026-09-22 — Clôture registry anti-doublon et baseline finale

- PR #139 fusionnée ; baseline fonctionnelle exacte : `2495647c3ccf3f676aa979bbe3e8337d9dbf12bf`.
- Registre machine réconcilié : `AF-09`, `AF-10`, `AF-18`, `AF-23`, `AF-24`, `AF-27` sont désormais `corrected=true` ; aucun autre finding n'a été modifié par inférence.
- MCP CI pré-merge #1666 / run `35778064446` = SUCCESS.
- MCP CI post-merge #1667 / run `35778289861` = SUCCESS.
- Governed Deploy #61 / run `35778290026` = SUCCESS ; étape `Deploy exact main SHA through MCP` = SUCCESS.
- Preuve GitHub OIDC S1 / run `35778584809` : `main@2495647c3ccf3f676aa979bbe3e8337d9dbf12bf`, worktree propre, fetch read-only, push désactivé.
- Preuve GitHub OIDC Docker / run `35778603552` : conteneur `wealthtech_mcp_ssh_bridge` healthy.
- `PRODUCTION_STATE.json` déclare désormais `2495647c3ccf3f676aa979bbe3e8337d9dbf12bf` comme baseline structurée GitHub/S1/runtime.
- Cette branche est strictement documentaire ; son futur merge SHA n'est ni deviné ni pré-écrit et devra être accepté comme descendant `docs_only`.
- NEXT_ACTION : CI/review/merge exact-head de cette clôture documentaire, puis vérification finale GitHub-first de S1/Docker. Aucun bridge interactif requis.

## 2026-09-22 — Réconciliation anti-doublon des findings corrigés

- Baseline fonctionnelle attestée : `21cb4860e9ab16ff7d98b294a0398fdcec409879` (PR #136 / AF-23).
- MCP CI #1659 / run `35776085995` = SUCCESS ; Governed Deploy #60 / run `35776086173` = SUCCESS.
- Preuve OIDC S1 / run `35776386000` : `main@21cb4860e9ab16ff7d98b294a0398fdcec409879`, worktree propre, push désactivé.
- Preuve OIDC Docker / run `35776391291` : conteneur MCP healthy.
- Le registre machine `.mcp/gwc-evolution-design.json` est réconcilié pour éviter tout doublon futur : `AF-09`, `AF-10`, `AF-18`, `AF-23`, `AF-24`, `AF-27` passent à `corrected=true`.
- Aucun autre finding n'est modifié par inférence ; seuls ceux disposant ici d'une chaîne de preuve complète sont marqués corrigés.
- `PRODUCTION_STATE.json` est aligné sur `21cb4860e9ab16ff7d98b294a0398fdcec409879`.
- Cette branche contient un fichier machine `.mcp/*.json` : elle n'est volontairement pas présentée comme `docs_only` et doit suivre CI + Governed Deploy normaux.
- NEXT_ACTION : CI/review/merge exact-head de cette réconciliation machine, deploy exact-SHA, puis passe finale purement documentaire de baseline.

## 2026-09-22 — AF-23 : checkpoint ↔ journal opérationnel

- Finding reproduit sur `main@b5d3b2a2c99643c9c6a853570b9f7b417fb1d7b2` : `GovernedCheckpoint.eventIds` était systématiquement `[]`.
- Correction existing-first : `OperationalAudit`, déjà autorité d'écriture vers l'Event Journal, conserve une fenêtre bornée des IDs d'événements réussis par governed session depuis le dernier checkpoint.
- `sessionService.createCheckpoint()` copie cette fenêtre dans `eventIds` ; `checkpoint.created` réinitialise ensuite la fenêtre de la session.
- Limite maintenue : 64 IDs maximum, identique au schéma `GovernedCheckpointSchema`.
- Les échecs d'audit restent isolés comme avant : aucun échec du journal n'est transformé en mutation cachée ou en nouvelle autorité.
- TDD RED : MCP CI #1651 / run `35774964546` = FAILURE avec exactement 1 test en échec, AF-23.
- GREEN : MCP CI #1654 / run `35775288440` = SUCCESS ; gouvernance 13/13 ; suite complète 648/648.
- Aucun store, fichier d'état, route ou workflow supplémentaire n'est créé.
- NEXT_ACTION : CI exact-head du HEAD documenté, PR/review/merge exact-head, Governed Deploy puis preuves GitHub-first S1/Docker ; seulement ensuite marquer AF-23 `corrected=true` dans le registre machine.

## 2026-09-22 — AF-10 / AF-18 / AF-24 / AF-27 : réconciliation post-déploiement

- PR #130 fusionnée ; baseline fonctionnelle exacte : `9b190a940d700f9b070bf5a9a8c0c8400337e53c`.
- MCP CI post-merge #1642 / run `35757678558` = SUCCESS.
- Governed Deploy #58 / run `35757678718` = SUCCESS ; étape `Deploy exact main SHA through MCP` = SUCCESS.
- Preuve GitHub OIDC read-only S1 / run `35757943186` : `main@9b190a940d700f9b070bf5a9a8c0c8400337e53c`, worktree propre, fetch read-only, push désactivé.
- Preuve GitHub OIDC read-only Docker / run `35757955482` : conteneur `wealthtech_mcp_ssh_bridge` healthy.
- `PRODUCTION_STATE.json` déclare désormais `9b190a940d700f9b070bf5a9a8c0c8400337e53c` comme baseline GitHub/S1/runtime structurée.
- La réconciliation reste docs-only ; son futur merge SHA n'est ni deviné ni pré-écrit.
- AF-09 précédent est marqué clos par son descendant docs-only `161db894eb5a864eebb5b79e01e76446d6ef7af1`.
- NEXT_ACTION : CI/review de cette réconciliation docs-only, merge exact-head, puis vérification GitHub-only du descendant documentaire.

## 2026-09-22 — AF-10 / AF-18 / AF-24 / AF-27 : cohérence Task/Governance

- Lot existing-first `REUSE/EXTEND` sans nouvelle primitive.
- AF-10 : `deriveGovernancePreconditionReasons()` agrège désormais tous les blockers applicables au lieu de retourner seulement le premier.
- AF-18 : `CurrentState.firstExecutableTask` applique le même tie-break déterministe que la Task Queue : priorité ↓, sequence ↑, puis `taskId` lexical.
- AF-24 : transition `MERGE_READY → REVIEW` autorisée pour revenir à une phase de review lorsqu'une preuve doit être renouvelée.
- AF-27 : transition `DEPLOYING → SUPERSEDED` autorisée lorsqu'un travail en déploiement est remplacé par une autorité plus récente.
- TDD RED : MCP CI #1634 / run `35756845520` = FAILURE avec exactement 4 tests en échec, un par finding.
- GREEN : MCP CI #1637 / run `35757094710` = SUCCESS ; gouvernance 13/13 ; suite complète 646/646.
- Aucun store, schéma, route, workflow ou autorité supplémentaire n'est créé.
- NEXT_ACTION : exact-head CI sur le HEAD documenté, PR/review/merge exact-head, puis CI/deploy post-merge et preuves GitHub-first read-only.

## 2026-09-21 — AF-09 : réconciliation structurée post-merge

- PR #126 fusionnée ; merge fonctionnel exact : `65e633381e8ae811bb5d4060826d0d679f0c7e80`.
- MCP CI post-merge #1623 / run `35639195678` = SUCCESS sur ce SHA exact.
- Governed Deploy #56 / run `35639195637` = SUCCESS ; étape `Deploy exact main SHA through MCP` = SUCCESS.
- `PRODUCTION_STATE.json` déclare désormais ce baseline fonctionnel dans `githubCommitFull`, `githubState.currentMainCommit`, `serverGitState.lastDirectlyVerifiedCommitFull` et `serverCommitFull`.
- Le futur merge de cette branche n'est pas prédit ni inscrit : il sera un descendant strictement documentaire de `65e633381e8ae811bb5d4060826d0d679f0c7e80`.
- Le collecteur AF-09 corrigé doit donc classifier ce futur descendant via `documentation_descendant_scope=docs_only`, sans lire de SHA libre dans `SUIVI.md`.
- La preuve Stablecoin read-only précédente a confirmé GitHub Stablecoin = S2 frontend sur `2a8be8219689e6213ce20f13d69b6b45f3693dfe`, worktree propre, via GitHub OIDC, sans bridge et sans mutation.
- NEXT_ACTION : CI/review exact-head de cette réconciliation docs-only, merge, puis observation GitHub-only des runs exact-SHA. Aucun bridge n'est demandé tant qu'un fallback GitHub couvre la preuve.

## 2026-09-21 — AF-09 : source structurée des SHAs documentaires

- Finding reproduit : `buildDocumentationLiveStateCommand()` utilisait le premier SHA 40-hex trouvé dans `SUIVI.md` comme `declaredGithubSha`, ce qui a interprété un SHA Stablecoin S2 comme baseline GitHub du repo MCP.
- Règle existing-first : `SUIVI.md` reste une trace humaine et peut contenir plusieurs projets ; il ne doit plus être une source machine de SHA.
- Nouvelle source structurée : `PRODUCTION_STATE.json.githubCommitFull` (fallback compatible `githubState.currentMainCommit`) pour GitHub, et `serverGitState.lastDirectlyVerifiedCommitFull` (fallback `serverCommitFull`) pour S1.
- Le calcul existant `exact / docs_only / contains_runtime_changes / requires_revalidation` est conservé sans modification.
- TDD RED : MCP CI #1616 / run `35638171550` = FAILURE exactement sur le nouveau test AF-09, prouvant le grep SHA libre de `SUIVI.md`.
- Première GREEN candidate #1617 : le test AF-09 passe, mais un ancien test exigeait encore la présence de `SUIVI.md` et a correctement échoué ; ce contrat legacy a été retiré.
- GREEN final : MCP CI #1618 / run `35638617217` = SUCCESS après alignement du test historique.
- Aucun changement `PRODUCTION_STATE.json` dans cette branche : la réconciliation des valeurs courantes doit être faite après le merge sur le vrai merge SHA, via une passe documentaire séparée, jamais par auto-référence prédite.
- NEXT_ACTION : ouvrir/revoir la PR AF-09 exact-head, fusionner après gates verts, attendre CI/deploy exact-SHA, puis créer la réconciliation docs-only de `PRODUCTION_STATE.json`.

## 2026-09-21 — Règle permanente de préservation de la surface GitHub

- Décision utilisateur confirmée : l'exposition de `wealthtech_ssh_bridge` peut faire disparaître la surface `@GitHub` du client ; ce basculement ne doit plus être demandé par défaut.
- Règle : `@GitHub` reste la surface de contrôle prioritaire pour repository/branch/PR/CI/review et pour les fallbacks GitHub Actions/OIDC approuvés.
- Un schéma runtime client stale ou un tool bridge non exposé n'autorise pas à demander le bridge si un fallback GitHub approuvé couvre l'opération.
- Ordre de résolution : `GITHUB_ONLY → GITHUB_ACTION_READONLY_EVIDENCE / GITHUB_ACTION_BOUNDED_WRITE → RUNTIME_REQUIRED`.
- Le bridge ne peut être demandé que pour une opération live précisément identifiée, réellement runtime-only, et sans fallback GitHub approuvé.
- Cette règle est inscrite dans `.mcp/github-first-operational-policy.json`, `CLAUDE.md` et la spec GitHub-first ; elle ne modifie aucune autorité runtime ni aucun déploiement.
- AF-09 / le drift documentaire structuré reste un chantier séparé ; cette branche ne tente pas de le masquer.
- NEXT_ACTION : exact-head CI/review de cette règle de gouvernance, puis merge si tous les contrôles restent verts.

## 2026-09-21 — Stablecoin GitHub-first bounded WRITE candidate

- Intention explicite : poursuivre la réconciliation Stablecoin et autoriser le fast-forward S2 sans dépendre d'une exposition interactive de `wealthtech_ssh_bridge`.
- Préflight live S2 : workflow read-only run `35568492676` = SUCCESS ; frontend `main@6216755d318677ed9a56c36731a57531d02bf751`, worktree propre, origin fetch/push `https://github.com/Patricked-code/Stablecoin.git`.
- Stablecoin GitHub cible observée : `Patricked-code/Stablecoin/main@4e946bd523acfbef3d08d9ff7b0b3dd3f074c3a3`, 58 commits devant S2, zéro divergence et zéro fichier applicatif dans le diff observé.
- Branche MCP : `mcp/stablecoin-github-first-fast-forward-20260921`, issue de `main@bb81baf7f8424bcb32c3e87b22018335461b1189`.
- TDD RED : MCP CI #1594 / run `35568803574` = FAILURE avec exactement 3 tests nouveaux en échec pour module/export/workflow absents ; les tests historiques restent verts.
- GREEN candidat : MCP CI #1599 / run `35569214954` = SUCCESS, y compris typecheck, build, docs, governance, GWC, secret scan, read-only safety et whitespace.
- Nouvelle surface : GitHub issue/workflow dédié → OIDC dédié → endpoint `/deploy/github/stablecoin/s2/fast-forward` → `runGuardedCommand('s2')`.
- Le chemin WRITE accepte uniquement `expectedServerSha + targetSha + requestId`; aucun shell libre, aucune clé GitHub, aucun fallback write, aucun build/restart.
- Garde-fous : branche `main`, worktree propre, origin canonique, HEAD attendu exact, target distant exact, ancestry fast-forward, allowlist stricte des fichiers non applicatifs, refus si `application_files != 0`, postconditions Git + HTTP bornées.
- Le fallback `GITHUB_ACTION_READONLY_EVIDENCE` reste strictement non-mutant ; le WRITE est une identité OIDC et un workflow séparés.
- Aucune mutation Stablecoin S2 n'a encore été exécutée depuis cette branche candidate.
- NEXT_ACTION : finaliser documentation, ouvrir/revoir la PR exact-head, fusionner après CI/review verts, déployer le MCP exact-SHA sur S1, puis utiliser le nouveau workflow pour le fast-forward Stablecoin S2 et réattester le runtime.

## 2026-09-20 — GWC CANONICAL HANDOFF — réconciliation documentaire terminale

- GitHub main : `21e56dc2ff4f9944b7a8a0c5e376e24c45ddbf15`.
- S1 HEAD : `21e56dc2ff4f9944b7a8a0c5e376e24c45ddbf15`.
- S1 origin/main : `21e56dc2ff4f9944b7a8a0c5e376e24c45ddbf15`.
- Runtime OCI revision : `21e56dc2ff4f9944b7a8a0c5e376e24c45ddbf15`.
- MCP CI post-merge : #1519 / run `35523471448` = SUCCESS sur ce SHA exact.
- Governed Deploy : #46 / run `35523471407` = SUCCESS ; étape `Deploy exact main SHA through MCP` = SUCCESS.
- Runtime observé healthy sur ce SHA ; GitHub↔S1 et runtime sont ALIGNED.
- Le bundle canonique courant est `docs/gwc/canonical-memory/post-integration-terminal-handoff-20260920`, vérifié par CI #1518 avant merge PR #97.
- Live State a correctement détecté un dernier `DOCUMENTATION_DRIFT` car PR #97 contenait des JSON canoniques et n'était donc pas éligible au waiver descendant docs-only.
- Cette micro-réconciliation ne modifie que des fichiers Markdown. Le SHA déclaré ci-dessus reste le baseline attesté ; le futur merge de cette branche sera son descendant strictement docs-only et peut donc être reconnu par `documentation_descendant_scope=docs_only` sans inventer son SHA à l'avance.
- Aucune réécriture du bundle canonique, aucun code runtime, workflow, script, test, politique ou écriture directe S1.
- `TASK-20260920-002` reste sous Operational Memory jusqu'à réobservation terminale après ce merge ; aucun `DONE` n'est pré-déclaré ici.
- NEXT_ACTION : CI/review exact-head de cette micro-PR, merge exact-head, Governed Deploy automatique, Live State `FULLY_ALIGNED`, puis clôture runtime de la tâche/session.

## 2026-09-20 — GWC POST-INTEGRATION CANONICAL HANDOFF — TASK-20260920-002

- État terminal de référence avant cette branche : GitHub `main`, S1 HEAD/origin-main et runtime OCI = `5389f3a05ab22da551954c936fcc3fe5ab69872b`.
- Live State `262` : `FULLY_ALIGNED`, runtime healthy, documentation aligned, zéro contradiction.
- PR #95 : candidate intégrée ; PR #96 : réconciliation documentaire fusionnée et déployée.
- `TASK-20260920-001` = `DONE`; Governed Session d’intégration `1a2cee44-658d-4de1-ad58-b48f6c5d62f8` = `CLOSED`; checkpoint terminal `a0cea2a9-441d-4843-a2e4-a882e7330dce`.
- Finding de continuité : `docs/gwc/canonical-memory/current.json` pointait encore vers un bundle PRECODE Phase F et une branche candidate alors que l’intégration était terminée.
- Correction existing-first : nouveau bundle `docs/gwc/canonical-memory/post-integration-terminal-handoff-20260920`; les bundles PR #95 restent immuables dans `previousBundles`.
- Le bundle courant est une projection de continuité/provenance, jamais une autorité d’approbation.
- Bootstrap futur : lire le bundle courant, réobserver `main` + Live State + Work Queue ; reprendre une tâche compatible si elle existe, sinon réconcilier une intention explicite. Aucun successeur n’est fabriqué par le seul état terminal.
- `TASK-20260920-002` porte uniquement cette réconciliation de mémoire canonique ; aucun code runtime, workflow, politique ou écriture directe S1 n’est modifié.
- NEXT_ACTION : valider le pointeur/bundle avec `gwc:verify` et la CI exact-head, ouvrir/revoir la PR de handoff, puis fusionner et réattester Live State avant clôture de la tâche.

## 2026-09-20 — ÉTAT COURANT APRÈS PR #95 — réconciliation documentaire GW-59→GW-65

- GitHub main : `9da845822e122cc67fc86ad90243d4e7d6a6d4f4`.
- S1 HEAD : `9da845822e122cc67fc86ad90243d4e7d6a6d4f4`.
- S1 origin/main : `9da845822e122cc67fc86ad90243d4e7d6a6d4f4`.
- Runtime OCI revision : `9da845822e122cc67fc86ad90243d4e7d6a6d4f4`.
- Runtime image : `sha256:87b14c8de8a29a6111d8a4427bf9f67e64c4a70ee071fd4de76ab4a617772b8c`; conteneur `wealthtech_mcp_ssh_bridge` running + healthy.
- S1 : branche `main`, working tree propre, diff vide, fetch `github.com-mcp-patricked-ro`, push `disabled://mcp-s1-read-only`.
- PR #95 : fusionnée ; candidate exact-head avant merge `015dc3ebde69aa52aaa55514ef9494b83a76713a`.
- MCP CI post-merge : #1503 / run `35515690847` = SUCCESS sur le SHA exact de main.
- Governed Deploy : run #44 / `35515690831`, attempt 2, job `106106391469` = SUCCESS ; étape `Deploy exact main SHA through MCP` = SUCCESS.
- Live State avant cette PR docs-only : `stateVersion 257`, GitHub↔S1 ALIGNED, runtime ALIGNED ; seule contradiction : `DOCUMENTATION_DRIFT`.
- Governed Task : `TASK-20260920-001` ; intégration fonctionnelle et déploiement attestés, phase courante = réconciliation documentaire.
- Cette section décrit l’état courant ; les sections historiques ci-dessous restent inchangées comme preuves RED/GREEN, audits et checkpoints antérieurs.
- Règle Live State : le baseline déclaré ci-dessus peut devenir un ancêtre du futur `main` uniquement si le delta descendant reste strictement docs-only ; le moteur classe alors `documentation_descendant_scope=docs_only` au lieu de recréer un drift.
- NEXT_ACTION : CI/review exact-head de cette branche docs-only, merge exact-head, autodeploy automatique, puis Live State final et terminal verification.

## 2026-09-19 — Intake Continuity / Coherence Gate / Knowledge Revisions

- Extension additive de `candidateContinuity.ts` ; aucune nouvelle Task Queue, Memory DB, session manager ou autorité.
- `registerCandidateIntake()` : séquence monotone et intake borné sans transcript brut.
- `evaluateCandidateIntakeGate()` : compréhension, pertinence, evidence, objectif, relation existante, architecture, autorités, non-régression, impact et existing-first.
- Verdicts : `ACCEPT / ACCEPT_WITH_ADAPTATION / COMPLEMENT / DUPLICATE / DEFER / HOLD_FOR_REVIEW / OUT_OF_SCOPE / REJECT`.
- `reconcileCandidateIntakeBatch()` : uniquement delta contigu, fail-closed sur gap, receipt digesté, revisions canonical/backlog avancées uniquement si effet accepté.
- `assessCandidateKnowledgeFreshness()` : garde `HEAD_SHA + canonicalRevision + backlogRevision`; `HEAD_MOVED` prioritaire ; drift connaissance localisé.
- Règle : `LOCAL_BLOCKER != GLOBAL_STOP`.
- Règle : `INTAKE != CANONICAL MEMORY != CANDIDATE WORK ITEM != RUNTIME TASK`.
- Les intakes déjà enregistrés #001/#002 restent immuables et pending sous le nouveau gate : `latest=2`, `reconciledThrough=0`, `canonicalRevision=1`, `backlogRevision=0`.
- TDD : RED CI #1080 au head `c63beb0ac413824a72647a661640ed599cc867a0`; GREEN CI #1081 au head `f288d3e93eae772dd4e51654a1e4512a822b3dd6`.
- Prochaine action programme : réconcilier #001/#002 par le gate avant de consommer leurs effets dans `GWC-PRE-B-01`.


## 2026-09-19 — Bootstrap PRECODE GitHub-first

- Correction de frontière : pour `claude/ecstatic-edison-v1dyt1`, la connexion candidate se fait par GitHub/branche versionnée, pas par le MCP runtime.
- Nouvelle entrée `bootstrapCandidateConnection()` dans `src/governedContext/candidateContinuity.ts`.
- Résolution/création de `candidateSessionId` branch-local à partir d'identifiants réellement observés ; aucun vrai ID ChatGPT/Claude n'est inventé.
- Ordre de rapprochement : provider conversation ref → GitHub connection ref → connection instance ref → nouvelle session candidate.
- Routage automatique des intentions : `NEW_INFORMATION_INTAKE`, `CONTINUE_PRECODE_WORK`, `NEW_INFORMATION_THEN_CONTINUE_PRECODE`; question à 3 choix seulement si ambigu.
- Les modes de continuation réutilisent le dispatcher dependency-safe/collision-safe existant.
- Non-régression : anciennes sessions sans `connectionInstanceRef` toujours lisibles, enrichies au prochain resume.
- TDD : RED #1061 `a992bc0...`; correction compatibilité #1062 `44e1928...`; GREEN #1063 `2264b3d...`.
- Aucun runtime MCP/Governed Session/Task Queue/lock/S1/prod activé.
- `GWC-PRE-B-01` reste le prochain work item programme.


## 2026-09-19 — Continuité automatique multi-agent + intake conversation PRECODE

- Branche : `claude/ecstatic-edison-v1dyt1`; aucune mutation `main`/S1/prod.
- Intégration existing-first dans `Governed Context` : `src/governedContext/candidateContinuity.ts`; aucune seconde Operational Memory, Task Queue, session ou lock authority.
- `dispatchCandidateWork()` : reprise du claim actif de la même candidate session, sinon sélection du prochain work item READY dont les dépendances sont DONE et les collision domains libres ; ordre priorité décroissante puis séquence croissante ; ambiguïté fail-closed.
- Claims PRECODE : projection branch-local `.mcp/gwc-precode-status.json > candidateCoordination.activeClaims`; relecture obligatoire du HEAD avant claim, `HEAD_MOVED` => redispatch.
- `reconcileConversationIntake()` : la nouvelle conversation est comprise par l'agent puis projetée en insights bornés ; classification `DUPLICATE / COMPLEMENT / DECISION / FINDING / TASK / CONTRADICTION / MEMORY`.
- Aucun transcript brut persisté par ce mécanisme. Les contradictions/supersessions restent en `HOLD_FOR_REVIEW`.
- Une information non conflictuelle peut enrichir la mémoire canonique, une décision, un finding, un work item existant ou proposer un nouveau work item candidate.
- TDD : RED CI #1046 au head `9f6e14df2939e5e4b062e2861dfd5af507d6b157`; GREEN CI #1048 SUCCESS au head `138d392942591f8ba0270757bc5df859fdd4b7cb`.
- Bundle canonique courant : `docs/gwc/canonical-memory/pr95-candidate-continuity-ready`.
- NEXT_ACTION : `GWC-PRE-B-01` reste READY ; dériver le backlog candidate complet en utilisant désormais ce protocole de continuité/intake.
 — Point de reprise courant

## GWC PR #95 — candidate évoluée complète sur branche Claude

- Interprétation canonique corrigée : PRECODE = **pré-intégration de la candidate évoluée**, pas documentation seulement.
- Branche de construction unique : `claude/ecstatic-edison-v1dyt1`.
- Architecture exhaustive A1→A14 : `PASS_WITH_EVIDENCE`; gate : `GWC_ARCHITECTURE_GATE_PASS`.
- Après ce gate, le code candidate est autorisé et attendu sur la branche : `src/**`, tests, workflows, scripts, types, wrappers, généralisations, extensions, migrations additives et corrections de findings.
- Séquence candidate active : `B backlog complet → C safety/foundations → D/E implémentation GWC-0..17 → F acceptance candidate`.
- Premier work item courant : `GWC-PRE-B-01`.
- Gouvernance candidate : work items PRECODE, sessions/checkpoints/handoffs GitHub ; **aucune** Governed Task runtime, aucun runtime lock/claim.
- `main`, S1, production et déploiement restent gelés jusqu'à `FINAL_PRECODE_VERSION_ACCEPTED`.
- Bundle canonique courant : `docs/gwc/canonical-memory/pr95-candidate-build-ready`.
- Sorties finales : `FINAL_PRECODE_VERSION_ACCEPTED` puis `EVOLVED_CANDIDATE_READY_FOR_INTEGRATION`.
- Après seulement : réobservation du projet réel, réconciliation du drift, puis intégration de la candidate déjà construite.
- NEXT_ACTION : exécuter `GWC-PRE-B-01` et synthétiser le backlog complet d'implémentation candidate depuis les 18 blueprints, 73 contrats, findings, décisions et code existant.

## PRECODE — preuves serveur sans OAuth/bridge

- Le PRECODE ne dépend pas de l'OAuth du serveur MCP ni de `wealthtech_ssh_bridge`.
- Sources prioritaires : audits versionnés `docs/audits/**` / `docs/history/**` / canonical-memory, puis GitHub live et artefacts CI exact-head.
- Les audits déjà disponibles incluent notamment attestations runtime read-only, recovery, catalogue runtime, état des foundations et snapshots `live-authorities.json`.
- Si une preuve serveur réellement fraîche manque, le design retenu est un **read-only evidence mirror** indépendant du MCP/OAuth : identité serveur dédiée/forced-command, commandes allowlistées, sortie JSON redacted + digest, publication GitHub Actions artifact.
- Ce miroir est **DESIGNED_NOT_IMPLEMENTED** pendant PRECODE. Il ne doit disposer d'aucune mutation, restart, deploy, Governed Session, task claim ou lock.
- Si la preuve n'existe pas ou est stale : `UNKNOWN` / `STALE`, jamais ouverture d'une session runtime par défaut.

## Point courant — GWC PR #95 : finalisation PRECODE stricte

- Branche unique : `claude/ecstatic-edison-v1dyt1`; aucune écriture `main`, S1 ou runtime dans cette phase.
- Programme canonique : `T00→T204` (205 tâches macro) décrit intégralement ; `T00→T195` constitue la construction/canonicalisation PRECODE courante, `T196→T204` reste un plan futur d'intégration.
- A1→A14 : `PASS_WITH_EVIDENCE`; architecture gate : `GWC_ARCHITECTURE_GATE_PASS`.
- Travail courant rouvert : `T195 / A14` — aligner mémoire canonique, SUIVI et décisions après dérive prématurée vers des sémantiques Task Queue/runtime.
- Mémoire courante : `docs/gwc/canonical-memory/current.json` recentrée sur `pr95-precode-gate`.
- Gouvernance multi-agent : `PROGRAM → PRECODE_PHASE → WORK_ITEM → SESSION → ACTION → EVIDENCE → CHECKPOINT → HANDOFF → NEXT_ACTION`; un seul writer par collision domain, head online relu avant chaque écriture.
- Interdictions actuelles : aucune Governed Task GWC, aucun runtime lock, aucun code runtime GWC, aucune mutation main/S1, aucun deploy.
- Sortie de cette phase : `FINAL_PRECODE_VERSION_ACCEPTED`.
- NEXT_ACTION : vérifier l'alignement complet des artefacts PRECODE sur le head exact, exécuter les vérificateurs/CI, puis seulement déclarer la version PRECODE finale acceptée.

## État canonique structurel

```canonical-state
{
  "repository": "Patricked-code/MCP",
  "branch": "main",
  "s1Root": "/opt/apps/wealthtech-mcp-ssh-bridge",
  "fetchRemote": "git@github.com-mcp-patricked-ro:Patricked-code/MCP.git",
  "pushRemote": "disabled://mcp-s1-read-only",
  "container": "wealthtech_mcp_ssh_bridge"
}
```

Date : 2026-09-15

## Point courant — C2 Repository → Project Resolution fusionnée et déployée

- GitHub main, S1 HEAD, S1 origin/main et runtime OCI sont observés au SHA exact `46d576e53820eba0360647b6fd96d41dd4a2bbc6`; S1 est sur `main`, propre/read-only, fetch `git@github.com-mcp-patricked-ro:Patricked-code/MCP.git`, push `disabled://mcp-s1-read-only`, runtime running/healthy.
- PR #92 a été fusionnée depuis le head exact `8b71f14f9a4884d57699e093853f4ccfb84080ef` au merge `46d576e53820eba0360647b6fd96d41dd4a2bbc6`; le merge commit conserve comme parents `a533eeca5ca9e37fcad51ded161a2f1c8736c7fd` et `8b71f14f9a4884d57699e093853f4ccfb84080ef`.
- TDD conservé dans l'historique : RED initial `f71704db` / CI #933, GREEN `45adc859` / CI #935, RED compatibilité MCP `6fc9c74b` / CI #937, GREEN `d71ba167` / CI #939, puis head documentaire/whitespace final `8b71f14f` / CI #943.
- MCP CI main #944 et Governed Deploy #41 (run `34925946935`) sont `SUCCESS` sur le merge exact `46d576e53820eba0360647b6fd96d41dd4a2bbc6`. Le déploiement est la conséquence gouvernée du merge via `pushEnabled: true`; aucun deploy, sync ou restart manuel n'a été exécuté.
- C2 résout `repositoryId → mappingId → projectId` avec `RESOLVED | NONE | AMBIGUOUS | UNVERIFIED`, en réutilisant B2 et l'unique GitRegistry existant. Le candidat GitRegistry V2 reste dry-run et aucune activation V2, permission, credential, serverPath ou capability de déploiement n'est ajoutée.
- La compatibilité historique `Patricked-code/MCP → mcp_bridge` est conservée même sans fiche `projects[]` dédiée : le `projectId` porté par le mapping suffit à C2 ; une fiche projet présente mais incohérente reste fail-closed `UNVERIFIED`.
- `activationReadiness` C1 reste séparée de l'identité C2 : un mapping peut être C2 `RESOLVED` tout en restant opérationnellement `BLOCKED`, avec ses reason codes visibles et sans autorisation implicite.
- Operational Memory observe `TASK-20260915-001` en `DEPLOYING` révision 10, `runtimeRevision=46d576e53820eba0360647b6fd96d41dd4a2bbc6`, GitHub/S1/runtime alignés et healthy. Le seul blocker restant avant cette réconciliation descendante est `DOCUMENTATION_DRIFT`.
- La présente branche `mcp/c2-terminal-documentation-20260915` est strictement documentaire. Elle ne pré-déclare ni `VERIFYING`, ni `DONE`, ni fermeture de session : ces états restent exclusivement sous Operational Memory après merge, autodeploy et nouvelle observation Live State.

## Historique — G3 Client Tool Surface Attestation V1 fusionnée et déployée

- GitHub main, S1 HEAD, S1 origin/main et runtime OCI sont observés au SHA exact `dc4698de66b7becfc924ea4fabe8037e089d3336`; S1 est sur `main`, propre/read-only, fetch `git@github.com-mcp-patricked-ro:Patricked-code/MCP.git`, push `disabled://mcp-s1-read-only`, runtime running/healthy.
- PR #87 a été fusionnée depuis le head exact revu `289b3b71c8352738395bf290bc1ae10dc405ee15` au merge `dc4698de66b7becfc924ea4fabe8037e089d3336`, sous l'autorisation humaine distincte et bornée `G3_EXACT_HEAD_MERGE_AUTHORIZATION_V2`. Le merge commit a pour parents `555a51d0` et `289b3b71`.
- Séquence TDD conservée dans `main` par merge commit : RED `f87baa4e`, GREEN `ae7bec13`, RED P2 `b2955874`, GREEN P2 `289b3b71`. Aucun squash ni rebase n'a été appliqué.
- Preuves exact-head : `validate` SUCCESS sur `289b3b71` (runs `34918037851` et `34918042001`), MCP CI #920 SUCCESS sur le merge; 13/13 tests G3, 4/4 régressions P2, 335/335 read-only safety, 12/12 governance, 0 échec, 0 skip, typecheck, build, docs/cartographie, secret scan et whitespace verts.
- Les deux findings P2 sont corrigés dans `src/operationalMemory/types.ts` : une attestation est rejetée fail-closed si son `governedSessionId` diffère de la session parente ou si, quand le contrat parent porte un `connectionContext`, son `connectionContextId` diffère; l'intervalle de validité exige `expiresAt > observedAt` et une durée maximale de cinq minutes. `schemaVersion` reste `1`, l'attestation reste optionnelle, les records historiques restent valides et `CLIENT_ATTESTATION` reste une provenance de callability qui n'implique ni `AUTHORIZED` ni `safeNow`.
- Governed Deploy #39 (run `34919927303`) a attesté l'exact-SHA `dc4698de66b7becfc924ea4fabe8037e089d3336` avec runtimeRevision identique, rollback non requis, health/OAuth/MCP auth sains. `pushEnabled: true` dans `.mcp/autodeploy-policy.json` est intentionnel : un merge autorisé déclenche l'autodeploy gouverné comme conséquence connue, jamais comme déploiement manuel.
- Checkpoints enregistrés sur Live State `228` avec Bootstrap Receipt `9a20b8cb-6191-49ad-935d-e5bc81a81bdf` : `d959f2c8-2e54-49d0-95c7-539b71216b0f` (`G3_REVIEW_PASS_PR_READY`), `df002af4-7427-4518-9b66-e55417576cfa` (`G3_MERGE_READY_PRECONDITIONS_REVALIDATED`) et `759d2395-f2fc-4d2a-b2bf-6c6ba440908e` (`G3_MERGED_EXACT_HEAD`).
- `TASK-20260914-002` reste sous Operational Memory au statut observé `DEPLOYING`, révision 10, Governed Session `c4f08e5c-aeba-4297-b711-5e6808227225`; statut, révision, locks et session doivent être relus dans les autorités runtime, jamais déduits de ce Markdown. Aucun DONE n'est anticipé par cette projection.
- La preuve de déploiement exact-SHA est désormais projetée sur la tâche : `runtimeRevision` vaut `dc4698de66b7becfc924ea4fabe8037e089d3336`, `deploymentExactShaSuccess` vaut `true` et `runtimeAligned` vaut `true`. Cette projection a été obtenue sans redéploiement, conformément à la règle selon laquelle la tâche doit enregistrer elle-même son `runtimeRevision` pour empêcher qu'un déploiement ultérieur sans rapport vérifie rétroactivement une tâche.
- Contradiction restante observée avant la présente réconciliation : `DOCUMENTATION_DRIFT` uniquement.
- La présente réconciliation descendante remplace uniquement la projection canonique C1 par le merge fonctionnel G3 attesté. Aucun code fonctionnel, registre, workflow, permission, secret ni remote n'est modifié.


## Historique — C1 GitRegistry V2 verification gate déployé

- GitHub main, S1 HEAD, S1 origin/main et runtime OCI ont été observés au SHA exact `1a3af33054dc4b5429b0e36de4ee25efc3a9f88e`; S1 est sur `main`, propre/read-only, fetch `git@github.com-mcp-patricked-ro:Patricked-code/MCP.git`, push `disabled://mcp-s1-read-only`, runtime running/healthy.
- PR #83 `feat(registry): add fail-closed C1 activation readiness` a été fusionnée depuis le head exact `424508e244763fa00705b207daf834e7e2bdd1f0` au merge `1a3af33054dc4b5429b0e36de4ee25efc3a9f88e`.
- Preuves : RED `af4ee0f7` / CI #854, GREEN `db703454` / CI #855, head documentaire `424508e2` / CI #856, CI PR #857, CI main #858 et Governed Deploy #37 (run `34779240457`) réussis.
- Deploy #37 a attesté l'exact-SHA `1a3af33054dc4b5429b0e36de4ee25efc3a9f88e` avec runtimeRevision identique, rollback non requis, health/OAuth/MCP auth sains.
- `assessGitRegistryV2ActivationReadiness()` est déployé comme verdict pur et fail-closed `READY|BLOCKED`; il ne mute ni registre, mapping, migration, credential, remote ni capability.
- Live State `217` confirme l'alignement technique GitHub/S1/runtime mais retourne encore `RECONCILIATION_REQUIRED` avec l'unique contradiction `DOCUMENTATION_DRIFT`, car la baseline documentaire déclarait encore le merge fonctionnel AfricaFunds.
- La présente réconciliation descendante remplace uniquement cette projection canonique par le merge fonctionnel C1 attesté. Aucun code fonctionnel, registre, workflow, permission ou remote n'est modifié.
- `TASK-20260913-002` reste sous Operational Memory en phase de vérification; son statut, sa révision, ses locks et sa session doivent être relus dans les autorités runtime, jamais déduits de ce Markdown.
- Les gates d'activation V2 restent ouverts : credential Wealthtechinnovations non vérifié, preuves path/remote/domain incomplètes et migration MCP encore `migration_pending`. Aucune activation V2 n'est autorisée par cette livraison.

## Historique — AfricaFunds Phase 2 déployée, réconciliation terminale

- GitHub main, S1 HEAD, S1 origin/main et runtime OCI ont été attestés au SHA exact `1eac93f631fcf7843d7e768bba7a4125ed00bdbb` dans Live State `204`; S1 propre/read-only, push désactivé, runtime running/healthy.
- PR #80 fusionnée depuis le head exact `18355de8d4892685ee4f68b11d1542fb249e838a` au merge `1eac93f631fcf7843d7e768bba7a4125ed00bdbb`; CI PR #841, CI main #842 et Governed Deploy #34 (run `34750625897`) réussis.
- Image attestée : `sha256:f736b0573615fc12a73318093ff9049e15fbe164ad3b9f1004b33b684b89b998`.
- Checkpoint post-déploiement : `bbd274c2-d5e5-4bb6-83ec-8006616f08cb`. Seule contradiction : `DOCUMENTATION_DRIFT`; cette réconciliation descendante vise à la lever par le flux GitHub normal.
- Registre actif : projet `CS-AFRICAFUNDS-001`, deux composants S2 read-only/non déployables, quatre champs FUND_STATE indépendants, deux vhosts historiques non Git. Dry-run runtime : 1 projet, 5 repositories, 4 mappings, `written=false`; V2 reste non activé.
- #840 avait zéro job; #841 a fourni la preuve CI du head exact fusionné. Aucun RED/GREEN fonctionnel n'a été rejoué sans finding.
- Branche documentaire : `mcp/africafunds-terminal-documentation-20260913`, issue du merge attesté; seuls les six Markdown canoniques sont réconciliés.
- Le statut terminal, le checkpoint final, les locks et la fermeture de session restent exclusivement sous Operational Memory; les relire après le déploiement documentaire. Aucun DONE n'est anticipé par cette projection.
- Reprise : PR documentaire, CI exact-head, revue, fusion gardée, Governed Deploy et Live State `FULLY_ALIGNED`; ensuite clôture tâche/session/locks et relecture de la queue.
- Aucun code fonctionnel, workflow, permission ou checkout S2 modifié. Le transport SSH direct indépendant du MCP reste distinct.

## Historique — AfricaFunds Phase 1 déployée, réconciliation documentaire en cours

- GitHub `main`, S1 HEAD, S1 `origin/main` et runtime healthy sont observés au SHA exact `b747dfc7f67786a40c19c285dbcdb3a07b78d5c0`; S1 est propre/read-only et le runtime porte l'image `sha256:2fbcc62113380ce9384bb282f5fdd45d31b878bf961606ff3213b39a319a7429`.
- Tâche gouvernée courante : `TASK-20260910-001`, statut `DEPLOYING`, révision 11 au checkpoint `be2c734f-88d6-4ad6-808c-fa84b2db9ca6`; Governed Session `39ff2377-f4c2-4ca2-99ee-beff54a2f2d4`. Ces valeurs dynamiques doivent être relues avant mutation.
- Design utilisateur approuvé : checkpoint `6ad95c77-fb4b-4abd-bf3f-3a1db74eb142`. L'exécution reste strictement en deux phases : fondation de compatibilité, attestation complète, puis seulement mapping AfricaFunds.
- Phase 1 TDD : le RED ciblé obtenait 1 test historique vert et 5 échecs attendus parce que `projects` était éliminé/non validé. Le GREEN conserve l'absence historique, préserve les projets/corrélations optionnels et valide identifiants, références et vhosts historiques fail-closed.
- Livraison Phase 1 : PR #78 fusionnée sous garde du head exact `f7800966119601e336c480da6f2f98eafe6e6e70` au merge `b747dfc7f67786a40c19c285dbcdb3a07b78d5c0`; MCP CI #824, job `validate`, a réussi sur le head exact.
- Preuves : 363/363 tests complets, typecheck, build, secrets, 204 Markdown gouvernés, cartographie et diff-check verts. Live State `175` atteste GitHub/S1/origin-main/runtime exact-SHA, S1 propre/read-only et runtime healthy; le seul blocker est `DOCUMENTATION_DRIFT`.
- Autorité : l'unique GitRegistry V1 reste la persistance active; GitRegistry V2 reste un candidat dry-run. Aucun registre, store, cache, observateur, outil ou moteur parallèle n'est ajouté.
- Frontières : aucune donnée AfricaFunds active n'est encore écrite, aucune permission/capability n'est déduite, aucun WRITE gate n'est changé, aucun checkout/repository/vhost S2 n'est muté et le transport séparé GitHub Actions → SSH → S1 n'entre pas dans cette tâche.
- Réconciliation documentaire : branche `mcp/africafunds-phase1-documentation-20260912`, strictement limitée aux six projections canoniques.
- Prochaine action : publier/revoir/fusionner/déployer cette réconciliation exact-head, exiger `FULLY_ALIGNED`, checkpoint Phase 1, puis seulement rebaseliner et commencer les RED de Phase 2.

## Baseline précédente — B2 Repository Resolution livré et clôturé

- `TASK-20260909-001` est `DONE` révision 18. Sa PR fonctionnelle #75 a été fusionnée au SHA `f2c90902a627ee9209d805403e584f3123a0453a`; B2 y est attesté `RESOLVED/CURRENT` pour `github:Patricked-code/MCP` sans permission dérivée.
- Les PR documentaires #76 puis #77 ont réconcilié et finalisé la fermeture de session; `main`, S1 et runtime ont été attestés `FULLY_ALIGNED` sur `fa563c6e21d6fa07bf5b33a58626ceae1cdedc13` avant la reprise distincte d'AfricaFunds.
- Le design B2 reste le checkpoint `0c6299c9-9f62-477f-907b-f97eb2ffbe4c`; GitRegistry V2 est resté dry-run et aucun mapping aval ni permission n'a été absorbé par SLOT-07.

## Baseline précédente — B1 GitHub Identity Resolution

- Jalon fonctionnel attesté : GitHub `main`, S1 HEAD, S1 `origin/main` et runtime healthy sont alignés sur `208b8744810a23e48a4282450786805e7ff18845`; S1 est propre/read-only et l'image active est `sha256:4bdb9524dd1ace6d700c95b27dab1c12c19d55cbf6e95aa7e9d671fade437401`.
- État terminal acquis : `TASK-20260907-001` est `DONE` révision 19 ; la PR documentaire #74 porte `observedHeadSha` et `runtimeRevision` `efb09ce7eeba85122b01c7fa48d99e967b7cdb7c`. La session, les locks et le checkpoint terminal restent sous Operational Memory.
- Décision utilisateur acquise : binding `oauth:wealthtech-mcp-admin` → utilisateur GitHub `Patricked-code` uniquement pour le contexte déjà prouvé `Patricked-code/MCP`, effet `IDENTITY_ONLY`, moindre privilège, non global/non exclusif/réversible et extensible multi-compte.
- Design et plan : `docs/superpowers/specs/2026-09-07-b1-github-identity-resolution-design.md` et `docs/superpowers/plans/2026-09-07-b1-github-identity-resolution.md`.
- TDD publié : RED pur `8c570f96a94a492846b5df618f6b7383ba36a510`, GREEN pur `bbec96d87c46b9bea398ef5594ba278bfd48142d`, RED intégration `476e0b26d1eeadac30afdee1ec73b5781516c320`, GREEN fonctionnel `7830fb5ad0fdc385332259439600df357ea8ed13`.
- Self-review : le RED exact `a9a0131ae3ce68f1b234448de242d314c8f202df` prouve qu'un compte configuré mais `accountVerified=false` pouvait encore être déclaré `RESOLVED`. La correction fail-closed retourne désormais `GITHUB_IDENTITY_ACCOUNT_CONTEXT_UNVERIFIED` sans principal ni contexte sélectionné.
- Revue pré-merge : deux nouveaux P2 ont ramené la tâche gouvernée en `IN_PROGRESS`. Les RED ciblés prouvent qu'un profil public `/orgs/{owner}` ne suffit pas à établir une appartenance et qu'une projection ne doit jamais agréger les contextes d'un autre credential. La correction exige une appartenance active `/user/memberships/orgs/{owner}` et une corrélation opaque, éphémère, non persistée/non projetée, bornée au credential sélectionné.
- Preuves exact-head : RED `631b5070f201950d2cdcc73363df8004d4ab5fec`, GREEN `9b1a572ab0362aeefa5e13f425225e1f510704b7`, 43 tests B1 ciblés, 310 tests complets et MCP CI #777 verte ; les trois threads de la PR #73 sont résolus.
- Livraison : PR #73 fusionnée sous garde du head exact `9b1a572ab0362aeefa5e13f425225e1f510704b7` au merge `208b8744810a23e48a4282450786805e7ff18845`; MCP CI main #778 et MCP Governed Deploy #27 réussis.
- Preuve runtime Live State `96` : GitHub/S1/runtime exact-SHA et healthy ; B1 retourne `RESOLVED` pour le binding `oauth-wealthtech-mcp-admin__patricked-code__patricked-code-mcp`, principal GitHub authentifié `Patricked-code` (`githubUserId=270385782`, type `user`), contexte sélectionné `Patricked-code`, freshness `CURRENT`, aucun reason code et aucune permission dérivée.
- Intégration : Identity Policy V2 additive, connexions/secret storage existants, preuve live `GET /user`, collecteur/cache Governed Context existants ; aucun `identity-registry.json`, registre, store, Session Manager, cache, observateur ou outil parallèle.
- Frontières : utilisateur GitHub distinct des organisations accessibles ; OAuth principal, Human Identity, Agent Role et repository context distincts ; aucune permission ou Effective Capability B1 ; GitRegistry V2 inchangé ; WRITE gate `shadow` ; aucune écriture directe S1.
- Clôture acquise : la réconciliation strictement Markdown a été fusionnée par PR #74, déployée selon GitHub → S1 et B1 a été transitionné à `DONE` avant B2.
- B2 a ensuite été approuvé et enregistré séparément sous `TASK-20260909-001`; C1+ restent seulement cartographiés.

Les statuts dynamiques, propriétaires, locks, checkpoints et SHA courants doivent toujours être relus dans GitHub, Live State, Operational Memory et la Governed Task Queue. Ce checkpoint documentaire ne remplace pas ces autorités.

## Baseline précédente — A2.1 livré et clôturé

- Clôture documentaire : merge `c87598ddab01131eb8d3b9bad35f9d0cbdc2a5d4` de la PR #70, fusionnée depuis le head exact `59de3687bf1b2439a24f092257236fb3f559feee`; MCP CI PR #745, CI main #746 et Governed Deploy #25 réussis.
- Baseline fonctionnelle A2.1 : PR #68 fusionnée depuis `81832e1b702a8dfe10cda5634d6092fb3a177142` au merge `024f6ad4c047614bdfaea0e317f371b789f60136`; MCP CI PR #713 (`272/272`), CI main #714/#715 et Governed Deploy #24 réussis.
- Live State `83` a attesté GitHub `main`, S1 HEAD, S1 `origin/main`, image OCI, runtime healthy et documentation `FULLY_ALIGNED` sur `c87598ddab01131eb8d3b9bad35f9d0cbdc2a5d4`; S1 est propre et son push reste désactivé.
- Operational Memory a transitionné `TASK-20260901-001` à `DONE` en révision 10, enregistré le checkpoint final, libéré le lock puis fermé la session.
- La queue observée à cette clôture avait six tâches toutes `DONE`, sans `currentTask` ni `firstExecutableTask`. A2.2 et B1+ étaient alors des candidats distincts non enregistrés.
- `TASK-20260901-002 — Final A2.1 documentation reconciliation` porte uniquement la présente projection descendante dans six Markdown canoniques. Son statut courant, sa branche, sa PR, ses locks et sa session doivent être relus dans les autorités runtime/GitHub.
- Aucun TypeScript, test, OAuth, GitRegistry, Bootstrap Receipt, WRITE gate, workflow, secret, S1 ou runtime n'est modifié par ce lot.

Ce checkpoint A2.1 documente une baseline fonctionnelle immuable; il ne remplace pas les autorités courantes B1.

## Historique pré-merge — TASK-20260901-001 — Connection Context minimal sur la Draft PR #67

- Baseline GitHub `main` : `184107d5705248427d322922077d18f51e133c15`.
- S1 HEAD et runtime observés avant le chantier : `184107d5705248427d322922077d18f51e133c15`.
- Governed Session : `73044653-61b5-4030-912c-1b6e07f2dd41`; branche `mcp/project-context-resolution-20260901`; Draft PR #67.
- Spécification approuvée : `docs/superpowers/specs/2026-09-01-governed-connection-context-minimal-design.md`.
- Plan TDD exécuté : `docs/superpowers/plans/2026-09-01-governed-connection-context-minimal.md`.
- Intégration additive : `ConnectionContext` OAuth strict, versionné et sanitizé dans le même `GovernedSessionRecord`; credential partagé à `null`; champ optionnel pour les sessions historiques.
- RED 1 : `7335e3fdb0812402d4ed3cd570e9909beb74c475`, échec unique `ERR_MODULE_NOT_FOUND` du contrat ajouté, avec 260 tests historiques réussis.
- RED 2 : `28b3bf45c903f43f56bd8b90921a34236f707f03`, deux échecs ciblés car `openSession` ne persistait encore ni objet OAuth ni `null` partagé; le test de lecture historique réussissait déjà.
- GREEN fonctionnel : `994b71de97beeb14b48cbd8ad501f9844b145764`; stabilité de continuité validée à `6088a707c8a2e580cc0467adbae06873c73f4265`; surfaces existantes validées à `2f9d752e5c2c9c4eff98138b67a3bd96b6561656`.
- Invariants confirmés : aucun backfill implicite, aucun nouveau store/manager/outil, aucun changement OAuth, GitRegistry, Bootstrap Receipt, WRITE gate, workflow de déploiement, S1 ou runtime.
- Roadmap réconciliée additivement : A2 est décomposé en A2.1 `Connection Context minimal` et A2.2 `Verified Client Evidence`; aucun statut `LIVRÉ` n'est anticipé avant merge, déploiement et attestation.
- État à ce checkpoint historique : l'implémentation n'était pas encore fusionnée; la livraison ultérieure est décrite dans le point courant placé en tête de ce document.

## Historique — checkpoint de réconciliation documentaire de TASK-20260831-001

- GitHub `main` baseline de réconciliation : `3b33086caf8e043624a126521f0d2b4804be3e66`.
- S1 HEAD et révision runtime observés avant cette correction documentaire : `3b33086caf8e043624a126521f0d2b4804be3e66`.
- Cette valeur est la baseline immuable d'entrée de la réconciliation `docs_only`, pas une tentative de remplacer GitHub ou Live State comme autorité dynamique du SHA courant.
- Périmètre : `TASK-20260831-001`, correction de `SUIVI.md` uniquement ; aucun code fonctionnel, workflow, secret, WRITE gate, store ou runtime n'est modifié.

## Stabilisation du pilotage documentaire

### Baseline historique de départ

- La stabilisation du pilotage a été préparée depuis `main@a026616fbf2df47962243bfcff46ac734bed50ba`, merge de la PR #63.
- La PR #64 `docs(governance): stabilize roadmap and governed program planning` a ensuite fusionné la nouvelle organisation documentaire sur `main`.
- Le SHA GitHub courant ne doit pas être figé ici comme une valeur auto-référentielle : à chaque reprise, il doit être lu directement depuis GitHub/Live State. Cette règle évite qu'un commit documentaire rende immédiatement `SUIVI.md` obsolète.

### Nouvelle organisation de pilotage

- `ROADMAP.md` porte la vision complète des chantiers et lots connus, leurs dépendances, points d'intégration et règles anti-régression.
- `TODO.md` porte uniquement le travail réellement restant dérivé de la roadmap.
- `TASKS.md` porte les tâches historiques/actuelles et au plus la prochaine candidate ; aucun `TASK-...` futur n'est inventé avant son enregistrement officiel dans Operational Memory.
- `SUIVI.md` reste le point de reprise humain/documentaire et ne remplace ni Live State, ni Operational Memory, ni Governed Task Queue, ni GitHub.

### Autorités dynamiques préservées

Les valeurs suivantes ne sont pas maintenues comme vérités statiques dans ce document :

- SHA GitHub courant ;
- `DONE`/statut runtime des tasks ;
- checkpoints ;
- locks ;
- owners ;
- Governed Session active ;
- état de la queue ;
- alignement GitHub/S1/runtime.

Lorsqu'une attestation actuelle est nécessaire, ces données doivent être lues depuis GitHub, Operational Memory, Governed Task Queue, Live State, Current State et Governed Context selon leur autorité respective.

### Programme suivant — orientation documentaire

Le programme global prolonge le bootstrap de session déjà livré avec la chaîne de résolution ci-dessous. `TASK-20260901-001` a couvert uniquement A2.1 et est clôturée ; B1 a ensuite été enregistré séparément sous `TASK-20260907-001`, livré puis clôturé `DONE` révision 19. B2 est la tâche gouvernée courante distincte.

```text
principal OAuth
→ A2.1 Connection Context minimal [livré par TASK-20260901-001]
→ clôture et attestation A2.1 [acquises]
→ B1 GitHub identity [livré et clôturé]
→ B2 repository [TASK-20260909-001 en cours]
→ C1/C2 GitRegistry V2 mapping / project [futures tâches distinctes]
→ C3/C4/C5 server / runtime / domain [futures tâches distinctes]
→ D1/D2/D3 gouvernance héritée [futures tâches distinctes]
```

B1 n'est pas une extension implicite de `TASK-20260901-001` : il a été livré et clôturé sous sa tâche distincte. B2 a ensuite été enregistré individuellement après approbation de son design ; C1+ restent des candidats du programme soumis à leurs dépendances et autorités runtime. Les lots ultérieurs (guided intake, provisioning, présence client, tool-surface attestation, tracing, monitoring, dashboard, certifications Claude/ChatGPT et hardening séparé) restent positionnés dans `ROADMAP.md` sans être pré-créés dans la Task Queue.

### Règle de reprise

À chaque nouvelle reprise :

1. lire l'état GitHub `main` réel ;
2. lire les autorités runtime nécessaires ;
3. vérifier s'il existe déjà une tâche gouvernée active ou exécutable ;
4. ne créer la prochaine tâche candidate que si la queue et les dépendances l'autorisent ;
5. ne jamais utiliser `ROADMAP.md`, `TODO.md`, `TASKS.md` ou `SUIVI.md` comme substitut aux autorités dynamiques.

---

## Historique — TASK-20260829-002 — Automatic Governed Connection Bootstrap & Conversation Session Binding

Date : 2026-08-31

### Baseline fonctionnelle déployée et attestée

- La PR #62 a fusionné la correction finale au SHA `878a1646fc7e5928cdb7951a3d2ad1f0639a1d53`, depuis le head exact `2e8fa683296f4f1bf53b9875104598696ba9c6e2`.
- GitHub `main`, S1 HEAD, S1 `origin/main` et la révision OCI du runtime sont alignés sur `878a1646fc7e5928cdb7951a3d2ad1f0639a1d53`; le working tree S1 est propre, le push remote reste `disabled://mcp-s1-read-only` et le conteneur est `running/healthy`.
- La CI PR #645 (run `33442649238`, job `99654287301`), la CI main #646 (run `33442929136`) et MCP Governed Deploy #19 (run `33442929180`) ont réussi.
- Live State `stateVersion=63` confirme l'alignement technique exact-SHA. Le seul écart restant à cette observation est `DOCUMENTATION_DRIFT`, car la baseline documentaire déclarait encore `211a7de7940f115aa997f404927a8e0c9ace9055`.
- La PR #60 reste le premier lot historique : auto-corrélation OAuth, `NONE`/`AMBIGUOUS` fail-closed, refus des credentials partagés, redaction du transport et attente du bootstrap serveur.

### Régression découverte puis corrigée

- La surface ChatGPT/Codex utilise des transports MCP éphémères successifs. Avant correction, trois lectures réelles de la même Governed Session produisaient `sessionRevision=66 → 67 → 68`.
- Cause racine : `autoResumeCompatibleSession()` appelait `resumeSession()` pour toute session unique compatible, même déjà `OPEN`, `ACTIVE` ou `PAUSED`. Chaque initialisation remplaçait donc le binding durable et périmait la révision optimiste.
- Les RED `c1d8bd8112e3df6aa05afc1c42618bd716b78f21` / CI #626 et `c1ff0aa5f61d61b4d42316dbb672a59b9b223f06` / CI #628 ont reproduit exactement le défaut et l'absence du reason code serveur.
- Le contrat final est :
  - session OAuth unique non terminale → `ATTACHED`, liaison de transport en mémoire, aucune écriture du store et aucune hausse de `sessionRevision` ;
  - session OAuth unique `EXPIRED` encore reprenable → `RESUMED`, reprise durable ;
  - zéro candidat → `NONE` ;
  - plusieurs candidats → `AMBIGUOUS`, sans sélection arbitraire ;
  - credential partagé → aucune auto-reprise.
- L'audit distingue `bindingResult=attached` de `resumed`; le serveur journalise `governed_session_auto_attached` sans identifiant de transport brut.
- Après déploiement, trois lectures successives ont toutes retourné `sessionRevision=68`, le même `resumedAt` et le même fingerprint durable : le churn n'est plus reproduit.

### Réconciliation documentaire et gate de clôture — checkpoint historique

- La branche `mcp/automatic-governed-connection-bootstrap-20260829` avait été fast-forwardée depuis `main@878a1646fc7e5928cdb7951a3d2ad1f0639a1d53` pour une réconciliation strictement Markdown.
- Cette réconciliation ne modifiait ni TypeScript, tests, workflow, OIDC, Autodeploy, politique `.mcp`, WRITE gate, secret, runtime ou fichier S1.
- Cette réconciliation a depuis été fusionnée par PR #63 au SHA `a026616fbf2df47962243bfcff46ac734bed50ba`.
- Les états runtime de clôture de `TASK-20260829-002` restent exclusivement des preuves Operational Memory et ne sont pas réinterprétés depuis ce checkpoint documentaire.

---

## Historique — TASK-20260829-001 au moment de sa réconciliation

Date : 2026-08-29

## Baseline historique alors déployée

- GitHub `main` est au SHA `2c2dde2bffe62b2685bf2fad94530571762470c8`, merge de la PR #55 `feat(governance): unify operational work state`.
- S1 HEAD et `origin/main` sont au SHA exact `2c2dde2bffe62b2685bf2fad94530571762470c8`; le working tree S1 est propre et le push remote reste `disabled://mcp-s1-read-only`.
- L'image/runtime actif expose `org.opencontainers.image.revision=2c2dde2bffe62b2685bf2fad94530571762470c8`; le conteneur `wealthtech_mcp_ssh_bridge` est `running` et `healthy`.
- CI main `33256566688` et MCP Governed Deploy `33256566695`, job `99111230626`, ont réussi sur ce SHA exact; l'étape `Deploy exact main SHA through MCP` est `success`.
- Live State `stateVersion=51` atteste GitHub/S1/runtime alignés au SHA exact; la seule contradiction observée avant la présente réconciliation est `DOCUMENTATION_DRIFT` avec `nextAction=reconcile_canonical_documentation`.
- Audit baseline et Current-State Inventory sont valides sur `2c2dde2bffe62b2685bf2fad94530571762470c8`; catalogue MCP inchangé à 111 outils, 68 lectures et 43 écritures, WRITE gate toujours `shadow`.

## TASK-20260829-001 — Unified Operational Work State

- La tâche reste gouvernée par Operational Memory et la Governed Task Queue; ce document ne remplace pas leur statut, leur owner, leurs locks, checkpoints ou révisions.
- Branche fonctionnelle utilisée et conservée dans l'historique : `mcp/unified-operational-work-state-20260829`.
- PR fonctionnelle #55 fusionnée avec garde `expected_head_sha` au head exact `de0030b0df42a693d2e96c87f008c9ffd1c2ce04`.
- CI PR exact-head #577, run `33256403390`, job `99110808499` : `success`; typecheck, build, docs check, governance tests, secret scan, read-only safety `250/250` et whitespace diff sont verts.
- Quatre findings de review ont été corrigés additivement puis résolus avec preuve GREEN : SHA lu sur chaque `check_runs[]`, preuve de déploiement liée au `runtimeRevision` de la tâche, agrégation de tous les rulesets actifs applicables à `main`, et prise en compte du nombre d'approbations exigé.
- Le ruleset réel `protect-main` reste l'autorité GitHub : PR requise, check `validate`, résolution des threads, `required_approving_review_count=0` à l'observation de clôture fonctionnelle.
- Le merge #55 est `2c2dde2bffe62b2685bf2fad94530571762470c8`; l'Autodeploy exact-SHA est attesté par `33256566695` / `99111230626` et le runtime est aligné sur ce même SHA.
- `CapabilityReality`, `TaskReality` et `GovernanceDecision` restent des projections des autorités existantes; aucun nouveau store, orchestrateur, chemin GitHub/S1 ou mécanisme d'enforcement n'a été créé.
- `deploymentExactShaSuccess` exige désormais que le `runtimeRevision` enregistré par la tâche corresponde simultanément à GitHub main, S1 HEAD, S1 `origin/main` et au runtime healthy; un déploiement ultérieur sans rapport ne peut plus vérifier rétroactivement une tâche.
- L'observation GitHub utilise les SHA des check-runs individuels et agrège tous les rulesets actifs applicables à `main`; les règles non applicables et les rulesets `evaluate` ne deviennent pas artificiellement bloquants.
- Le WRITE gate reste `shadow`; OIDC, Governed Autodeploy, 2FA, `ENABLE_WRITE_TOOLS`, `allow_write`, secrets et règle d'absence de push direct sur `main` restent inchangés.

## Réconciliation documentaire post-déploiement — checkpoint historique

- Cette section décrit le checkpoint documentaire descendant de `main@2c2dde2bffe62b2685bf2fad94530571762470c8` au moment où il a été produit.
- Elle ne modifiait ni source TypeScript, tests, workflow, OIDC, Autodeploy, politique `.mcp`, WRITE gate, secret, runtime ou fichier S1.
- Les statuts `DONE`, checkpoint final, libération de lock et cycle de Governed Session restent exclusivement sous autorité Operational Memory et ne sont pas pré-déclarés ici.


## Historique pré-PR #80 — AfricaFunds Phase 2 fonctionnelle prête pour PR

- Autorités rebaselinées sur MCP main/S1/runtime `740e62a248a804ed73babedc7b3869b3a28ef612`; branche Phase 2 existante `mcp/africafunds-registry-phase2-20260912`.
- Observations sans mutation : API GitHub `ff133efaa36d7bc36cabd6061e1b3d235f16b968`, S2 `79b40d13e` avec fichiers non suivis conservés; frontend GitHub `55191a74c8d581adb383123ce1d9f5bea98dc267`, S2 `cac9f1d` propre.
- RED exact `5cedc7ac4b32d71ead8c8574c001669f3ff86f4e`, CI #831 échouée uniquement dans la suite read-only sur l'absence attendue du mapping.
- GREEN : deux mappings V1 corrélés, `allowedAccess=read`, `deployEnabled=false`; projet unique `CS-AFRICAFUNDS-001` / `chainsolutions.africafunds`; état `FUND_STATE` à quatre champs indépendants; deux vhosts historiques non Git/inactifs/non déployables.
- Correction de non-régression des compteurs du test V2 au head `5b296e48b7140e0205a4921a8f9d3e8a35700477`; CI #833 complète verte.
- Aucune permission, capability WRITE, activation V2, mutation AfricaFunds/S2, synchronisation de checkout ou nouveau chemin de déploiement.
- Prochaine action : Draft PR Phase 2, revue exacte, CI, fusion gardée, Autodeploy MCP, attestation Live State, puis réconciliation documentaire terminale.


## 2026-09-13 — C1 GitRegistry V2 verification gates — candidat non publié

- Autorité runtime : `TASK-20260913-002` reste `IN_PROGRESS`; Operational Memory et la Governed Task Queue restent seules autorités de statut.
- Branche gouvernée : `mcp/c1-gitregistry-v2-verification-20260913`.
- Design fail-closed approuvé au checkpoint `ce434de7-f21c-4ed4-a963-a49a70c275f8`.
- TDD RED : `af4ee0f7`, MCP CI #854 ; exactement deux nouveaux tests C1 échouent parce que le verdict d'activation n'existe pas encore, tandis que les 320 tests historiques passent.
- TDD GREEN : `db703454`, MCP CI #855 entièrement verte, incluant typecheck, build, docs, gouvernance, secret scan, read-only safety et whitespace.
- `assessGitRegistryV2ActivationReadiness()` est une dérivation pure et non mutante : chaque mapping reste `BLOCKED` tant que statut, realPath, remote, domaine requis, credential, migration, health checks ou rollback ne sont pas suffisamment prouvés.
- Aucun mapping réel n'est activé, aucune capability WRITE n'est ajoutée, aucun remote n'est modifié, aucune migration n'est exécutée et aucun code versionné n'est écrit directement sur S1.
- Les gates techniques encore ouverts sont : credential Wealthtechinnovations non vérifié, preuves path/remote/domain incomplètes et migration MCP encore pending.
- Prochaine action : revue/PR exacte de ce socle de vérification, puis collecte séparée des preuves ; une activation V2 restera interdite tant que les gates ne sont pas satisfaits.

## 2026-09-16 — Dossier permanent GWC versionné, préparation de la file gouvernée

- Source de vérité de l'observation : GitHub live. `REF = main`, `OBSERVED_SHA = d1f303955c4d368950da2307dda41d826fc85d0a`. Clone local utilisé comme cache de lecture uniquement, SHA identique et worktree propre au moment de l'écriture.
- Ajout de `docs/gwc/` (3 Markdown), `.mcp/gwc-contracts.json` (73 contrats), `.mcp/gwc-task-seed.json` (18 tâches candidates) et `scripts/gwc-verify.mjs`.
- `node scripts/gwc-verify.mjs` recalcule les empreintes avec la sérialisation canonique du runtime et échoue sur divergence. Câbler ce contrôle dans la CI fait partie du LOT 0, après ratification.
- Le backlog est en préparation et n'est chargé par aucun code. La promotion vers `.mcp/task-registry.json` est une étape humaine explicite.
- Findings de sécurité consignés et non corrigés : AF-19 (le SHA de squash déployé n'est pas le SHA validé par le check requis, et le déploiement se termine avant la fin de la CI du SHA déployé — 21 s sur `d1f3039`, 16 s sur `39662171`) et AF-22 / AF-30 (`parseReviews` ignore `review.commit_id`).
- Non vérifié ici : le contenu exact du ruleset `protect-main`. Aucun outil ruleset dans la surface utilisée. À VÉRIFIER.
- Aucun comportement runtime modifié, aucune tâche créée, aucun lock pris, aucun déploiement déclenché.
- Prochaine action : ratification humaine de l'architecture, puis AF-19, puis AF-22, puis disposition de la pile de PR ouvertes.

## 2026-09-16 — R3 : réconciliation du dossier GWC sur la PR #95 existante

- `SOURCE = GITHUB_LIVE` · `REPOSITORY = Patricked-code/MCP` · `REF = main` · `OBSERVED_SHA = d1f303955c4d368950da2307dda41d826fc85d0a` · `OBSERVED_AT = 2026-09-16T23:23:04Z`.
- PR #95 réobservée live avant travail : ouverte, draft, `mergeable_state = clean`, head `36fe3b11be7a74d8190d0954a4dcae0052b5b5ba`, base `main@d1f3039`. Aucune nouvelle branche, aucune nouvelle PR.
- Clone local utilisé uniquement comme tampon d'écriture, après preuve `LOCAL_HEAD == origin/claude/ecstatic-edison-v1dyt1 == 36fe3b11` et worktree propre. `LOCAL_CLONE_USED_FOR_CANONICAL_REVALIDATION = NO` : les fichiers du dépôt analysés ont été lus depuis GitHub live au SHA exact.
- Corps canonique remplacé par les 73 Contract Design Sheets A→BA ; R2 archivée sous `docs/gwc/archive/` avec bannière non canonique ; affirmations remplacées consignées dans `DEPRECATED_CLAIMS.md`.
- Statut d'architecture : `READY_FOR_GOVERNED_IMPLEMENTATION`. Aucune Task de ratification humaine.
- 18 blueprints `GWC-0`…`GWC-17` en registre machine, jamais promus en Task Queue.
- Findings conservés : `AF-19` propriétaire `GWC-15`, `AF-22` et `AF-30` propriétaire `GWC-14`. Priorité d'implémentation : AF-19, puis AF-22/AF-30, puis réconciliation #88/#89/#90 (`GWC-12`), puis `GWC-0`.
- Non vérifié ici : contenu exact du ruleset `protect-main`. Aucun outil ruleset dans la surface utilisée. À VÉRIFIER.
- PR #95 reste ouverte, draft et non fusionnée : AF-19 est une faiblesse vivante de l'autodeploy `main`, et un merge déclencherait le déploiement automatique existant.
- Aucune implémentation GWC runtime démarrée, aucune Task créée, aucun lock, aucun déploiement.

## 2026-09-17 — Conception d'évolution détaillée GWC-0..GWC-17 sur la PR #95 existante

- `SOURCE = GITHUB_LIVE` · `REPOSITORY = Patricked-code/MCP` · `REF = main` · `OBSERVED_SHA = d1f303955c4d368950da2307dda41d826fc85d0a` · `OBSERVED_AT = 2026-09-17T03:47Z`.
- PR #95 réobservée live avant écriture : ouverte, draft, non fusionnée, head `715393a549e9fae09021b073a50d243007a09346`, base `main@d1f3039`. Aucune nouvelle branche, aucune nouvelle PR.
- Clone local synchronisé sur le head live avant écriture, `DirtyCount = 0` après synchronisation. Le clone n'a servi que de tampon d'écriture.
- **CI rouge traitée en premier.** Le job `validate` échouait à l'étape `docs:check` avec `markdown_inventory_drift` puis `markdown_count_drift` (declared 211, actual 214) : trois sources du bundle `docs/gwc/canonical-memory/pr95-ded/` avaient été ajoutées sans réalignement de l'inventaire. Corrigé avec `scripts/generate-doc-governance-baseline.mjs`, diff réduit aux 3 entrées manquantes et aux deux compteurs.
- 18 fiches de conception détaillée écrites, `GWC-0` à `GWC-17`, chacune couvrant l'existant sur trois plans, l'écart exact, la classification d'intégration, la décision `REUSE → WRAP → GENERALIZE → EXTEND → NEW`, les impacts, le plan TDD et la clôture.
- 13 registres transverses, matrice centrale des 73 contrats générée depuis `.mcp/gwc-contracts.json`, et 4 audits globaux.
- Trois findings découverts et enregistrés : `AF-31` deux fichiers de tests exécutés dans aucune étape CI ; `AF-32` trois outils `operational-write` ne traversant aucune porte d'écriture ; `AF-33` deux affectations de findings du registre machine sans définition versionnée cohérente.
- `OD-07` réduit sur preuve : l'option `workflow_run` pour `AF-19` est éliminée parce que la politique OIDC gelée n'autorise que `push` et `workflow_dispatch` et exige `tokenSha === requestedSha`. Trois options compatibles restent ouvertes.
- `.mcp/gwc-evolution-design.json` ajouté ; `scripts/gwc-verify.mjs` étendu par `verifyEvolutionDesign()`, prouvé mordant sur 13 défauts distincts injectés un par un.
- Verdict : `DETAILED_EVOLUTION_DESIGN_READY_FOR_TASK_RECONCILIATION`, avec trois réserves énoncées — sept contrats dépendent de capacités non fusionnées, les définitions `AF-01` à `AF-27` ne sont versionnées que dans l'archive non canonique, et la Governed Task Queue runtime n'est pas observable depuis cette mission.
- Non vérifié ici : contenu exact du ruleset `protect-main`, et état de la Governed Task Queue runtime. À VÉRIFIER.
- Aucune implémentation runtime, aucune Task créée ou claimée, aucun lock, aucun merge, aucun déploiement, aucune mutation serveur, aucun secret. PR #95 reste ouverte, draft et non fusionnée.

## 2026-09-17 — Exécution du flux pré-code GWC : P0 → A14, gate BLOQUÉ

- `SOURCE = GITHUB_LIVE` · `REPOSITORY = Patricked-code/MCP` · `REF = main` · `MAIN_SHA = d1f303955c4d368950da2307dda41d826fc85d0a` · `PR95_HEAD = 58d71959488a012564f5fc6bf53fc64a038cadd9` · `OBSERVED_AT = 2026-09-17T13:23:01Z`.
- Session d'architecture `GWC-PRE-SESSION-20260917-CLAUDE-58d71959`, agent Claude. Head relu avant écriture, pas de `HEAD_MOVED`, `DirtyCount = 0`.
- **`GWC-PRE-000`** — autorités observées. GitHub : PR #95 `OPEN/DRAFT/NOT_MERGED`, `mergeable_state = clean`, MCP CI run 1000 `SUCCESS` sur le head exact, 0 review, 0 thread. **Rulesets `UNKNOWN`** : aucun outil ruleset dans la surface GitHub disponible. **Autorités runtime `UNKNOWN`** : Operational Memory, Governed Task Queue, Governed Sessions, Lock Service, Bootstrap Receipt, Live State, Capability Reality et Task Reality ne sont pas atteignables depuis cette session — le serveur MCP WealthTech n'est pas dans la surface d'outils. Aucune substitution par de la mémoire historique.
- **Écart de procédure relevé** : le « Canonical Memory Verifier » prescrit par `CLAUDE.md §8` et par `current.json` n'existe pas dans le dépôt. La vérification équivalente a été exécutée à la main : bundle `pr95-precode-architecture-complete`, 3/3 sources conformes en `sha256` et en taille, 13 claims tous `approval_eligible = false`.
- **`GWC-PRE-001`** — baseline établie. Digest `PRECODE_ACTION_TASK_FLOW.txt` == projection == gate. Une seule dérive, attendue et auto-déclarée : `observedHeadBeforeMemoryProjection = 73359454` contre head courant `58d71959`.
- **Phases `PASS_WITH_EVIDENCE` (10/14)** : `A1` inventaire, `A2` 73/73 mappings, `A3` 73/73 fiches canoniques (ancres résolues), `A4` 18/18 fiches DED, `A6` autorités et contrats de données, `A9` fail-closed et sécurité, `A10` compatibilité ascendante, `A12` séquence gelée, `A13` audit croisé, plus `P0`.
- **Phases bloquées (4)** : `A5` — 0/91 arêtes portent `trigger`/`precondition` alors que `A5-01` l'exige ; `A7` — aucun modèle `EvidenceRef` ni `StepAttestation` typé ; `A8` — classes de rejeu `PURE`/`READ_ONLY`/`IDEMPOTENT_MUTATION`/`NON_REPLAYABLE_MUTATION` non nommées et `RecoveryAnchor` non défini ; `A11` — 15/19 scénarios nommés couverts, manquent `governance missing`, `duplicate task`, `deploy failure`, `concurrent agents`. `A14` dépend des quatre.
- **`AF-19`, `AF-31` et `AF-32` confirmés** sur preuve exacte du head courant, pas réaffirmés depuis la mémoire.
- **`AF-34` ouvert** : `.mcp/gwc-precode-gate.json` déclare `architecturePhases.satisfied = 14`, la vérification en donne 10. `scripts/gwc-precode-verify.mjs` passe malgré tout, parce qu'il contrôle les compteurs déclarés du gate et les tailles des registres, jamais les conditions de sortie des phases. Propriétaire `GWC-0`.
- **Verdict du gate** : `GWC_ARCHITECTURE_GATE_BLOCKED` · `GWC_RUNTIME_IMPLEMENTATION = BLOCKED`. Aucun code runtime GWC ne peut démarrer.
- Statut par phase consigné dans `.mcp/gwc-precode-status.json`, projection non autoritative : ni Operational Memory, ni Governed Task Queue, ni lock runtime.
- Non vérifié ici : contenu exact du ruleset `protect-main`, et état de la Governed Task Queue runtime. À VÉRIFIER.
- Aucune Task créée ou claimée, aucun lock, aucun merge, aucun déploiement, aucune mutation serveur, aucun code runtime, aucun secret.
- `NEXT_ACTION` : lever les blocages `A5-01`, `A7-01`, `A7-02`, `A8-03`, `A8-04` et `A11-01` par conception, puis réévaluer `A14` et le gate.

## 2026-09-17 — Flux pré-code : blocages levés, `GWC_ARCHITECTURE_GATE = PASS`

- Suite de la session d'architecture `GWC-PRE-SESSION-20260917-CLAUDE-58d71959`. Head relu avant chaque écriture, aucun `HEAD_MOVED`.
- **Quatre phases débloquées par conception**, sans une ligne de code runtime :
  - `A5-01` — les 91 arêtes du graphe portent désormais un `trigger` typé et une `precondition` explicite : 70 `POSTCONDITION_PASS`, 16 `SKIP_CONDITION` motivées une par une, 4 `REOBSERVE_REQUIRED`, 1 `POSTCONDITION_FAIL`. Aucune transition implicite.
  - `A7-01` / `A7-02` — modèles `M1 EvidenceRef` et `M2 StepAttestation` spécifiés. `M2` porte l'`attestationId` dont l'absence constituait `AF-29`.
  - `A8-03` / `A8-04` — modèle `M3` nommant les quatre classes de rejeu, et modèle `M4 RecoveryAnchor` avec `duplicateInvocationRule = REOBSERVE_THEN_DECIDE`. Merge et déploiement sont classés `NON_REPLAYABLE_MUTATION`.
  - `A11-01` — `E2E-22` ajouté pour la résolution de finding de revue.
- **Deux de mes propres contrôles étaient fautifs et ont été corrigés** : le test d'ancres `A3` échouait 73/73 à cause d'un algorithme de slug erroné, pas d'ancres cassées ; et trois des quatre scénarios `A11` déclarés manquants étaient des faux négatifs d'une recherche textuelle naïve — seul `review finding` manquait réellement.
- **Défaut de mon propre correctif attrapé par mon test d'injection** : le contrôle de précondition d'arête avait été ajouté dans `validateEdgeShape()`, qui ne sert qu'à une sonde synthétique et n'est jamais appliquée aux arêtes réelles. Corrigé : la boucle de validation réelle l'invoque désormais.
- **`AF-34` corrigé sur ses deux faces.** L'instance : les 14 phases sont `PASS_WITH_EVIDENCE` avec preuves relisibles. La cause : `scripts/gwc-precode-verify.mjs` recoupe maintenant les compteurs déclarés du gate contre `.mcp/gwc-precode-status.json`, refuse un `PASS_WITH_EVIDENCE` sans preuve, refuse un verdict contredisant le décompte, et exige le head exact observé. Éprouvé par injection : quatre défauts, quatre rejets.
- **Mémoire canonique rafraîchie** : nouveau bundle `pr95-precode-gate`, intégrité 2/2 sources vérifiée, 6 claims tous `approval_eligible = false`, pointeur `current.json` mis à jour. Les trois bundles précédents restent immuables.
- **Verdict** : `GWC_ARCHITECTURE_GATE = PASS`. La seule suite légitime est la **Phase B — réconciliation live de la Governed Task Queue**.
- **Le runtime reste gelé**, et pas seulement par politique : la Governed Task Queue live n'est pas observable depuis cette session, donc aucune classification `NEW_TASK` ne peut être établie. `GWC_RUNTIME_IMPLEMENTATION = NOT_STARTED`.
- Non vérifié ici : ruleset `protect-main`, et l'ensemble des autorités runtime. À VÉRIFIER.
- Aucune Task créée ou claimée, aucun lock, aucun merge, aucun déploiement, aucune mutation serveur, aucun code runtime, aucun secret.
- `NEXT_ACTION` : Phase B exige une observation live de la Governed Task Queue, indisponible depuis cette session — l'exécution s'arrête ici sur un blocker gouverné réel, pas sur une fin de sous-tâche.

## 2026-09-17 — Phase B : réconciliation live de la Governed Task Queue — `BLOCKED`

- Le MCP WealthTech est devenu atteignable. `ping = wealthtech_ssh_bridge_ok`. Les autorités runtime, jusque-là `UNKNOWN`, ont été réellement observées.
- **Autorités observées** — Task Queue `storeRevision 188`, 15 tâches (11 `DONE`, 3 `SUPERSEDED`, 1 `DEPLOYING`), `nextSequence 16` · Live State `stateVersion 246`, `freshness CURRENT`, `global FULLY_ALIGNED`, `documentation ALIGNED`, 0 contradiction, GitHub = S1 = runtime = `d1f30395` · 25 sessions gouvernées (1 `ACTIVE`, 1 `EXPIRED`, 23 `CLOSED`) · **aucun lock détenu par aucune session**.
- **`GWC-PRE-B-01` réobservation : faite.**
- **`GWC-PRE-B-02` classification :**
  - **Aucune tâche GWC n'existe dans la file live.** 0 des 18 blueprints n'a de `GovernedTaskRecord`. Ni `CONTINUATION` ni `DUPLICATE` ne s'appliquent.
  - **`TASK-20260915-001` → `CONFLICT`.** La file la déclare `DEPLOYING` avec blocker `DOCUMENTATION_DRIFT` à `46d576e5`. Live State `stateVersion 246` déclare `documentation: ALIGNED`, `global: FULLY_ALIGNED` et 0 contradiction à `d1f30395`, plus récent. Les deux autorités se contredisent.
  - **`GWC-0` à `GWC-17` → `BLOCKED`.** Le protocole MCP impose que la première tâche exécutable précède les nouvelles. Enregistrer un `NEW_TASK` GWC avant résolution de `TASK-20260915-001` reviendrait à doubler la file.
- **`AF-35` ouvert** — contradiction Task Queue contre Live State. Propriétaire `GWC-5`. La session propriétaire `499b2ea3` appartient à l'agent *ChatGPT GPT-5.6 Sol*, a acquitté `stateVersion 233` contre 246 en live, et n'a pas battu depuis le 2026-09-16T22:52Z : son Bootstrap Receipt est périmé. Son propre `nextAction` est obsolète — il demande de fusionner PR #92 au head `8b71f14f`, alors que PR #92 est fusionnée et que `main` a avancé.
- **Pourquoi je n'ai pas résolu le `CONFLICT`** : `TASK-20260915-001` est possédée par une session `ACTIVE` qui n'est pas la mienne. Toute transition exigerait son `governedSessionId` et son `expectedSessionRevision`. Agir à sa place violerait la règle « un seul writer par domaine de collision » et l'interdiction d'écraser un travail concurrent. Deux voies seulement : l'agent propriétaire clôture, ou une décision humaine fait expirer ou superséder la tâche.
- **`RUNTIME_TASKS_CREATED = 0`.** Aucune session ouverte, aucun Bootstrap Receipt demandé, aucun claim, aucun lock, aucune transition. L'observation seule a suffi à produire la classification.
- `NEXT_ACTION` : résoudre le `CONFLICT` sur `TASK-20260915-001` avant toute matérialisation GWC.
- **Checkpoint durable** — bundle canonique `pr95-phase-b-live-reconciliation` créé (2 sources, intégrité sha256/taille vérifiée, 9 claims tous `approval_eligible: false`, 2 supersessions motivées). Le pointeur `docs/gwc/canonical-memory/current.json` est avancé et porte désormais `currentPhase` avec le blocker et le `NEXT_ACTION`. Les quatre bundles précédents restent immuables, conformément à `CLAUDE.md` §8. `clm_authorities_unknown` et `clm_taskqueue` sont explicitement supersédés : l'`UNKNOWN` n'a jamais été substitué entre-temps, il a été levé par observation réelle.

## 2026-09-18 — Phase C3 : réconciliation de la pile candidate — `PASS_WITH_EVIDENCE`

- Exécution de `GWC-PRE-C3`. `C1` (`AF-19`) et `C2` (`AF-22`/`AF-30`) **non exécutés** : ils touchent au chemin de déploiement et au gating de revue, hors du périmètre autorisé pour cette session. Enregistrés `PENDING`, pas passés sous silence.
- **Réobservation live** — les cinq candidates `#85`, `#86`, `#88`, `#89`, `#90` sont inchangées depuis les 2026-09-14/15, mêmes heads exacts qu'au 2026-09-17T03:47Z. Aucune rebase, reprise ni fermeture entre-temps.
- **`main` ne porte aucune capacité de contrôle GitHub.** Ses 111 outils comptent 6 `github_*`, tous d'inventaire ou de diagnostic. « Already implemented ? » = **non** pour l'intégralité des capacités candidates.
- **Fait décisif** : les **7 contrats `CANDIDATE`** (`GW-24`, `GW-34`, `GW-38`, `GW-43`, `GW-59`, `GW-61`, `GW-63`) ne dépendent que de **4 outils** de `#90` — `github_create_branch`, `github_create_pull_request`, `github_mark_pr_ready`, `github_merge_pull_request`. La pile pèse plus de 5 500 lignes ; ce qui bloque réellement GWC en est une fraction. Et `#88`, **racine** de la staleness, n'est requise par **aucun** des 73 contrats.
- **8 capacités disposées** : 3 `SPLIT`, 1 `SUPERSEDE`, 4 `DEFER`. Aucun `KEEP` — toutes sont stale. Aucun `CLOSE` — fermer la PR d'autrui n'est pas une disposition que cette session exécute.
- **Partition vérifiée exacte** : les 18 outils de `#90` sont répartis 4 + 5 + 9, sans doublon, sans manquant, sans outil étranger ; `WRITE` 4 + 4 + 4 = 12.
- **Contrainte d'ordonnancement dérivée** : `GWC-9` précède l'atterrissage de tout `SPLIT` portant du `WRITE`. `AF-32` établit que 3 mutations de `main` ne traversent aucune porte d'écriture ; `#90` en ajoute 12. Faire atterrir du `WRITE` avant `GWC-9` élargirait le trou d'un facteur quatre. `C-89.2`, `READ` seul, en est exempt.
- **Deux réserves du verdict mises à jour** — celle des sept contrats est **réduite** (disposition bornée désormais établie) ; celle de la Task Queue non observable est **levée** par la Phase B du 2026-09-17.
- **`PRS_MUTATED = 0`.** Aucune PR fusionnée, rebasée, fermée ni modifiée. Exécuter un `SPLIT` est une matérialisation de tâche, donc soumise à la Phase B, qui reste `BLOCKED`.
- `NEXT_ACTION` inchangé : résoudre le `CONFLICT` sur `TASK-20260915-001`.

## 2026-09-18 — Phase B réobservée : le `CONFLICT` est levé, `NEW_TASK` devient admissible

- Le bridge WealthTech a été réautorisé. `ping = wealthtech_ssh_bridge_ok`. Réobservation en **lecture seule** à `2026-09-18T17:08Z`, conformément à la règle : la classification Phase B est une observation datée, jamais un fait acquis.
- **L'agent propriétaire a pris la voie (a).** `TASK-20260915-001` est passée de `DEPLOYING` à **`DONE`**, blockers `DOCUMENTATION_DRIFT` → **vides**, `taskRevision 12`, `updatedAt 2026-09-17T20:27:08Z`, `observedHeadSha` = `runtimeRevision` = `d1f30395`. La session `499b2ea3` est **`CLOSED`** depuis `2026-09-17T20:27:22Z`, après avoir acquitté le `stateVersion 246` — elle n'était donc plus périmée au moment de clôturer.
- **Autorités observées** — Task Queue `storeRevision 190`, 15 tâches : **12 `DONE`, 3 `SUPERSEDED`, 0 non terminale** · Live State `stateVersion 246`, `FULLY_ALIGNED`, 0 contradiction, `documentation.drift = false`, `activeTask = null`, runtime `healthy` à `d1f30395` · 25 sessions, **0 `ACTIVE`**, 24 `CLOSED`, 1 `EXPIRED`.
- **`AF-35` est résolu à la source**, pas par cette session. Les deux autorités concordent désormais. C'est exactement la voie (a) annoncée dans le `SESSION_HANDOFF` : l'agent propriétaire était le mieux placé, et le blocker `DOCUMENTATION_DRIFT` était bien périmé plutôt que réel.
- **Nouvelle classification** — `TASK-20260915-001` → `RESOLVED` ; **`GWC-0` à `GWC-17` → `NEW_TASK`**. Le raisonnement : aucune tâche GWC n'existe (donc ni `CONTINUATION` ni `DUPLICATE`), le `CONFLICT` est levé, et le motif `BLOCKED` tombe puisque plus aucune tâche non terminale ne précède les nouvelles. Il ne reste que `NEW_TASK`.
- **`RUNTIME_TASKS_CREATED = 0`.** `NEW_TASK` rend la matérialisation **admissible, pas automatique**. Créer une Governed Task exige une governed session et un Bootstrap Receipt, hors du périmètre autorisé pour cette session. Et `TASK BLUEPRINT ≠ GovernedTaskRecord` interdit d'en créer dix-huit en bloc : l'ordre prescrit est celui de la Phase E, à partir de `GWC-0`, avec la contrainte `C3` — `GWC-9` précède tout `SPLIT` portant du `WRITE`.
- `NEXT_ACTION` : créer la Governed Task de `GWC-0` via les primitives gouvernées existantes, **après décision humaine explicite**. Aucune création en bloc.

## 2026-09-18 — `HEAD_MOVED` : réconciliation du commit pair `e22214d`, `AF-36` ouvert et corrigé

- Un commit que je n'ai pas poussé est apparu sur la branche partagée : `e22214d` « docs(gwc): make canonical continuation automatic ». Conformément à `PRECODE_MULTI_AGENT_COORDINATION.md`, écriture suspendue, lecture du travail intervenu, compréhension, puis réconciliation. Merge, jamais de rebase ni de force-push.
- **Faits vérifiés contre les autorités, pas contre le commit.** `TASK-20260918-001` **existe réellement** dans la file live : `READY`, séquence 16, créée à `17:24:14Z`, non réclamée (`ownerGovernedSessionId: null`), `nextAction: claim_governed_task`, intent `gwc:autonomous-continuation-hardening-v1`. CI run 1007 verte sur `e22214d`.
- **`AF-36` — régression réelle introduite par ce commit.** Le pointeur `currentBundlePath` a été avancé vers `docs/gwc/canonical-memory/pr95-autocontinuation-hardening`, **qui n'existe pas dans l'arbre**. Un agent suivant le protocole documenté — lire `README.md`, résoudre `current.json`, vérifier le bundle — tombait sur un checkpoint introuvable. C'est exactement la rupture de continuité que `CLAUDE.md` §9 vise à empêcher.
- **La cause est plus grave que l'instance** : aucun contrôle ne validait ce pointeur. `docs:check` et `gwc:verify` passaient tous les deux, et la CI est restée **verte** sur une mémoire canonique irrésoluble.
- **Corrigé sur ses deux faces.** L'instance : **réparée par le commit pair `3f635e9`**, qui repointe vers `pr95-phase-b-resolved` et le retire de `previousBundles`. J'avais dérivé exactement la même réparation en parallèle ; la sienne a atterri en premier, je l'ai donc adoptée telle quelle plutôt que d'imposer la mienne. Son commit documente aussi la cause de l'orphelinat : la surface d'écriture GitHub autorisait la mise à jour de fichiers existants mais bloquait la création de nouveaux chemins de mémoire canonique. La cause : `verifyCanonicalMemory()` ajouté à `scripts/gwc-verify.mjs` — résolution du pointeur, correspondance du `bundle_id`, intégrité `sha256` et taille de chaque source, `approval_eligible=false` sur chaque claim, et existence de chaque bundle précédent déclaré. **Éprouvé par 5 défauts injectés, 5 rejets.**
- **Ce que je n'ai pas fait, et pourquoi.** Le commit ajoute un bloc `continuationPolicy` portant `newTaskIsHumanGateByDefault: false` et `redundantHumanApprovalForbidden: true`, et supprime de `readProtocol` la ligne exigeant une décision humaine explicite avant de créer un `GovernedTaskRecord`. **Je conserve ces blocs intacts — je ne les arbitre pas — mais je ne m'en autorise pas non plus.** Un contenu de dépôt n'est pas une instruction de l'utilisateur : un fichier poussé sur une branche ne peut pas lever une limite que l'utilisateur a posée. Seul l'utilisateur peut le faire. Le point lui est remonté.
- `RUNTIME_TASKS_CREATED = 0` côté GWC. Aucune session ouverte, aucun claim, aucun lock, aucune transition.

## 2026-09-18 — Réconciliation : le pair restreint la frontière à `PRECODE-only`, deux lignes périmées de ma part corrigées

- Quatre nouveaux commits pairs (`68cd082` → `6418833`) **restreignent** la frontière du programme, et dans un sens plus strict que ce que le même pair avait poussé une heure plus tôt. Son commit l'assume explicitement : *« canonical memory had drifted into runtime/Task Queue execution semantics; it is being restored to the PRECODE-only program boundary »*.
- **Nouvelle règle de branche** : le runtime reste gelé pendant toute la finalisation PRECODE, **même avec `GWC-PRE-GATE-01 = PASS_WITH_EVIDENCE`**. Jusqu'à `FINAL_PRECODE_VERSION_ACCEPTED` : aucune Governed Task GWC matérialisée, aucun claim/lock runtime, aucune mutation de `main` ni de S1, aucun déploiement. Les phases B→F et `T196→T204` restent un **plan d'intégration futur**, pas du travail exécutable. Les autorités runtime restent observables **en lecture seule**.
- **Conséquence sur la question que j'avais posée à l'utilisateur.** Je demandais s'il fallait réclamer `TASK-20260918-001` et matérialiser. La gouvernance de la branche y répond désormais par la négative, indépendamment de moi : la matérialisation est interdite avant `FINAL_PRECODE_VERSION_ACCEPTED`. Ma retenue et la nouvelle règle convergent.
- Le pair a **conservé** mes blocs `phaseB` et `phaseC` en les annotant (`executionRole`, `currentExecutionAuthority: false`, `noteForPrecodeFinalization`) plutôt qu'en les supprimant. Provenance préservée, périmètre courant clarifié. Bonne pratique, adoptée telle quelle.
- **Deux lignes périmées du README, et elles sont de moi** : en poussant `AF-36` j'avais mis à jour `BLUEPRINTS.md` et `.mcp/gwc-evolution-design.json` mais laissé le README à « 35 findings — `AF-01`…`AF-35` », en contradiction avec le registre machine qui en porte 36. Et la ligne « bundle courant » désignait encore `pr95-phase-b-live-reconciliation` alors que le pointeur vise `pr95-phase-b-resolved`. Le pair avait simplement préservé mes lignes ; il ne les a pas introduites. Corrigées, avec ajout de `current.json` au tableau de contenu puisqu'il est désormais vérifié.
- État : head `6418833` mergé, `gwc:verify` 36 findings tous rattachés, pré-code `PASS`, `RUNTIME_TASKS_CREATED = 0`.

## 2026-09-19 — NEW_INFORMATION_INTAKE #1 : architecture GWC racine / macro-contrats / modèle commun des étapes

- Connexion GitHub-first sur `claude/ecstatic-edison-v1dyt1` et réobservation du head exact `32133ec56ece4d4530ddfa270eb2b668845148f2`.
- Mode déduit explicitement : `NEW_INFORMATION_INTAKE`. L'utilisateur apporte de l'information à analyser ; il n'a pas demandé la continuation automatique du candidate build dans ce message.
- Intake borné enregistré sous `docs/gwc/canonical-memory/pr95-new-information-intake-001/sources/new-information-intake-001.json` ; aucun transcript brut n'est persisté.
- Information principale : proposition d'un `GWC ROOT` orchestrant **8 macro-contrats** puis les Step Contracts et leurs fonctions déterministes ; proposition d'un template commun de spécification pour chaque étape.
- Réconciliation importante : le langage conversationnel parle de **72 étapes chronologiques runtime** ; la branche conserve **73 Contract Design Sheets**, dont **72 membres du runtime graph** et `GW-73` hors graphe runtime. Aucun contrat n'est renuméroté, supprimé ou fusionné par cet intake.
- Les 8 macro-contrats sont enregistrés comme couche conceptuelle à mapper contre les **18 blueprints existants**, pas comme remplacement automatique.
- Les invariants déjà présents — réutilisation des autorités existantes, pas d'autorité parallèle, transition graph, evidence/attestation — sont préservés et doivent être réutilisés avant toute extension.
- Aucun `candidateSessionId` n'est inventé : aucun provider conversation ID ni connectionInstanceRef client n'a été exposé par la surface courante. Aucun claim candidate n'est requis pour cet intake information-only.
- `GWC-PRE-B-01` reste `READY` ; `candidateWorkDispatched = false` ; `RUNTIME_TASKS_CREATED = 0`.
- `NEXT_ACTION` programme inchangée : lors d'une future continuation, utiliser `NEW_INFORMATION_INTAKE-001` comme entrée bornée de réconciliation pour le backlog candidate, puis reprendre le premier work item dependency-safe/collision-safe.

## 2026-09-19 — NEW_INFORMATION_INTAKE #2 : réconciliation de #1 contre les matrices GWC existantes

- Head observé avant écriture : `a15406fe126732e25292e06f462caffcc40f50f6`.
- Vérification lecture seule préalable : 73 contrats uniques, 72 membres runtime, `GW-73` hors runtime, 91 arêtes sans référence inconnue, 18 blueprints, 18 Detailed Evolution Designs, 0 contrat sans blueprint et 0 mismatch reverse blueprint↔contrat.
- Consigne utilisateur : **ne pas recréer une matrice générique**. Confronter `NEW_INFORMATION_INTAKE #1` aux matrices/registries/design sheets déjà présents et ne produire que les colonnes/bindings manquants.
- Couche manquante à traiter additivement : `GWC ROOT` + `MC-A..MC-H` + `macroContractRef` + Master Construction Crosswalk consolidé. Les familles canoniques `A..I`, les 73 IDs `GW-01..GW-73`, les 18 blueprints et le graphe existant restent inchangés tant qu'une réconciliation ultérieure ne prouve pas un besoin borné.
- Le Master Crosswalk doit consolider, sans nouvelle autorité, les bindings déjà dispersés : Step/GW, famille, macro, blueprint, graphe, classification, integration slot, fichiers/types/fonctions/tests existants, autorités, I/O, préconditions/invariants, actions, dépendances, RED/GREEN/régression, evidence/attestation, findings/décisions, collision domains, DoD, build order et runtime order.
- Ordre prévu : `GWC-PRE-B-01` synthétise le backlog complet à partir de #1/#2 + 18 blueprints + 73 contrats + findings + decisions + code existant ; `B-02` lie précisément les work items aux integration slots/dépendances/tests/preuves ; `B-03` audite trous, doublons, orphelins, conflits d'ownership et bindings manquants.
- Règle existing-first maintenue : `REUSE -> WRAP -> GENERALIZE -> EXTEND -> NEW`.
- Cet intake n'exécute pas B-01 : `candidateWorkDispatched=false`, `RUNTIME_TASKS_CREATED=0`.

## 2026-09-19 — GWC-PRE-C1 DONE / reprise automatique vers C2

- Head GREEN validé : `074f2bd21eef6e23811512453d34670bfecc7485`.
- `GWC-PRE-C1 / AF-19` est fermé sur la branche candidate par extension du gate existant.
- RED : `757ee2a525741eef5cbb36796fc69c62c85a47b2`, MCP CI #1110, échec attendu dans les tests de sûreté.
- GREEN : workflow `a92f8d4dfe2cbf7eeab3603a06e26009cda0243e`, final head `074f2bd21eef6e23811512453d34670bfecc7485`, MCP CI #1112 SUCCESS complet.
- `OD-07` n'est plus un blocker humain : résolue automatiquement par existing-first vers l'option B, sans nouvelle autorité.
- Invariants préservés : OIDC exact-SHA, aucune activation live, aucune mutation main/S1/prod, aucun runtime Task/lock/session.
- `GWC-PRE-C2` devient `READY`.
- `NEXT_ACTION` : réobserver HEAD exact, claim branch-local C2, implémenter AF-22/AF-30 exact-head review evidence + stale-head invalidation en RED -> GREEN -> régression, puis continuer automatiquement.


## 2026-09-19 — Intake #004 minute-liveness — clôture contrôlée

- Branche : `claude/ecstatic-edison-v1dyt1`.
- Head réobservé avant mutation : `4f88e8453523bd62f04989bc7d76b1aa3ad3cf65`.
- Autorisation humaine durable : PR #95 commentaire `5739730790`.
- Deux claims `ACTIVE` ont été reconstitués :
  - `candidate-minute-liveness-20260919T042806Z` / `GWC-PRE-E-GWC-4` : heartbeat #14 à `2026-09-19T04:49:36Z`, âge 3290 s à l'observation => `STALE`. Le claim est libéré et la candidate session clôturée uniquement sous l'autorisation humaine explicite ; aucune propriété n'est transférée automatiquement.
  - `candidate-7afc131430c64c6fe34bcfea` / `GWC-PRE-E-GWC-6` : aucun heartbeat minute utilisable => `UNKNOWN/MISSING_HEARTBEAT`. Claim, session et collision domains conservés `ACTIVE` sans mutation.
- CI #1252 au head `4f88e8453523bd62f04989bc7d76b1aa3ad3cf65` :
  - 6/6 tests spécifiques minute-heartbeat : PASS ;
  - 7 échecs globaux : exclusivement tests RED de `GWC-6`.
- Verdict Intake #004 : `PASS_WITH_EVIDENCE_SCOPE_GREEN_EXTERNAL_GWC6_RED`.
- Aucun fichier source/test de GWC-6 modifié par cette clôture.
- Aucun merge main, S1, runtime, lock, Governed Task ou déploiement.
- NEXT_ACTION : réobserver la session/claim/heartbeat GWC-6 avant toute écriture GWC-6 ; heartbeat absent = liveness UNKNOWN, jamais permission de voler/libérer le claim.

- Checkpoint self-correction : CI #1253 a correctement rejeté le premier bundle de clôture pour `sha256` source divergent ; cause = ordre de clés JSON différent entre le calcul préparatoire et le contenu réellement sérialisé. Empreinte recalculée sur le contenu Git exact et corrigée sans toucher à GWC-6.

## 2026-09-19 — GWC-6 Server Resolver C3 — GREEN fonctionnel, checkpoint en validation

- Work item : `GWC-PRE-E-GWC-6`; claim existant `candidate-7afc131430c64c6fe34bcfea` repris sans transfert d'ownership après réobservation du HEAD et de la fermeture d'Intake #004.
- RED initial : `7d7f7d2acc2d79b0b0a8bd268b7d8e6eb4a972d6`, MCP CI #1243.
- Correction 1 : `d616849f` retire un faux couplage entre les digests du ProjectResolution et ceux de la preuve serveur ; CI #1255 fait passer 6/7 des RED restants.
- Correction 2 : `616fd993` rend l'ordre des alias bruts déterministe et indépendant de la locale ; CI #1256 rend la suite fonctionnelle GWC-6 entièrement verte, avec seulement un gate whitespace externe.
- Normalisation EOF sans changement fonctionnel : `28d0c1e3` et `087b0a23`.
- GREEN final exact-head : MCP CI #1258 SUCCESS sur `087b0a23230c83b6cb1c9069947f48a5d8cc0357` — typecheck, build, docs, governance, GWC verifier, secrets, read-only safety et whitespace tous verts.
- OD-03 : l'identité serveur canonique provient exclusivement de l'ensemble borné `canonicalServerIds`; les variantes de casse peuvent s'y normaliser, l'ID brut reste preuve, alias inconnu => `UNVERIFIED`, le hint ne peut que désambiguïser un serveur déjà lié au projet, les chemins ne deviennent jamais identité et l'environnement reste préservé.
- Frontière d'autorité : resolver `READ_ONLY`; aucune mutation GitRegistry, SSH, main, S1, production, Task/lock runtime ou autorisation implicite.
- Bundle canonique : `docs/gwc/canonical-memory/pr95-e-gwc6-server-resolver-complete`.
- Le claim GWC-6 reste `ACTIVE` jusqu'au SUCCESS de la CI du checkpoint ; ensuite seulement : release et dispatch `GWC-PRE-E-GWC-7`.

## 2026-09-19 — GWC-7 Runtime Resolver — recovery et GREEN final

- GWC-7 a été repris après heartbeat STALE uniquement après autorisation humaine explicite (PR #95 comment 5739928009) et réobservation du HEAD/claim/RED.
- Ancienne session candidate-7afc131430c64c6fe34bcfea fermée ; claim GWC-7 libéré explicitement ; replacement candidate-52e3b52226bf3462e7b112de en reprend exactement le collision domain.
- RED de référence : CI #1270 @ 2855d0e0a4033feb3670b3d3c71315b2ac83c7e6, échec attendu car runtime.ts absent.
- RuntimeBinding ajouté en lecture seule : NO_RUNTIME, CHECKOUT_ONLY, DOCKER, DOCKER_COMPOSE, SYSTEMD, PROCESS_MANAGER, PASSENGER ; cardinalité NO/SINGLE/MULTI_RUNTIME.
- Vérité runtime = observation serveur ; Live State = projection réconciliée ; déclaration registry = cross-check non overriding ; missing/stale => UNVERIFIED.
- Premier GREEN complet : CI #1273 @ dffc5c3a73814c97b2a3728826fd2719bddf34dc.
- Self-review : couverture explicite DOCKER/SYSTEMD ajoutée sans élargir le comportement.
- FINAL GREEN : CI #1274 @ 9a25bf544769e448e15c17b9006720212b5b888d.
- Aucun restart, SSH/runtime mutation, Task runtime, lock runtime, main/S1/production/deploy.
- Checkpoint canonique GWC-7 en validation ; claim conservé jusqu'à CI exact-head SUCCESS.

## 2026-09-19 — GWC-8 Domain Resolver C5 — GREEN final, checkpoint en validation

- Récupération gouvernée : le claim `candidate-52e3b52226bf3462e7b112de` était stale mais non libéré automatiquement. Après réobservation du HEAD `4d887146...` et autorisation humaine explicite (PR #95 comment 5740053066), il a été libéré et transféré uniquement pour GWC-8 à `candidate-gwc8-recovery-4d887146-20260919`.
- La projection de récupération a été validée par MCP CI #1278 SUCCESS sur `755a75bcdc80bc7f74554d25885a7f84684ab7cc`.
- RED : MCP CI #1282 FAILURE attendu sur `54a108d591801f9895309476c81cf350883ee122`, 10 tests GWC-8 échouant uniquement par absence du module Domain Resolver.
- Premier GREEN : MCP CI #1283 SUCCESS sur `197248bd7ebb4d8d3a2a00bc99799c0b72d12f41`.
- Self-review : compatibilité réelle GitRegistry V2 — `componentRole` est optionnel sur des mappings historiques. CI #1284 a prouvé l'incompatibilité de schéma ; CI #1285 a ensuite isolé l'invention incorrecte d'un rôle `OTHER` dupliqué.
- Correction finale : une preuve mapping sans rôle explicite fusionne avec une déclaration projet existante du même domaine, sans créer une nouvelle autorité de rôle.
- GREEN final : MCP CI #1286 SUCCESS sur `d6240484e387770751d9d3db476ac3b9470c74ce` — typecheck, build, docs, governance, GWC verifier, secrets, read-only safety et whitespace tous verts.
- Politique GW-09 : `NONE` seulement si déclarations et observation courante prouvent l'absence de surface ; observation manquante/stale => `UNVERIFIED`; historicalVhosts exclus explicitement ; conflits de rôle => `AMBIGUOUS`; `protectedDomains` reste une safety list et non un registre.
- Frontière : resolver `READ_ONLY`; aucune mutation vhost/SSH, aucun probe déclenché, aucune autorisation implicite, aucune écriture main/S1/production.
- Bundle canonique : `docs/gwc/canonical-memory/pr95-e-gwc8-domain-resolver-complete`, source SHA-256 `d9c420197de25d17198f86687aa56b558755b8996cd7d99b703882602323537c`.
- Le claim GWC-8 reste `ACTIVE` jusqu'au SUCCESS de la CI exacte du checkpoint ; ensuite seulement : release et dispatch GWC-9.

## 2026-09-19 — GWC-9 Governance inheritance / effective capabilities — GREEN final, checkpoint en validation

- RED CI #1298 sur `e1d9caf1ee8704328113524348f273b689b67ecf` : 9 échecs attendus, dont AF-32 (les 3 mutations Task `operational-write` ne traversaient pas le shadow gate) et 8 échecs car le composer GW-10/GW-11 n'existait pas.
- GREEN initial CI #1300 sur `2cfab21e393bf4f070b725aaf9bcf2360f8dc1b4` : composer existant-first + wiring shadow AF-32 intégralement verts.
- Self-review : ajout d'une preuve runtime que `wouldBlock=true` reste non bloquant en mode shadow. CI #1301 a échoué uniquement car le nouveau fixture ne définissait pas les variables d'environnement de test requises ; aucun défaut produit.
- GREEN final CI #1302 sur `ff85ab51ae59df044ad179abe0865374e41f2412` : typecheck, build, docs, gouvernance, GWC verifier, secret scan, read-only safety, cartographie et whitespace tous verts.
- GW-10/GW-11 réutilisent strictement `CapabilityReality`, `GovernanceDecision` et `Scoped Write Gate`; aucun second moteur de gouvernance ni seconde autorité de capacité.
- Sécurité : UNKNOWN ne devient jamais permission ; composition monotoniquement restrictive ; conflit entre snapshot capability et capability utilisée par GovernanceDecision => `CONFLICT`; une attestation client ne peut pas écraser une réalité serveur contradictoire.
- AF-32 fermé en shadow : `mcp_reconcile_agent_intent`, `mcp_claim_next_governed_task`, `mcp_transition_governed_task` traversent désormais le même `decorateScopedWriteServer`.
- Aucun mode enforcing ajouté ; le résultat historique des handlers reste inchangé.
- La classification catalogue reste `operational-write`, donc le digest/cartographie ne change pas ; la régression `functionCartography` est verte.
- Bundle canonique : `docs/gwc/canonical-memory/pr95-e-gwc9-governance-capabilities-complete`, source SHA-256 `1df2c7b9a971b2583d041efeb938d492180e97565844beebe8a26921c7cae843`.
- Claim GWC-9 retenu jusqu'au SUCCESS exact-head du checkpoint.

## 2026-09-19 — GWC-10 Multi-repository TargetScope — GREEN final, checkpoint en validation

- RED CI #1314 sur `5c297b6bf229198296dec51651ca0080af9ab6ef` : 8 échecs GWC-10 attendus ; 2 contrôles de compatibilité historique déjà verts.
- GREEN complet initial CI #1328 sur `d150dc52b49b1cb74ab2063be5445d5e826f1673`.
- Self-review CI #1329 : un seul défaut réel détecté — l'égalité de `TargetScope` dépendait de l'ordre du tableau de composants. Les scénarios tâches disjointes, locks composants disjoints, Receipt multi-SHA et stabilité Live State étaient déjà verts.
- GREEN final CI #1330 sur `67197cd12e13f450734b403c4b85e26dc9760c60` après canonicalisation de l'égalité de scope.
- `TargetScope` et `TargetContext` sont les seuls nouveaux primitives ; GitRegistry V2, Operational Memory et Live State restent les autorités existantes.
- Session / Task / Lock / BootstrapReceipt gagnent un `TargetScope` **optionnel**. L'absence conserve exactement la sémantique historique mono-repository ; elle ne signifie jamais « tous les composants » et aucun backfill n'est effectué.
- Une Task possède le sous-ensemble exact de composants de son `TargetScope` ; `ownerGovernedSessionId` reste l'owner de Task. Deux scopes composants disjoints restent indépendants.
- Les locks composants sont minimaux (`component:<targetId>:<mappingId>`) et n'élargissent jamais automatiquement au projet.
- `TargetContext` conserve les SHAs GitHub/runtime indépendants par composant. Aucun `PROJECT_SHA` n'est synthétisé.
- Un BootstrapReceipt multi-composant conserve le `TargetContext` scoped et met les champs SHA legacy `githubHead` / `runtimeRevision` à `null` au lieu de fabriquer un SHA projet.
- Un composant non résolu reste `UNVERIFIED` localement et ne rend pas ses composants frères faux.
- Bundle canonique : `docs/gwc/canonical-memory/pr95-e-gwc10-multi-repository-target-scope-complete`, source SHA-256 `5461517162540bdcffc070759da63edea4aa35f2b1e24e932d488c5ae9795ebe`.
- Claim GWC-10 retenu jusqu'au SUCCESS exact-head du checkpoint.

## 2026-09-19 — GWC-11 Authority docs / Integration slot / exact GitHub baseline — GREEN final, checkpoint en validation

- La gouvernance documentaire est désormais **project-scoped** tout en conservant exactement la déclaration MCP historique par défaut : mêmes documents canoniques, mêmes clés canonical-state, même CI `docs:check`.
- GW-21 `AUTHORITY_DOCUMENT_READ` réutilise les digests existants d'inventaire documentaire, de déclaration et de cartographie ; aucune copie de contenu documentaire n'est érigée en nouvelle autorité.
- GW-22 `INTEGRATION_SLOT_RESOLUTION` est le seul primitive réellement nouveau : resolver pur sur les inventaires Current State existants (modules / Markdown / tools). Il retourne `NONE` plutôt que d'inventer un owner.
- GW-23 `EXACT_GITHUB_BASELINE` réutilise le `GithubOperationalContext` existant et lie la baseline au SHA exact de la branche observé **après** le début de l'étape.
- Les preuves stale/unavailable échouent fermées : GW-22 ne résout aucun slot depuis un inventaire stale ; GW-23 refuse une baseline replayée d'une étape précédente, une sous-preuve GitHub stale/unavailable ou un head contradictoire.
- Aucun nouveau store, observateur GitHub, inventaire documentaire, cartographie, droit ou mutation.
- RED documentaire CI #1343 sur `faded07fa88873093afe1ea6bca0ab2607a964ef`.
- RED runtime CI #1344 sur `34fb4cf3959a3d7f101a984b4fd9e6476ead242f` : governance tests verts et exactement 7 tests GW-21/22/23 rouges car module absent.
- Premier GREEN CI #1345 sur `0cdc2e01436351f41b144a7a45f5b7b15590ae9d`.
- Self-review CI #1346 sur `ac9aad1f3e73fb60e8a102ff46d86fecb29a09d4` : deux vrais fail-open de fraîcheur détectés puis corrigés.
- GREEN final CI #1348 sur `2a82e278319dd750db2a6d870fc029fe296a66a6`.
- Bundle canonique : `docs/gwc/canonical-memory/pr95-e-gwc11-authority-baseline-complete`, source SHA-256 `2dacb7e9fc2fe2dd80280e5730e80463803c1ce35c8d801c63e7eddc43d5c627`.
- Claim GWC-11 retenu jusqu'au SUCCESS exact-head du checkpoint.

## 2026-09-19 — GWC-16 Documentation and closure — GREEN final, checkpoint en préparation

- Work item : `GWC-PRE-E-GWC-16`; contrats `GW-58..GW-72`; claim candidate `candidate-gwc8-recovery-4d887146-20260919` conservé ACTIVE jusqu'au SUCCESS du checkpoint exact-head.
- RED initial : MCP CI #1433 sur `c504f22277fa3b5b8dd5fa8ae9a8f79f86f1e906` — 588 tests, 573 PASS, exactement 15 échecs attendus `ERR_MODULE_NOT_FOUND` pour le module terminal absent.
- Premier GREEN : MCP CI #1435 sur `476f676817500f7c7d520933d32cd9022e03c3fb` — 588/588 PASS.
- Self-review RED : MCP CI #1437 sur `f8ab3ce16132a74248516d805b5cadd233d08af0` — 589 tests, 582 PASS, exactement 7 échecs sur GW-59/60/61/63/68/69. Deux écarts réels ont été prouvés : payloads EffectPlan GitHub non encore conformes aux schémas exacts des outils existants, et matrice de preuve terminale GW-68 incomplète.
- Correction existing-first : les plans GitHub utilisent désormais les schémas réels `github_create_branch`, `github_create_commit`, `github_create_pull_request`, `github_merge_pull_request`; GW-60 réutilise le commit multi-fichiers existant au lieu d'inventer une mutation documentaire parallèle.
- Hard gate GW-68 : `NO_FALSE_DONE` exige une cohérence unique entre Task VERIFYING, owner session, Bootstrap Receipt/stateVersion, CI exacte, déploiement exact, review, locks, Live State courant, documentation alignée et SHA/runtime final. Un conflit de session, SHA, CI/deploy, review ou lock étranger bloque la terminalité.
- GW-69 ne planifie `DONE` qu'à partir d'une preuve GW-68 liée au même task/session/receipt/state/head/runtime ; son digest de preuve est conservé dans le résultat du planner, tandis que le payload envoyé à `mcp_transition_governed_task` reste strictement compatible avec l'outil existant.
- Ordre de fermeture préservé : VERIFYING → terminal verification → DONE → checkpoint → release locks → close session → queue reconcile. Les locks sont libérables indépendamment du succès métier dès lors que le checkpoint terminal existe.
- CI #1439 sur `77fcd4e85317939b7a24afad2d29630e2504eed5` : 588/589 PASS ; seul le fixture stale GW-63 omettait le nouveau `mergeMethod`, sans défaut produit. Fixture corrigé sans relâcher l'implémentation.
- GREEN final : MCP CI #1440 SUCCESS sur `b8a86c48eb24902f998d4533e6bbeac5144102c6` — 589/589 PASS, 0 skipped, discoveredTests=75, runnerTests=74, dedicatedTests=1 ; typecheck/build/docs/governance/GWC/secrets/read-only/whitespace verts.
- Frontière : aucun merge main, aucune mutation S1/production, aucun déploiement, aucune Task/lock/session runtime exécutée par le PRECODE ; `src/governedWorkflow/terminal/index.ts` reste une couche pure d'évaluation/EffectPlan et ne crée aucune seconde autorité.
- NEXT_ACTION : matérialiser le checkpoint canonique GWC-16, valider sa CI sur le HEAD exact, puis seulement libérer le claim et dispatcher `GWC-PRE-E-GWC-17`.

## 2026-09-19 — GWC-17 Universal Acceptance — GREEN final, checkpoint en préparation

- Work item : `GWC-PRE-E-GWC-17`; contrat `GW-73 UNIVERSAL_ACCEPTANCE`, explicitement hors du graphe runtime nominal. Le claim PRECODE reste ACTIVE jusqu'au SUCCESS du checkpoint exact-head.
- Périmètre volontairement **tests-only** : `tests/governedWorkflowUniversalAcceptance/`; aucun fichier `src/` n'a été modifié par GWC-17 et le harnais n'est importé par aucun code runtime.
- RED initial : MCP CI #1451 sur `0b55d140a6b32be82d81192d2df12c3cabd8a893` — 597 tests, 589 historiques PASS, exactement 8 échecs attendus par absence du harnais.
- Premier GREEN : MCP CI #1454 sur `cf9f62f4b36ccf8eac6f477becb7c45505053174` — 597/597 PASS.
- Self-review RED : MCP CI #1456 sur `da1ea9fb30d056bf21761dcfe3fa818de9c2c70e` — 598 tests, 595 PASS, exactement 3 échecs attendus : binding du gate GW-68 au Contract Registry canonique, contrôle négatif du détecteur anti-hardcode et attribution des contrats défaillants.
- GREEN final : MCP CI #1458 SUCCESS sur `9b32bba86e830845ea63d90f37bf304d800b8f12` — 598/598 PASS, 0 skipped, discoveredTests=76, runnerTests=75, dedicatedTests=1.
- Scénario MCP historique : l'absence de TargetScope conserve strictement `LEGACY_SINGLE_REPOSITORY / Patricked-code/MCP`; aucun branchement MCP spécifique n'existe dans les chemins gouvernés.
- Scénario réel Stablecoin : fixture sourcée depuis PR #86, projet `CS-STABLECOIN-001`, frontend `Patricked-code/Stablecoin`, S2, runtime PASSENGER, domaine/public API déclarés, backend conservé `LIVE_DISCOVERY_REQUIRED` sans repository inventé.
- Scénario multi-composants synthétique : SHAs GitHub/runtime indépendants, aucun `PROJECT_SHA`, locks composants distincts et isolation locale d'un composant UNVERIFIED.
- Recovery Intake #003 : stale/missing heartbeat ne transfère ni ownership ni autorisation ; existing claim repris en CONTINUE ; plan runner déterministe, acknowledgement obligatoire, stale envelope refusée, intake dédupliqué, recovery anchor `REOBSERVE_THEN_DECIDE`, déploiement sans attestation bloqué par GW-68, aucun transcript brut/secret persisté.
- Anti-hardcode : scan des chemins gouvernés sans littéraux cible MCP/Stablecoin/Chainsolutions/S1/S2 et contrôle négatif injectant volontairement des littéraux interdits pour prouver que le détecteur échoue bien.
- Fail-closed : un scénario forcé en échec rend le rapport GW-73 `FAILED` et expose l'ensemble exact des `failedContracts`; aucun scénario n'est silencieusement SKIPPED.
- Frontière : aucune mutation main/S1/production, aucun déploiement, aucune Task/Session/Lock runtime et aucune nouvelle autorité.
- NEXT_ACTION : matérialiser le checkpoint canonique GWC-17, valider sa CI exact-head, libérer GWC-17 seulement après SUCCESS puis lire les autorités Phase F / final candidate gate avant toute intégration.


## 2026-09-20 — Phase F-06 Integration Package Audit — paquet matérialisé, validation exact-head requise

- `GWC-PRE-F-05` est clôturé par MCP CI #1484 SUCCESS sur `0fd7d9cc1758ae5a2b4e19697af76189c977053a` : 76 fichiers de tests découverts, 601/601 tests runner PASS, 13/13 governance PASS, zéro test historique supprimé, typecheck/build/docs/GWC/secrets/whitespace verts.
- `GWC-PRE-F-06` est le dernier work item du gate candidat ; claim branch-local `candidate-gwc8-recovery-4d887146-20260919`, sans Task/Session/Lock runtime.
- Audit : `DEPLOYMENT_PRODUCTION.md` possédait déjà la chaîne exact-SHA et le rollback runtime ; `PRECODE_ACTION_TASK_FLOW.txt` possédait déjà INTEGRATE-01..07 ; `MIGRATION.md` ne reliait pas encore de bout en bout delta main, drift, rollback, attestations live et DoD post-intégration.
- Correction existing-first : enrichissement de `MIGRATION.md` et liaison depuis `DEPLOYMENT_PRODUCTION.md`, sans nouveau moteur, outil, store ni workflow.
- `CANDIDATE_HEAD` certifie la PR avant fusion ; `MERGE_SHA` est la réalité GitHub après fusion ; `DEPLOY_SHA` doit être exactement `MERGE_SHA`. Aucune égalité HEAD candidat/merge SHA n’est supposée.
- Si `main` ou la candidate évolue, réconcilier sur la branche et rejouer les preuves affectées ; conflit/UNKNOWN/stale/ownership concurrent échoue fermé.
- Rollback : avant merge aucune mutation prod ; après merge Git est revert/fix-forward via PR, jamais réécrit ; échec runtime = rollback d’image existant puis réconciliation GitHub/runtime.
- Frontière : aucun merge `main`, aucune mutation S1/production et aucun déploiement avant attestation finale F-06.
- Preuve SHA sans auto-référence : `PACKAGE_HEAD_F06` est le head du paquet validé ; le futur `CANDIDATE_HEAD` est le HEAD de PR réobservé après le commit de clôture F-06 et doit lui-même avoir une CI exact-head verte. Le commit de clôture ne tente pas d’encoder son propre SHA.
- NEXT_ACTION : valider la CI exacte du paquet F-06 ; si verte, enregistrer la preuve finale, libérer le claim et émettre seulement alors `FINAL_PRECODE_VERSION_ACCEPTED / EVOLVED_CANDIDATE_READY_FOR_INTEGRATION`.


## 2026-09-20 — PR #95 INTEGRATE-04 — findings Codex P1/P2 corrigés en TDD

- Le passage de la PR #95 en `Ready for review` a déclenché une review Codex sur le HEAD `938a7f01b4404c7980711b372746d08c3861f6f7`.
- P1 confirmé : `src/deploy/s1Deploy.ts` générait un worker Bash où `write_attestation()` n’était pas fermé avant `http_code()`. Conséquence : `bash -n` échouait et un déploiement pouvait rester en polling jusqu’au timeout.
- P2 confirmé : `src/tools/githubLifecycle.ts` forçait `mode: 100644` lors d’un remplacement de fichier Git, pouvant retirer `100755` à un exécutable ou casser la sémantique d’un symlink `120000`.
- TDD RED : MCP CI #1497 sur `849e73eba7744413925e9ed79461e7b4fe08999e` — 604 tests, 601 PASS, exactement 3 échecs attendus : syntaxe du worker, préservation `100755/120000`, refus d’un base tree tronqué.
- GREEN source : MCP CI #1499 SUCCESS sur `a8a32547c05a25da900dc2417f37b6ef3da4f8a8` — 604/604 PASS, 0 skipped ; typecheck, build, docs, gouvernance, GWC, secrets et whitespace verts.
- Correctif P1 : fermeture explicite de `write_attestation()`; le worker généré est désormais validé par `bash -n`.
- Correctif P2 : lecture du base tree Git, conservation des modes blob remplaçables `100644`, `100755`, `120000`, défaut `100644` uniquement pour un nouveau chemin et échec fermé `GITHUB_BASE_TREE_TRUNCATED` si GitHub signale un tree tronqué.
- Les chemins existants non remplaçables comme blob échouent fermé via `GITHUB_EXISTING_PATH_NOT_REPLACEABLE_BLOB`.
- Gouvernance : `TASK-20260920-001` reste bloquée jusqu’au HEAD documentaire final vert et à la résolution explicite des deux review threads. Aucun merge `main`, aucune mutation S1/runtime et aucun déploiement n’ont été effectués.
- NEXT_ACTION : valider le HEAD final après traçabilité documentaire, répondre/résoudre les deux threads P1/P2, réobserver `main` + ruleset + check `validate`, puis seulement réouvrir l’admission de merge.

## POINT DE REPRISE HISTORIQUE — 2026-11-24T07:27:17.502Z

**Navigation active du dépôt MCP — 24 novembre 2026.** Cette section est le point de reprise documentaire explicite ; les entrées datées précédentes restent des preuves historiques. Rechercher cette section par son titre, et non le premier SHA ou le premier NEXT_ACTION trouvé dans le journal. Elle ne se substitue ni aux continuités locales, ni à l'autorité Live State, ni à la file de tâches gouvernées.

- **Projet** : `WT-PROJECT-MCP-001`.
- **Mission en cours de cette intervention** : `WT-MCP-REGISTRY-RESOLUTION-20261121-01`, sous-chantier `WT-MCP-GLOBAL-RECONCILIATION-20261121-01` ; [issue #441 et checkpoints](https://github.com/Patricked-code/MCP/issues/441). Ce point ne remplace pas les autres chantiers actifs.
- **Dernière preuve de stabilité avant le lot #464** : Live State v1514 à 2026-11-24T04:12:47.670Z, GitHub/S1/runtime au SHA `5702694f1ebee3162fc5898772301f2104d8bc1f`, healthy, FULLY_ALIGNED. Preuve historique, à réobserver.
- **Évolution intégrée** : [PR #464](https://github.com/Patricked-code/MCP/pull/464), CI exacte [45323994952](https://github.com/Patricked-code/MCP/actions/runs/45323994952) SUCCESS, fusion `3f4bbd7acd841f0f59816de621b12d6f1e726806`. À 2026-11-24T04:15:30.677Z, GitHub avait avancé, S1/runtime étaient encore sur l'ancien SHA ; [Governed Deploy #45324905246](https://github.com/Patricked-code/MCP/actions/runs/45324905246) en cours à cette observation. Ne pas déclarer ce déploiement réussi sans nouvelle preuve.
- **Dernière observation opérationnelle attestée** : Live State v1522, 2026-11-24T07:27:17.502Z, GitHub main/S1/origin/runtime `b3f11c0ba4bb3ba01a927413b12f1c361741abe0`, healthy, FULLY_ALIGNED, aucune contradiction. [PR #466](https://github.com/Patricked-code/MCP/pull/466) fusionnée ; la [comparaison](https://github.com/Patricked-code/MCP/compare/3f4bbd7acd841f0f59816de621b12d6f1e726806...b3f11c0ba4bb3ba01a927413b12f1c361741abe0) confirme que seul PRODUCTION_STATE.json a changé. Ceci ne certifie pas la couverture documentaire exhaustive.
- **Candidat SUIVI / Loopback** : [PR #465](https://github.com/Patricked-code/MCP/pull/465), tests additionnels et correction du lecteur de checkpoints Markdown (commits `1a028f02ab88ea7f8fa13d8b01b7bd17f38e9d98` et `66f2aa302240c81b8d2a28bc34d01f488ce769ed`). CI du nouvel ensemble et intégration non encore attestées à ce checkpoint.
- **Travaux ouverts** : réconciliation #462 et validation native G1 ; équivalences documentaires et raccordement des admissions ; propagation effective, autorités Operational Memory/CUG/GWC/UAC/Program Backlog et garde terminale. Certification exhaustive non acquise.
- **NEXT_ACTION** : réobserver GitHub/S1/runtime, vérifier CI et revue du HEAD exact de #465, absence de collision, puis promotion gouvernée et rapport documentaire post-deploy ; réconcilier #462 ensuite, résoudre les obligations résiduelles par niveau et raccorder l'écriture Loopback aux événements autorisés. Ne pas répéter les travaux attestés ni confondre lecture structurelle et certification sémantique.
- **Relecture** : [Loop Engineering](LOOP_ENGINEERING.md), [source fondatrice](memory/LOOP_ENGINEERING_INSTRUCTIONS_DOCX_EXTRACT_20260702.md), [Loopback historique](memory/LOOPBACK_WEALTHTECH_CURRENT.md), [suivi mémoire](memory/SUIVI_MEMORY.md), [continuité de la mission](docs/projects/WT-PROJECT-MCP-001/chantiers/WT-MCP-REGISTRY-RESOLUTION-20261121-01/WT-MCP-REGISTRY-RESOLUTION-20261121-01__CONTINUITY.md) et [plan de réalisation](docs/projects/WT-PROJECT-MCP-001/chantiers/WT-MCP-REGISTRY-RESOLUTION-20261121-01/WT-MCP-REGISTRY-RESOLUTION-20261121-01__IMPLEMENTATION_PLAN.md).

```loopback-checkpoint
{
  "schemaVersion": 1,
  "scope": "REPOSITORY_NAVIGATION",
  "observedAt": "2026-11-24T07:27:17.502Z",
  "observedMainSha": "b3f11c0ba4bb3ba01a927413b12f1c361741abe0",
  "continuityId": "WT-MCP-GLOBAL-RECONCILIATION-20261121-01",
  "proofIssue": 441,
  "observationStatus": "REOBSERVE_REQUIRED",
  "nextAction": "REOBSERVE_GITHUB_S1_RUNTIME_AND_CONTINUITY"
}
```

La projection structurée ci-dessus sert à localiser le prochain point de lecture. Elle ne constitue pas une preuve de fraîcheur, une admission, une attribution de tâche, une autorisation d'exécution ou une attestation de clôture. Les mises à jour ultérieures doivent préserver les checkpoints antérieurs en les reliant à la continuité propriétaire et ne remplacer que le point courant après vérification des preuves et des collisions.

## POINT DE REPRISE COURANT

**Navigation automatique proposée — observation de déploiement exacte.**
Le checkpoint précédent et son contenu sont conservés comme historique. Cette observation ne remplace ni les autorités opérationnelles ni les continuités locales.

- Continuité de navigation conservée : WT-MCP-GLOBAL-RECONCILIATION-20261121-01.
- Issue de preuve existante : #441.
- SHA observé : 27b4e9575b2ba2c8002ac82ab7a9681d404b71f8 ; Live State v1557 ; observation 2026-11-24T10:26:27.230Z.
- Governed Deploy : run 45373939000 ; job mcp-s1-45373939000-27b4e9575b2b ; six comparaisons d’autorités concordantes ; G1 ALIGNED.
- Empreinte de l’observation runtime : e2e903caa2edbeb892fb8d1da17ff539367e862cd11dd2ac115bf1180823f1f7.
- Verdict documentaire au moment de l’observation : DOCUMENTARY_CLOSURE_PENDING. **La certification exhaustive n’est pas acquise.**
- Obligations ouvertes : SEMANTIC_AND_RUNTIME_REGISTRY_COVERAGE_UNVERIFIED.
- NEXT_ACTION : REOBSERVE_GITHUB_S1_RUNTIME_AND_CONTINUITY ; lire les preuves de l’issue existante et le plan commun, ne pas inférer de mandat ou de Task runtime.

```loopback-checkpoint
{
  "schemaVersion": 1,
  "scope": "REPOSITORY_NAVIGATION",
  "observedAt": "2026-11-24T10:26:27.230Z",
  "observedMainSha": "27b4e9575b2ba2c8002ac82ab7a9681d404b71f8",
  "continuityId": "WT-MCP-GLOBAL-RECONCILIATION-20261121-01",
  "proofIssue": 441,
  "observationStatus": "REOBSERVE_REQUIRED",
  "nextAction": "REOBSERVE_GITHUB_S1_RUNTIME_AND_CONTINUITY"
}
```

Le prochain agent revalide les preuves et les propriétaires avant toute intervention. Cette section ne déclare aucun travail DONE.
