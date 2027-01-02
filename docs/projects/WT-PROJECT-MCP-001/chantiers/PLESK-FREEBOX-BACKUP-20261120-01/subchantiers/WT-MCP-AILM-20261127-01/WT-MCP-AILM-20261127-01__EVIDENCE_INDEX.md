# WT-MCP-AILM-20261127-01 — EVIDENCE_INDEX

> Sous-chantier AILM · Parent : `PLESK-FREEBOX-BACKUP-20261120-01` · Project UID : `WT-PROJECT-MCP-001` · Programme : `PB-AILM` · Autorité : [issue #492](https://github.com/Patricked-code/MCP/issues/492).
> Projection documentaire : elle ne crée ni tâche, ni session, ni verrou, ni permission de production.

| Preuve | Portée | Niveau |
| --- | --- | --- |
| [#493](https://github.com/Patricked-code/MCP/pull/493), [#495](https://github.com/Patricked-code/MCP/pull/495), [#497](https://github.com/Patricked-code/MCP/pull/497), [#498](https://github.com/Patricked-code/MCP/pull/498), [#500](https://github.com/Patricked-code/MCP/pull/500) | Socle AILM, 27/11/2026 | Fusionné |
| [#515](https://github.com/Patricked-code/MCP/pull/515), [7449338284](https://github.com/Patricked-code/MCP/issues/492#issuecomment-7449338284) | Fenêtre 01–05 UTC | Déployé, attesté le 06/12/2026 |
| [#585](https://github.com/Patricked-code/MCP/pull/585), [#589](https://github.com/Patricked-code/MCP/pull/589), [#590](https://github.com/Patricked-code/MCP/pull/590), [#603](https://github.com/Patricked-code/MCP/pull/603) | Scripts, cockpit, classification, observabilité | Fusionné sur `main` |
| [#604](https://github.com/Patricked-code/MCP/pull/604) | Rétention, exécuteur borné | **Hors `main`** |
| [8234945705](https://github.com/Patricked-code/MCP/issues/492#issuecomment-8234945705) | Prise en charge et état en direct | Observé le 30/12/2026 |
| `tests/infrastructureLifecycleDockerInventory.test.ts`, `…DockerStorage.test.ts`, `…Service.test.ts` | Correctif AILM-01 | Déployé et observé le 31/12/2026 (#657) |
| `tests/dockerImageLayering.test.ts`, mesure LAB et relevés S1 (D07) | Croissance disque par déploiement | Déployé et mesuré le 31/12/2026 (#657) |
| `tests/scriptCatalog.test.ts` | Catalogue AILM-05 : intégrité, arguments et relecture (D10) | Déployé le 01/01/2027 (#683) ; module non raccordé |
| `tests/missionContinuityTool.test.ts` | Résolution par le seul identifiant AILM | Observé en direct le 31/12/2026, `PARTIAL` |
| `tests/s1DeployImageIdentity.test.ts` | Identité des images et espace libre (D09) | Déployé le 31/12/2026 (#663) ; refus et retour arrière réels non observés |
| `tests/infrastructureLifecycleBackupStore.test.ts` | Inventaire des sauvegardes par catégorie | Déployé et observé sur S1 et S2 le 31/12/2026 (#669) ; `distinctDays` déployé et observé le 01/01/2027 ([#702](https://github.com/Patricked-code/MCP/pull/702)) ; répartition par mois déployée et observée le 02/01/2027 ([#728](https://github.com/Patricked-code/MCP/pull/728)) |
| `tests/infrastructureLifecycleBackupAutomation.test.ts` | Minuteurs de sauvegarde de S2 et issue de leur dernier passage | Déployé et observé sur S2 le 02/01/2027 ([#729](https://github.com/Patricked-code/MCP/pull/729)) |
| `tests/infrastructureLifecycleBackupSchedule.test.ts` | Programmation des sauvegardes Plesk | Déployé et observé sur S1 et S2 le 01/01/2027 ([#709](https://github.com/Patricked-code/MCP/pull/709)) |
| `tests/infrastructureLifecycleContainerLogs.test.ts` | Place et limite des journaux de conteneurs | Déployé et observé sur S1 et S2 le 02/01/2027 ([#735](https://github.com/Patricked-code/MCP/pull/735)) |
| `tests/infrastructureLifecycleBackupAutomation.test.ts` | Passages et reçus des sauvegardes automatiques de S2 | Passages observés (#729) ; reçus déployés et observés sur S2 le 02/01/2027 ([#738](https://github.com/Patricked-code/MCP/pull/738)) |
| `tests/infrastructureLifecycleDeletedFiles.test.ts` | Fichiers supprimés encore ouverts | Déployé et observé sur S1 et S2 le 02/01/2027 ([#745](https://github.com/Patricked-code/MCP/pull/745)) |
| `tests/infrastructureLifecycleHostLogs.test.ts` | Journaux hors conteneurs, par famille | Tests et arborescence isolée en LAB, 02/01/2027 ; non déployé |
| `tests/infrastructureLifecycleBackupCoverage.test.ts` | Lien entre volumes, bases et mécanismes de sauvegarde | Déployé et observé sur S1 et S2 le 02/01/2027 ([#733](https://github.com/Patricked-code/MCP/pull/733)) |
| `tests/g1OpenCorrection.test.ts` | Fermeture des corrections G1 périmées | Déployé (#730) ; fermeture de #724 (03:21 UTC) puis fusion de #732 (03:25 UTC) par le robot observées le 02/01/2027 |
| `tests/infrastructureLifecycleDataStores.test.ts` | Volumes et moteurs de bases par projet | Déployé et observé sur S1 et S2 le 02/01/2027 ([#727](https://github.com/Patricked-code/MCP/pull/727)) |

Preuves antérieures : [EVIDENCE_INDEX parent](../../PLESK-FREEBOX-BACKUP-20261120-01__EVIDENCE_INDEX.md). Aucun gain d'espace, transfert ou restauration n'est attesté ici.
