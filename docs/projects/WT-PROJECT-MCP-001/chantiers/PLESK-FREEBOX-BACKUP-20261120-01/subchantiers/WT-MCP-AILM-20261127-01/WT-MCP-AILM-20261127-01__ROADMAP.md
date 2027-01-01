# WT-MCP-AILM-20261127-01 — ROADMAP

> Sous-chantier AILM · Parent : `PLESK-FREEBOX-BACKUP-20261120-01` · Project UID : `WT-PROJECT-MCP-001` · Programme : `PB-AILM` · Autorité : [issue #492](https://github.com/Patricked-code/MCP/issues/492).
> Projection documentaire : elle ne crée ni tâche, ni session, ni verrou, ni permission de production.

Autorité de planification : [Program Backlog V2](../../../../../../governance/program-backlog-convergence.json), `PB-AILM`. La colonne « Planification » recopie cette source au 30/12/2026 ; la colonne « Réel » est un constat, pas un changement d'état.

| Lot | Sujet | Planification | Réel | Constat |
| --- | --- | --- | --- | --- |
| AILM-01 | Inventaire | READY | EN COURS | Capacités S1/S2 observées. Inventaire Docker et mesure du stockage : voir [SUIVI](./WT-MCP-AILM-20261127-01__SUIVI.md). Sauvegardes Plesk inventoriées par catégorie ; capacité Freebox non mesurée. |
| AILM-02 | Observabilité | BLOCKED | PARTIEL | [#603](https://github.com/Patricked-code/MCP/pull/603) : l'évaluateur reçoit ses métriques de l'appelant ; aucune mesure réelle RAM, CPU ou E/S. |
| AILM-03 | Classification | BLOCKED | PARTIEL | [#590](https://github.com/Patricked-code/MCP/pull/590) et [#603](https://github.com/Patricked-code/MCP/pull/603) : deux modules `resourceClassification` ; celui de `src/infrastructure` n'est importé nulle part. |
| AILM-04 | Rétention | BLOCKED | MANQUANT | [#604](https://github.com/Patricked-code/MCP/pull/604) hors `main`, non reprise (D05). |
| AILM-05 | Cycle de vie des scripts | READY | PARTIEL | [#500](https://github.com/Patricked-code/MCP/pull/500) et [#585](https://github.com/Patricked-code/MCP/pull/585). Catalogue lié à la révision vérifiée (déployé, non raccordé) ; contrôle des arguments (déployé). Manifeste privé et identité machine absents. |
| AILM-06 | Exécuteurs | BLOCKED | MANQUANT | Aucun exécuteur raccordé. |
| AILM-07 | Sauvegarde | BLOCKED | PARTIEL | Deux timers S2 vers Freebox actifs ; sauvegardes non certifiées. |
| AILM-08 | Restauration | BLOCKED | MANQUANT | Aucune restauration isolée attestée. |
| AILM-09 | Nettoyage | BLOCKED | MANQUANT | Plan en lecture seule. Aucun effet, aucun gain. |
| AILM-10 | Freebox | BLOCKED | PARTIEL | [#497](https://github.com/Patricked-code/MCP/pull/497) et adaptateur de capacité présents ; configuration privée absente. |
| AILM-11 | Admission | BLOCKED | MANQUANT | Détection des nouvelles ressources à réaliser. |
| AILM-12 | Cockpit | BLOCKED | PARTIEL | [#495](https://github.com/Patricked-code/MCP/pull/495) et [#589](https://github.com/Patricked-code/MCP/pull/589). Pages par projet, politiques et programmation à réaliser. |
| AILM-13 | Certification | BLOCKED | NON COMMENCÉ | Dépend de 09 à 12. |

Aucun lot n'est certifié. Les lots bloqués par une configuration privée n'empêchent pas AILM-01, 02, 03, 04 et 05 d'avancer.
