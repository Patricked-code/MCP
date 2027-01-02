# WT-MCP-AILM-20261127-01 — TODO

> Sous-chantier AILM · Parent : `PLESK-FREEBOX-BACKUP-20261120-01` · Project UID : `WT-PROJECT-MCP-001` · Programme : `PB-AILM` · Autorité : [issue #492](https://github.com/Patricked-code/MCP/issues/492).
> Projection documentaire : elle ne crée ni tâche, ni session, ni verrou, ni permission de production.

Liste de travail ordonnée ; elle ne remplace pas la file de tâches.

- [x] AILM-01 : observer en production l'inventaire et le stockage Docker (31/12/2026).
- [ ] D08 : reconnexion automatique observée pour Claude Code le 31/12/2026 ; reste à observer pour ChatGPT.
- [x] AILM-01 : mesurer les volumes Docker (`dockerStorage`, 31/12/2026).
- [x] AILM-01 : inventorier les sauvegardes, sans lire leur contenu (#669, 31/12/2026).
- [x] AILM-01 : compter les jours couverts par les archives (`distinctDays`, #702, 01/01/2027).
- [x] AILM-01 : lire la programmation et la limite de conservation des sauvegardes Plesk (`backupSchedule`, #709, 01/01/2027).
- [ ] Propriétaire : décider du nombre de sauvegardes complètes gardées sur S1, dans Plesk (2 est une hypothèse, à qualifier : capacité, chaînes complètes et incrémentales, copie externe, coût).
- [x] AILM-01 : séparer les anciennes séries des fichiers récents de S2 (`candidateArchivesByMonth`, #728, 02/01/2027).
- [x] AILM-01 : lire l'issue du dernier passage des sauvegardes automatiques de S2 (`lastRun`, #729, 02/01/2027).
- [x] AILM-01 : inventorier les volumes et moteurs de bases par projet (`dataStores`, #727, 02/01/2027).
- [x] AILM-01 : relier chaque base et volume à son mécanisme de sauvegarde (`backupCoverage`, #733, 02/01/2027).
- [x] AILM-01 : mesurer les journaux des conteneurs et signaler ceux sans limite (`containerLogs`, #735, 02/01/2027).
- [x] AILM-01 : compter les reçus laissés par les sauvegardes automatiques de S2 (`copyReceipts`, #738, 02/01/2027).
- [x] AILM-01 : repérer les fichiers supprimés encore ouverts, en lecture seule (`deletedFiles`, #745, 02/01/2027).
- [ ] AILM-01 : mesurer les journaux du système, de Plesk, des sites, de PM2 et de MySQL (`hostLogs`, candidat) ; à déployer et observer.
- [ ] AILM-07 : comparer la programmation Plesk à la cadence voulue par le propriétaire, sans la modifier.
- [ ] AILM-01 : mesurer la capacité Freebox (configuration privée attendue).
- [ ] AILM-04 : plan de rétention des images de déploiement, refus par défaut, sans suppression.
- [x] AILM-01 : déployer le contrôle d'espace libre et l'identité des images (D09, #663, 31/12/2026).
- [ ] D09 : observer un refus réel et un retour arrière réel ; rendre l'attestation lisible par un outil.
- [ ] Dépendance : `documentary-closure` échoue après chaque déploiement, sans bloquer le déploiement technique. Cause : 23 écarts documentaires, dont 3 d'AILM traités le 01/01/2027 ; les autres relèvent de leurs chantiers.
- [ ] AILM-03 : qualifier en lecture seule les 129 images et les 9 conteneurs arrêtés restants sur S1, sans nouvelle suppression ([relevé opérateur](https://github.com/Patricked-code/MCP/issues/492#issuecomment-8238925727)).
- [ ] AILM-04 : exiger un inventaire (identifiant, étiquettes, date, commit) avant toute suppression d'image.
- [ ] AILM-04 : garder un budget de cache Docker au lieu de le vider, sinon D07 perd son effet au déploiement suivant.
- [ ] Dépendance de D07 : mise à jour gouvernée et régulière de l'image de base et des paquets, avec preuve de reconstruction. `node:20-alpine` n'est pas fixé par empreinte et Node 20 n'est plus maintenu depuis avril 2026 : prévoir une version maintenue.
- [ ] AILM-03 : réconcilier les deux modules `resourceClassification`.
- [ ] AILM-02 : mesurer RAM, swap, CPU, E/S et OOM au lieu de les recevoir de l'appelant.
- [x] AILM-05 : contrôler les valeurs d'arguments et la relecture du catalogue (D10, #683, 01/01/2027).
- [ ] AILM-05 : raccorder le catalogue au plan quand des scripts candidats sont configurés.
- [ ] AILM-08 : vérifier qu'une archive se restaure et que chaque site est couvert ; l'inventaire ne le prouve pas.
- [ ] AILM-12 : pages du cockpit par projet et par périmètre.

**Attendu du propriétaire** : réglage de rétention des sauvegardes Plesk de S1, configuration privée Freebox et reçus PRC17, identité machine de l'exécuteur, autorisation explicite avant toute suppression réelle.
