# CHANGELOG.md

## 2027-01-02 — AILM-01 : journaux hors conteneurs (#492, candidat non déployé)

- `mcp_infrastructure_lifecycle` : chaque hôte reçoit `hostLogs`, la place occupée par les journaux du système, de Plesk, des sites, de PM2 et de MySQL. Lecture seule, champ additif.

## 2027-01-02 — AILM-01 : fichiers supprimés encore ouverts (#492, déployé par #745)

- `mcp_infrastructure_lifecycle` : chaque hôte reçoit `deletedFiles`, la place que gardent sur le disque les fichiers supprimés mais encore ouverts, par processus. Lecture seule, champ additif.

## 2027-01-02 — AILM-01 : reçus laissés par les sauvegardes automatiques de S2 (#492, déployé par #738)

- `mcp_infrastructure_lifecycle` : chaque sauvegarde automatique de S2 reçoit `copyReceipts`, le nombre et la date des reçus écrits par son script. Lecture seule, champ additif ; ne prouve ni la copie ni sa restauration.

## 2027-01-02 — AILM-01 : journaux des conteneurs (#492, déployé par #735)

- `mcp_infrastructure_lifecycle` : chaque hôte reçoit `containerLogs`, la place occupée par les journaux Docker et ceux qui n'ont aucune limite. Lecture seule, champ additif.

## 2027-01-02 — AILM-01 : lien entre les données et leurs sauvegardes (#492, déployé par #733)

- `mcp_infrastructure_lifecycle` : chaque hôte reçoit `backupCoverage`, qui relie volumes et bases au script ou à la programmation qui les nomme, `UNKNOWN` par défaut. Lecture seule, champ additif ; ne prouve aucune copie.

## 2027-01-02 — Governed Deploy : le robot G1 ferme enfin ses corrections périmées (#492, déployé par #730)

- `closeStaleG1Corrections` : cherchait par préfixe de branche, que GitHub n'accepte pas, et ne trouvait jamais rien. Liste désormais les PR ouvertes et ne ferme que celles du robot, de ce dépôt, pour un SHA dépassé.

## 2027-01-02 — AILM-01 : résultat du dernier passage des sauvegardes automatiques de S2 (#492, déployé par #729)

- `mcp_infrastructure_lifecycle` : chaque minuteur de sauvegarde reçoit `lastRun` (issue, code de sortie, date de fin), ou `null` si la lecture échoue. Lecture seule, champ additif.

## 2027-01-02 — AILM-01 : archives de sauvegarde par mois (#492, déployé par #728)

- `mcp_infrastructure_lifecycle` : `backupStore` ajoute `candidateArchivesByMonth`, le nombre de fichiers, de jours et la taille des archives par mois UTC. Champ additif ; les autres valeurs ne changent pas.

## 2027-01-01 — AILM-01 : bases de données et volumes par projet (#492, déployé par #727)

- `mcp_infrastructure_lifecycle` : chaque hôte reçoit `dataStores`, les volumes Docker avec leur projet et leur moteur de base, et le nombre de bases Plesk par moteur. Lecture seule, champ additif. Les noms de volumes et de projets Docker sont rendus tels quels aux clients authentifiés ; les bases Plesk sont seulement comptées.

## 2027-01-01 — AILM-01 : programmation des sauvegardes Plesk (#492, déployé par #709)

- `mcp_infrastructure_lifecycle` : chaque hôte reçoit `backupSchedule`, la programmation Plesk regroupée par niveau, destination, période et limite de sauvegardes complètes. Lecture seule, champ additif, aucun nom de site.
- AILM déclare ses équivalences documentaires dans son `SOURCE_OF_TRUTH`.

## 2027-01-01 — AILM-01 : jours couverts par les sauvegardes (#492, déployé par #702)

- `mcp_infrastructure_lifecycle` : `backupStore` ajoute `distinctDays` par catégorie, le nombre de jours UTC où au moins un fichier a été modifié. Champ additif ; les autres valeurs ne changent pas.

## 2027-01-01 — OSINT : sous-chantier URHKD et contrôle du dictionnaire (#529)

- Ajoute le dossier documentaire du sous-chantier `WT-MCP-URHKD-20261231-01`.
- Publication de la connaissance : `source_commit` et `branch_after` deviennent facultatifs pour les checkpoints, car ceux du journal ne déclarent aucun commit.
- `scripts/osint-dictionary-audit.mjs` : le contre-exemple d'orphelin reste valable sur un échantillon. Les tests de publication passent cet audit.
- `scripts/knowledge-projection.mjs` : l'écriture finale est isolée dans `commitProjection`, sans changement de comportement, pour tester une panne à chaque étape.
- `linkDiscovery` inscrit dans le registre la découverte du 31 décembre : une observation et un changement, retirés si leur checkpoint manque.
- `linkOwnerDecisions` inscrit douze décisions et trois instructions publiées dans #529 du 19 au 31 décembre, retirées si le commentaire d'origine manque.
- Lecteur de connaissance : `sourceAuthorityStatus` signale les autorités citées qui ont changé depuis leur citation.
- Maillage de connaissance : relation `sert_objectif` entre une décision et ses objectifs. La carte historique ne change pas.
- `linkLaterControls` ajoute au registre trois risques et trois validations, et marque deux risques réglés en gardant leur ancien statut.
- `linkDecisionDates` date neuf des premières décisions d'après leur commentaire source. Méthodes (§27) : 19 cases inconnues renseignées, 5 restent inconnues.
- `linkIncidents` projette dans le maillage les incidents tenus dans `__MEMORY.md`, reliés aux PR qui les corrigent. INC-017 ajouté.
- 02/01/2027 : six propositions (`PROP`) et 36 familles de mémoire (`MEM`) identifiées dans `__DECISIONS.md`. Deux décisions et une instruction ajoutées au registre.
- 02/01/2027 : maillage OSINT complété par les fusions, les publications, les revues et les blocages, à partir de GitHub et du registre des incidents.
- 02/01/2027 : test du registre corrigé après la publication des revues, INC-018 ajouté.
- 02/01/2027 : la publication OSINT relit sa branche plusieurs fois avant de signaler un échec, INC-019 ajouté. INC-017 rectifié.
- 02/01/2027 : les PR qui touchent le publieur OSINT jouent leurs tests sur une publication simulée avant la fusion.
- 02/01/2027 : le maillage OSINT relie chaque incident à sa correction et le chantier à son action suivante.
- 02/01/2027 : les huit phases d’architecture du framework OSINT sont reliées dans le maillage.
- 02/01/2027 : chaque checkpoint OSINT est relié à la session IA qu’il déclare.
- 02/01/2027 : les messages du journal OSINT sont reliés à ceux qu’ils disent compléter.

## 2026-12-31 — AILM-05 : arguments typés et relecture du catalogue de scripts (#492, déployé le 01/01/2027 par #683)

- Ajoute `bindScriptArguments` : refuse une valeur absente, non déclarée ou du mauvais type, sans la répéter dans le motif. L'entrée est lue dans le catalogue revalidé.
- `validateCatalog` refuse un chemin sortant de `scripts/`, un argument en double et deux entrées pour la même révision d'un script.

## 2026-12-31 — AILM-01 : inventaire des sauvegardes Plesk (#492, déployé le 31/12 par #669)

- `mcp_infrastructure_lifecycle` : ajoute `backupStore` par hôte. Il compte les fichiers du dossier de sauvegarde configuré dans Plesk, par catégorie, avec taille logique et dates de modification, archives `.tzst` comprises. Aucun nom de fichier ou de site n'est renvoyé.

## 2026-12-31 — AILM-01 : identité des images et espace libre au déploiement (#492, déployé le 31/12 par #663)

- Governed Deploy : l'attestation S1 ajoute `previous_image_id`, `runtime_image_id` et `available_bytes_before_build`.
- Governed Deploy : un retour arrière n'est déclaré réussi que si l'image précédente tourne réellement.
- Governed Deploy : nouvelle phase `capacity`. Sous 2 Gio ou 50 000 inodes libres (dossier réel de Docker, dépôt, déploiements), ou sans mesure lisible, le déploiement s'arrête avant d'avancer le dépôt, de construire ou de redémarrer.

## 2026-12-30 — AILM-01 : inventaire et stockage Docker (#492, déployé le 31/12 par #657)

- `mcp_infrastructure_lifecycle` : ajoute `dockerStorage` par hôte (`docker system df`) ainsi que `digestOnlyReferences` et `governedDeploy` dans `dockerReferences`.
- Corrige l'inventaire Docker : les images téléchargées par empreinte sont acceptées, la limite passe de 100 à 200 ko. Le motif `INVENTORY_UNVERIFIED` est conservé ; un champ facultatif `detail` donne la cause : `MALFORMED_ROW`, `OUTPUT_TRUNCATED` ou `ROW_LIMIT_EXCEEDED`.
- `Dockerfile` : la révision Git est déclarée après toutes les étapes, pour que les déploiements partagent leurs couches (mesure LAB : 105 Mo avant, 7 Mo après, par déploiement).
- `/mcp` : une session inconnue reçoit `404` au lieu de `400`, pour que le client en ouvre une nouvelle après un redémarrage. Sans identifiant de session, la réponse reste `400`.
- Ajoute le dossier documentaire du sous-chantier `WT-MCP-AILM-20261127-01`.
- AILM-05 : l'empreinte du catalogue de scripts couvre toute l'entrée ; `catalogVerifiedScript` n'inscrit qu'un script dont la révision et la syntaxe sont vérifiées. Module non raccordé au runtime.

## 2026-12-02 — Candidat CAT : huit projections de lecture

Recherche, decouverte GD-U, version, comparaison de contrat/schema, couverture, diagnostic et correspondance release. Aucun nouveau moteur ni changement des droits. Candidat non encore deploye.

## 2026-12-02 — Candidat : trois outils de découverte du catalogue (#504)

