# WT-MCP-AILM-20261127-01 — CARTOGRAPHY

> Sous-chantier AILM · Parent : `PLESK-FREEBOX-BACKUP-20261120-01` · Project UID : `WT-PROJECT-MCP-001` · Programme : `PB-AILM` · Autorité : [issue #492](https://github.com/Patricked-code/MCP/issues/492).
> Projection documentaire : elle ne crée ni tâche, ni session, ni verrou, ni permission de production.

| Composant | Rôle | Lot |
| --- | --- | --- |
| `src/infrastructureLifecycle/capacityProbe.ts` | Octets et inodes, alias de systèmes de fichiers | 01 |
| `src/infrastructureLifecycle/dockerInventory.ts` | Références d'images, étiquettes de déploiement | 01 |
| `src/infrastructureLifecycle/dockerStorage.ts` | Stockage physique mesuré par Docker | 01 |
| `src/infrastructureLifecycle/containerLogs.ts` | Journaux des conteneurs : place occupée, limite ou absence de limite | 01 |
| `src/tools/observability.ts`, `src/web/cockpitObservability.ts` | Pression et prévision | 02 |
| `src/governance/resourceClassification.ts`, `src/infrastructure/resourceClassification.ts` | Classification, doublon à réconcilier | 03 |
| `src/infrastructureLifecycle/scriptRevision.ts`, `scriptValidation.ts`, `scriptCatalog.ts` | Révision, syntaxe, catalogue | 05 |
| `src/infrastructureLifecycle/backupStore.ts` | Sauvegardes Plesk par catégorie : nombre, taille, dates, jours distincts, répartition par mois | 01 |
| `src/infrastructureLifecycle/deletedFiles.ts` | Fichiers supprimés encore ouverts, par processus | 01 |
| `src/infrastructureLifecycle/hostLogs.ts` | Journaux du système, de Plesk, des sites, de PM2 et de MySQL | 01 |
| `src/infrastructureLifecycle/backupSchedule.ts` | Programmation Plesk : période, destination, limite de conservation | 01 |
| `src/infrastructureLifecycle/dataStores.ts` | Volumes Docker et moteurs de bases par projet, nombre de bases Plesk | 01 |
| `src/infrastructureLifecycle/backupCoverage.ts` | Lien entre chaque volume ou base et le mécanisme qui le nomme, « inconnu » par défaut | 01 |
| `src/infrastructureLifecycle/backupAutomation.ts` | Timers de sauvegarde S2, issue de leur dernier passage et reçus laissés par leurs scripts | 07 |
| `src/infrastructureLifecycle/privateReceiptObservation.ts`, `src/infrastructureLifecycle/backupReceipt.ts`, `src/infrastructureLifecycle/prc17Operation.ts` | Reçus privés et contrat PRC17 | 07, 08 |
| `src/tools/cleanupPlan.ts`, `src/infrastructureLifecycle/maintenancePlan.ts` | Plans en lecture seule | 09 |
| `src/infrastructureLifecycle/freeboxCapacity.ts` | Capacité Freebox | 10 |
| `src/web/infrastructureLifecycle.ts`, `src/web/cockpitInfra.ts` | Cockpit | 12 |
| `src/deploy/s1Deploy.ts` | Crée les images de déploiement ; appartient au Governed Deploy | Dépendance |

## Couverture des besoins historiques — 02/01/2027

Rapprochement demandé par [8293156639](https://github.com/Patricked-code/MCP/issues/492#issuecomment-8293156639). Les besoins viennent du patrimoine documentaire privé du propriétaire, lu en lecture seule. Ce tableau ne donne que des besoins et l'état du code ; les constats propres aux serveurs restent dans les sources privées. « Existant » décrit le code de `main` ; aucune ligne ne vaut certification.

| Besoin d'origine | Lot | Existant | Manque |
| --- | --- | --- | --- |
| Registre par serveur, projet, application, base, volume, dossier | 01 | Capacités, images et stockage Docker, archives Plesk par catégorie, volumes et moteurs de bases (`dataStores`), lien avec un mécanisme (`backupCoverage`, observé) | Preuve de copie et de restauration ; données hors volume nommé |
| Alerte sur une ressource nouvelle ou non protégée | 11 | Rien | Comparaison entre deux inventaires ; dépend du registre ci-dessus |
| Programmation Plesk | 01, 07 | `backupSchedule`, observé sur S1 et S2 | Comparaison à la cadence voulue par le propriétaire |
| Sauvegardes automatiques existantes | 07 | `backupAutomation` : état des deux timers de S2 et issue de leur dernier passage (`lastRun`, observé), reçus écrits par leurs scripts (`copyReceipts`, observé) | Relecture indépendante des copies et restauration |
| PostgreSQL et Redis par sauvegarde native, jamais par copie à chaud | 07, 08 | Aucun module AILM ; scripts préparés hors dépôt, non admis | Observation, raccordement aux mécanismes existants, restauration |
| Journaux : mesurer leur croissance, poser une rotation sans perdre d'incident | 01, 04, 09 | `containerLogs` : conteneurs Docker, limite comprise (observé) ; `hostLogs` : système, Plesk, sites, PM2 et MySQL (candidat) | Journaux PostgreSQL ; politique de rotation validée par le propriétaire |
| Fichiers supprimés encore ouverts, qui occupent le disque sans apparaître | 01, 03 | `deletedFiles` (observé) | Fichiers seulement projetés en mémoire ; libération par redémarrage gouverné |
| Objectifs de perte et de délai de reprise, par ressource critique | 04, 08 | Rien | Décision du propriétaire, puis contrôle |
| Récupération des clés de chiffrement sans dépendre des serveurs | 07, 08 | Rien | Procédure privée, à éprouver |
| Simulation de capacité avant une migration ou un gros transfert | 02, 07 | Contrôle d'espace libre du déploiement (D09) | Budget par opération : source, relais, destination |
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

**Lecture** : étendue le 02/01/2027 au plan d'origine, au plan détaillé et aux scripts préparés. Elle reste partielle : les journaux privés les plus longs ont été parcourus par recherche, pas lus en entier.
