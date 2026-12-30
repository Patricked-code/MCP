# WT-MCP-AILM-20261127-01 — ARCHITECTURE

> Sous-chantier AILM · Parent : `PLESK-FREEBOX-BACKUP-20261120-01` · Project UID : `WT-PROJECT-MCP-001` · Programme : `PB-AILM` · Autorité : [issue #492](https://github.com/Patricked-code/MCP/issues/492).
> Projection documentaire : elle ne crée ni tâche, ni session, ni verrou, ni permission de production.

```
mcp_infrastructure_lifecycle (outil MCP)   /infrastructure-maintenance (cockpit)
                 └──────── service.ts ────────┘
   capacityProbe · dockerInventory · dockerStorage · backupAutomation
   privateReceiptObservation · freeboxCapacity · scriptValidation · maintenancePlan
                 └── transport SSH en lecture seule, commandes fixes
```

- Le même service alimente l'outil MCP et le cockpit : pas de second moteur.
- Un seul cycle de lecture par hôte. Chaque sonde échoue séparément et renvoie `UNVERIFIED` avec son motif.
- L'appelant ne fournit ni chemin, ni commande, ni reçu, ni permission.
- Exécuteur, transfert, rétention et programmation ne sont pas raccordés.
