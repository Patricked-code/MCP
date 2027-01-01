# WT-MCP-AILM-20261127-01 — CARTOGRAPHY

> Sous-chantier AILM · Parent : `PLESK-FREEBOX-BACKUP-20261120-01` · Project UID : `WT-PROJECT-MCP-001` · Programme : `PB-AILM` · Autorité : [issue #492](https://github.com/Patricked-code/MCP/issues/492).
> Projection documentaire : elle ne crée ni tâche, ni session, ni verrou, ni permission de production.

| Composant | Rôle | Lot |
| --- | --- | --- |
| `src/infrastructureLifecycle/capacityProbe.ts` | Octets et inodes, alias de systèmes de fichiers | 01 |
| `src/infrastructureLifecycle/dockerInventory.ts` | Références d'images, étiquettes de déploiement | 01 |
| `src/infrastructureLifecycle/dockerStorage.ts` | Stockage physique mesuré par Docker | 01 |
| `src/tools/observability.ts`, `src/web/cockpitObservability.ts` | Pression et prévision | 02 |
| `src/governance/resourceClassification.ts`, `src/infrastructure/resourceClassification.ts` | Classification, doublon à réconcilier | 03 |
| `src/infrastructureLifecycle/scriptRevision.ts`, `scriptValidation.ts`, `scriptCatalog.ts` | Révision, syntaxe, catalogue | 05 |
| `src/infrastructureLifecycle/backupStore.ts` | Sauvegardes Plesk par catégorie : nombre, taille, dates, jours distincts | 01 |
| `src/infrastructureLifecycle/backupSchedule.ts` | Programmation Plesk : période, destination, limite de conservation | 01 |
| `src/infrastructureLifecycle/backupAutomation.ts` | Timers de sauvegarde S2 | 07 |
| `src/infrastructureLifecycle/privateReceiptObservation.ts`, `src/infrastructureLifecycle/backupReceipt.ts`, `src/infrastructureLifecycle/prc17Operation.ts` | Reçus privés et contrat PRC17 | 07, 08 |
| `src/tools/cleanupPlan.ts`, `src/infrastructureLifecycle/maintenancePlan.ts` | Plans en lecture seule | 09 |
| `src/infrastructureLifecycle/freeboxCapacity.ts` | Capacité Freebox | 10 |
| `src/web/infrastructureLifecycle.ts`, `src/web/cockpitInfra.ts` | Cockpit | 12 |
| `src/deploy/s1Deploy.ts` | Crée les images de déploiement ; appartient au Governed Deploy | Dépendance |

## Couverture des besoins historiques — 01/01/2027

Rapprochement demandé par [8293156639](https://github.com/Patricked-code/MCP/issues/492#issuecomment-8293156639). Les besoins viennent du patrimoine documentaire privé du propriétaire, lu en lecture seule ; les sources restent privées. « Existant » décrit le code de `main` ; aucune ligne ne vaut certification.

| Besoin d'origine | Lot | Existant | Manque |
| --- | --- | --- | --- |
| Registre par serveur, projet, application, base, volume, dossier | 01 | Capacités, images et stockage Docker, archives Plesk par catégorie | Volumes et moteurs de bases par projet, avec le mécanisme qui les sauvegarde |
| Alerte sur une ressource nouvelle ou non protégée | 11 | Rien | Comparaison entre deux inventaires ; dépend du registre ci-dessus |
| Programmation Plesk, une tâche active par serveur | 01, 07 | `backupSchedule`, observé sur S1 et S2 | Comparaison à la cadence cible (D12) |
| Sauvegardes S2 existantes : MariaDB, base métier, configurations, volumes de fichiers | 07 | `backupAutomation` : état des deux timers | Résultat du dernier passage et reçus ; cohérence des tables non transactionnelles |
| PostgreSQL par sauvegarde native, jamais par copie à chaud | 07 | Un producteur existe sur S2, hors AILM | Aucune observation par AILM ; couverture de la seconde base PostgreSQL non établie |
| Redis par sauvegarde native | 07 | Essais ponctuels hors AILM | Récurrence, observation, restauration |
| Images Docker et retour arrière | 01, 03, 04 | `dockerInventory`, `dockerStorage`, contrôle d'espace libre (D09) | Classement image par image, politique de conservation |
| Capacité et conservation sur la Freebox | 10 | `freeboxCapacity`, prêt, non configuré | Configuration privée ; lecture du catalogue distant ; conservation |
| Transferts vérifiés | 07 | `backupReceipt`, `privateReceiptObservation`, `prc17Operation` | Raccordement aux reçus privés |
| Restauration isolée | 08 | Structure du reçu de restauration | Exécution et preuve |
| Fabrique de scripts : version, syntaxe, arguments, admission | 05 | `scriptRevision`, `scriptValidation`, `scriptCatalog` | Scripts candidats déclarés ; raccordement au plan |
| Exécution sans présence humaine, sans second ordonnanceur | 06 | Sélection de travail existante (`src/governance/nextWorkProjection.ts`), hors AILM | Identité machine, exécuteur admis, reçus |
| Mesures RAM, swap, CPU, E/S, prévision | 02 | Évaluateur, métriques fournies par l'appelant | Mesure réelle |
| Nettoyage ciblé après restauration prouvée | 09 | `cleanupPlan`, `maintenancePlan`, lecture seule | Dépend de 04 et 08 |
| Cockpit : état, politiques, programmation, par projet | 12 | Vue AILM en lecture seule | Pages par projet et par politique |
| Certification : panne réseau, disque, arrêt, concurrence | 13 | Tests unitaires | Recettes isolées |

**Lecture effective** : documents privés 06 à 09 et 11 à 15 en entier ; feuille de route 10, journal 01 et contexte 04 en partie ; registre V45, qui contient V44 et la section V43, en partie. Non lus dans ce passage : cartographie des conversations 02, registres 05, scripts archivés. Aucun accès OneDrive n'existe dans cet environnement.