- Ajoute `mcp_get_capability_catalogue` (pagination), `mcp_get_capability_contract` (contrat exact) et `mcp_get_tool_schema` (schéma d'entrée et empreinte), en lecture seule, sans inférence d'autorisation. Cartographie standalone candidate : 163 outils, contre 160 sur la base ; tests et documentation mis à jour. Pas de déploiement attesté pour ce lot.


## 2026-12-02 — Index commun des exigences de capacités (programme #235)

- Ajoute [l'index des 1087 identifiants](docs/governance/mcp-capability-requirements-index-20261202.json) issu de la consolidation `MCP-EXT-CATALOGUE-20261202-02` : 967 candidats, 120 noms natifs supplémentaires, 61 groupes. Aucun changement de code, de fonction enregistrée, d'autorité ou de permissions.

## 2026-11-21 — Registres fédérés, continuité et reprise G1/E2 (#430)

- Mission existante `WT-MCP-REGISTRY-RESOLUTION-20261121-01` et sous-chantier `WT-MCP-AUTONOMY-24X7-20261121-01` : [continuité canonique](docs/projects/WT-PROJECT-MCP-001/chantiers/WT-MCP-REGISTRY-RESOLUTION-20261121-01/WT-MCP-REGISTRY-RESOLUTION-20261121-01__CONTINUITY.md), [plan RG-001…RG-056](docs/projects/WT-PROJECT-MCP-001/chantiers/WT-MCP-REGISTRY-RESOLUTION-20261121-01/WT-MCP-REGISTRY-RESOLUTION-20261121-01__IMPLEMENTATION_PLAN.md). Pas de nouvel identifiant Task runtime, pas de nouveau moteur.
- Développement additif sur la même branche de mission : workflow Governed Deploy G1 après attestation OIDC, fenêtre 180 s conservée avec 16 tentatives au lieu de 6 ; `UNVERIFIED` reste bloquant. Tests workflow synchronisés avec le socle fusionné de #439 ; déploiement non présumé avant preuve SHA.
- Rapprochement non forcé de la branche avec `main`, préservation des fichiers de #434/#439 et des documents historiques. La revue et la CI du nouveau HEAD restent les gates de promotion.
- Revue de l'issue E2 #359 et du journal opérationnel existant : migration non activée tant que provenance, intégrité, readback et historique ne sont pas prouvés. Toute suite figure dans [décisions locales](docs/projects/WT-PROJECT-MCP-001/chantiers/WT-MCP-REGISTRY-RESOLUTION-20261121-01/WT-MCP-REGISTRY-RESOLUTION-20261121-01__DECISIONS.md).


## 2026-11-20 — Vérification CUG opérateur d'un dépôt borné (B2)

- Réutilise la vérification de l'installation et le stockage privé du collecteur UAES pour une cible d'opérateur explicitement désignée. Le webhook et le consommateur restent sur UAES. Aucun changement des permissions ni écriture dans GitRegistry.


## 2026-11-20 — Cockpit CUG de preuves GRT et GRGS (#423)

- Ajoute un GET borné à l’admission CUG et un écran de preuves en lecture seule, sans modifier les endpoints de soumission ni le pilote historique. Le lecteur de la capsule est réutilisé. Le contrôle sur dossier OAuth réel reste distinct des fixtures et du déploiement.

## 2026-11-20 — Catalogue des parcours d’admission (#425)

- Raccorde le guide et la console à un catalogue commun. Ajoute les fiches ChatGPT, Claude et Bearer sans modifier les flux OAuth, les routes opérationnelles ni leurs droits.

## 2026-11-16 — Préparation automatique d'une correction G1 documentaire (#406)

- Raccorde l'attestation de déploiement et le Live State à GW‑60/GW‑61 pour proposer une correction bornée de `PRODUCTION_STATE.json` sur GitHub. Le job dédié n'écrit ni dans `main` directement ni sur S1 et ne change pas les permissions du job de déploiement. La mise en service reste à attester. [PR #406](https://github.com/Patricked-code/MCP/pull/406)

## 2026-11-14 — Collecteur pilote d'inventaire CUG (#404)

- Ajoute la commande opérateur `node dist/src/cug/runPilotInventory.js` et le stockage privé d'instantanés dans `/app/data/cug-pilot-inventory`. Identité UAES et couverture CUG vérifiées via GitHub lors de l'exécution, autres apps indiquées non vérifiées. Rapprochement GitRegistry sans écriture ni lancement automatique. Le pilote en production n'est pas encore attesté. [Runbook](docs/governance/cug-webhook-receiver.md).

## 2026-11-14 — Réception webhook CUG (pilote UAES)

- Ajoute une route HTTPS désactivée par défaut, validation HMAC du corps brut et reçus locaux dédupliqués. Aucun appel GitHub, effet GRT, écriture GitRegistry ou lancement de workflow. [Runbook de mise en service](docs/governance/cug-webhook-receiver.md).

## 2026-11-14 — CUG/GRT : questionnaire CASE 1 et reprise (#401)

- Relie le choix du compte, le formulaire et le dossier central GRT. Ajoute une soumission opt-in sur une cible exacte et une lecture de reprise, sans session de code, fusion ni déploiement implicites.

## 2026-11-14 — Admission CUG raccordée au serveur (#401, non déployée)

- Ajoute l’appel MCP et la page dédiée, liés au jeton OAuth exact. La vérification GitHub d’une installation reste en lecture seule. Activation explicite et profil opérateur séparé. [Contrat CUG/GRT](docs/governance/cug-grt-capsule.md).

## 2026-11-14 — Capsule CUG/GRT isolée (#401, non déployée)

- Ajout d’une projection de reprise GRT en lecture seule et de ses tests de non-régression. Autorisation avant lecture, rapprochement du dépôt, du SHA, du handoff et du reçu.
- CI dédiée classée `NOT_PROVISIONING`. Pas de nouvelle route, d’outil MCP enregistré ni de déclenchement de création. [Contrat et limites](docs/governance/cug-grt-capsule.md).

## 2026-11-10 — PR #396 : deuxième durcissement de l'exécuteur S2

- Refus d'un Live State périmé même si l'ancien verdict était `FULLY_ALIGNED`.
- Réservation d'une fenêtre de lease supérieure au timeout de la commande SSH, double réobservation de l'admission et refus sur S2 si le verrou expire avant le déplacement ; garde contre une horloge S2 désynchronisée.
- Contrôle Plesk via entrée fixe et code de sortie capturé, sans risque SIGPIPE `pipefail`.
- Tests de refus et présence des contrôles. Aucun déploiement ou déplacement effectué.


## 2026-11-10 — PR #396 : durcissement du candidat de quarantaine S2

- L'inspection Apache/nginx échoue fermement sur toute erreur de scan, et non seulement en présence d'un match.
- L'opérateur doit être propriétaire OAuth de la session dédiée, disposer d'un Bootstrap Receipt courant et d'une tâche `IN_PROGRESS` réclamée avec le scope exact et des dépendances terminées.
- L'empreinte de cible associe SHA-256 de métadonnées et contenus ; la quarantaine doit être privée (mode `0700`, propriétaire root, non-symlink).
- Ajout des tests de refus correspondants. Mise à jour documentaire append-only des registres `SUIVI.md`, `CHANGELOG.md`, `DECISIONS_LOG.md`.
- Aucun effacement, redémarrage, changement de secret, fusion ou déploiement n'est induit par ce commit.


## 2026-11-10 — Préflight en lecture seule du cache de build historique Funds S2 (candidat)

- Ajout additif de `cleanup_cache_preflight_funds_s2`, enregistré sur la surface `readOnly` du MCP. Cible **fixe**, sans argument utilisateur, accès SSH de lecture seule, taille et métadonnées uniquement, contrôle des symlinks et du `realpath`.
- Tests `tests/cleanupCacheFunds.test.ts` : cache présent/absent, fail-closed en cas d'observation corrompue, traversée/symlink, et interdiction de suppression. Catalogue `.mcp/function-cartography.json` actualisé.
- La commande ne prouve ni le rattachement Plesk/runtime ni l'absence d'utilisateurs ; elle ne déplace, ne supprime et ne relance aucun service. Toute décision destructive reste hors périmètre, soumise à l'issue #3 et à une autorisation par cible exacte.
- Référence de continuité : `SUIVI.md` et `DECISIONS_LOG.md` (10 novembre 2026). PR candidate, non fusionnée/déployée lors de cette inscription.



## 2026-11-10 — Réconciliation documentaire candidate après PR #391

- Suite à la fusion [PR #391](https://github.com/Patricked-code/MCP/pull/391) au merge `9a14b1cf1e15f7f86a6da6e84c740539793820ce` et à l'observation S1/runtime `running/healthy`, alignement des déclarations SHA et du snapshot d'image dans `PRODUCTION_STATE.json`.
- Remédiation ciblée au `DOCUMENTATION_DRIFT` de Live State v1260 ; mise à jour documentaire uniquement (JSON canonique autorisé + Markdown), sans changement des outils `cleanup_plan_s1` et `cleanup_plan_s2`, sans déploiement et sans nettoyage.
- Sources de preuve : `SUIVI.md` (checkpoint 2026-11-10), `DECISIONS_LOG.md`, `PRODUCTION_STATE.json`. Cette nouvelle PR doit réussir la CI et les contrôles indépendants avant fusion.



## 2026-11-10 — PR #391 : commandes MCP d'inventaire préalable au nettoyage S1/S2

- Ajout **strictement additif et non destructif** des commandes `cleanup_plan_s1` et `cleanup_plan_s2` dans `src/tools/cleanupPlan.ts`, exposées par l'enregistrement existant `src/tools/readOnly.ts`.
- Les commandes réalisent un inventaire borné en lecture seule de noms de répertoires vhosts et de l'utilisation disque. Les listes historiques de cibles S2 et de sauvegardes servent **uniquement à la revue**, sans conclure qu'un chemin existe ou est supprimable.
- Protections : domaines issus de `src/config/servers.ts`, originaux Stablecoin S2 intouchables, aucune commande shell libre ni chemin utilisateur, échec fermé en cas d'erreur SSH/inventaire tronqué, sorties `deletionAllowed=false`, `quarantineAllowed=false`, `writesPerformed=false`.
- Tests de sécurité et non-régression `tests/cleanupPlan.test.ts`, documentation `MCP_TOOLS.md` et cartographie `.mcp/function-cartography.json` synchronisée sur le catalogue généré du code CI.
- La PR #391 est **candidate uniquement**, non fusionnée et non déployée à cette étape ; CI sur HEAD `3fd053d329bd462ee09b603357757096639ba3dc` réussie ([run 42772896287](https://github.com/Patricked-code/MCP/actions/runs/42772896287)), puis correction documentaire P1 en cours. Revue indépendante et revalidation de l'ultime HEAD exigées avant fusion.
- Références et preuves : [PR #391](https://github.com/Patricked-code/MCP/pull/391), `SUIVI.md` (checkpoint 2026-11-10), `DECISIONS_LOG.md` (décision d'interdiction des suppressions), `Migration/02_PLAN_MIGRATION_ET_SECURITE.md`.

## 2026-10-23 — PR #350 : pilote GRT /gouvern et Plesk S1/S2 (non déployés)

- Ajouts sans migration : prévisualisation Plesk, portail GRT authentifié, archive privée épinglée et fournisseur GitHub App optionnel.
- Autorités runtime des nouvelles écritures Plesk et GRT refusées par défaut jusqu'aux preuves session/claim/locks existantes. Aucune écriture sur S1/S2 ni fusion main.
- Tests RED/GREEN de concurrence, SHA256, permissions et consentement ; CI/revue exact-HEAD avant déploiement.
- Source : issue #349, PR #350, checkpoint docs/governance/pr350-provisioning-grt-s1-checkpoint-20261023.md.


## 2026-10-16 — Entrée commune des agents et handoff PCM-03/GWB-04

- Directive de coordination ajoutée dans le canal GitHub existant : [issue #235, commentaire #6203867094](https://github.com/Patricked-code/MCP/issues/235#issuecomment-6203867094). Entrées `README.md`, `AGENTS.md`, `CLAUDE.md`, `docs/governance/README.md` renforcées par une marche à suivre testable de reprise à froid.
- Distinction explicite : PR #300/CI/Deploy terminés au SHA `cc31ce12bea236b4cfb31d99ecee700c543f0c17`, mais GWB04 H-01/K-01 et GWB05..09 non certifiés. Vérification live requise avant tout write ; les snapshots OIDC sont datés.
- Seulement de la documentation et un test de découverte. Pas de nouvelle Task/Session/Claim/Lock, pas de permission nouvelle, pas de code fonctionnel ou de changement de serveur.

## 2026-10-15 — Reconnaissance des 18 READY et anti-collision de reprise

- Matrice GitHub + Program Backlog + sondes OIDC des 18 READY, chevauchements possibles de PR et absence actuelle de Session ACTIVE ; test de cohérence sans modification fonctionnelle ni runtime.


## 2026-10-15 — GWB03-02 : domaine F-04, 26 revues et limites connues

- Archive documentaire et test de traçabilité sur 26 constats de PR #267, 18 liens source/test, sans statut DONE induit.
- Quatre limites déjà répertoriées issue #268 restent attachées à la gouvernance existante, aucune écriture serveur ou code de résolution des domaines.


## 2026-10-15 — GWB03-01 : réconciliation bornée des constats F-03 de PR #261

- Ajout d'une preuve documentaire source/test pour 17 des 73 constats historiques de PR #261 (54 P1 / 19 P2), chaque verdict runtime restant `UNKNOWN` ; contrôle automatisé de non-surinterprétation.
- Mise en évidence de deux politiques de ressources à vérifier (maxima CPU/RAM/PID et rotation de logs) sans modifier le provisioning ni la queue officielle ; rattachement à l'issue existante #262.
- Réemploi du chemin GitHub direct / PR / CI, sans Codex ni write serveur.


## 2026-10-15 — Carte de priorité et protocole commun multi-agents

- Création de `docs/governance/mcp-priority-convergence-map-20261015.json` : quinze jalons PCM-00..14, planification liée aux 94 blueprints réellement existants, dépendances, sorties probantes, protocoles d'arrivée/ownership/collisions/checkpoint.
- Navigation depuis `README.md`, `AGENTS.md`, `CLAUDE.md`, `TASKS.md` et `docs/governance/README.md` ; intégration au `SUIVI.md` et contrôles de non-régression.
- Pas de seconde autorité de tâches, pas de branch/PR codage sans scope autorisé, pas de nouveau moteur de dispatch, pas de mutation OAuth ou serveur ; les travaux indépendants peuvent avancer sans gate artificielle.


## 2026-10-15 — Reprise froide des agents et synchronisation documentaire de l'audit

- Ajout de la navigation vers le pacte, le Program Backlog V2, les archives GWB-00..09, les preuves #290..292 et l'issue maîtresse #235 depuis les entrées `README.md`, `AGENTS.md` et `docs/governance/README.md`.
- `MASTER_RESUME_MEMORY.md` signale explicitement son état du 5 octobre comme historique ; `governed-audit-continuation-workblock-20261009.json` conserve le checkpoint antérieur en historique et publie la progression documentaire observée sur `main@b187953de89d8f6529e2af97abc1de4570c53146`.
- Aucun code fonctionnel, schéma runtime, permission, Task/Session/Lock/Claim, OAuth ni serveur modifié. Le changement est une projection de découverte/handoff, soumise à CI puis PR selon la gouvernance.


## 2026-10-15 — GWB-02/GWB-04 sources historiques et triage GWB-03

- [PR #290](https://github.com/Patricked-code/MCP/pull/290) : 94 blueprints rapprochés de la présence réelle des chemins code/tests ; aucune certification implicite.
- [PR #291](https://github.com/Patricked-code/MCP/pull/291) : 282 commentaires de revue et 215 reviews archivés ; manifeste portant sur 135 PR. Dépôt de preuve, sans changement runtime.
- [PR #292](https://github.com/Patricked-code/MCP/pull/292) : triage de 158 constats historiques P1/P2, avec liens vers les discussions et actions de vérification ; tous restent `UNKNOWN` concernant leur correction actuelle.
- Références à la suite conservées dans `TASKS.md` et `SUIVI.md`. Aucun nouveau registre Task/Claim/Lock ni autorisation S1.


## 2026-10-15 — Priorité opérationnelle GitHub Actions/OIDC et reprise du déploiement MCP

- Rappel documentaire de la source canonique `.mcp/github-first-operational-policy.json` : GitHub direct puis GitHub Actions/OIDC ; bridge interactif réservé aux capacités runtime sans fallback autorisé.
- Les captures du propriétaire montrent le refus `403 access_denied` sur `/oauth/authorize`, sans cause exacte prouvée ; suivi de correction conservé dans PR #207 sans empiéter sur son claim.
- PR #275 fusionnée à `54ac2edae8701a8adc6f1c3b13088cf0cd6cafb2` : CI #38783796158 et Governed Deploy #38783796272 **SUCCESS**. Sondes GitHub Actions/OIDC #282–#288 enregistrées. Aucun nouveau mécanisme de tâches ou d'autorité.


## 2026-10-11 — Audit gouverné et checkpoint de déploiement (PR #275)

- Fusion sans suppression de la PR #274 dans la branche du bloc GWB-00..09 ; seuls les deux fichiers propres au workblock restent dans son delta initial par rapport à `main`. Revalidation CI sur le HEAD actualisé exigée.
- `SUIVI.md` consigne les preuves OIDC read-only S1 (#276–#280), le drift GitHub/S1, l'échec de Governed Deploy sur `main@c91c1a` (`HTTP 502` sur `/deploy/github/s1/start`), ainsi que l'analyse bornée `src/deploy/routes.ts` : erreur interne `runWrite` possible mais non confirmée sans réponse et logs serveur.
- Les travaux restent non autoritaires : aucun Task runtime, claim, lock, fusion ni déploiement ne résulte du workblock lui-même.


## 2026-10-09 — W3 `TB-W3-F-04` incrément 1 déployé

- PR #267 fusionnée (`5b631eb`), Governed Deploy #138 attesté pour le SHA exact. Limites connues : issue #268.

## 2026-10-08 — W3 `TB-W3-F-04` Domain binding, incrément 1 (candidate)

- Live State inventorie en lecture seule les domaines servis par S1 et S2 (`src/liveState/servedDomains.ts`). La résolution de domaine C5 consomme cette observation par défaut : un domaine déclaré et servi se résout, et une absence observée devient `DOMAIN_NONE_CONFIRMED`. Une lecture indisponible reste `UNVERIFIED`.
- Après revue : inventaire au niveau par domaine de Plesk (domaines imbriqués compris), échec de `find` propagé, entrée non conforme rendant l'inventaire indisponible, un inventaire par serveur (S1 et S2), observation restreinte aux domaines déclarés du projet sélectionné.
- Second round : nom brut validé avant normalisation, répertoires wildcard Plesk exclus, aucune observation pour un projet sans domaine déclaré. Les alias Plesk restaient non inventoriés.
- Troisième round : l'inventaire lit les enregistrements Plesk des noms actifs servis (domaines actifs avec service web et alias web actifs), au lieu des répertoires que conserve un site suspendu ; TLD Punycode acceptés.
- Quatrième round : abonnement actif exigé, labels Punycode validés par IDNA, fraîcheur calculée par inventaire. L'alias `www.` généré par Plesk reste non inventorié (limite connue, échec fermé).
- Cinquième round : l'observation est restreinte par abonnement Plesk (propriété observée) et non plus par liste de noms déclarés ; un nom non déclaré de l'abonnement du projet reste visible.
- Sixième round : propriété d'abonnement tirée des `serverPath` GitRegistry, requête plafonnée, collecte concurrente, déclarations Unicode comparées en Punycode, contrat `DOMAIN_BINDING` mis à jour.
- Septième round : propriété limitée aux `realPath` vérifiés, abonnement partagé entre projets rendu indisponible, enregistrement web `DomainServices` actif exigé. Aucun projet actuel n'a encore de chemin vérifié : C5 reste `UNVERIFIED` pour eux.
- Huitième round : l'enregistrement web doit être lié à une adresse IP.

## 2026-10-08 — W3 F.2 clôture

- `TB-W3-F-03` DONE : PR #261 fusionnée, déployée et attestée ; le runtime de projet est provisionnable via la surface consentie (inerte sans cible S1). Limites connues : issue #262.

## 2026-10-07 — W3 F.2 Project runtime provisioning, incrément 3 (candidate)

- Surface consentie `/provisioning/project-runtime`, derrière la connexion web. Elle offre un plan en lecture seule, une soumission sous consentement E3 et une page de statut. Le consentement exige une origine identique et un ticket lié à la session et à la cible exacte ; création et activation sont séparées. Rien ne s'exécute sans `ENABLE_WRITE_TOOLS` ni cible configurée.
- Admission de la révision avant toute écriture : historique revu de la branche officielle du mapping et CI ni en échec ni en cours (`src/provisioning/revisionAdmission.ts`).
- Câblage de production de l'exécuteur (`src/provisioning/wiring.ts`). Les noms de la cible ne figurent plus sur les lignes `docker compose`.
- `.mcp/provisioning-contracts.json` : la route est classée et rend le runtime de projet provisionnable.
- Après revue :
  - consentement lié à la cible résolue ;
  - checkout vérifié par son empreinte avant toute activation ;
  - inventaire limité au projet Compose du composant (deux composants d'un même dépôt restent distincts) ;
  - cibles illisibles affichées `UNKNOWN` ;
  - branche par défaut encodée comme un seul paramètre.
- Après la seconde revue :
  - Task Queue et verrous relus avant toute écriture ;
  - règle `DEPLOY` de GitRegistry partagée avec D1 ;
  - pilotes Compose limités aux valeurs par défaut ;
  - empreinte sans pipeline ;
  - archive bornée avant extraction ;
  - attestation non écrite signalée ;
  - base d'API GitHub Enterprise Server conservée ;
  - `NO_OP` réservé au runtime complet et sain.
- Après la troisième revue :
  - fichier Compose analysé (`yaml` 2.9.1, épinglé) avant tout chargement par Compose, avec des listes de clés revues : `include`, `extends`, `env_file`, `label_file` et `use_api_socket` sont refusés quelle que soit leur écriture YAML ;
  - modèle construit depuis ce fichier exact et contrôlé avec les mêmes listes (`--no-env-resolution` passée quand Compose la connaît, en seconde garde seulement) ;
  - pont par défaut du moteur et réseaux ou volumes nommés hors du projet refusés ;
  - options de sécurité, journalisation et réservations de périphériques bornées ;
  - constats nommant la clé refusée.
- Après la quatrième revue : volumes restants d'un job échoué bloquant une nouvelle création ; noms d'image de build refusés ; empreinte incluant le mode complet.
- Après la cinquième revue : réplicas bornés, images épinglées par empreinte, `NO_OP` vérifié par l'empreinte du checkout, propriétaire et groupe dans l'empreinte.
- Après la sixième revue : marqueur de confiance enregistré dans les données du job ; réseaux conservés bloquants ; réplicas attendus vérifiés ; IPAM par défaut ; plancher de capacité et quarantaine bornée.
- Après la septième revue : noms réservés refusés ; parents de la cible résolus avant chaque écriture ; rollback sans recharger un fichier modifié ; entrées spéciales refusées par l'empreinte ; plancher de stockage Docker.
- Après la huitième revue : Task Queue et verrous relus juste avant chaque écriture sur l'hôte ; révision admise depuis la branche officielle du mapping ; liens physiques refusés par l'empreinte ; capacité mesurée sur le parent de la cible et sur la quarantaine.
- Après la neuvième revue : coordination relue avant le rollback ; politique de redémarrage effacée avant l'arrêt par labels ; capacités de fichier dans l'empreinte et ACL refusées ; sources de bind exigées dans le checkout.
- Après la dixième revue : conteneurs arrêtés inclus dans le rollback par labels ; santé `healthy` exigée ; plafonds mémoire, CPU et processus exigés ; pré-contrôle avant téléchargement ; admission relue après téléchargement.
- Décision du propriétaire sur les builds : images des Dockerfiles épinglées par empreinte, `build.pull` et arguments `BUILDKIT_*` refusés, images exécutées attestées ; plancher de stockage conservé.
- Après la douzième revue : `NO_OP` vérifie les images exécutées ; seul le frontend `docker/dockerfile` épinglé est admis ; l'attestation garde l'admission finale.
- Après la treizième revue : admission relue avant chaque écriture ; empreinte recalculée après la santé ; images complètes exigées ; aucune écriture après une collision.
- Après la quatorzième revue : journaux bornés, plages d'adresses par défaut, `no-new-privileges` jamais désactivé, enregistrement des images obligatoire, marqueur revérifié après la santé, replanification avant chaque écriture.
- Après la quinzième revue : branche officielle relue avant chaque écriture, images de réactivation identiques exigées, limites réelles vérifiées au `NO_OP`.
- Après la seizième revue : images comparées par service, `stop_grace_period` ≤ 60 s, chemins à caractères de contrôle refusés, enregistrement de marqueur exigé, abandon de préparation soumis à la coordination.

## 2026-10-06 — W3 F.2 Project runtime provisioning, incrément 2 (candidate)

- Exécuteur borné à la cible (`src/provisioning/runtimeExecutor.ts`), encore relié à aucune surface. Il re-observe et replanifie avant toute écriture, télécharge la révision exacte, prépare, contrôle le modèle Compose, crée avec un marqueur, puis active sous son propre consentement. En cas d'échec, il s'arrête sans les volumes et met en quarantaine, sans rien supprimer ; chaque job est attesté.
- Politique Compose (`src/provisioning/composePolicy.ts`) et téléchargement d'archive borné à `codeload.github.com` (`src/provisioning/sourceArchive.ts`).

## 2026-10-06 — W3 F.2 Project runtime provisioning, incrément 1 (candidate)

- Live State inventorie en lecture seule le chemin déclaré et l'espace Docker provisionné des composants de la cible configurée ; C4 peut prouver un `NO_RUNTIME` ou constater le runtime provisionné.
- `src/provisioning/projectRuntime.ts` planifie le provisioning d'un runtime de projet selon le contrat `PROJECT_RUNTIME`. Il cible le chemin exact déclaré et gouverné, ne crée qu'un runtime réellement absent, garde des consentements distincts pour la création et l'activation, et n'écrase jamais l'existant. Aucune exécution.

## 2026-10-05 — W3 F.0 livré et attesté

- PR #257 fusionnée au SHA `d34899b` ; CI main et Governed Deploy réussis ; preuves OIDC S1 `37390662478` / `37390664427`.
- `TB-W3-F-01` clôturé DONE ; `PB-F` partiellement livré. `TB-W3-ADMIN-01`, `TB-W3-F-03` et `TB-W3-F-04` deviennent READY.

## 2026-10-05 — W3 F.0 Provisioning capability decomposition (candidate)

- Nouvelle politique machine `.mcp/provisioning-contracts.json`. Elle classe toutes les primitives d'écriture enregistrées, les routes HTTP mutantes et les workflows. Elle définit un contrat par type de ressource : dépôt, projet/runtime, binding de domaine. Aucune primitive ni permission n'est ajoutée.
- `src/governance/provisioningContracts.ts` valide cette politique contre la surface enregistrée et le Program Backlog. Il indique aussi ce qui est provisionnable : aucun type de ressource ne l'est encore, et chaque lacune est portée par un blueprint ouvert.

## 2026-10-05 — W3 E3 livré et attesté ; chantier E terminé

- PR #255 fusionnée au SHA `61b90a1` ; CI main et Governed Deploy réussis ; preuves OIDC S1 `37359797521` / `37359801316`.
- `TB-W3-E3-01` clôturé DONE ; `PB-E` DONE. `TB-W3-F-01` et quatre couches GGCC GitHub deviennent READY.

## 2026-10-05 — W3 E3 Consent & Validation (candidate)

- Les formulaires de connexion GitHub de `/github` et `/git` exigent un consentement explicite, validé côté serveur avant tout appel GitHub ou toute écriture : même origine, ticket signé et expirant lié à la session web, consentement de remplacement de l'identifiant. Un refus ne modifie rien.
- La découverte automatique des dépôts n'est plus déclenchée à chaque connexion : elle exige son propre consentement, enregistré dans l'audit GitRegistry.

## 2026-10-05 — W3 E2 livré et attesté

- PR #253 fusionnée au SHA `e51e995` ; CI main et Governed Deploy réussis ; preuves OIDC S1 `37358211199` / `37358214601`.
- `TB-W3-E2-01` clôturé DONE ; `PB-E` reste PARTIALLY_IMPLEMENTED. Le consentement explicite des créations et mutations est porté par `TB-W3-E3-01`, qui devient READY.

## 2026-10-05 — W3 E2 Context Completion Wizard (candidate)

- Le contexte gouverné projette `contextCompletion`, l'étape unique de la première lacune d'E1 : appeler l'outil nommé, demander à l'opérateur avec le lien de la surface existante, proposer un changement gouverné, réconcilier ou signaler l'inobservable. Les entrées à ne pas demander sont listées.
- `/github` et `/git` ne demandent le token GitHub que s'il est absent, refusé ou aveugle à l'organisation ; un identifiant valide est restauré, son remplacement devient facultatif, et une observation impossible ne demande rien. `/git?repository=Owner/Name` montre le mapping GitRegistry du dépôt.
- `/login` ne renvoie qu'à un chemin de la même origine. La liste fixe de questions de paramétrage de `/github` est retirée. Aucune ressource n'est créée ni modifiée.

## 2026-10-05 — W3 E1 livré et attesté

- PR #251 fusionnée au SHA `4dcc90d` ; CI main et Governed Deploy réussis ; preuves OIDC S1 `37321828298` / `37321832535`.
- `TB-W3-E1-01` clôturé DONE ; `PB-E` PARTIALLY_IMPLEMENTED. Les entrées des sessions TargetScope non observées sont portées par `TB-W3-GGCC-GH-REPO-BRANCH`. `TB-W3-E2-01` devient READY.

## 2026-10-05 — W3 E1 Missing-context Detection (candidate)

- Le contexte gouverné projette `missingContext` : les entrées obligatoires encore absentes après la résolution automatique, dans l'ordre de leurs dépendances (identité OAuth, identité GitHub, dépôt, mapping projet, binding serveur). Seule la première lacune est exposée, avec sa nature (saisie, choix, réconciliation ou ré-observation) et l'autorité existante qui la complète.
- Le prédicat OAuth du scope d'identité GitHub devient `isOauthConnectionContext`, partagé avec E1. Aucune question, autorisation, écriture ou nouvelle surface.

## 2026-10-05 — Intake #236 : clarification `EXISTING_MCP_EXPOSURE_FIRST`

- Clarification propriétaire absorbée dans PB-K (`CLARIFICATION-236-20261005`, `PB-K.nonRegression`, critères de `TB-W4-K-01`) : le cockpit se compose dans l'exposition MCP existante et le Governed Deploy, sans nouveau domaine ni route spéculative avant l'inventaire des routes, de l'authentification et de la sécurité. La readiness n'est pas modifiée.

## 2026-10-05 — W3 D3 livré et attesté

- PR #248 fusionnée au SHA `7c93316` ; CI main et Governed Deploy réussis ; preuves OIDC S1 `37317336321` / `37317340325`.
- `TB-W3-D3-01` clôturé DONE ; `PB-D3` DONE. Les références prouvées des sessions liées à un dépôt TargetScope non observé sont portées par `TB-W3-GGCC-GH-REPO-BRANCH`. `TB-W3-E1-01` et `TB-W4-H-01` deviennent READY.

## 2026-10-05 — W3 D3 Bootstrap Receipt Enrichment (candidate)

- Le Bootstrap Receipt existant gagne un champ optionnel et borné `references` (GW-12) : la connexion OAuth de la session, ainsi que le dépôt, le projet et le mapping prouvés par la réalité projet et le périmètre D1, avec leur provenance et leur heure d'observation.
- Aucune couche non prouvée n'est promue, les références d'un autre dépôt sont écartées, une observation en échec ne bloque jamais l'acquittement, et aucun principal, client, transport ou secret n'est enregistré. Un receipt sans références reste valide.

## 2026-10-05 — W3 D2 livré et attesté

- PR #246 fusionnée au SHA `1e4b78f` ; CI main et Governed Deploy réussis ; preuves OIDC S1 `37287158288` / `37287161565`.
- `TB-W3-D2-01` clôturé DONE ; `PB-D2` DONE. L'autorisation attestée et l'éligibilité de dispatch fondée sur les capacités sont portées par `TB-W3-OAUTH-WRITE-SCOPE-01`. `TB-W3-D3-01`, les lots PR WRITE et les couches GGCC GitHub deviennent READY.

## 2026-10-05 — W3 D2 Effective Capabilities (candidate)

- Le contexte opérationnel gouverné projette `effectiveCapabilities` (GW-11) : pour chacune des quatorze classes de capacité GitRegistry du périmètre projet prouvé, l'intersection en échec fermé de la déclaration du mapping validé, de l'identité OAuth/GitHub, des couches de réalité, de l'état GitHub du dépôt, des règles héritées D1, des préconditions du WRITE gate et de l'autorisation attestée.
- Une dimension non prouvée ne permet jamais : la capacité technique, l'identité ou la déclaration du registre n'impliquent aucune autorisation. Faute d'attestation, l'autorisation reste `UNKNOWN` et aucune capacité n'est effective. Le WRITE gate shadow est inchangé.

## 2026-10-05 — W3 D1 livré et attesté

- PR #244 fusionnée au SHA `87109f4` ; CI main et Governed Deploy réussis ; preuves OIDC S1 `37284270816` / `37284273785`.
- `TB-W3-D1-01` clôturé DONE ; `PB-D1` DONE. Les rulesets des dépôts cibles sont portés par `TB-W3-GGCC-GH-RULESETS`, le canal Governed Deploy par `TB-W3-GGCC-GH-RELEASES-DEPLOYMENTS`. `TB-W3-D2-01` devient READY.

## 2026-10-05 — W3 D1 Existing Governance Inheritance (candidate)

- Le contexte opérationnel gouverné projette `governanceInheritance` (GW-10) : contraintes branche, pull request, tests, déploiement, locks et écriture héritées par le périmètre projet prouvé, depuis le mapping GitRegistry (`governanceEvidence` additif, `selectedMapping.governance`), le ruleset GitHub observé, `.mcp/branch-governance.json` (lecteur borné, livré dans l'image), le Governed Lock Service et le WRITE gate.
- La contrainte la plus stricte l'emporte. Toute preuve absente, périmée ou non observée donne `UNKNOWN`, jamais une permission. Rien n'est hérité sans périmètre prouvé.

## 2026-10-05 — W3 C345-02 livré et attesté

- PR #242 fusionnée au SHA `d4a9898` ; CI main et Governed Deploy réussis ; preuves OIDC S1 `37261508259` / `37261509926`.
- `TB-W3-C345-02` clôturé DONE ; `PB-C345` DONE. L'observation d'ingress et le service des domaines sont portés par `TB-W4-I1-01`, la tête exacte des composants du TargetContext par `TB-W3-GGCC-GIT-READ`. `TB-W3-D1-01` devient READY.

## 2026-10-05 — W3 C345-02 Project Reality acceptance (candidate)

- Le contexte opérationnel gouverné projette `projectReality` : `src/github/projectReality.ts` compose les couches dépôt (GW-05), projet (GW-06), serveur (GW-07), runtime (GW-08), ingress et domaine (GW-09), une seule fois dans le service, quel que soit le chemin de cache.
- Chaque couche est `VERIFIED`, `UNVERIFIED`, `STALE`, `AMBIGUOUS`, `CONFLICT` ou `NONE`. La réalité indique la première couche bloquante, les contradictions et les identifiants issus des seules couches vérifiées.
- L'ingress n'a pas d'autorité d'observation : il reste `UNVERIFIED`, sauf surface publique confirmée absente.

## 2026-10-05 — W3 C5 livré et attesté

- PR #240 fusionnée au SHA `9131bd8` ; CI main et Governed Deploy réussis ; preuves OIDC S1 `37259482198` / `37259484407`.
- `TB-W3-C5-01` clôturé DONE ; le service des domaines non observé est porté par `TB-W3-C345-02` et `TB-W4-I1-01` ; `TB-W3-C345-02` devient READY.

## 2026-10-04 — W3 C5 Domain Resolution (candidate)

- Le contexte GitHub gouverné projette `domainResolution` (GW-09) après les résolutions projet (C2) et serveur (C3). La projection repose sur les déclarations de domaine du GitRegistry V2 (`GitRegistryProjectEvidence.domainEvidence`) et sur l'observation courante du serveur.
- Sans autorité d'observation de domaine, la surface reste `UNVERIFIED` (`DOMAIN_OBSERVATION_UNAVAILABLE`), jamais `NONE`.

## 2026-10-04 — W3 C4 livré et attesté

- PR #238 fusionnée au SHA `4654c9e` ; CI main et Governed Deploy réussis ; preuves OIDC S1 `37242868231` / `37242870056`.
- `TB-W3-C4-01` clôturé DONE ; le résiduel d'ingress (ports, reverse proxy) est porté par `TB-W3-C345-02` ; `TB-W3-C5-01` reste READY.

## 2026-10-04 — W3 C4 Runtime Resolution (candidate)

- Le contexte GitHub gouverné projette `runtimeResolution` (GW-08) après `serverResolution` (C3). Il rattache les observations runtime bornées des autorités existantes (Live State pour le runtime MCP) aux composants du projet déclarés par le GitRegistry V2, en lecture seule et fail-closed.
- Live State conserve le label compose borné de son conteneur observé (`composeProject`), ce qui permet de distinguer `DOCKER_COMPOSE` de `DOCKER`.

## 2026-10-04 — Convergence des intakes #235 et #236

- **Program Backlog V2 :**
  - nouveaux work items `PB-K` (Super Admin Cockpit, `TB-W4-K-01..12`) et `PB-MCP-TERMINAL` (`TB-W4-MCP-FINAL-ACCEPTANCE`) ;
  - condition terminale `GLOBAL_MCP_COMPLETE` à quatre dimensions ;
  - rapport d'arrêt global `agentHandoffContract.globalStopReport`.
- **Contrôle machine :** `validateProgramBacklogConvergence` expose `terminalAcceptanceGaps`. Il signale un blueprint obligatoire non rattaché à l'acceptation terminale, un lot gardé qui la bloquerait, ou l'absence du blueprint terminal.
- **Couverture ROADMAP :** l'extracteur couvre `CHANTIER K`.
- **Inventaire de convergence du Cockpit :** `docs/governance/super-admin-cockpit-convergence-20261004.json`.
- **READY dérivés :** `TB-W3-A3-02`, `TB-W3-C4-01`, `TB-W3-C5-01`, `TB-W3-GGCC-GIT-READ`, `TB-W4-K-01`.

## 2026-10-04 — W3 C3 livré et attesté

- PR #233 fusionnée au SHA `dbc5a50` ; CI main et Governed Deploy réussis ; preuves OIDC S1 `37225118082` / `37225120093`.
- `TB-W3-C3-01` clôturé DONE ; `TB-W3-C4-01` et `TB-W3-C5-01` deviennent READY.

## 2026-10-04 — W3 C3 Server Resolution (candidate)

- Le contexte GitHub gouverné projette `serverResolution` (GW-07) après la résolution projet C2 : serveur canonique, liaisons et chemins déclarés/vérifiés issus du GitRegistry V2, en lecture seule et fail-closed.
- `GitRegistryProjectEvidence.serverBindings` expose les liaisons serveur du candidat V2 sans changer les autres projections.

## 2026-10-04 — W3 DISPATCH-03 livré et attesté ; boucle de dispatch #222 complète

- PR #231 fusionnée au SHA `6df23b9` ; CI main et Governed Deploy réussis ; preuves OIDC S1 `37223532065` / `37223533843`.
- `TB-W3-DISPATCH-03` et `PB-DISPATCH` clôturés DONE ; READY recalculés : `TB-W3-A3-02`, `TB-W3-C3-01`, `TB-W3-GGCC-GIT-READ`.

## 2026-10-04 — W3 DISPATCH-03 Connected-agent next-work projection (candidate)

- Le Current-State Inventory expose `nextWork`, projection read-only du prochain travail de la session (reprise, claim compatible ou blueprint READY sans collision), sans claim ni création de tâche ; le contexte gouverné en dérive `nextAction`.
- `mcp_claim_next_governed_task` saute un candidat bloqué localement lorsqu'un autre candidat compatible existe.

## 2026-10-04 — W3 DISPATCH-02 livré et attesté

- PR #229 fusionnée au SHA `870305f` ; CI main et Governed Deploy réussis ; preuves OIDC S1 `37221611227` / `37221613056`.
- `TB-W3-DISPATCH-02` clôturé DONE ; `TB-W3-DISPATCH-03` devient READY.

## 2026-10-04 — W3 DISPATCH-02 Resume-owned-first governed claim (candidate)

- `mcp_claim_next_governed_task` rend d'abord la tâche active déjà possédée par la session, puis ne réclame que des tâches éligibles pour son TargetScope ; jamais de vol de tâche.

## 2026-10-04 — W3 DISPATCH-01 livré et attesté

- PR #227 fusionnée au SHA `c5fc1d7` ; CI main et Governed Deploy réussis ; preuves OIDC S1 `37220863383` / `37220865029`.
- `TB-W3-DISPATCH-01` clôturé DONE ; `TB-W3-DISPATCH-02` devient READY.

## 2026-10-04 — W3 DISPATCH-01 Blueprint-bound governed materialization (candidate)

- Nouvel outil `mcp_materialize_program_blueprint` : au plus une tâche runtime par blueprint READY du Program Backlog déployé, via la Governed Task Queue existante, sans claim implicite.

## 2026-10-04 — W3 B3.2 Operator-configured server target livré et attesté

- PR #225 fusionnée au SHA `93d631e` ; CI main et Governed Deploy réussis ; preuves OIDC S1 `37219684472` / `37219686641`.
- `TB-W3-B3-02` et `PB-B3` clôturés DONE ; `TB-W3-DISPATCH-01`, `TB-W3-C3-01` et `TB-W3-GGCC-GIT-READ` deviennent READY.

## 2026-10-04 — W3 B3.2 Operator-configured server target (candidate)

- `.mcp/server-map.json` accepte `servers.S1.targetProjectIds` ; Live State en dérive un `TargetContext` identité seule depuis GitRegistry V2 ; sans configuration, rien ne change.
- Sessions, reprises, intentions et locks acceptent des `targetMappingIds` : le `TargetScope` est construit par le serveur, jamais par l'agent.

## 2026-10-04 — Convergence des intakes #220/#221/#222

- B3.2 : décision propriétaire #220 enregistrée ; `TB-W3-B3-02` READY (V1 `OPERATOR_CONFIGURED_SERVER_TARGET`, extensible multi-projet).
- Gates humaines : politique `humanGatePolicy` et catalogue des 22 gates ; la validation du programme refuse une gate non cataloguée ou une gate humaine auto-créée (`CLAUDE.md` §7.3).
- Boucle de dispatch : `PB-DISPATCH` / `TB-W3-DISPATCH-01..03` séquencés après B3.2 ; lot `mcp:write` enregistré après A3.2.
- Reprise : étape `REOBSERVE_PROGRAM_INTAKES` ajoutée au contrat de handoff.

## 2026-10-01 — W4 G3 Tool Surface Attestation livré et attesté

- PR #218 fusionnée au SHA `02f2da9` ; CI main et Governed Deploy réussis ; preuves OIDC S1 `36941423280` / `36941426233`.
- `TB-W4-G3-01` et `PB-G3` clôturés DONE.

## 2026-10-01 — W4 G3 Tool Surface Attestation (candidate)

- Nouvel outil `mcp_attest_client_tool_surface` : attestation bornée (≤ 5 min, horodatée par le serveur, liée à la session) de la surface d'outils observée par le client.
- Le contexte gouverné compare le catalogue serveur et la surface attestée (`proof.toolSurface`) ; la callabilité attestée alimente la réalité des capacités sans jamais valoir autorisation.

## 2026-10-01 — W4 G2 Two-clock Presence livré et attesté

- PR #215 fusionnée au SHA `e213209` ; CI main et Governed Deploy réussis ; preuves OIDC S1 `36939139244` / `36939142926`.
- `TB-W4-G2-01` et `PB-G12` clôturés DONE ; `TB-W4-G3-01` débloqué.

## 2026-10-01 — W4 G2 Two-clock Presence (candidate)

- Deux horloges séparées : observation client réelle (OAuth) et sonde synthétique (`/health`, token partagé).
- États de présence bornés (`ACTIVE_OBSERVED`, `RECENTLY_OBSERVED`, `STALE`, `UNKNOWN`, `AUTH_EXPIRED`) projetés en lecture seule dans `proof.clientPresence` du contexte gouverné. Aucun nouveau store.

## 2026-10-01 — W4 G1 Client Presence livré et attesté

- PR #213 fusionnée au SHA `90df50b` ; CI main et Governed Deploy réussis ; preuves OIDC S1 `36910252863` / `36910256304`.
- `TB-W4-G1-01` clôturé DONE ; `TB-W4-G2-01` débloqué.

## 2026-10-01 — W4 G1 Client Presence (candidate)

- Les requêtes MCP authentifiées par OAuth sont journalisées comme observation client réelle (`client.observed`, digest du principal, au plus une par minute et par principal).
- Le token partagé, les sondes `/health` et les heartbeats d'agent ne comptent jamais comme présence client. Aucun nouveau store.

## 2026-10-01 — W3 C1.1 GitRegistry V2 readiness livré et attesté

- PR #211 fusionnée au SHA `e714350` ; CI main et Governed Deploy réussis ; probe S1 `36908751224` : 5 mappings, tous BLOCKED.
- `TB-W3-C1-01` clôturé DONE ; activation du registre toujours fail-closed.

## 2026-10-01 — W3 C1.1 GitRegistry V2 readiness evidence probe (candidate)

- Nouveau probe GitHub OIDC read-only `mcp_git_registry_readiness` (S1) : readiness d'activation GitRegistry V2 par mapping, reason codes et digests uniquement.
- Aucun nom de dépôt/projet, chemin, domaine ou credential publié ; fallback SSH fail-closed ; aucune mutation.

## 2026-10-01 — W3 B3.1 multi-repository residual inventory

- Inventaire machine-vérifié des hypothèses mono-dépôt restantes : cœur `TargetScope` multi-dépôt, surface d'outils encore figée sur `Patricked-code/MCP`.
- `TB-W3-B3-01` DONE, `TB-W3-B3-02` débloqué ; aucun changement runtime.


## 2026-10-01 — OAuth authorization consent livré et attesté

- PR #208 fusionnée au SHA `2febc46` ; CI main `36905634628` et Governed Deploy `36905634643` réussis ; preuves OIDC S1 `36905914920` / `36905918563`.
- `TB-W3-OAUTH-CONSENT-01` et `PB-OAUTH-CONSENT` clôturés DONE.


## 2026-10-01 — OAuth authorization consent (candidate)

- `/oauth/authorize` affiche désormais une page de consentement opérateur (client, hôte de redirection, accès demandé) au lieu d'émettre directement un code.
- Le code n'est émis qu'après une approbation POST same-origin, authentifiée et portant un ticket HMAC lié à la demande exacte (10 minutes) ; un refus renvoie `access_denied`.
- Échange de token, PKCE, login et validations inchangés ; aucun nouveau store ni autorité.
- Program Backlog : `PB-OAUTH-CONSENT` / `TB-W3-OAUTH-CONSENT-01` (décision propriétaire, option 1).


## 2026-09-30 — Candidate OAuth continuity: bounded correlation + rotating refresh grants

- Ajout candidat de références non secrètes `oauthAttemptRef` / `oauthGrantId` de l'autorisation OAuth jusqu'à AuthInfo et ConnectionContext.
- Ajout opt-in de `offline_access` et du grant `refresh_token`, sans remplacer `authorization_code + PKCE`.
- Les refresh tokens sont rotatifs ; seul leur SHA-256 courant est persisté dans `/app/data/mcp-oauth-refresh-grants.json`. Un replay d'une génération ancienne révoque la famille.
- TTL par défaut candidat : access token 1 h (inchangé), refresh idle 30 jours, maximum absolu 90 jours.
- Les anciennes réponses OAuth restent inchangées lorsqu'`offline_access` n'est pas demandé.
- Program Backlog V2 étendu additivement avec `TB-W3-A3-03`, dépendant de `TB-W3-A3-02`; aucun programme parallèle ni autorité runtime supplémentaire.
- TLS #201 est remédié et fermé ; le merge de la candidate reste gouverné par la matérialisation/claim runtime A3.2.


## 2026-09-29 — Intake #201 converged into conditional bounded server WRITE

- L'incident de certificat TLS expiré remonté par Governed-Repository-Template est convergé dans `PB-GITHUB-FIRST-WRITE / TB-COND-SERVER-WRITE`, sans programme parallèle.
- Le besoin concret `s1_public_tls_certificate_restore` satisfait uniquement le gate `CONCRETE_BOUNDED_OPERATION_REQUIRED`.
- L'identité/rollback dédiés restent non définis, D2 reste incomplet et le blueprint reste `DEFERRED`.
- Le fallback SSH read-only n'obtient aucun droit d'écriture ; aucun shell arbitraire ni bypass de validation TLS n'est introduit.
- Aucune Task runtime, Governed Session ou lock n'est créé par cette convergence.

## 2026-09-29 — GitHub OIDC runtime-authority evidence for A3.2

- PR #200 ajoute trois probes read-only bornés sur les autorités existantes : Governed Task Queue, Governed Session et Governed Lock Service.
- Les probes sont servis in-process et n'utilisent ni raw store reads, ni `docker exec`, ni shell libre ; SSH fallback échoue fermé pour ces probes.
- Les projections excluent identités/secrets/transports/textes libres et signalent toute troncature.
- RED #2094/#2095 ciblé ; GREEN #2100/#2101 et CI main #2102 SUCCESS.
- Merge `d53b9de48617920eae7a0bba46f5a7387bc11ab8`.
- Governed Deploy #85 reste bloqué par le certificat TLS expiré de `mcp.wealthtechinnovations.com` (`curl (60)`) sur deux attempts ; aucun contournement TLS n'est introduit.

## 2026-09-28 — W3 A3.1 bounded OAuth correlation inventory

- Ajout d'un inventaire machine-readable du chemin de corrélation OAuth courant, sans modifier le runtime.
- Le `state` reste une valeur client echo-only, le code d'autorisation reste un handle one-shot en mémoire et le `jti` signé n'est pas propagé dans `VerifiedOauthIdentity/AuthInfo`.
- Aucun identifiant d'auth attempt ne relie aujourd'hui OAuth, MCP initialize, Governed Session et Operational Event Journal ; les identifiants de transport bruts restent interdits dans le journal.
- `TB-W3-A3-01` est clôturé comme inventaire GitHub-only et déverrouille uniquement `TB-W3-A3-02`; aucun changement runtime n'est introduit.
- PR #196 fusionnée au merge `c65a83f203932ee2c464eb2116c02b0204216fd0` ; CI main #2088 et Governed Deploy #83 SUCCESS ; preuves OIDC read-only #197/#198 confirment S1 aligné/propre et Docker healthy.

## 2026-09-27 — W3 A2.2.2 bounded client evidence livré et attesté

- PR #194 fusionnée au SHA `70ee280c89d5ca3747f762a89287923dde320add` ; CI main `36292779495` et Governed Deploy `36292779401` réussis (révision runtime, santé, OAuth et auth MCP attestés, sans rollback).
- Preuves OIDC read-only S1 : `mcp_git_status` `36292897917` (main@70ee280, arbre propre, read-only) et `docker_status` `36292899030` (healthy).
- `TB-W3-A22-02` et `PB-A2.2` sont clôturés DONE ; `TB-W4-G1-01` devient planning-ready ; aucun champ persisté ni Task runtime.


## 2026-09-27 — W3 A2.2.2 bounded client evidence projection (candidate)

- Ajout de `deriveClientEvidence()` et d'un `ClientEvidenceSchema` fermé dans le module `ConnectionContext` existant.
- Le principal OAuth assaini est la seule preuve cliente `VERIFIED` ; le `clientId` observé reste opaque et ne classe aucun client.
- Classification, conversation et workspace sont projetés explicitement `UNKNOWN` avec reason codes ; un contexte absent ou invalide échoue fermé.
- Le contexte gouverné expose la projection dans `proof.clientEvidence` sans bloquer la résolution d'identité B1.
- Aucun champ persisté, store, outil, endpoint, permission ou autorité n'est ajouté ; l'audit `context.read` garde son allowlist.
- Candidate PR #194 : RED run `36292027817`, GREEN run `36292162709` ; `TB-W3-A22-02` reste READY jusqu'au merge, au déploiement et à l'attestation.


## 2026-09-26 — Repository SSH workstream terminally attested

- PR #191 merged at `0eb55a511c821bb4082e147325cf211404a8e5f6`; main CI `36255009457` and Governed Deploy `36255009423` succeeded.
- Governed-Repository-Template V2.6.8 dispatched an exact-head retry through control-plane run `36255225239`.
- Gouvern run `36255238655` succeeded: DIRECT MCP remained unavailable by missing credential, while the GitHub OIDC ephemeral SSH certificate fallback passed with `mutationAllowed=false` and all bounded read-only probes passing.
- Pilot state advanced from retryable MCP discovery failure to `Q_DOMAIN_BINDING`.
- `PB-SSH-ACCESS` and `TB-W3-SSH-ACCESS-01` are closed as DONE; intake #192 is resolved into the existing architecture with no parallel authority.


## 2026-09-26 — Governed repository SSH OIDC intake #192

- Convergence de l'intake #192 dans `PB-SSH-ACCESS / TB-W3-SSH-ACCESS-01`, sans nouvelle Task Queue, autorité, registre ou transport parallèle.
- Le run Gouvern `36252888826` prouve que le 403 venait de l'événement `repository_dispatch` absent de l'allowlist OIDC SSH existante.
- Ajout borné de `repository_dispatch` tout en conservant repository/ref/workflow/SHA exacts et l'owner allowlist.
- Ajout d'un statut de refus non secret `CLAIM_MISMATCH|FORBIDDEN_BY_POLICY`; succès explicite `AUTHORIZED` avec certificat.
- La discovery MCP directe initialement proposée par PR #191 est retirée du diff courant et différée : le fallback SSH existant suffit à résoudre l'intake.
- Program Backlog/TASKS/TODO/ROADMAP/SUIVI réconciliés ; E2E Gouvern post-deploy reste la condition de clôture.


## 2026-09-25 — Governed repository ephemeral SSH access

- Ajout d'un broker de certificats SSH utilisateurs courts, authentifié par GitHub Actions OIDC et lié au repository/ref/workflow exact.
- Les futurs repos gouvernés génèrent une clé Ed25519 éphémère côté runner ; seule la clé publique atteint le MCP.
- Le certificat est limité à 10 minutes, principal `root`, permissions SSH effacées et `force-command` vers un gateway read-only fermé.
- Le broker renvoie aussi la clé hôte publique S1 épinglée afin d'utiliser `StrictHostKeyChecking=yes` sans secret `known_hosts`.
- Ajout d'un bootstrap CA S1 idempotent : `workflow_dispatch` ou issue exacte `[Governed SSH CA Bootstrap]`; le chemin issue vérifie une permission GitHub courante `admin|maintain|write`. OIDC exact workflow et `ENABLE_WRITE_TOOLS` restent obligatoires.
- Aucun secret SSH longue durée n'est ajouté aux repositories cibles ; les écritures serveur restent dans les outils MCP scoped-write.

## 2026-09-25 — W3 A2.2.1 bounded client-evidence inventory

- Ajout d'un inventaire machine-readable des preuves client réellement disponibles dans le chemin MCP courant.
- Le principal OAuth assaini reste une preuve vérifiable; le `clientId` observé reste opaque et n'autorise aucune classification de client.
- Aucune référence conversation/workspace n'est actuellement fournie à `RequestIdentity`/`ConnectionContext`; l'état reste explicitement `UNKNOWN`.
- `TB-W3-A22-01` est clôturé comme inventaire GitHub-only et déverrouille uniquement `TB-W3-A22-02`; aucun changement runtime n'est introduit.

## 2026-09-25 — Program Backlog automatic continuation

- Ajout d'un calcul déterministe de readiness depuis les dépendances du Program Backlog V2.
- Ajout de `program:readiness`, `program:readiness:write` et `program:next`.
- La CI documentaire refuse désormais un drift entre états READY/BLOCKED stockés et états dérivés.
- Ajout de la boucle `PROGRAM_AUTO_CONTINUE` commune aux agents : sélection du premier candidat collision-safe en ordre programme, puis continuation jusqu'à blocker gouverné réel.
- Aucun DONE, claim, Task runtime, lock, permission ou gate humaine n'est automatisé par ce moteur.

## 2026-09-25 — Intake #177 Git/GitHub capability convergence

- Convergence current-first de l'intake #177 dans le Program Backlog V2 existant.
- Inventaire exhaustif de 164 capacités : 81 Git local et 83 GitHub, avec classification, risques, autorités et destination de programme.
- Ajout de lots GGCC résiduels dans les vagues W3/W4/MAINTENANCE/CONDITIONAL, sans nouvelle vague parallèle et sans Task runtime précréée.
- Réutilisation explicite des W2 READ, du lifecycle GitHub courant, des gardes Git existantes et des blueprints provisioning/PR-write/destructive existants.
- Historique #88/#89/#90 conservé comme provenance seulement.
- Shell Git libre, raw GitHub API, lecture de valeurs de secrets et bypass des autorités restent interdits.

## 2026-09-24 — W2 GitHub READ R1 completion

- Ajout read-only de `github_get_commits`, `github_get_tree` et `github_get_required_checks` dans l'Integration Slot existant `githubControlPlaneRead`.
- Généralisation additive des parseurs ruleset/checks existants ; aucune seconde autorité GitHub, aucun write authority ajouté.
- Cartographie runtime régénérée : 135 outils, dont 84 READ et 51 WRITE/scoped-write.
- W2 clôturé avec preuve exact-head #1911/#1912 ; seuls les quatre dépendants directs W3 passent planning-ready.
- Aucun runtime Task, Governed Session ou runtime Lock créé par W2.

## 2026-09-24 — W1 readiness handoff

- W1 Program State Convergence clôturé : TB-W1-01..07 DONE.
- W2 GitHub READ R1 devient la seule vague planning-ready avec trois blueprints indépendants et read-only.
- W3/W4 restent bloqués; aucun runtime Task/Session/Lock n'est précréé par le handoff.

## 2026-09-24 — W1 planning coherence gate

- Synchronisation current-first de ROADMAP/TODO/TASKS avec Program Backlog V2.
- UAC et GitHub-first OIDC proof passent des surfaces actives/TODO à provenance accomplie.
- C2/G3 historiques cessent d'être présentés comme NEXT_ACTION runtime.
- GWC blueprints/evolution design exposent un statut post-intégration distinct de leurs champs PRECODE historiques.
- W1-07 devient le seul prochain blueprint planning-ready.

## 2026-09-24 — W1 AF/OD current-first reconciliation

- Ajout d'une matrice post-intégration pour AF-01..36 et OD-01..12 dans la projection GWC existante.
- Les champs historiques restent provenance; les dispositions current-first empêchent tout replay automatique.
- OD-08 et OD-09 restent explicitement deferred et reçoivent deux Task Blueprints planning-only à gates de besoin réel.
- W1-06 devient le prochain lot planning-ready; W2 reste bloqué jusqu'au handoff W1-07.

## 2026-09-24 — W1 GWC/task-registry reconciliation

- Ajout d'une disposition post-intégration current-first aux 18 GWC sans altérer leur provenance PRECODE.
- Les capacités déjà intégrées restent acquises; les seuls résiduels connus sont routés vers les blueprints W2/W3 au lieu de rejouer GWC-0..17.
- Seed task-registry version 3 : `TASK-20260822-001` terminalisé à DONE pour les nouvelles initialisations, sans mutation de la Task Queue live.
- W1-03/W1-04 deviennent les prochains lots planning-ready.

## 2026-09-24 — W1.1 post-UAC baseline freeze

- `TB-W1-01` figé sur `main@d30b06f4c8b72b4888f32397be207798a56b8bb8` avec CI #1867, Governed Deploy #70 et preuves OIDC #172/#173.
- Program Backlog V2 expose désormais cette baseline et passe `TB-W1-01` à DONE ; seuls `TB-W1-02` et `TB-W1-05` deviennent planning-ready.
- `CLAUDE.md` impose explicitement le chargement de Program Backlog V2 et la sélection d'un blueprint READY après reobservation/collision checks.
- Aucun runtime Task/Session/Lock créé ; W2/W3/W4 restent gouvernés par leurs dépendances.

## 2026-09-24 — Program Backlog V2

- Extension existing-first de `program-backlog-convergence.json` en plan de programme V2 machine-readable.
- UAC/PR #154 est reclassé DONE avec ses preuves de merge/deploy/attestation.
- Ajout des vagues W1→W4, maintenance et conditional, ainsi que des Task Blueprints couvrant tout le travail restant.
- Chaque blueprint encode dépendances, Integration Slot, stratégie existing-first, autorités, resource/collision scopes, readiness, gates, RED/GREEN, régression, DONE et handoff.
- Les blueprints sont explicitement planning-only : `createsRuntimeTask=false`; Governed Task Queue/Session/Lock Service restent les autorités runtime.
- W2 est déjà programmé pour les trois READ manquants `github_get_commits`, `github_get_tree`, `github_get_required_checks`.
- Lots destructifs, WRITE enforce, SSH fallback, extra server WRITE, C1 activation et Stablecoin app deploy restent explicitement gated/deferred.

## 2026-09-24 — Universal Agent Coordination — attestation terminale

- PR #154 fusionnée au merge exact `ba9acd1cb15942f37aba2b9a0a45b267ec50d5b4`.
- CI main #1852 / run `36028205563` et Governed Deploy #68 / run `36028205582` : SUCCESS.
- Preuves GitHub OIDC read-only #166/#167 : S1 sur le même SHA, arbre propre, remote fetch read-only, push désactivé, Docker `wealthtech_mcp_ssh_bridge` healthy; fallback SSH non utilisé.
- Aucun bridge interactif, aucune écriture directe S1, aucun takeover de claim, aucun `TASK-*`/Session/Lock runtime UAC créé pour la clôture.
- `PRODUCTION_STATE.json` déclare désormais le baseline fonctionnel attesté `ba9acd1...`; la preuve Live State historique n'est pas requalifiée artificiellement faute de probe GitHub-first direct.
- La réconciliation terminale est docs-only : tout futur merge de cette passe reste un descendant documentaire du baseline fonctionnel attesté.

## 2026-09-24 — Universal Agent Coordination — PR #154

- Généralisation existing-first de l'observabilité agent/session/task/ownership/heartbeat/locks/GitHub/checkpoint sans nouvelle autorité ni nouveau store.
- Heartbeat/liveness strictement séparé de l'ownership : `STALE` et `UNKNOWN` ne libèrent, ne transfèrent et n'autorisent jamais un takeover de Task.
- Ownership dérivé exclusivement du `Governed Task Queue` (`status + ownerGovernedSessionId`); aucun claim store ni claimId fictif ajouté.
- Projection des locks depuis le `Governed Lock Service`; expiration/release d'un lock ne vaut jamais release implicite de Task.
- Compatibilité PRECODE conservée comme provenance historique uniquement, sans réactivation de session/claim/work item.
- Réutilisation du GitHub-first/OIDC read-only fallback existant; aucun bridge interactif requis lorsque GitHub/fallback suffit.
- Extension additive de `mcp_get_current_state_inventory` / Current State resource avec `coordination` read-only : Session, Task, ownership, liveness, locks, collision domains, checkpoint et NEXT_ACTION.
- Scénarios multi-agent, stale/unknown heartbeat, reconnect/resume, HEAD_MOVED, recovery/checkpoint et fermeture terminale validés par les mécanismes/tests existants ou tests UAC ciblés.
- Réconciliation non destructive de PR #154 avec `main@327379a782a7f13940f0edf302dced833b326dca` via merge à deux parents `3c6fc979055922fbb24ea48a86ecbf1516b96d3c`, sans force-push.
- UAC-19 validé exact-head par MCP CI #1843 / run `36027183893` sur `c747f9d6f58fcebe0f123fd32c2c4197c892b8b6`.

## 2026-09-23 — Exhaustive program backlog convergence

- Ajout d'une projection dérivée non exécutable couvrant TODO, ROADMAP, GWC, findings AF, décisions OD, task-registry, intentions historiques et PR #154.
- 34 workstreams current-first avec Integration Slot unique, dépendances, autorités réutilisées, sous-tâches, prochaine action et invariants de non-régression.
- Ajout d'un contrôle automatique de couverture exactly-once et de collision d'Integration Slot.
- `corrected=false` / `OPEN` / `[ ]` ne déclenchent jamais automatiquement du code : les deltas sont d'abord réconciliés contre le main courant.
- PR #154/UAC reste référencée comme travail actif externe, non copiée ni réimplémentée.
- Aucun changement Task Queue, Operational Memory, runtime, S1, permissions ou WRITE gate.

## 2026-09-22 — Historical candidate → post-integration continuity

- Extension existing-first de `bootstrapCandidateConnection()` avec une observation lifecycle GitHub bornée ; aucune nouvelle authority, queue, session runtime, lock, store ou transport.
- Une candidate déjà intégrée est classée `HISTORICAL_CANDIDATE` uniquement si la PR source est mergée, la branche n'a aucun commit unique devant main, le candidate HEAD est lié au HEAD observé et main est en `POST_INTEGRATION_OPERATIONAL_CONTINUITY`.
- Dans ce cas, le redispatch PRECODE est supprimé : `resumeCandidateWork=false`, `currentExecutionRef=main`.
- TDD exact : RED CI #1715, self-review RED #1719, GREEN final #1721.
- PR #146 merge `38f7ab60b4fa30db50536278d2b34ddbcfe2c204`, CI main #1722 et Governed Deploy #63 verts, S1/Docker attestés via GitHub OIDC read-only.
- PR #149 réconcilie le baseline structuré ; merge descendant `3933852cdb40b05b59b06460faa9116715d597a9`, CI #1727, Governed Deploy #64 et preuves OIDC finales verts.
- La branche Claude historique reste immuable comme provenance ; un handoff durable est inscrit sur PR #95.

## 2026-09-19 — Incremental intake continuity and coherence

- Ajout additif de séquençage monotone des `NEW_INFORMATION_INTAKE-NNN`.
- Ajout du `CandidateIntakeContinuityCursor` et des revisions canonical/backlog.
- Ajout du Coherence Gate déterministe et de ses verdicts bornés.
- Ajout de la réconciliation par batch contigu avec `IntakeReconciliationReceipt` digesté.
- Ajout d'un knowledge freshness guard local : HEAD + canonical revision + backlog revision.
- Préservation des deux intakes historiques #001/#002 sans adoption automatique ni réécriture.
- TDD : RED CI #1080, GREEN CI #1081.
- Aucun runtime MCP, Task Queue runtime, lock, main, S1 ou prod modifié.


## 2026-09-19 — GitHub-first PRECODE bootstrap

- Extension additive de `candidateContinuity.ts` avec `resolveCandidateSession()`, `routeCandidateConnectionIntent()` et `bootstrapCandidateConnection()`.
- Connexion PRECODE directe GitHub ; `runtimeMcpRequired=false`.
- Identifiants provider/GitHub conservés uniquement s'ils sont réellement observés ; IDs conversation absents restent `null/UNAVAILABLE`.
- Routage automatique information/continuation/both ; `ASK_USER` uniquement si ambigu.
- Compatibilité ascendante des anciennes candidate sessions sans `connectionInstanceRef`.
- TDD : RED CI #1061, correction de compatibilité CI #1062, GREEN CI #1063.
- Aucun changement live `main`/S1/prod/runtime.


## 2026-09-19 — Candidate multi-agent continuity and conversation reconciliation

- Ajout additif de `src/governedContext/candidateContinuity.ts`.
- Ajout du dispatch PRECODE multi-agent sans Task Queue runtime : reprise du claim courant, dépendances, priorité/séquence et collision domains.
- Ajout d'un intake borné de nouvelles informations de conversation avec réconciliation mémoire/backlog.
- Refus de persister le transcript brut ; contradictions fail-closed vers review.
- Ajout de `tests/candidateContinuity.test.ts` à `test:readonly-safety`.
- TDD : RED #1046, GREEN #1048.
- Nouveau bundle canonique `pr95-candidate-continuity-ready`.
- Aucun merge main, aucune mutation S1/prod, aucun runtime Task/lock, aucun déploiement.


## 2026-09-18 — PRECODE devient construction de candidate évoluée

- Correction sémantique majeure : PRECODE signifie désormais pré-intégration de la version évoluée complète, et non « architecture/doc uniquement ».
- Le gate d'architecture autorise le code candidate sur `claude/ecstatic-edison-v1dyt1`.
- Phases B→F redéfinies : backlog candidate, safety/foundations, cycle d'implémentation branch-local, construction GWC-0..17, acceptance candidate.
- Ajout de 18 work items candidate `GWC-PRE-E-GWC-0..17`.
- Gate machine R4 distingue candidate code autorisé de l'intégration live interdite.
- Vérificateur PRECODE durci pour contrôler cette frontière.
- Nouveau bundle canonique `pr95-candidate-build-ready`.
- Aucune Governed Task runtime créée ; aucun main/S1/prod/deploy touché.



## 2026-09-18 — PRECODE indépendant du bridge OAuth

- Ajout d'une hiérarchie de preuves PRECODE : audits versionnés → GitHub live/artefacts → miroir serveur read-only futur.
- OAuth MCP / `wealthtech_ssh_bridge` n'est plus une dépendance de progression PRECODE.
- Le miroir serveur proposé est GitHub-side, read-only, least-privilege, redacted et sans surface de mutation.
- Les preuves historiques conservent date/SHA/fraîcheur ; absence de preuve fraîche = `UNKNOWN` / `STALE`.
- Aucun workflow serveur, credential, runtime ou déploiement n'a été activé : conception PRECODE uniquement.



## 2026-09-18 — Rétablissement de la frontière PRECODE

- Recentrage de la PR #95 sur la finalisation de la version PRECODE, sans intégration runtime.
- `CLAUDE.md` et la coordination multi-agent précisent désormais que le passage du gate d'architecture n'autorise pas l'intégration réelle.
- `.mcp/gwc-precode-status.json` distingue le catalogue complet `T00→T204` de la plage PRECODE courante `T00→T195`; `T196→T204` reste un plan futur.
- `docs/gwc/canonical-memory/current.json` repointe sur le bundle PRECODE `pr95-precode-gate` et remet `T195/A14` comme travail courant.
- Les observations Phase B/C antérieures sont conservées pour provenance mais ne sont plus la phase d'exécution courante.
- Aucun changement `main`, S1, runtime, Governed Task, lock ou déploiement.



## 2026-09-17 — Flux pré-code exécuté : gate vérifié, AF-34 ouvert puis corrigé

- Exécution de `docs/gwc/PRECODE_ACTION_TASK_FLOW.txt` de `GWC-PRE-000` à `GWC-PRE-GATE-01` sur le head exact. Aucun code runtime, aucune Task, aucun lock, aucun déploiement.
- Ajout de `.mcp/gwc-precode-status.json` : projection de statut par phase, non autoritative, avec références de preuve relisibles et head exact observé.
- `.mcp/gwc-workflow-graph.json` : les 91 arêtes portent désormais `trigger` et `precondition` — 70 `POSTCONDITION_PASS`, 16 `SKIP_CONDITION` motivées individuellement, 4 `REOBSERVE_REQUIRED`, 1 `POSTCONDITION_FAIL`.
- `docs/gwc/BLUEPRINTS.md` : ajout des modèles `M1 EvidenceRef`, `M2 StepAttestation`, `M3 classes de rejeu`, `M4 RecoveryAnchor` et `M5 précondition d'arête`, exigés par les phases `A7`, `A8` et `A5`.
- `docs/gwc/PRECODE_EXECUTION_PLAN.txt` : ajout d'`E2E-22` (résolution de finding de revue) ; 22 scénarios E2E.
- `scripts/gwc-verify.mjs` : refus de toute arête sans `trigger` ni `precondition`, vocabulaire `EDGE_TRIGGERS` borné, cohérence `SKIP`/`SKIP_CONDITION` et `FORWARD`/`POSTCONDITION_PASS`. Correction d'un défaut introduit dans le même lot : le contrôle avait été placé dans une fonction qui ne servait qu'à une sonde synthétique.
- `scripts/gwc-precode-verify.mjs` : recoupement du gate contre la projection de statut — refus d'un `PASS_WITH_EVIDENCE` sans preuve, d'un verdict contredisant le décompte des phases, d'une Task runtime déclarée, ou d'un head exact absent.
- `AF-34` ajouté puis corrigé : le gate déclarait 14/14 phases satisfaites alors que 10/14 seulement étaient vérifiables. Les six conditions de sortie manquantes ont été comblées et le vérificateur contrôle désormais la réalité, plus la déclaration.
- Mémoire canonique : nouveau bundle `pr95-precode-gate` (2 sources, intégrité vérifiée, 6 claims tous `approval_eligible: false`), pointeur `current.json` avancé, bundles précédents conservés immuables.
- Verdict : `GWC_ARCHITECTURE_GATE = PASS`. `GWC_RUNTIME_IMPLEMENTATION = NOT_STARTED`. La Phase B exige une observation live de la Governed Task Queue, indisponible depuis cette session.

## 2026-09-17 — Conception d'évolution détaillée GWC-0..GWC-17 et correction de la CI

- Correctif CI : le job `validate` échouait à `docs:check` (`markdown_inventory_drift`, `markdown_count_drift`, declared 211 / actual 214). `docs/governance/markdown-inventory.json` réaligné sur les 3 sources de `docs/gwc/canonical-memory/pr95-ded/`, régénéré avec `scripts/generate-doc-governance-baseline.mjs` : 211 → 214 Markdown suivis, `categories.documentation` 61 → 64.
- `docs/gwc/BLUEPRINTS.md` : ajout des 18 fiches de conception détaillée `GWC-0`…`GWC-17`, de 13 registres transverses, de la matrice centrale des 73 contrats, du traitement des 12 décisions ouvertes, du registre des 33 findings, des 4 audits globaux et du verdict terminal.
- Ajout de `.mcp/gwc-evolution-design.json` : projection machine de la conception, 18 fiches, 73 contrats rattachés, 33 findings, 12 décisions ouvertes, `runtimeTasksCreated: 0`, `promotedToTaskQueue: false`.
- `scripts/gwc-verify.mjs` : ajout de `verifyEvolutionDesign()` — 18 fiches sans doublon ni manquant, couverture et réciprocité des contrats, classifications bornées, aucun `NEW` sans primitive justifiée, aucune primitive déclarée par deux blueprints, findings rattachés et réciproques, `AF-19`/`AF-22`/`AF-30` chez leur propriétaire, `OD-01` à `OD-12` présentes, 13 registres et 4 audits déclarés, verdict borné.
- Findings ajoutés : `AF-31` (deux fichiers de tests exécutés dans aucune étape CI), `AF-32` (trois outils `operational-write` hors porte d'écriture), `AF-33` (affectations de findings sans définition versionnée cohérente).
- `docs/gwc/REVISION_HISTORY.md` : révision `R3-DED`. `docs/gwc/README.md` : contenu, état et contrôles du vérificateur mis à jour.
- Aucun comportement runtime modifié, aucun outil MCP ajouté, aucune Task créée, aucun lock, aucun merge, aucun déploiement.

## 2026-09-16 — Réconciliation R3 du dossier GWC : corps canonique et blueprints

- `docs/gwc/ARCHITECTURE_73_CONTRACTS.md` devient le **corps canonique** : les 73 Contract Design Sheets au modèle A→BA, baseline `GWC_73_CONTRACT_DESIGN_SHEETS_CANONICAL_R1`. Il ne contient plus aucune affirmation historique.
- Ajout de `docs/gwc/REVISION_HISTORY.md` (R1 → R2 → R3), `docs/gwc/DEPRECATED_CLAIMS.md` (DC-01 à DC-11) et `docs/gwc/archive/ARCHITECTURE_R2_NON_CANONICAL.md` (archive R2 avec bannière non canonique).
- Statut d'architecture : `AWAITING_HUMAN_RATIFICATION` → `READY_FOR_GOVERNED_IMPLEMENTATION`.
- Suppression de `.mcp/gwc-task-seed.json` et de `docs/gwc/BACKLOG.md`, remplacés par `.mcp/gwc-blueprints.json` et `docs/gwc/BLUEPRINTS.md` : 18 blueprints `GWC-0`…`GWC-17`. `TASK BLUEPRINT ≠ GovernedTaskRecord`.
- Suppression de la Task de ratification humaine `TASK-20260916-001` ; aucun human gate générique n'est créé.
- `.mcp/gwc-contracts.json` devient une projection compacte et déterministe de la baseline canonique : `stepId`, `canonicalName`, `contractVersion`, `family`, `profiles`, `executionSemantics`, `integrationClassification`, `canonicalSheetRef`, `blueprintRef`, findings et références de graphe.
- Ajout de `.mcp/gwc-workflow-graph.json` : 80 arêtes, dont 4 à rebours et 7 sauts déclarés. Aucune règle `to > from`.
- Portées de ressource passées au domaine de collision minimal ; aucune portée globale `repository:Patricked-code/MCP`.
- `scripts/gwc-verify.mjs` étendu : contrats, graphe, blueprints, réciprocité des références, propriété architecturale des findings, absence de promotion en Task Queue.
- `docs/governance/markdown-inventory.json` : 208 → 211 Markdown suivis.
- Aucune Task runtime créée, aucune promotion en Task Queue, aucun déploiement, aucune implémentation GWC runtime démarrée.

## 2026-09-16 — Dossier permanent GWC versionné (documentation et données, sans implémentation)

- Ajout de `docs/gwc/` : `README.md` (protocole agent et procédure d'amendement), `ARCHITECTURE_73_CONTRACTS.md` (architecture R2 complète, 73 fiches, AF-01 à AF-30) et `BACKLOG.md` (projection lisible du backlog).
- Ajout de `.mcp/gwc-contracts.json` : les 73 contrats en lecture machine, avec maturité, stratégie d'intégration, nature d'action, autorité principale, slot d'intégration, lot et tâche d'implémentation associée.
- Ajout de `.mcp/gwc-task-seed.json` : 18 tâches candidates au format `TaskRegistrySeed`, en préparation. Ce fichier n'est chargé par aucun code ; seul `.mcp/task-registry.json` est lu par `initializeSeed()`.
- Ajout de `scripts/gwc-verify.mjs` et du script npm `gwc:verify` : vérification déterministe des deux artefacts, avec la même sérialisation canonique que `src/operationalMemory/taskQueue.ts`.
- `docs/governance/markdown-inventory.json` : 205 → 208 Markdown suivis, catégorie `documentation` 55 → 58.
- Aucun comportement runtime modifié, aucun outil MCP ajouté, aucune tâche créée dans la Governed Task Queue, aucun lock, aucun déploiement.

## 2026-09-15 — C2 Repository → Project Resolution fusionnée et déployée

- Ajout additif du resolver C2 `repositoryId → mappingId → projectId` dans le Governed Context existant, avec `RESOLVED/NONE/AMBIGUOUS/UNVERIFIED`.
- Réutilisation de B2 et de l'unique GitRegistry via le candidat V2 dry-run ; aucune activation V2, aucun second registre/store/cache et aucune permission nouvelle.
- Compatibilité historique `Patricked-code/MCP → mcp_bridge` préservée lorsque le mapping porte le `projectId` sans fiche projet dédiée ; toute référence présente mais contradictoire reste fail-closed.
- TDD : RED `f71704db` / CI #933, GREEN `45adc859` / CI #935, RED MCP `6fc9c74b` / CI #937, GREEN `d71ba167` / CI #939, head final `8b71f14f` / CI #943.
- PR #92 fusionnée au merge `46d576e53820eba0360647b6fd96d41dd4a2bbc6`; MCP CI main #944 et Governed Deploy #41 réussis ; GitHub/S1/origin-main/runtime sont alignés sur ce SHA, runtime healthy.
- `TASK-20260915-001` est observée `DEPLOYING` révision 10 avec le même `runtimeRevision`; la réconciliation docs-only reste nécessaire avant `VERIFYING/DONE`.

## Role
Historique factuel des changements du depot MCP.


## 2026-09-13 — AfricaFunds Phase 2 livrée, réconciliation terminale

PR #80 fusionnée depuis le head exact `18355de8d4892685ee4f68b11d1542fb249e838a` au merge `1eac93f631fcf7843d7e768bba7a4125ed00bdbb`; CI PR #841, CI main #842 et Governed Deploy #34 (run `34750625897`) réussis.

Live State `204` : GitHub/S1/origin-main/runtime exact-SHA, S1 propre/read-only et runtime healthy. Le seul DOCUMENTATION_DRIFT exige cette réconciliation descendante des six Markdown via une PR documentaire distincte.

Le dry-run du registre exécuté confirme 1 projet, 5 repositories, 4 mappings, capacités sensibles désactivées et aucune écriture. Aucun code fonctionnel, workflow, secret, permission ou checkout S2 modifié.

#840 à zéro job n'est pas une régression démontrée; #841 est la preuve du head fusionné. Le statut terminal, le checkpoint final, les locks et la fermeture de session restent exclusivement sous Operational Memory; les relire après le déploiement documentaire. Aucun DONE n'est anticipé par cette projection.

Le transport SSH direct indépendant du MCP reste un sujet séparé. La queue runtime doit être relue après clôture; aucune tâche ou permission n'est inférée de la roadmap.

## 2026-09-12 — AfricaFunds Phase 1 compatibility foundation

- `TASK-20260910-001` exécute le design en deux phases approuvé au checkpoint `6ad95c77-fb4b-4abd-bf3f-3a1db74eb142`, sans recréer la tâche après B2.
- La Phase 1 étend l'unique GitRegistry actif avec un champ racine `projects` optionnel et des corrélations mapping optionnelles; l'absence historique reste absente à la lecture/écriture/migration.
- Le candidat GitRegistry V2 dry-run accepte les projets sans être activé et valide identifiants uniques, références repository/mapping et invariants `HISTORICAL_VHOST` non Git/inactif/non déployable.
- RED ciblé : 1 test historique vert et 5 échecs attendus avant code. GREEN : 6/6 ciblés, 363/363 complets, typecheck, build, 204 Markdown gouvernés, cartographie, secrets et diff-check verts.
- PR #78 fusionnée sous garde du head exact `f7800966119601e336c480da6f2f98eafe6e6e70` au merge `b747dfc7f67786a40c19c285dbcdb3a07b78d5c0`; MCP CI #824 `validate` a réussi sur le head exact.
- Live State `175` atteste GitHub/S1/origin-main/runtime exact-SHA, S1 propre/read-only et runtime healthy sur le merge; le blocker restant est uniquement `DOCUMENTATION_DRIFT`.
- Aucun projet AfricaFunds actif n'est encore ajouté, V2 reste dry-run, aucun outil/registre/store/cache/observateur/permission/WRITE gate n'est créé ou élargi et aucun dépôt/checkout/vhost S2 n'est muté.
- Le transport GitHub Actions → SSH → S1 reste un lot séparé et ne fait pas partie de `TASK-20260910-001`.
- Cette modification est la réconciliation strictement Markdown nécessaire avant le gate `FULLY_ALIGNED` et le démarrage de la Phase 2.

## 2026-09-11 — B2 Repository Resolution livré fonctionnellement

- `TASK-20260909-001` implémente le design SLOT-07 approuvé au checkpoint `0c6299c9-9f62-477f-907b-f97eb2ffbe4c` depuis `main@efb09ce7eeba85122b01c7fa48d99e967b7cdb7c`.
- Le resolver pur privilégie `ConnectionContext.repository`, utilise seulement owner/repo de GitRegistry V1 en fallback et produit `RESOLVED/NONE/AMBIGUOUS/UNVERIFIED` avec provenance, fraîcheur, reason codes et candidats bornés.
- `src/tools/durableAccounts.ts` expose un batch éphémère réutilisant exactement le credential B1 ; `/repos/{owner}/{repo}` est assaini et ne projette ni token, chemin, scopes, permissions ou erreur brute.
- Le collecteur/cache/service/dashboard Governed Context existant reçoit une projection optionnelle backward-compatible ; cache miss et stale restent fail-closed.
- Un registre V1 absent, corrompu ou structurellement invalide est `UNAVAILABLE`, jamais transformé en faux `NONE`; le lecteur historique reste inchangé.
- La revue TDD a corrigé la priorité des statuts : un 404 est `UNVERIFIED` avec visibilité incertaine, jamais `NONE`.
- La self-review TDD refuse aussi les registres de plus de 1 000 mappings au lieu de créer une fausse résolution par troncature, exige la cohérence `user/organization` avec B1 et dérive les reason codes du statut observé, avec une exception bornée pour distinguer `AUTH_MISSING` d'une indisponibilité API.
- Aucun nouvel outil, registre, store, cache, observateur, Session Manager, permission, Policy V3, activation GitRegistry V2 ou écriture S1 n'est introduit. Le WRITE gate reste `shadow`.
- La branche concurrente incompatible a été neutralisée par un descendant non destructif `3bad842b1bfe8bdcd7289201f6a696fb84168e34`; aucun force-push ni effacement d'historique.
- La première revue indépendante n'a trouvé aucun défaut critique mais a bloqué la livraison sur le cache identity-scoped, les collisions d'inputs invalides, le bornage avant parsing, la conservation de `observedAt` stale et les segments `.`/`..`. Le commit RED `e81e3cd` échoue sur six assertions ciblées (`38/44`) ; le GREEN `ffc4c96` les rend toutes passantes.
- Le second passage indépendant conclut `READY`, sans finding Critical/Important/Minor, avec 76/76 tests ciblés B1/B2/cache. La collecte identité-scopée réobserve désormais les autorités tandis que `getCurrent()` et le cache non scopé conservent leurs contrats historiques.
- Validation locale acquise : 357/357 tests, typecheck, build, secrets, 202 Markdown gouvernés, cartographie et Current-State Evidence sans contradiction. La commande enveloppe `tsx --test` reste interdite par l'IPC de cette sandbox (`EPERM` sur le socket CLI) ; les mêmes tests sont inclus dans la suite complète exécutée avec `node --import tsx --test`.
- La PR #75 a été fusionnée sous garde du head exact `dd2a9a7894f928aa5dac886c79dc269ea3838a7b` au merge `f2c90902a627ee9209d805403e584f3123a0453a`. MCP CI main #811 et MCP Governed Deploy #29 ont réussi sur ce SHA.
- Live State `163` atteste GitHub main, S1 HEAD/origin-main et runtime healthy au SHA exact `f2c90902a627ee9209d805403e584f3123a0453a`, S1 propre/read-only et l'image OCI `sha256:f4873739812999349d57f4dd02337cf2e873c81e9bfd938e53a86bedebb9334a`.
- La réconciliation Governed Context observe B2 `RESOLVED/CURRENT` depuis `ConnectionContext` pour `github:Patricked-code/MCP`, GitHub repository ID `1285534440`, sans reason code, incertitude ni permission dérivée ; B1 reste `RESOLVED/CURRENT` sur le même contexte d'authentification.
- La tâche est passée à `VERIFYING` révision 7 après l'attestation technique, puis est revenue explicitement à `IN_PROGRESS` révision 8 pour la réconciliation descendante strictement documentaire. Aucune clôture `DONE` n'est anticipée avant son CI/merge/déploiement et Live State `FULLY_ALIGNED`.

## 2026-09-09 — B1 GitHub Identity Resolution livré et clôturé

- `TASK-20260907-001` a exécuté le design approuvé sur `mcp/github-identity-resolution-20260907`, PR #73, depuis `main@aa57b07cd3ba514df7b1ceb8cc60ab1587e15620`, puis a été clôturé séparément après sa réconciliation documentaire PR #74.
- `.mcp/identity-policy.json` passe en V2 strictement additive : `goal`, `currentSignals`, `limits`, `s1GithubDeploymentIdentity` et `requiredSuiviFields` restent obligatoires et inchangés sémantiquement ; seul `githubPrincipalBindings` est ajouté.
- Le binding `oauth:wealthtech-mcp-admin` → utilisateur GitHub `Patricked-code` s'applique uniquement au contexte déjà prouvé `Patricked-code/MCP`, avec effet `IDENTITY_ONLY`. Il est non global, non exclusif, réversible et extensible à d'autres comptes ou repositories.
- Le chemin durable existant est réutilisé : `data/github-accounts.json` sélectionne une connexion configurée, le secret storage fournit le credential sans l'exposer, le même observateur borné `GET /user` prouve le principal GitHub, puis le collecteur/cache GitHub existant compose la projection Governed Context.
- Les résultats `RESOLVED`, `NONE`, `AMBIGUOUS` et `UNVERIFIED` sont fail-closed, avec provenance, fraîcheur et reason codes ; un utilisateur authentifié reste distinct des organisations accessibles.
- Aucun `identity-registry.json`, nouveau registre, store, Session Manager, cache, observateur, outil MCP ou permission n'est créé. GitRegistry V2 reste réservé aux mappings repository/projet/serveur/domaine ; les Effective Capabilities restent au SLOT-11 et le WRITE gate reste `shadow`.
- TDD publié : RED purs `8c570f96a94a492846b5df618f6b7383ba36a510`, GREEN purs `bbec96d87c46b9bea398ef5594ba278bfd48142d`, RED intégration `476e0b26d1eeadac30afdee1ec73b5781516c320`, GREEN intégration `7830fb5ad0fdc385332259439600df357ea8ed13`.
- La self-review exact-head a détecté avant merge qu'un futur contexte de compte configuré mais non vérifié pouvait encore être sélectionné. Le RED de revue `a9a0131ae3ce68f1b234448de242d314c8f202df` reproduit cet écart ; la correction fail-closed exige désormais `accountVerified` et retourne `GITHUB_IDENTITY_ACCOUNT_CONTEXT_UNVERIFIED` sinon.
- Le contrôle pré-merge a ensuite bloqué la fusion sur deux findings P2 : un profil public d'organisation pouvait être confondu avec une appartenance authentifiée, et des contextes observés via un autre credential pouvaient être projetés. Les nouveaux RED ciblés reproduisent ces deux écarts. La correction réutilise le même observateur durable : appartenance active `GET /user/memberships/orgs/{owner}`, corrélation opaque limitée à une collecte et filtrage strict au credential sélectionné, sans nouveau store/cache/registre ni permission.
- Validation finale de revue : RED `631b5070f201950d2cdcc73363df8004d4ab5fec`, GREEN `9b1a572ab0362aeefa5e13f425225e1f510704b7`, 43 tests B1 ciblés, 310 tests complets, typecheck, build, documentation (200 Markdown), cartographie, preuve current-state, secrets et diff verts ; MCP CI #777 réussie et les trois threads de la PR #73 résolus.
- PR #73 fusionnée sous garde du head exact `9b1a572ab0362aeefa5e13f425225e1f510704b7` au merge `208b8744810a23e48a4282450786805e7ff18845`; MCP CI main #778 et MCP Governed Deploy #27 ont réussi.
- Live State `96` atteste GitHub main, S1 HEAD/origin-main et runtime healthy sur `208b8744810a23e48a4282450786805e7ff18845`, S1 propre/read-only et image OCI `sha256:4bdb9524dd1ace6d700c95b27dab1c12c19d55cbf6e95aa7e9d671fade437401`.
- La projection runtime résout le binding `oauth-wealthtech-mcp-admin__patricked-code__patricked-code-mcp` en `RESOLVED` : principal GitHub authentifié `Patricked-code` (`githubUserId=270385782`, type `user`), contexte sélectionné `Patricked-code`, freshness `CURRENT`, aucun reason code et aucune permission dérivée. `chainsolutions-wealthtech` reste un contexte organisationnel accessible distinct, vérifié via le même credential.
- La contradiction documentaire résiduelle a été levée par la PR #74 ; `observedHeadSha` et `runtimeRevision` ont été attestés à `efb09ce7eeba85122b01c7fa48d99e967b7cdb7c`, puis `TASK-20260907-001` a été transitionné à `DONE` révision 19 avant l'enregistrement de B2.
- Rollback : avant merge, fermer/revert la PR ; après merge, revert gouverné exact via PR puis déploiement normal GitHub → S1. Aucun backfill ni migration destructive n'est requis.

## 2026-09-01 — Governed Connection Context minimal

- `TASK-20260901-001` part de `main@184107d5705248427d322922077d18f51e133c15` sur `mcp/project-context-resolution-20260901`, Draft PR #67.
- Ajout d'un `ConnectionContext` strict, versionné, optionnel et sanitizé dans le `GovernedSessionRecord` existant; aucun store, manager, registry ou outil parallèle.
- Les nouvelles sessions OAuth persistent un identifiant logique stable, le principal et le `clientId` déjà assainis; les credentials partagés persistent explicitement `null`; les sessions historiques sans champ restent lisibles et reprenables sans backfill.
- RED `7335e3fdb0812402d4ed3cd570e9909beb74c475` : module absent, 260/261 tests réussis. RED `28b3bf45c903f43f56bd8b90921a34236f707f03` : deux assertions de persistance ciblées échouent tandis que la compatibilité historique passe.
- GREEN `994b71de97beeb14b48cbd8ad501f9844b145764` : création OAuth/partagée validée. `6088a707c8a2e580cc0467adbae06873c73f4265` : stabilité attach/heartbeat/checkpoint/pause/resume et absence de migration implicite validées.
- Head fonctionnel `2f9d752e5c2c9c4eff98138b67a3bd96b6561656` : les surfaces existantes open/get/list/resume exposent le même contexte assaini sans token, transport brut, resume secret ou hash; CI complète réussie.
- Aucun changement d'authentification, serveur MCP, GitRegistry, Governed Context, Bootstrap Receipt, WRITE gate, Autodeploy, S1 ou runtime. Rollback : revert des commits du lot; les enregistrements historiques demeurent valides grâce au champ optionnel.
- `ROADMAP.md` décompose désormais A2 en A2.1 (contexte minimal) et A2.2 (preuve cliente vérifiée), garde les statuts dynamiques dans leurs autorités et interdit de déclarer le lot livré avant l'attestation complète.

### Livraison gouvernée du lot A2.1

- La Draft PR #67 a été fermée sans fusion après l'échec avant mutation de sa transition Ready; la PR #68 a poursuivi la même tâche, branche et portée sans créer d'autorité parallèle.
- La revue PR #68 a identifié un finding P2 : une validation de contexte pouvait échouer après `TransportBindings.bind`. Le RED `f3b4bacd1d8a6975d33c949372cda6f1d1d2d523` a reproduit le binding orphelin comme unique échec (`271/272`).
- Le GREEN `81832e1b702a8dfe10cda5634d6092fb3a177142` construit et valide le contexte avant tout binding; MCP CI #713 passe `272/272` et la revue exact-head ne trouve plus de blocker.
- PR #68 fusionnée au SHA `024f6ad4c047614bdfaea0e317f371b789f60136`; CI main #714/#715 et MCP Governed Deploy #24 réussis.
- GitHub main, S1 HEAD, S1 origin/main et runtime healthy sont attestés au même SHA; aucun changement OAuth, GitRegistry, Bootstrap Receipt, WRITE gate ou chemin de déploiement.
- La réconciliation documentaire PR #70 a été fusionnée depuis `59de3687bf1b2439a24f092257236fb3f559feee` au merge `c87598ddab01131eb8d3b9bad35f9d0cbdc2a5d4`; CI PR #745, CI main #746 et Governed Deploy #25 ont réussi.
- Live State `83` a attesté GitHub/S1/runtime/documentation `FULLY_ALIGNED`, S1 propre et le runtime healthy sur le merge exact. Operational Memory a ensuite clôturé `TASK-20260901-001` à `DONE` révision 10, checkpointé, libéré son lock et fermé sa session.
- `TASK-20260901-002` porte uniquement la projection documentaire finale dans `ROADMAP.md`, `TODO.md`, `TASKS.md`, `SUIVI.md`, `CHANGELOG.md` et `DECISIONS_LOG.md`. B1 et les lots suivants restent non enregistrés; aucun code, workflow, policy, secret, WRITE gate, S1 ou runtime n'est modifié.

## 2026-08-31 — Automatic Governed Connection Bootstrap stabilisé et déployé

- PR #60 : premier lot de bootstrap automatique fusionné et déployé au SHA `211a7de7940f115aa997f404927a8e0c9ace9055`.
- Une observation runtime a exposé un churn de révision sur transports MCP éphémères : `66 → 67 → 68`, rendant les écritures optimistes inexécutables.
- TDD RED : CI #626 a obtenu `actual RESUMED / expected ATTACHED`; CI #628 a confirmé l'absence du reason code serveur.
- GREEN final : les sessions `OPEN`/`ACTIVE`/`PAUSED` utilisent `ATTACHED` sans mutation durable; `EXPIRED` conserve `RESUMED`; `NONE`, `AMBIGUOUS`, `IN_USE` et le refus des credentials partagés restent fail-closed.
- Le head exact `2e8fa683296f4f1bf53b9875104598696ba9c6e2` a passé la CI PR #645, run `33442649238`, job `99654287301`, avec `258/258` tests, typecheck, build, documentation, gouvernance, secrets et whitespace réussis.
- PR #62 fusionnée sous garde du SHA exact au merge `878a1646fc7e5928cdb7951a3d2ad1f0639a1d53`; CI main #646 et MCP Governed Deploy #19 ont réussi.
- Live State `63` atteste GitHub/S1/runtime alignés sur `878a1646fc7e5928cdb7951a3d2ad1f0639a1d53`, S1 propre/read-only et Docker healthy. Trois lectures production restent à `sessionRevision=68`.
- La présente modification est la réconciliation docs-only descendante requise avant la clôture Operational Memory. Aucun code, workflow, secret, OIDC, Autodeploy, WRITE gate ou fichier S1 n'est modifié.

## 2026-08-29 — Candidate Unified Operational Work State

- Ajout additif de `src/governance/operationalDecision.ts` pour dériver `CapabilityReality`, `TaskReality` et `GovernanceDecision` à partir des autorités existantes, sans nouveau store ni nouvelle source de vérité.
- Enrichissement de Governed Context et du contexte GitHub avec branche/head de travail, PR, checks exact-head, reviews, threads, ruleset, ownership, activité, fraîcheur/cache, reality projections et décision opérationnelle bornée.
- Ajout de l'observabilité correspondante dans le dashboard sans nouveau collecteur parallèle.
- Observer Before Actor est intégré au chemin réel : une session sans `workBranch` utilise la branche portée par la tâche courante avant le fallback d'entrée, et les reason codes GitHub observés sont propagés à `GovernanceDecision` lorsque l'opération exige GitHub.
- TDD de clôture : le test d'intégration a d'abord exposé la branche non propagée, puis le reason code GitHub manquant; les deux gaps ont été corrigés par deux changements minimaux dans `src/governedContext/service.ts`.
- Validation fonctionnelle fraîche au head `34d51247c021524f4c3e03824c938529bc831743` : MCP CI `33236805556`, job `99059095387`, avec typecheck, build, docs, gouvernance, secrets, read-only safety et whitespace diff tous réussis.
- Compatibilité : WRITE gate toujours `shadow`; aucun nouveau store, aucune migration, aucun changement OIDC/Autodeploy/2FA/`ENABLE_WRITE_TOOLS`/`allow_write`, aucun push direct `main` et aucun contrat historique supprimé ou renommé.
- Rollback : revert des commits du chantier sur la branche gouvernée; les nouvelles projections sont additives et ne remplacent ni Live State, ni Operational Memory, ni Governed Task Queue, ni GitHub.

## 2026-08-28 — Correction PR #52 fusionnée et déployée

- PR #52 fusionnée par squash avec garde `expected_head_sha` au SHA `fff44ff2db386942730a67f3884980c7824cae7f` ; arbre exact `4655f4aaa8b79557bf1fbb23651faa7e72a7021d`.
- CI PR #485 (`33213114008`), CI main #486 (`33214825660`) et Governed Deploy #14 (`33214825772`, job `98996005106`) réussis.
- GitHub, S1, `origin/main`, image OCI et runtime attestés au SHA exact ; S1 propre/read-only, Docker running/healthy, image `sha256:c616dd31923a574ab276805a1f4cd1066399c5858d37f9acbce8ac7cb565d588`.
- Live State `39` expose le catalogue corrigé 111 outils, 2 resources, 68 lectures et 43 écritures ; le seul écart restant avant cette candidate est la réconciliation documentaire.
- Les trois threads tardifs PR #49 ont reçu les preuves de correction et sont résolus.
- WRITE gate toujours `shadow`; aucun changement OIDC, Autodeploy, 2FA, `ENABLE_WRITE_TOOLS`, `allow_write` ou activation `enforce`.

## 2026-08-28 — Candidate corrective Mandatory Agent Bootstrap V1

- Réattribue de manière idempotente les tâches non terminales dont la session propriétaire est `CLOSED`, ou `EXPIRED` au-delà de `resumeGraceSeconds`, en conservant branche, PR et corrélations SHA/runtime.
- Limite `currentTask` à la Governed Session liée au transport appelant, uniquement si la session est utilisable et la tâche non terminale.
- Refuse les mutations de tâche depuis les sessions `CLOSED` ou `EXPIRED`.
- Lit la preuve current-state depuis les blobs Git du `evidenceHead` ; un working tree sale ne peut plus être attribué au commit observé.
- Classe `mcp_get_work_queue` et `mcp_get_governed_task` en `read`, tandis que claim et transitions restent `operational-write`.
- Catalogue candidat : 111 outils, 2 resources, 68 lectures, 43 écritures, digest `cfd5f18490f25ce79b4afbda36a9eda48453a7098237f73b39aa804a4cd43aad`.
- TDD : huit échecs RED ciblés, puis `50/50` ciblés et `228/228` en régression complète ; typecheck, build, docs, cartographie, preuve current-state, secrets et diff réussis.
- Compatibilité : changement additif sans nouveau store ou moteur ; WRITE gate maintenu en `shadow`, OIDC/Autodeploy/2FA/`ENABLE_WRITE_TOOLS`/`allow_write` inchangés.
- Rollback : revert du commit correctif unique ; aucun schéma historique n'est supprimé et les données de tâche existantes restent lisibles.

## 2026-08-28 — Corrections de revue de la Draft PR #52

- Les sessions encore actives ou expirées mais reprenables constituent désormais l'ensemble positif des propriétaires conservables ; une session terminale déjà supprimée rend donc sa tâche réclamable au prochain cycle.
- Un coordinateur mémoire partagé sérialise rétention, reprise, fermeture, expiration et les trois mutations de tâche afin de fermer la course inter-stores sans fusionner les stores.
- Le seed de tâche est initialisé avant l'exposition HTTP/MCP ; les outils `readOnlyHint` et le Current-State Inventory ne déclenchent plus d'écriture.
- Toutes les commandes Git de preuve désactivent les replacement refs et l'horodatage est résolu depuis le SHA capturé dans `evidenceHead`.
- L'audit de tâche reste best-effort conformément au contrat historique : la persistance métier n'échoue pas si le journal échoue, et aucun faux événement rétroactif n'est fabriqué.
- Validation post-review : ciblée `51/51`, complète `234/234`, typecheck, build, cartographie et diff verts ; head fonctionnel GitHub `0a67259195ad90d4e2e945201133de1047b6c553`.
- Rollback : revert du commit post-review ; le coordinateur est en mémoire, sans migration ni schéma persistant.

## 2026-08-22 — Mandatory Agent Bootstrap & Work Orchestration V1

- Catalogue runtime dérivé des registrations MCP : 111 outils, 2 resources, contrats triés et digestés ; `.mcp/function-cartography.json` est généré et vérifié en CI.
- Preuve current-state read-only dérivée du clone Git suivi : modules, imports, routes, Markdown, audits, historique, politiques, Task Registry et digests.
- Live State reçoit des sections additives `capabilities`, `governance`, `auditBaseline` et `inventory` ; `stateVersion` ignore les dates seules et suit les digests.
- Operational Memory reçoit une Task Registry versionnée, une queue atomique, l'ordre priorité/séquence, les dépendances, conflits, claims et transitions optimistes.
- L'acquittement de contexte crée un Bootstrap Receipt sanitizé ; Governed Context compose receipt, current state, queue et prochaine tâche.
- Six surfaces MCP additives exposent l'inventaire et la queue. Le dashboard, l'onboarding réel, le journal et le WRITE gate `shadow` sont enrichis.
- Compatibilité : 92 contrats historiques inchangés ; aucune modification d'OIDC, Autodeploy, 2FA, `ENABLE_WRITE_TOOLS`, `allow_write` ou enforcement bloquant.
- Rollback : revert des commits de la branche unique ; stores et champs nouveaux sont additifs et les sessions historiques sans receipt restent lisibles.

## 2026-08-12 — Redémarrage MCP réellement recréé et santé fail-closed

- `buildMcpRestartCommand()` impose désormais `docker compose up -d --build --force-recreate` afin qu'un bootstrap ne soit plus déclaré redémarré lorsque Compose conserve le conteneur existant.
- Le contrôle local `/health` devient bloquant avec timeout ; l'ancien `|| true` qui masquait un runtime indisponible est supprimé.
- Test de non-régression ajouté au contrat de déploiement runtime.
- Preuves locales : test RED observé sur l'ancienne commande, puis 118/118 tests, typecheck, build, `docs:check`, scan de secrets et `git diff --check` réussis.
- Rollback : rétablir la commande précédente dans `src/tools/mcpRuntimeDeploy.ts` et son test associé ; aucun schéma, secret, remote ou volume n'est modifié.

## 2026-07-09 - Bootstrap documentaire MCP
- Creation progressive des fichiers Markdown racine manquants.
- Conservation des fichiers deja presents sans ecrasement.
- Serveur confirme : /opt/apps/wealthtech-mcp-ssh-bridge.
- Depot attendu : Patricked-code/MCP.
- Branche : main.
- Limite : documentation seulement, aucun secret, aucune suppression, aucun deploiement.

## Regle
Chaque changement visible doit indiquer date, fichier, raison, impact, tests et rollback si applicable.

---

## 2026-07-09 — Validation production MCP GitHub ↔ serveur

- Ajout et validation de la gouvernance GitHub ↔ serveur MCP.
- Commit de référence : `fbc7c97 docs: formalize MCP GitHub production governance and inventory`.
- Validation Docker Compose réussie.
- Validation endpoint local `/health` réussie.
- Validation endpoint public `/health` réussie.
- Validation endpoints OAuth `.well-known` réussie.
- Validation `/mcp` sans token : `401 Unauthorized`, comportement attendu.
- Aucun secret critique ajouté.
- Aucune suppression destructive effectuée.

---

## Règle permanente — double présence, non-régression et amélioration continue

GitHub est la source versionnée.
Le serveur MCP est la source exécutée.
Les deux doivent toujours être vérifiés ensemble avant et après toute intervention.

Toute intervention humaine, IA ou automatisée doit respecter :

- non-régression obligatoire ;
- amélioration continue obligatoire ;
- aucune suppression destructive sans sauvegarde, justification et validation ;
- aucun secret dans GitHub ;
- vérification GitHub + serveur avant modification ;
- documentation dans `SUIVI.md` après modification ;
- vérification service, logs et endpoints après déploiement.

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

- Durcissement du garde-fou read-only : la commande `cp` est détectée comme commande shell autonome, sans bloquer les chemins ou mots contenant `mcp`.
- Ajout d'un test dédié `test:readonly-safety`.
- Ajout d'une CI GitHub Actions minimale pour PR et branches `mcp/*`.
- Mise à jour documentaire public-safe de l'état courant : `main` et S1 sont alignés sur `f92f621`.
- Traçage de l'exception : `f92f621 fix(oauth): accept Claude and ChatGPT MCP resource aliases` contient aussi `durableAccounts` et semble être arrivé sur `main` sans PR visible. Ce chemin ne doit pas être répété.
- Aucune action production, aucun redémarrage, aucun déploiement, aucun nettoyage, aucun merge de PR #10.

## 2026-07-12 -- Phase 4 correction contrôlée de la PR #11

- VÉRIFIÉ : renforcement du garde-fou read-only contre `cp`, les séparateurs, substitutions, wrappers et shells `-c`, sans bloquer les commandes MCP légitimes inventoriées.
- VÉRIFIÉ : extension des tests à toutes les familles déclarées et aux commandes exactes de scan/recherche.
- VÉRIFIÉ : CI limitée en permissions, temporisée, sans credentials persistants et avec contrôle effectif base/head.
- VÉRIFIÉ : retrait de `MCP_MASTER_REFERENCE.md` pour éviter une nouvelle source documentaire concurrente.
- PARTIELLEMENT VÉRIFIÉ : S1 a restitué le préfixe `f92f621`, pas le SHA complet ; le working tree suivi était propre, mais les fichiers ignorés n'ont pas été audités exhaustivement.
- NON VÉRIFIÉ : identité du commit embarqué dans l'image Docker active.
- NON EXÉCUTÉ : aucune fusion, aucun déploiement, aucun redémarrage et aucune modification serveur.
- Prochaine action unique : nouvelle revue complète de la PR #11 et de sa CI.

## 2026-07-13 -- Outil de synchronisation GitHub vers S1

- PR #11 revue, approuvée et fusionnée dans `main` au commit `38c9990`.
- Ajout de l'outil contrôlé `mcp_sync_from_github_s1`.
- Synchronisation limitée à `Patricked-code/MCP:main`, dépôt propre et fast-forward uniquement.
- Ajout de tests de syntaxe et de garde-fous ; aucune commande destructive ou réécriture d'historique autorisée.
- Build et redémarrage volontairement séparés de la synchronisation Git.
- Aucun déploiement serveur exécuté dans cette branche.

## 2026-08-05 — Préservation du runtime MCP

- Snapshot forensique créé et hashé.
- Baseline `097dac9` testée avec succès.
- Runtime récupéré dans la branche `mcp/recover-runtime-drift-20260805`.
- Commit de récupération : `7c8d9f782ae3195197345257f38fbc400504a848`.
- Build récupéré identique au runtime actif.
- Branche publiée sans modification de main.
- Aucun déploiement ni redémarrage effectué.

## 2026-08-05 — Diagnostic d’autorisation GitHub PR reconstruit

- Ancienne PR #21 conservée comme historique, sans fusion.
- Nouvelle branche : `mcp/github-pr-auth-diagnostics-rebased-20260805` depuis `main@3f79184eb6a647b39596ff408baa50c4a0c23c01`.
- Ajout du module read-only `src/github/authorizationDiagnostics.ts` et de l’outil `github_pr_authorization_diagnostic`.
- Probes séparées : utilisateur authentifié, dépôt, liste des PR et PR ciblée.
- Durcissements : HTTPS obligatoire, allowlist d’hôte, timeout borné, classification correcte des `404` et aucune fuite du credential.
- Tests `tests/githubAuthorization.test.ts` intégrés à `test:readonly-safety`.
- Runbook ajouté sous `docs/runbooks/GITHUB_PR_AUTHORIZATION_DIAGNOSTIC.md`.
- Aucun changement de production, aucun déploiement et aucun redémarrage S1.

## 2026-08-05 — Fondations GitHub MCP terminées

- PR #18 fusionnée : documentation canonique et reprise non destructive.
- PR #25 fusionnée : diagnostic GitHub PR strictement read-only.
- PR #26 fusionnée : catalogues READ et WRITE disjoints et testés.
- PR #27 fusionnée : GitRegistry v2 dual et dry-run uniquement.
- `main` atteint `618f4020ac69801dd53f624e5cd188fc6d76cc24`.
- Ruleset `protect-main` actif ; issue #24 clôturée.
- Anciennes PR #21, #22 et #23 fermées sans fusion après reconstruction.
- CI des PR #25, #26 et #27 entièrement réussie.
- État final consigné dans `docs/audits/2026-08-05/MCP_FOUNDATIONS_FINAL_STATE.md`.
- `PRODUCTION_STATE.json`, `TASKS.md` et `TODO.md` actualisés.
- Aucun changement S1/S2, aucun build ou restart de production, aucun déploiement et aucune migration du registre actif.
- Prochaine action unique : attestation S1 read-only après reconnexion du connecteur `wealthtech_ssh_bridge`.

## 2026-08-09 — Durcissement de l'identité GitHub de déploiement S1

- Remplacement dans `mcp_sync_from_github_s1` de l'alias autorisé
  `github.com-mcp-patricked-rw` par `github.com-mcp-patricked-ro`.
- Refus de toute synchronisation si `remote.origin.pushurl` n'est pas exactement
  `disabled://mcp-s1-read-only`.
- Ajout d'un test comportemental exécutant le préflight Git dans des dépôts
  temporaires : ancien alias refusé, push actif refusé, configuration read-only
  acceptée jusqu'au fetch.
- Ajout d'une procédure de rotation et de rollback sans secret dans
  `docs/runbooks/S1_GITHUB_READ_ONLY_DEPLOY_IDENTITY.md`.
- Mise à jour de `SUIVI.md`, `TASKS.md`, `DECISIONS_LOG.md` et des politiques
  `.mcp`.
- Production non modifiée dans ce commit ; la rotation S1 reste une opération
  post-fusion contrôlée.

## 2026-08-09 — MCP Live State Engine V1 — branche de livraison

- Ajout d'un modèle d'état partagé GitHub/S1/runtime/documentation avec verdict déterministe, contradictions, prochaine action, fraîcheur et `stateVersion` sémantique.
- Ajout du store atomique `/app/data/mcp-live-state.json` en permissions `0600`.
- Ajout de collecteurs GitHub dynamique, Git S1 read-only, Docker borné et signaux documentaires ciblés.
- Ajout d'une réconciliation initiale puis toutes les 60 secondes avec protection contre les exécutions concurrentes et dégradation explicite en cas d'échec.
- Ajout des outils MCP read-only `mcp_get_live_state` et `mcp_reconcile_live_state`.
- Ajout de la provenance OCI : le build Docker reçoit le HEAD S1 et le publie dans `org.opencontainers.image.revision`.
- Réutilisation du déployeur MCP existant ; aucune seconde voie de déploiement n'est créée.
- TDD vérifié par cycles RED/GREEN GitHub Actions pour réconciliation, stockage, collecteurs, provenance, moteur et outils.
- Dernière validation fonctionnelle avant consolidation documentaire : typecheck, build, docs check, scan secrets, suite read-only et `git diff --check` tous réussis.
- Limitation connue : injection directe du résumé dans `get_project_context` différée parce que la mutation de `src/tools/readOnly.ts` a été bloquée par le filtre de sécurité du wrapper ; les deux outils Live State sont néanmoins enregistrés dans le chemin read-only global.
- Aucun déploiement S1/Docker n'est déclaré à ce stade : le connecteur S1 doit être réinvocable et le préflight doit être refait après merge.
- Rollback : précédent commit/image MCP connu bon, sans réécriture d'historique ; le state file runtime peut rester inutilisé.

## 2026-08-12 — Reprise post-fusion et cohérence de l'état de production

- PR #39 confirmée fusionnée au commit `989dcefd90b8820f27af70f2ce18dc4a7685f6e1`.
- CI post-fusion `MCP CI #295` réussie ; workflow de déploiement push correctement gated avec étape réelle `skipped` sous `pushEnabled=false`.
- Préflight S1 strictement read-only : `main@d3bcac0…`, arbre propre, diff vide, fetch read-only, push désactivé, conteneur healthy.
- Écart confirmé : GitHub contient les PR #38/#39, S1 reste au commit de la PR #37 ; révision OCI non attestée.
- Blocage confirmé : `mcp_sync_from_github_s1` existe dans le code S1 mais n'est pas callable depuis le catalogue ChatGPT courant.
- Ajout d'une validation sémantique de `PRODUCTION_STATE.json` à `docs:check`, avec tests RED/GREEN sur les contradictions GitHub/S1/runtime et les snapshots antérieurs à la PR #39.
- Aucun sync, build, restart, patch S1, `workflow_dispatch` ou activation automatique exécuté.

## 2026-08-13 — Bootstrap manuel attesté et activation gouvernée préparée

- Workflow manuel `31655087215` réussi au SHA exact `8fb075dd55a3b94ed620527f11b2a77f88627188`.
- GitHub, S1, `origin/main`, OCI et runtime réattestés égaux ; Docker healthy ; health/OAuth/MCP validés ; rollback `not_needed`.
- Surface Markdown courante : 189 Git + 26 runtime-only = 215 ; photographie historique 209 conservée séparément.
- Correction P2 : polling readiness borné pour `restart_mcp_bridge_s1`, avec RED `31657464793` et GREEN `31657546033`.
- Artefact CI : suppression des sept candidats historiques codés en dur ; parité exacte source/artefact testée, RED `31657669105`, GREEN `31657781749`.
- PR #42 prépare `pushEnabled=true` ; la preuve automatique par push reste en attente de fusion et d’attestation.

## 2026-08-13 — Premier déploiement automatique exact-SHA attesté

- PR #42 fusionnée à tête verrouillée au commit `9be5095cbf722cf8c5d1cd02bfc40ca32f93edd7` après CI finale `31658220076` entièrement verte.
- Le push sur `main` a déclenché la CI `31658327373` et le déploiement gouverné `31658327435`, tous deux réussis.
- Job GitHub `94317597740` : étapes `Resolve deployment gate` et `Deploy exact main SHA through MCP` exécutées et réussies.
- Job MCP `mcp-s1-31658327435-9be5095cbf72` : SHA exact attesté, health/OAuth/MCP vrais, rollback `not_needed`.
- S1 est resté sur `main`, propre, avec fetch read-only et push désactivé ; OCI/runtime sont alignés sur le merge.
- Le thread P2 de la PR #41 a été résolu après présence de la correction sur `main` et preuve du déploiement.
- Preuve restante avant clôture : fusion et attestation automatique de la seconde PR documentaire gouvernée.

## 2026-08-13 — Seconde preuve Autodeploy attestée et correctif documentaire TDD

- PR #43 fusionnée au SHA `eb61b97e1e8598b04e9c8cbb1cf69af2aeb62ab2` ; CI push `31659053828` et deploy push `31659053836` réussis, job `94319801309`.
- Attestation fraîche : GitHub, S1, `origin/main`, OCI et runtime alignés ; S1 propre avec push désactivé ; conteneur running/healthy.
- Nouveau test de non-régression : un SHA GitHub documentaire explicite ancien doit produire `DOCUMENTATION_DRIFT` même si `documentation_requires_revalidation=false`.
- GREEN minimal : `parseDocumentationObservation` compare les SHA déclarés aux SHA observés sans modifier types, enums, `stateVersion`, outils, fallback ou store Live State.
- Fixture littéral des 92 noms/descriptions/schémas d'outils historiques pour interdire renommage, suppression ou changement incompatible.
- Production non modifiée par ce commit de branche ; rollback fonctionnel limité au changement local de comparaison SHA.

## 2026-08-13 — MCP Governed Session Continuity / Operational Memory V1 — candidate de review

- Ajout de `governedSessionId` durable, distinct du `MCP-Session-Id` éphémère, avec reprise par principal OAuth stable ou secret de reprise haché.
- Ajout de stores JSON atomiques stricts, permissions `0700/0600`, révisions optimistes, corruption fail-closed et journal JSONL rotatif à allowlist.
- Ajout des heartbeats, acquittements `stateVersion`, checkpoints, pause/close, expiration et locks gouvernés bornés.
- Ajout de onze outils MCP de session et de deux outils de contexte, plus instructions d'initialisation et resource `mcp://wealthtech/governed-context/current`.
- Ajout d'un collecteur GitHub borné cache/single-flight et d'une composition déterministe Live State/session/locks/PR/checks/reviews.
- Ajout d'un WRITE gate strictement `shadow` qui préserve le handler, le résultat ou l'erreur historique et ne modifie ni `ENABLE_WRITE_TOOLS` ni `allow_write`.
- Ajout d'une maintenance 60 secondes sans collecte GitHub/SSH/Live State et d'une section dashboard authentifiée, échappée et cache/store-only.
- Régression fraîche : 12 tests de gouvernance et 161 tests read-only réussis ; typecheck, build, docs, secrets et invariants réussis ; CI `31675193991` verte sur `38e3ced7…`.
- Aucun merge, déploiement S1, changement runtime, Autodeploy/OIDC ou 2FA n'est inclus ou déclaré.

## 2026-08-13 — Corrections TDD de la première revue de la PR #44

- Reprise de session : l’ancien transport partagé est révoqué après reprise réussie et le transport courant est délié à sa fermeture, sans fermer la governed session.
- WRITE gate : l’évaluation et la journalisation shadow sont détachées du chemin critique ; un observateur bloqué ne retarde plus le résultat ou l’erreur historique.
- Audit : sessions, transports, contexte, checkpoints, locks et réconciliation émettent désormais les événements machine allowlistés prévus.
- Cohérence locks : `session.lockIds` est réparé depuis le store de locks existant après une panne inter-fichiers, sans fusion de stores ni nouvelle autorité.
- GitHub : le détail du seul ruleset actif sélectionné est chargé avec un plafond de sept appels, conformément à l’API REST officielle.
- Feature-off, dashboard et maintenance : aucun store chargé lorsque désactivé, compteur global réel et cycles périodiques single-flight.
- Régression post-review : gouvernance `12/12`, read-only `172/172`, typecheck, build, docs, secret scan et invariants réussis sur le head fonctionnel `6365e13…`.
- PR #44 reste draft ; aucun merge, autodeploy, changement S1/runtime ou 2FA n’est déclaré.

## 2026-08-13 — Corrections TDD de la seconde revue de la PR #44

- La reprise sur le transport déjà lié ne modifie plus la table de bindings avant la réussite du store ; une panne d’écriture conserve store et autorisation antérieurs.
- Les revues GitHub conservent le dernier verdict décisif par reviewer ; `COMMENTED` est non décisif et `DISMISSED` lève explicitement le verdict antérieur.
- La fermeture d’un transport journalise un instantané immuable du binding retiré, sans course avec une reprise ultérieure.
- Le dashboard nomme explicitement son compteur global ; les champs libres du journal sont opaques et les autres valeurs couvrent aussi PAT/JWT/PEM/URI.
- Régression intégrale précédente : `187/187`; tests ciblés, typecheck et secrets verts au head fonctionnel `de8a6df…` avant consolidation documentaire.
- Ultime confirmation différentielle : aucun finding critique ou important, range fonctionnel déclaré mergeable.
- Head consolidé `4eee32b…` : régression locale `187/187` et CI exacte `31681641604` réussies ; PR #44 maintenue draft dans l’attente d’une autorisation humaine.
- PR #44 reste draft ; `main`, S1/runtime, Autodeploy V1, OIDC, `ENABLE_WRITE_TOOLS`, `allow_write` et l’exclusion 2FA restent inchangés.

## 2026-08-15 — Durcissement post-PR #44

- Ajout d'une rétention déterministe des sessions terminales réconciliées avant la borne de 1 000 et d'un échec explicite lorsque la capacité n'est pas supprimable.
- Ajout d'une rétention déterministe des locks inactifs avant la borne de 2 000, sans suppression de lock actif ni masquage de conflit.
- Ajout de la libération des locks actifs avant la fermeture de leur session ; la projection `session.lockIds` est vidée à la fermeture et reste réparable après panne partielle.
- Les sessions terminales portant encore des `lockIds` sont conservées jusqu'à réconciliation.
- Le détecteur documentaire accepte un SHA déclaré ancêtre uniquement lorsque `git diff --name-only` prouve un descendant strictement documentaire ; un changement de code reste en `DOCUMENTATION_DRIFT`.
- TDD : RED `592b8506…` / GREEN `12e52030…`, puis RED `7308d19…` / GREEN `101d4c481caa42568f9c50302ddd891935e86917`.
- CI finale fonctionnelle : `31907348932` et `31907350301`, `12/12 + 184/184` tests, typecheck/build/docs/secrets/diff verts.
- Aucun changement d'Autodeploy, OIDC, outils historiques, `ENABLE_WRITE_TOOLS`, `allow_write`, WRITE gate `shadow` ou 2FA.

## 2026-08-15 — Operational Memory hardening déployé

- PR #45 fusionnée au SHA `bac8779320c8b9529d2a5215dbb1b1f31f828987` après TDD RED/GREEN et double CI exacte.
- Stores sessions et locks désormais bornés par rétention déterministe des seuls enregistrements supprimables, avec erreurs de capacité explicites.
- `closeSession` libère les locks avant fermeture et conserve la réparation inter-stores après panne partielle.
- Le contrôle documentaire accepte un ancêtre uniquement pour un descendant strictement documentaire ; les changements runtime restent en drift.
- CI main `31907827255`, Autodeploy `31907827212` et job `95068288136` réussis.
- S1, OCI/runtime et Docker réattestés ; trois threads tardifs PR #44 résolus.
- Documentation canonique réconciliée ; `TASK-20260813-004` terminée.
- Aucun élargissement d'autorité ni changement d'Autodeploy, OIDC, outils historiques, WRITE gate, 2FA ou écriture directe S1.

## Non publié — correction tardive PR #47

- Préservation des sessions expirées encore reprenables pendant `resumeGraceSeconds`.
- Rétention des locks actifs au TTL écoulé lorsque le store atteint sa capacité, avec événement d'expiration et nettoyage de la projection de session.
- Exception docs-only S1 limitée à la même référence déclarée que GitHub ; des déclarations divergentes restent bloquantes.
- TDD RED `e18f553d7f8423f301fd3f226a14fe835dac8a74` : 3 échecs ciblés sur 187 tests.
- GREEN `fc27e7e342b2ebfdbde4adc830b151a4018f2b4e` : CI `31908660001` et `31908662058`, `12/12 + 188/188`, zéro échec.
- État : PR #47 en validation, non fusionnée et non déployée à cette étape.

## 2026-08-22 — Correction tardive PR #47 déployée et clôture canonique

- Préserve les sessions `EXPIRED` encore reprenables pendant `resumeGraceSeconds`.
- Rend supprimables à capacité les locks `ACTIVE` au TTL écoulé, avec événement `lock.expired` et nettoyage des projections de session.
- Étend l'exception descendant docs-only au S1 déclaré seulement lorsque sa référence est identique à l'ancêtre GitHub déclaré.
- TDD PR #47 : RED `e18f553d7f8423f301fd3f226a14fe835dac8a74` (3/187 échecs ciblés), GREEN final `8dddc5656aa959f4c392d0f1816b5ee0e25709a0` (`12/12 + 188/188`, zéro échec).
- Merge `3fb5a1bce040113f9d2f2f16e508a76a10ffe7dc`, CI main `32535404248`, Autodeploy `32535404345`, job `96935241275`, S1/runtime exact-SHA healthy.
- Trois threads PR #45 résolus ; PR #48 strictement documentaire pour la réconciliation finale.

## 2026-08-22 — Candidate Mandatory Agent Bootstrap & Work Orchestration V1

- Dérivation automatique de la surface MCP, de l'architecture suivie, des routes, documents, audits et politiques au HEAD observé.
- Ajout du Current-State Inventory, des Bootstrap Receipts et de la Governed Task Queue avec ordre priorité/FIFO, dépendances, conflits et révisions optimistes.
- Composition dans Live State, Governed Context, dashboard, onboarding, journal et WRITE gate maintenu en `shadow`.
- Réconciliation de `.mcp/branch-governance.json` : les branches, PR et prochaines tâches dynamiques proviennent désormais de leurs autorités runtime et ne peuvent plus être figées dans la politique statique.
- Remplacement de la section incomplète d'`ARCHITECTURE.md` par la carte actuelle des autorités, composants, relations, stores, surfaces et chemin exact-SHA.
- La task registry conserve la tâche de livraison en `READY` jusqu'à CI, merge, déploiement attesté et réconciliation documentaire ; aucune clôture anticipée n'est déclarée.
- Régression précédente : `218/218`, typecheck, build, docs, cartographie et secrets verts ; une validation fraîche du head consolidé reste obligatoire avant publication.
- Fusion non destructive du cycle TDD concurrent déjà publié sur la même branche : garanties SDK et métadonnées catalogue conservées, extensions `operational-write` intégrées, cartographie régénérée et validation combinée `220/220` verte.
- Intégration du second lot concurrent Current-State/Live State : limites globales d'entrée/sortie, refus des chemins sensibles et symlinks, API de collecte déterministe et test CLI ajoutés à la carte relationnelle existante ; validation combinée `221/221` verte.

## 2026-08-22 — Mandatory Agent Bootstrap V1 déployé

- PR #49 fusionnée au SHA `c944fd9e7c05aad503f9e1d5d21e0ead25747886` depuis le head exact `1c9297d663624e5c348fba687051b649ca3e2a22` après CI `32565936838` réussie.
- Validation consolidée : `222/222`, typecheck, build, gouvernance documentaire `196`, cartographie runtime, preuve current-state, secrets et diff verts.
- Catalogue déployé : 111 outils, 2 resources, 66 lectures, 45 écritures ; 92 contrats historiques inchangés.
- Live State `stateVersion=33` atteste GitHub/S1/runtime exact-SHA, S1 propre et Docker healthy sur l'image `sha256:f6e05d77ed04c342e663c04322029f5233009ee4d75b78a9ebeea12af8027de5`.
- Receipt de bootstrap créé en production avec digests catalogue/gouvernance/task registry et limitations vides.
- Aucun enforcement bloquant, changement OIDC/Autodeploy, secret, 2FA, `ENABLE_WRITE_TOOLS` ou `allow_write` n'a été introduit.

## Non publié — stabilisation du bootstrap OAuth après PR #60

- PR #60 fusionnée et déployée au SHA `211a7de7940f115aa997f404927a8e0c9ace9055` avec auto-binding OAuth, ambiguïté fail-closed, credential partagé fail-closed, redaction transport et ordonnancement du bootstrap.
- Observation runtime post-déploiement : des transports MCP successifs faisaient évoluer la même Governed Session de `sessionRevision=66` à `67`, puis `68`, rendant toute mutation optimiste immédiatement obsolète.
- Cause racine : `resumeSession()` était appelé pour une session unique déjà non terminale à chaque initialisation de transport.
- PR #61 sur la même branche et la même task :
  - RED CI #626 : `RESUMED` au lieu de `ATTACHED`, un seul échec sur 257 ;
  - RED serveur CI #628 : attachement éphémère non distingué ;
  - GREEN `8a0e6fc0903bfdce04f2c476df50bee013fd1b9a`, CI #635 entièrement verte, `257/257`.
- Les sessions `OPEN/ACTIVE/PAUSED` reçoivent désormais un binding éphémère `ATTACHED` sans mutation durable ni hausse de révision.
- Les sessions `EXPIRED` conservent la vraie reprise `RESUMED` et son incrément durable.
- Ajout des reason codes/audits bornés `governed_session_auto_attached` et `bindingResult=attached`.
- Aucun changement de credential partagé, ambiguïté, OIDC, Governed Autodeploy, WRITE gate `shadow`, 2FA, secret ou écriture directe S1.
- État : candidat non encore fusionné ni déployé ; review exact-head et réconciliation docs-only post-déploiement encore requises.


## 2026-09-13 — AfricaFunds Phase 2 project mapping

- Ajout additif dans l'unique GitRegistry V1 de deux mappings AfricaFunds vers les checkouts S2 existants, tous deux en lecture seule et déploiement désactivé.
- Ajout du projet logique `CS-AFRICAFUNDS-001` / `chainsolutions.africafunds`, composé des repositories API et frontend.
- Le modèle `FUND_STATE` conserve séparément `API_SHA`, `FRONTEND_SHA`, `SUIVI_CHECKPOINT` et `PRODUCTION_ATTESTATION`.
- Les deux anciens vhosts sont classés `HISTORICAL_VHOST`, sans repository, non courants et non sources de déploiement.
- TDD : RED exact `5cedc7ac4b32d71ead8c8574c001669f3ff86f4e`/CI #831; GREEN exact `5b296e48b7140e0205a4921a8f9d3e8a35700477`/CI #833.
- Aucune activation V2, permission, capability WRITE, mutation S2 ou synchronisation AfricaFunds.


## 2026-09-13 — C1 GitRegistry V2 activation readiness

- Ajout d'un verdict pur `assessGitRegistryV2ActivationReadiness()` qui retourne `READY` ou `BLOCKED` par mapping avec des reason codes bornés.
- Fail-closed sur statut, realPath, remote, domaine requis, credential repository, migration, health checks et rollback.
- TDD : RED `af4ee0f7` / CI #854 avec deux échecs ciblés ; GREEN `db703454` / CI #855 entièrement verte.
- Le verdict ne mute ni registre, mapping, migration, credential, remote ni capability.
- Aucune activation GitRegistry V2, aucune permission WRITE, aucune migration MCP et aucune écriture directe de code versionné sur S1.
- Livraison : PR #83 fusionnée depuis `424508e244763fa00705b207daf834e7e2bdd1f0` au merge `1a3af33054dc4b5429b0e36de4ee25efc3a9f88e`; CI PR #857, CI main #858 et Governed Deploy #37 réussis.
- Live State 217 atteste l'alignement technique exact-SHA et signale uniquement la projection documentaire à réconcilier avant la suite gouvernée.


## 2026-09-15 — G3 Client Tool Surface Attestation V1 livrée et déployée

- `TASK-20260914-002` livre l'attestation bornée de la surface d'outils client dans le modèle `CapabilityReality` existant, avec provenance `CLIENT_ATTESTATION`; aucun store, registre, cache, queue, autorité de persistance ou service parallèle n'est ajouté.
- Séquence TDD conservée dans `main` : RED `f87baa4e`, GREEN `ae7bec13`, RED P2 `b2955874`, GREEN P2 `289b3b71`. Le merge commit conserve les quatre commits, sans squash ni rebase.
- Correction P2 #1 : `GovernedSessionRecordSchema` rejette fail-closed une attestation dont le `governedSessionId` diffère de la session parente, et dont le `connectionContextId` non nul diffère du `connectionContextId` du `connectionContext` parent quand ce binding existe.
- Correction P2 #2 : `ClientToolSurfaceAttestationSchema` exige `expiresAt > observedAt` et une durée maximale de cinq minutes, en réutilisant les timestamps déjà validés par la frontière existante; aucune nouvelle autorité de temps n'est créée.
- Non-régression : `schemaVersion` reste `1`, `clientToolSurfaceAttestation` reste optionnel, les records historiques sans attestation restent valides, les objets restent stricts, absence/staleness restent `UNKNOWN` et `CLIENT_ATTESTATION` n'implique ni `AUTHORIZED` ni `safeNow`.
- Preuves : `validate` SUCCESS sur le head exact `289b3b71c8352738395bf290bc1ae10dc405ee15` (runs `34918037851`, `34918042001`), MCP CI #920 SUCCESS sur le merge; 13/13 tests G3, 4/4 régressions P2, 335/335 read-only safety, 12/12 governance, 0 échec, 0 skip.
- Livraison : PR #87 fusionnée depuis `289b3b71c8352738395bf290bc1ae10dc405ee15` au merge `dc4698de66b7becfc924ea4fabe8037e089d3336` sous l'autorisation humaine distincte `G3_EXACT_HEAD_MERGE_AUTHORIZATION_V2`; Governed Deploy #39 (run `34919927303`) a attesté l'exact-SHA avec runtimeRevision identique, rollback non requis et health/OAuth/MCP auth sains.
- Live State atteste GitHub/S1/origin-main/runtime au SHA exact du merge, S1 propre/read-only et runtime healthy. La preuve exact-SHA est projetée sur la tâche (`runtimeRevision` = `dc4698de66b7becfc924ea4fabe8037e089d3336`, `deploymentExactShaSuccess` = `true`, `runtimeAligned` = `true`) sans redéploiement; la tâche est observée `DEPLOYING` révision 10 et la seule contradiction restante avant la présente réconciliation est `DOCUMENTATION_DRIFT`.
- Aucun DONE n'est anticipé : le statut terminal, le checkpoint terminal, les locks et la fermeture de session restent exclusivement sous Operational Memory.


## 2026-09-17 — Flux pré-code GWC exécuté jusqu'au gate, réconciliation live `BLOCKED`

- Exécution du flux `GWC-PRE-000` → `GWC-PRE-GATE-01` documenté dans `docs/gwc/PRECODE_ACTION_TASK_FLOW.txt`, sur la branche existante de PR #95. Aucune nouvelle branche, aucune nouvelle PR.
- Les 14 phases d'architecture `A1`…`A14` sont `PASS_WITH_EVIDENCE` avec références de preuve relisibles ; `GWC-PRE-GATE-01 = GWC_ARCHITECTURE_GATE_PASS`.
- `AF-34` ouvert **et corrigé sur ses deux faces**. L'instance : les six conditions de sortie non vérifiables sur le head exact (`A5-01`, `A7-01`, `A7-02`, `A8-03`, `A8-04`, `A11-01`) sont comblées — les 91 arêtes du graphe portent désormais `trigger` et `precondition`, les modèles `EvidenceRef` et `StepAttestation` sont typés, les classes de rejeu et `RecoveryAnchor` sont définies, et le scénario `E2E-22` couvre le dernier cas nommé non couvert. La cause : `scripts/gwc-precode-verify.mjs` ne contrôlait que les compteurs déclarés du gate ; il recoupe maintenant ces compteurs contre `.mcp/gwc-precode-status.json`, refuse un `PASS_WITH_EVIDENCE` sans preuve et refuse un verdict de gate qui contredit le décompte des phases.
- Phase B — réconciliation live de la Governed Task Queue — exécutée dès que le MCP WealthTech est devenu atteignable. Autorités réellement observées : Task Queue `storeRevision 188` (15 tâches, 11 `DONE`, 3 `SUPERSEDED`, 1 `DEPLOYING`), Live State `stateVersion 246` `FULLY_ALIGNED`, 25 sessions gouvernées, aucun lock détenu.
- Résultat de la classification : **aucune tâche GWC n'existe dans la file live** (0 des 18 blueprints) ; `TASK-20260915-001` est classée `CONFLICT` ; `GWC-0` à `GWC-17` sont classés `BLOCKED` car le protocole MCP impose que la première tâche exécutable précède les nouvelles.
- `AF-35` ouvert — la Task Queue déclare `DOCUMENTATION_DRIFT` bloquant à `46d576e5` alors que Live State `246` déclare `documentation: ALIGNED` et 0 contradiction à `d1f30395`, plus récent. Propriétaire `GWC-5`. Non corrigé : la tâche appartient à la session `ACTIVE` d'un autre agent.
- **`RUNTIME_TASKS_CREATED = 0`.** Aucune session ouverte, aucun Bootstrap Receipt demandé, aucun claim, aucun lock, aucune transition, aucun merge, aucun déploiement, aucune mutation serveur, aucun code runtime, aucun secret.
- Portée : documentation et données uniquement. Le runtime GWC reste gelé.


## 2026-09-18 — Réconciliation de la pile candidate (`GWC-PRE-C3`)

- Exécution de `GWC-PRE-C3` du flux pré-code : disposition bornée, capacité par capacité, des cinq pull requests candidates `#85`, `#86`, `#88`, `#89` et `#90`.
- Observation live : les cinq candidates sont inchangées depuis les 2026-09-14/15. `main@d1f30395` enregistre 111 outils dont 6 `github_*`, tous d'inventaire ou de diagnostic — aucune capacité de contrôle GitHub n'existe sur `main`.
- Les 7 contrats classés `CANDIDATE` se réduisent à 4 outils de `#90` : `github_create_branch`, `github_create_pull_request`, `github_mark_pr_ready`, `github_merge_pull_request`. `#88`, racine de la staleness de la pile, n'est requise par aucun des 73 contrats.
- 8 capacités disposées — 3 `SPLIT`, 1 `SUPERSEDE`, 4 `DEFER` ; aucun `KEEP`, aucun `CLOSE`. Partition des 18 outils de `#90` vérifiée exacte et exhaustive.
- Contrainte d'ordonnancement enregistrée : `GWC-9` précède l'atterrissage de tout `SPLIT` portant du `WRITE`, parce que `AF-32` reste ouvert et que `#90` ajoute douze outils `WRITE`.
- `GWC-PRE-C1` (`AF-19`) et `GWC-PRE-C2` (`AF-22`/`AF-30`) restent `PENDING` et sont déclarés tels : hors du périmètre autorisé pour cette session.
- Portée : documentation et données. `PRS_MUTATED = 0`, `RUNTIME_TASKS_CREATED = 0`, aucun merge, aucun déploiement, aucun code runtime, aucun secret.


## 2026-09-18 — Phase B réobservée : `CONFLICT` levé, classification `NEW_TASK`

- Réobservation en lecture seule des autorités runtime après réautorisation du bridge WealthTech, le 2026-09-18T17:08Z.
- `TASK-20260915-001` observée **`DONE`** avec blockers vides (`taskRevision 12`) ; session propriétaire `499b2ea3` **`CLOSED`** après acquittement du `stateVersion 246`. Le `CONFLICT` enregistré sous `AF-35` est **résolu à la source par l'agent propriétaire**, sans aucune action de cette session.
- Task Queue `storeRevision 190` : 15 tâches, 12 `DONE`, 3 `SUPERSEDED`, **aucune non terminale**. 25 sessions, **aucune `ACTIVE`**. Live State `stateVersion 246` `FULLY_ALIGNED`, 0 contradiction.
- Classification mise à jour : `TASK-20260915-001` → `RESOLVED` ; `GWC-0` à `GWC-17` → **`NEW_TASK`**, seule classification autorisant la création d'un `GovernedTaskRecord`.
- `AF-35` passe de « ouvert, bloque la matérialisation » à « résolu ». Les compteurs de findings et le verdict terminal sont mis à jour en conséquence.
- Portée : documentation et données. `RUNTIME_TASKS_CREATED = 0`, aucune session ouverte, aucun Bootstrap Receipt demandé, aucun claim, aucun lock, aucune transition, aucun merge, aucun déploiement, aucun secret. La matérialisation est admissible mais non exécutée : elle exige une governed session et une décision humaine explicite.


## 2026-09-18 — `AF-36` : le pointeur de mémoire canonique est désormais vérifié

- Réconciliation du commit pair `e22214d` sur la branche partagée, après `HEAD_MOVED`. Merge, aucune réécriture d'historique.
- **`AF-36` ouvert et corrigé** : `currentBundlePath` désignait un bundle absent de l'arbre, laissant la mémoire canonique irrésoluble — et la CI restait verte, aucun contrôle ne validant ce pointeur.
- Instance corrigée par le commit pair `3f635e9`, qui repointe vers le bundle le plus récent réellement présent. La même réparation avait été dérivée indépendamment ici ; celle du pair a atterri en premier et a été adoptée telle quelle. Son commit documente également la cause de l'orphelinat : la surface d'écriture GitHub autorisait la mise à jour de fichiers existants mais bloquait la création de nouveaux chemins de mémoire canonique.
- Cause corrigée : `verifyCanonicalMemory()` ajouté à `scripts/gwc-verify.mjs`. Il contrôle la résolution du pointeur, la correspondance du `bundle_id`, l'intégrité `sha256` et la taille de chaque source, `approval_eligible=false` sur chaque claim, et l'existence de chaque bundle précédent déclaré. Éprouvé par 5 défauts injectés, 5 rejets.
- Les blocs `currentPhase` et `continuationPolicy` du commit pair sont **conservés intacts** : cette session ne les arbitre pas et ne s'en autorise pas.
- Portée : documentation, données et vérificateur. Aucun code runtime, `RUNTIME_TASKS_CREATED = 0`, aucun merge, aucun déploiement, aucun secret.


## 2026-09-18 — Frontière restreinte à `PRECODE-only` par le pair, README réaligné

- Réconciliation des commits pairs `68cd082` → `6418833`, qui restreignent la frontière du programme : le runtime reste gelé pendant toute la finalisation PRECODE, même avec le gate d'architecture `PASS`. Sortie requise : `FINAL_PRECODE_VERSION_ACCEPTED`.
- Les phases B→F et `T196→T204` sont reclassées en plan d'intégration futur, non exécutable contre le projet réel. Les autorités runtime restent observables en lecture seule.
- Mes blocs `phaseB` et `phaseC` sont conservés et annotés par le pair (`executionRole`, `currentExecutionAuthority: false`) plutôt que supprimés : la provenance est préservée, le périmètre courant clarifié.
- Correction de deux lignes périmées du README, laissées par moi lors du push `AF-36` : le compteur de findings indiquait 35 alors que le registre machine en porte 36, et la ligne « bundle courant » désignait un bundle supersédé. `current.json` est ajouté au tableau de contenu, puisqu'il est désormais vérifié par `verifyCanonicalMemory()`.
- Portée : documentation. Aucun code runtime, `RUNTIME_TASKS_CREATED = 0`, aucun merge vers `main`, aucun déploiement.

## 2026-09-19 — NEW_INFORMATION_INTAKE #1 enregistré dans la mémoire canonique GWC

- Ajout d'un bundle canonique `pr95-new-information-intake-001` contenant uniquement des insights structurés issus de la conversation ; aucun transcript brut.
- L'intake propose le modèle `GWC ROOT → 8 Macro Contracts → Step Contracts → deterministic functions` et un template commun de conception par étape.
- La différence **72 étapes runtime / 73 Contract Design Sheets** est explicitement réconciliée sans modifier le registre : 72 membres runtime restent compatibles avec `GW-73` hors graphe runtime.
- Aucun blueprint, contrat, source runtime, Task Queue, lock, session runtime, main, S1 ou déploiement n'est modifié.
- `GWC-PRE-B-01` reste `READY`; aucun travail candidate n'est dispatché par cet intake.

## 2026-09-19 — NEW_INFORMATION_INTAKE #2 : instruction de consolidation GWC

- Enregistre la consigne de réconcilier #1 contre les matrices existantes au lieu de créer une matrice parallèle.
- La structure actuelle vérifiée reste cohérente : 73 contrats uniques / 72 runtime / GW-73 hors runtime / 91 arêtes / 18 blueprints / 18 evolution designs.
- La nouvelle couche GWC Root + 8 Macro Contracts doit être une projection additive avec `macroContractRef`, sans remplacer les familles A..I ni les autorités existantes.
- Le Master Construction Crosswalk est défini comme consolidation des bindings existants et alimentation de `GWC-PRE-B-01/B-02/B-03`.
- Aucun contrat, blueprint, graphe, Task Queue, lock, session runtime, main, S1 ou déploiement n'est modifié par cet intake.

## 2026-09-19 — Phase C1 : AF-19 exact-SHA CI gate

- Résolution existing-first de `OD-07` sur l'Integration Slot déjà présent dans `.github/workflows/mcp-deploy.yml`.
- Ajout de la permission minimale `actions: read` et d'une attente bornée de la CI `MCP CI` pour le `GITHUB_SHA` exact avant autodeploy sur `push`.
- Fail-closed : pas de CI exacte, CI non terminée au-delà de la fenêtre, CI échouée ou API indisponible => `enabled=false`.
- `workflow_run` reste absent/interdit ; politique OIDC exact-SHA inchangée ; `workflow_dispatch` conserve son comportement historique.
- TDD : RED CI #1110 @ `757ee2a`; GREEN CI #1112 @ `074f2bd2` entièrement réussi.
- Aucun merge `main`, S1, production ou runtime MCP n'est muté.


### 2026-09-19 — GWC Intake #004 minute-liveness closure

- Finalisation du delta `NEW_INFORMATION_INTAKE-004` après reconstitution des deux claims PRECODE actifs.
- Validation bornée : 6 tests minute-heartbeat PASS dans MCP CI #1252 au head `4f88e8453523bd62f04989bc7d76b1aa3ad3cf65`.
- Les 7 échecs du même run appartiennent exclusivement au RED concurrent `GWC-6`; aucun fichier `GWC-6` n'est modifié par la clôture Intake #004.
- Le claim heartbeat Intake #004 est libéré après constat `STALE` et autorisation humaine explicite ; la staleness seule ne transfère jamais l'ownership.
- Le claim `GWC-6` reste `ACTIVE`; heartbeat manquant => liveness `UNKNOWN`.
- Ajout du checkpoint canonique `pr95-intake-004-minute-liveness-complete`.

## 2026-09-19 — GWC-6 Server Resolver C3

- Ajout/fermeture candidate de `GW-07 SERVER_RESOLUTION` en lecture seule.
- Résolution OD-03 : canonicalisation contre un ensemble explicite et borné de serveurs gérés, conservation des IDs bruts, fail-closed sur alias inconnus, désambiguïsation par hint uniquement sur binding existant, environnement préservé, chemins exclus de l'identité.
- Suppression du faux couplage entre digests de ProjectResolution et digests de la preuve serveur ; ces preuves restent distinctes tant qu'aucun contrat n'impose leur égalité.
- Ordonnancement des alias bruts rendu déterministe et indépendant de la locale.
- GREEN complet MCP CI #1258 sur `087b0a23230c83b6cb1c9069947f48a5d8cc0357`.
- Aucun changement main/S1/production, aucun runtime Task/lock/session et aucune mutation SSH/GitRegistry.

## 2026-09-19 — GWC-7 Runtime Resolver C4 — final GREEN

- Ajout du resolver GW-08 RuntimeBinding borné et read-only.
- Prise en charge explicite de NO_RUNTIME, CHECKOUT_ONLY, DOCKER, DOCKER_COMPOSE, SYSTEMD, PROCESS_MANAGER et PASSENGER, y compris MULTI_RUNTIME.
- Missing/stale/unavailable reste fail-closed ; une déclaration de registry ne remplace jamais l'observation runtime.
- Recovery gouverné du writer stale avec autorisation humaine explicite ; aucun transfert automatique.
- RED CI #1270 ; GREEN CI #1273 ; self-review couverture runtime kinds ; FINAL GREEN CI #1274.

## 2026-09-19 — GWC-8 Domain Resolver C5

- Ajout du resolver `GW-09 DOMAIN_RESOLUTION` en lecture seule.
- Résolution de la surface publique avec rôles FRONTEND/API/OTHER depuis les autorités projet/mapping et l'observation serveur courante.
- `NONE` distingué strictement de `UNVERIFIED`; absence ou staleness d'observation ne devient jamais un faux `NONE`.
- Vhosts historiques exclus de la surface active et exposés comme exclusions ; `protectedDomains` conservé comme safety list uniquement.
- Conflits de domaine pour un même rôle => `AMBIGUOUS`; domaines observés non déclarés ou déclarés non observés => fail-closed.
- Compatibilité préservée pour les mappings GitRegistry V2 historiques sans `componentRole`, sans inventer de rôle concurrent.
- GREEN complet MCP CI #1286 sur `d6240484e387770751d9d3db476ac3b9470c74ce`.
- Aucun changement main/S1/production, aucun runtime Task/lock et aucune mutation SSH/vhost.

## 2026-09-19 — GWC-9 Governance inheritance and effective capabilities

- Ajout du composer read-only GW-10/GW-11 derrière les autorités existantes `CapabilityReality` et `GovernanceDecision`.
- Composition cible bornée, monotoniquement restrictive, sans nouvelle autorité ni persistance.
- UNKNOWN reste fail-closed ; mismatch d'opération ou de capability snapshot => `CONFLICT`.
- AF-32 fermé en shadow : les trois mutations gouvernées Task `operational-write` traversent désormais `decorateScopedWriteServer`.
- Aucun mode enforcing ajouté et aucun changement du résultat historique des handlers.
- Classification des outils inchangée (`operational-write`) ; cartographie/digest conservés et régression verte.
- RED CI #1298 ; GREEN initial #1300 ; self-review fixture-only #1301 ; GREEN final #1302 sur `ff85ab51ae59df044ad179abe0865374e41f2412`.
- Aucun changement main/S1/production et aucun second moteur de gouvernance/capability.

## 2026-09-19 — GWC-10 Multi-repository TargetScope

- Ajout de `TargetContext` et `TargetScope` derrière le modèle projet/composants existant de GitRegistry V2.
- Extension strictement additive de Session, Task, Lock et BootstrapReceipt avec un `TargetScope` optionnel ; aucun backfill des records historiques.
- Généralisation des identifiants repository aux cibles gouvernées sans invalider `Patricked-code/MCP`.
- Ownership Task borné au sous-ensemble exact de composants ; mêmes intents sur composants disjoints restent indépendants.
- Locks composants indépendants, sans élargissement automatique au projet.
- Live State transporte le même `TargetContext` optionnel et incrémente `stateVersion` sur changement sémantique de composant, pas sur simple changement d'`observedAt`.
- BootstrapReceipt multi-composant conserve les SHAs indépendants dans `targetContext` et laisse les champs SHA legacy à `null`.
- Interdiction confirmée de synthétiser un `PROJECT_SHA`.
- RED CI #1314 ; GREEN initial #1328 ; self-review #1329 ; GREEN final #1330 sur `67197cd12e13f450734b403c4b85e26dc9760c60`.
- Aucun changement main/S1/production, aucun second registre projet, store opérationnel ou Live State.

## 2026-09-19 — GWC-11 Authority documents, integration slot and exact baseline

- Généralisation additive de la déclaration de gouvernance documentaire en configuration project-scoped, avec defaults MCP historiquement identiques.
- Ajout du module read-only `src/governedWorkflow/authority/index.ts` pour GW-21, GW-22 et GW-23.
- GW-21 compose les digests/compteurs des autorités documentaires et cartographiques existantes ; drift, stale ou unavailable échouent fermés.
- GW-22 résout seulement des owners déjà présents dans les inventaires Current State et retourne `NONE` plutôt que d'inventer un slot.
- GW-22 bloque sur inventaire stale/unavailable.
- GW-23 lie la baseline au SHA exact de la branche observé pour l'étape courante ; replay pré-step, sous-preuves stale/unavailable et contradictions de head sont refusés.
- Aucun nouvel outil MCP, store, observateur GitHub, inventaire, cartographie ni autorité de permission.
- RED CI #1343 / #1344 ; premier GREEN #1345 ; self-review #1346 ; GREEN final #1348 sur `2a82e278319dd750db2a6d870fc029fe296a66a6`.
- Aucun changement main/S1/production.

## 2026-09-19 — GWC-16 Documentation / terminal closure

- Ajout de `src/governedWorkflow/terminal/index.ts` pour les contrats `GW-58..GW-72`, sans effet de bord direct.
- Les étapes documentaires réutilisent les outils GitHub existants avec leurs schémas exacts ; GW-60 utilise `github_create_commit` pour la réconciliation multi-fichiers.
- GW-68 introduit l'unique terminal verification predicate : Task/session/receipt/stateVersion/CI/deploy/review/locks/Live State/docs doivent converger vers le même head/runtime final avant qu'une preuve terminale soit émise.
- GW-69 refuse tout `DONE` sans preuve GW-68 liée au même task/session/receipt/state/head/runtime ; aucun paramètre non supporté n'est ajouté au payload historique `mcp_transition_governed_task`.
- L'ordre de fermeture reste checkpoint → release locks → close session → queue reconcile après terminal verification/DONE ; la libération des locks ne dépend pas du succès de la Task.
- TDD : RED #1433 ; premier GREEN #1435 ; self-review RED #1437 ; correction de fixture uniquement #1439 ; GREEN final #1440 sur `b8a86c48eb24902f998d4533e6bbeac5144102c6`, 589/589 tests.
- Aucun merge main, S1, production, déploiement ou mutation runtime n'a été effectué par ce PRECODE.

## 2026-09-19 — GWC-17 Universal Acceptance

- Ajout d'un harnais d'acceptance strictement test-only sous `tests/governedWorkflowUniversalAcceptance/` pour `GW-73 UNIVERSAL_ACCEPTANCE`, hors graphe runtime.
- Les scénarios prouvent la compatibilité historique MCP, un second projet réel Stablecoin/S2/Passenger, un projet multi-composants synthétique, l'isolation d'un composant non résolu et les invariants de reprise issus de NEW_INFORMATION_INTAKE-003.
- Le harnais réutilise les primitives existantes TargetContext/TargetScope, runtime/domain resolvers, Lock Service, candidate continuity/recovery, Execution Engine et terminal GW-68 ; aucune API runtime d'acceptance n'est créée.
- Le scan anti-hardcode couvre les chemins gouvernés et dispose d'un contrôle négatif injecté ; aucune branche cible MCP/Stablecoin/S1/S2 n'est tolérée dans le workflow gouverné.
- Les rapports sont fail-closed : aucun scénario SKIPPED ; un scénario en échec produit `FAILED`, un reason code borné et l'ensemble exact des contrats concernés.
- TDD : RED #1451 ; premier GREEN #1454 ; self-review RED #1456 ; GREEN final #1458 sur `9b32bba86e830845ea63d90f37bf304d800b8f12`, 598/598 tests.
- Aucun fichier `src/`, runtime authority, main, S1, production ou déploiement n'est modifié par GWC-17.


## 2026-09-20 — Phase F-06 : paquet d’intégration de la candidate GWC

- Enrichissement de `MIGRATION.md` avec le paquet PR #95 : résolution de `CANDIDATE_HEAD`, `MAIN_BEFORE`, `MERGE_SHA`, `DEPLOY_SHA` et `RUNTIME_SHA`.
- Delta autorisé défini comme le compare GitHub complet après réconciliation, sans cherry-pick partiel ni copie serveur.
- Ajout d’une matrice de drift, de INTEGRATE-01..07, du rollback par phase, des attestations live minimales et du DoD post-intégration.
- `DEPLOYMENT_PRODUCTION.md` distingue explicitement HEAD candidat, SHA de fusion et SHA de déploiement tout en conservant la chaîne exact-SHA existante.
- Aucun nouveau workflow runtime, store, autorité, outil MCP, déploiement, merge `main` ou mutation S1/production.
- Précision F-06 : séparation explicite de `PACKAGE_HEAD_F06` et du `CANDIDATE_HEAD` final afin que le checkpoint terminal soit certifié par CI/réobservation sans auto-référence de SHA.


## 2026-09-20 — PR #95 : correctifs de review P1/P2 avant intégration

- Corrige le worker de déploiement S1 généré afin que `write_attestation()` soit syntaxiquement fermé ; ajout d’un test `bash -n` sur le script généré.
- Corrige `githubLifecycle` pour préserver le mode Git d’un blob existant lors d’un remplacement : `100644`, `100755` et `120000`.
- Un nouveau fichier régulier reste créé en `100644`.
- Un base tree récursif signalé `truncated` est refusé avec `GITHUB_BASE_TREE_TRUNCATED`; un chemin existant non remplaçable comme blob est refusé.
- Preuve TDD : CI #1497 RED avec exactement 3 échecs attendus, puis CI #1499 GREEN avec 604/604 tests.
- Aucun merge de `main`, déploiement ou changement direct sur S1 n’est inclus dans ces correctifs.

## 2026-09-20 — PR #95 : intégration, réattestation standard et réconciliation documentaire

- PR #95 fusionnée sur `main` avec merge SHA exact `9da845822e122cc67fc86ad90243d4e7d6a6d4f4`.
- MCP CI post-merge #1503 / run `35515690847` : SUCCESS.
- Le premier Governed Deploy #44 a exposé un mismatch de bootstrap entre l’ancien runtime et le nouveau payload `push_ci_gate`; aucune mutation S1 n’avait commencé à cet échec.
- Bootstrap one-shot documenté exécuté : fast-forward S1 exact-SHA, typecheck, build, restart, puis GitHub/S1/runtime alignés.
- Governed Deploy #44 relancé en failed-jobs-only après activation du nouveau runtime : attempt 2 / job `106106391469` SUCCESS, étape `Deploy exact main SHA through MCP` SUCCESS.
- Live State 257 confirme GitHub↔S1 et runtime ALIGNED ; seule contradiction restante avant cette PR : `DOCUMENTATION_DRIFT`.
- Réconciliation `GW-59→GW-65` strictement docs-only : mise en tête de l’état courant dans `SUIVI.md`, mise à jour des champs courants de `PRODUCTION_STATE.json`, conservation intégrale des preuves historiques.
- Aucun changement de code runtime, workflow, script, test ou politique dans cette branche documentaire.

## 2026-09-20 — GWC : handoff canonique post-intégration

- Ajoute le bundle canonique `post-integration-terminal-handoff-20260920` avec source SHA-256/bytes vérifiable.
- Repoint `docs/gwc/canonical-memory/current.json` de la candidate PR #95 vers l’état opérationnel post-intégration sur `main`.
- Préserve `pr95-e-gwc17-universal-acceptance-complete` comme bundle historique immuable dans `previousBundles`.
- Remplace le protocole de reprise courant PRECODE par : réobserver Live State/Work Queue, reprendre une tâche compatible ou réconcilier une intention explicite.
- Aucun fichier runtime, workflow, politique, test ou serveur n’est modifié.

## 2026-09-20 — GWC : réconciliation terminale du handoff canonique

- Ajoute une projection Markdown terminale déclarant `21e56dc2ff4f9944b7a8a0c5e376e24c45ddbf15` comme baseline GitHub/S1/runtime attesté après PR #97.
- Enregistre MCP CI #1519 et Governed Deploy #46 comme preuves exact-SHA du handoff canonique fusionné.
- Corrige le dernier `DOCUMENTATION_DRIFT` sans toucher au bundle JSON : le futur merge reste un descendant strictement Markdown et utilise la règle docs-only existante.
- Aucun code, workflow, script, test, politique ou fichier JSON canonique n'est modifié.


## 2026-09-20 — GitHub-first Operational Continuity V1 candidate

- Ajout d'un resolver post-intégration qui fait de GitHub le bootstrap par défaut et n'escalade vers le runtime que pour l'opération bornée qui l'exige.
- Ajout de `.mcp/github-first-operational-policy.json`.
- Ajout du workflow `MCP Read-only Evidence`, déclenchable via une issue GitHub structurée et un GitHub Environment protégé.
- V1 strictement read-only : aucun pull, merge, reset, deploy, restart, scp, rsync, shell arbitraire ou push serveur→GitHub.
- Le Governed Deploy historique n'est pas modifié.

- Le transport primaire de preuve read-only devient GitHub OIDC → `/evidence/github/readonly` → `runReadOnlyCommand`; aucune authentification MCP interactive ni clé SSH GitHub n'est requise dans le chemin normal.
- Le SSH direct via GitHub Environment devient un fallback secondaire uniquement après échec OIDC.

## 2026-09-21 — Stablecoin GitHub-first bounded fast-forward

- Ajoute un workflow GitHub dédié `.github/workflows/stablecoin-fast-forward.yml` et une audience OIDC WRITE distincte du canal read-only.
- Ajoute l'endpoint borné `/deploy/github/stablecoin/s2/fast-forward`.
- L'opération exige les SHA serveur/cible exacts, une branche `main`, un worktree propre, l'origin canonique et une ancestry strictement fast-forward.
- Le diff est contrôlé par allowlist ; tout fichier applicatif bloque avant merge.
- Aucun build, install, restart Passenger/PM2/Docker/systemd, stash, rebase ou reset n'est permis dans ce chemin.
- Les sorties serveur brutes ne sont pas renvoyées ; seules des attestations bornées et reason codes allowlistés sortent de l'endpoint/workflow.
- TDD : RED CI #1594 / run `35568803574`, puis GREEN CI #1599 / run `35569214954`.
- Aucun fast-forward S2 n'est exécuté par le changement de code lui-même ; l'activation reste post-merge/post-deploy exact-SHA.

## 2026-09-21 — GitHub-first : préservation explicite de la surface client

- Renforce la policy `github-first-operational-continuity-v1` avec une règle explicite de préservation de la surface `@GitHub`.
- Interdit de demander `wealthtech_ssh_bridge` pour un simple schéma client stale ou un tool runtime non exposé lorsqu'un fallback GitHub approuvé existe.
- Formalise l'ordre `GITHUB_ONLY → GitHub Actions/OIDC fallback → RUNTIME_REQUIRED`.
- Ajoute l'invariant anti « surface thrashing » GitHub↔bridge.
- Documentation/gouvernance uniquement ; aucun code runtime, workflow de déploiement ou serveur n'est modifié.

## 2026-09-21 — Live State : correction AF-09 du SHA documentaire

- Remplace l'extraction du premier SHA libre de `SUIVI.md` par la lecture structurée de `PRODUCTION_STATE.json`.
- GitHub déclaré : `githubCommitFull`, fallback compatible `githubState.currentMainCommit`.
- S1 déclaré : `serverGitState.lastDirectlyVerifiedCommitFull`, fallback compatible `serverCommitFull`.
- Préserve sans modification la classification descendante `exact / docs_only / contains_runtime_changes` et le signal `requires_revalidation`.
- Ajoute un test de non-régression AF-09 ; RED #1616, GREEN final #1618.

## 2026-09-21 — AF-09 : baseline structurée post-déploiement

- Réconcilie `PRODUCTION_STATE.json` sur le merge AF-09 réellement observé `65e633381e8ae811bb5d4060826d0d679f0c7e80`.
- Enregistre MCP CI #1623 et Governed Deploy #56 comme preuves exact-SHA.
- Conserve la règle anti-auto-référence : le SHA du futur merge documentaire n'est pas prédit.
- La passe reste documentaire : `PRODUCTION_STATE.json` + Markdown uniquement.

## 2026-09-22 — Gouvernance : correction des findings AF-10, AF-18, AF-24 et AF-27

- Agrège les préconditions de gouvernance au lieu de masquer les blockers suivants.
- Aligne le tie-break de `firstExecutableTask` entre Current State et Governed Task Queue.
- Ajoute `MERGE_READY → REVIEW` et `DEPLOYING → SUPERSEDED` aux transitions explicitement permises.
- TDD : RED #1634 avec exactement 4 échecs ciblés ; GREEN #1637 avec 646/646 tests et gouvernance 13/13.

## 2026-09-22 — Baseline structurée après AF-10 / AF-18 / AF-24 / AF-27

- Réconcilie `PRODUCTION_STATE.json` sur `9b190a940d700f9b070bf5a9a8c0c8400337e53c` après PR #130.
- Enregistre CI #1642, Governed Deploy #58 et les preuves OIDC read-only S1/Docker.
- Marque la précédente boucle AF-09 comme close par descendant docs-only.
- Aucun code runtime, test ou workflow n'est modifié dans cette passe.

## 2026-09-22 — Operational Memory : correction AF-23 des eventIds de checkpoint

- Les checkpoints lient désormais les événements opérationnels réussis de leur governed session depuis le checkpoint précédent.
- La fenêtre est bornée à 64 IDs et réinitialisée après l'événement `checkpoint.created`.
- Le schéma `GovernedCheckpoint` reste inchangé ; aucune nouvelle autorité ni persistance parallèle.
- TDD : RED #1651 avec un seul échec AF-23 ; GREEN #1654 avec 648/648 tests et gouvernance 13/13.

## 2026-09-22 — Registre GWC : réconciliation des findings effectivement corrigés

- Marque `AF-09`, `AF-10`, `AF-18`, `AF-23`, `AF-24` et `AF-27` comme `corrected=true` après preuves de merge, CI, déploiement et attestation S1/runtime.
- Réconcilie `PRODUCTION_STATE.json` sur le baseline `21cb4860e9ab16ff7d98b294a0398fdcec409879`.
- Ne modifie aucun autre finding non prouvé dans ce lot.

## 2026-09-22 — Clôture du registre des findings corrigés

- Enregistre `2495647c3ccf3f676aa979bbe3e8337d9dbf12bf` comme baseline fonctionnelle après la fusion de PR #139.
- Confirme les six findings prouvés comme corrigés sans réimplémentation : AF-09, AF-10, AF-18, AF-23, AF-24, AF-27.
- Enregistre CI #1667, Governed Deploy #61 et les preuves GitHub OIDC S1/Docker.
- Cette passe finale modifie uniquement `PRODUCTION_STATE.json` et la documentation.


## 2026-09-22 — Réconciliation des PR historiques ouvertes

- Ajout de `docs/audits/2026-09-22-legacy-open-pr-intent-reconciliation.md`.
- Classification current-first de #85/#86/#88/#89/#90 afin d'éviter merge stale, doublon et réimplémentation.
- #85 et #89 sont absorbées/superseded selon les autorités actuelles ; le fast-forward non applicatif de #86 est remplacé par le chemin Stablecoin bounded-write déjà livré.
- #88 et le sous-ensemble différé de #90 restent visibles comme backlog candidat, sans création de `TASK-*` ni autorisation runtime.
- Aucun TypeScript, workflow, permission, secret, S1/S2 ou production n'est modifié.


### Audit de chevauchement GitHub différé

- Ajout de `docs/audits/2026-09-22-deferred-github-capability-overlap.md`.
- `github_get_mergeability` est classé doublon de la surface PR state actuelle.
- `github_get_commit_diff` est classé composable avec les READ existants, sans nouvelle primitive.
- Les READ réellement complémentaires sont commits/tree/required-checks.
- Les mutations PR, repository-admin et suppressions restent des lots distincts à redessiner current-first.
