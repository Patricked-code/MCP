# WT-MCP-AILM-20261127-01 — TODO

> Sous-chantier AILM · Parent : `PLESK-FREEBOX-BACKUP-20261120-01` · Project UID : `WT-PROJECT-MCP-001` · Programme : `PB-AILM` · Autorité : [issue #492](https://github.com/Patricked-code/MCP/issues/492).
> Projection documentaire : elle ne crée ni tâche, ni session, ni verrou, ni permission de production.

Liste de travail ordonnée ; elle ne remplace pas la file de tâches.

- [ ] AILM-01 : observer en production l'inventaire et le stockage Docker.
- [ ] D08 : dès le déploiement de #657, vérifier que claude.ai et ChatGPT se reconnectent sans intervention.
- [ ] AILM-01 : inventorier les volumes et les sauvegardes, sans lire leur contenu.
- [ ] AILM-04 : plan de rétention des images de déploiement, refus par défaut, sans suppression.
- [ ] AILM-04 : proposer au Governed Deploy un contrôle d'espace libre avant construction ; il n'en a pas aujourd'hui.
- [ ] AILM-04 : le relevé transmis par ChatGPT le 30/12/2026 donne 32 Gio pour `/var/lib/docker`, 264 étiquettes de retour arrière et 240 images associées ; à confirmer par `dockerStorage` après déploiement, puis plan de conservation exact, simulation et restauration testée.
- [ ] Dépendance de D07 : mise à jour gouvernée et régulière de l'image de base et des paquets, avec preuve de reconstruction. `node:20-alpine` n'est pas fixé par empreinte et Node 20 n'est plus maintenu depuis avril 2026 : prévoir une version maintenue.
- [ ] AILM-03 : réconcilier les deux modules `resourceClassification`.
- [ ] AILM-02 : mesurer RAM, swap, CPU, E/S et OOM au lieu de les recevoir de l'appelant.
- [ ] AILM-05 : réclamer `TASK-20261127-002`, puis raccorder le catalogue à l'observation des scripts.
- [ ] AILM-12 : pages du cockpit par projet et par périmètre.

**Attendu du propriétaire** : configuration privée Freebox et reçus PRC17, identité machine de l'exécuteur, autorisation explicite avant toute suppression réelle.
