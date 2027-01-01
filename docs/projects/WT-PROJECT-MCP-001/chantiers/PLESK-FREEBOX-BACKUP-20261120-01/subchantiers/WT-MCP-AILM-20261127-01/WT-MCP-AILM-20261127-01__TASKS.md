# WT-MCP-AILM-20261127-01 — TASKS

> Sous-chantier AILM · Parent : `PLESK-FREEBOX-BACKUP-20261120-01` · Project UID : `WT-PROJECT-MCP-001` · Programme : `PB-AILM` · Autorité : [issue #492](https://github.com/Patricked-code/MCP/issues/492).
> Projection documentaire : elle ne crée ni tâche, ni session, ni verrou, ni permission de production.

La Governed Task Queue est la seule autorité. Ce tableau la recopie au 01/01/2027.

| Tâche | Blueprint | État observé |
| --- | --- | --- |
| `TASK-20261127-001` | `TB-W3-AILM-01` | IN_PROGRESS : #657, #663, #669 et #702 déployées et observées ; `backupSchedule` candidat ; la capacité Freebox attend sa configuration privée |
| `TASK-20261127-002` | `TB-W3-AILM-05` | BLOCKED : #683 déployée ; aucun script candidat configuré (configuration privée) |

Les autres blueprints `TB-W3-AILM-*` n'ont pas de tâche runtime. Dépendances : [TASKS parent](../../PLESK-FREEBOX-BACKUP-20261120-01__TASKS.md).
