# WT-MCP-AILM-20261127-01 — MEMORY

> Sous-chantier AILM · Parent : `PLESK-FREEBOX-BACKUP-20261120-01` · Project UID : `WT-PROJECT-MCP-001` · Programme : `PB-AILM` · Autorité : [issue #492](https://github.com/Patricked-code/MCP/issues/492).
> Projection documentaire : elle ne crée ni tâche, ni session, ni verrou, ni permission de production.

Faits durables utiles à une reprise :

- `docker image ls` affiche `depot<TAB><none>` pour une image téléchargée par empreinte. C'est une référence valide, pas une image orpheline.
- Chaque déploiement gouverné ajoute deux étiquettes sur S1, `deploy-<sha>` et `rollback-<job>` (`src/deploy/s1Deploy.ts`). Rien ne les retire.
- Avant D07, chaque déploiement recréait toute la couche `node_modules` sur S1 : environ 105 Mo et 7 800 inodes.
- Un retour arrière réutilise l'image en service et n'ajoute qu'une étiquette.
- Sur S1 et S2, les stockages Docker et relais sont sur le même système de fichiers que la racine : ne pas additionner ces mesures.
- Une fusion vers `main` déclenche le déploiement de production sur S1.
- `mcp_rejoin_continuity` lit `docs/governance/markdown-inventory.json` : régénérer cet inventaire après tout ajout de document.

Historique antérieur : [MEMORY parent](../../PLESK-FREEBOX-BACKUP-20261120-01__MEMORY.md) et [checkpoint technique AILM-492](../../AILM-492_IMPLEMENTATION_CHECKPOINT.md).
