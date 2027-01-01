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
