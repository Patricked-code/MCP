# WT-MCP-AILM-20261127-01 — SUIVI

> Sous-chantier AILM · Parent : `PLESK-FREEBOX-BACKUP-20261120-01` · Project UID : `WT-PROJECT-MCP-001` · Programme : `PB-AILM` · Autorité : [issue #492](https://github.com/Patricked-code/MCP/issues/492).
> Projection documentaire : elle ne crée ni tâche, ni session, ni verrou, ni permission de production.

## Prise en charge et premier incrément — 30/12/2026

Reçu de prise en charge : [8234945705](https://github.com/Patricked-code/MCP/issues/492#issuecomment-8234945705). `TASK-20261127-001` (AILM-01) réclamée et en cours. `TASK-20261127-002` (AILM-05) reste READY.

**Observé en direct à 21:15 UTC**, `main`, S1 et runtime sur `c878a4cb68a4` :

| Hôte | Octets utilisés | Inodes utilisés | Inventaire Docker |
| --- | --- | --- | --- |
| S1 | 93 %, 5,96 Go libres | 65 % | `INVENTORY_UNVERIFIED` |
| S2 | 83 % | 17 % | `INVENTORY_UNVERIFIED` |

**Cause reproduite** sur un démon Docker local : une seule image téléchargée par empreinte invalidait tout l'inventaire. Seconde cause possible sur S1 : l'historique des étiquettes de déploiement dépasse l'ancienne limite de 100 ko. La cause exacte sur chaque hôte n'est **pas confirmée** ; les nouveaux motifs la donneront après déploiement.

**Réalisé dans le code** (non déployé) : images par empreinte acceptées, motifs distincts, limite portée à 200 ko, comptage des étiquettes de déploiement et de retour arrière, mesure `dockerStorage` par hôte. Lecture seule, aucune suppression.

**Hypothèse à mesurer** : les images de déploiement jamais retirées contribuent à la saturation de S1.

## AILM-05, catalogue de scripts — 30/12/2026

L'empreinte du catalogue ignorait les arguments, le chemin, la taille et les drapeaux de vérification : on pouvait les modifier sans être détecté. Elle couvre désormais toute l'entrée. `catalogVerifiedScript` n'inscrit un script qu'après l'admission de révision et le contrôle Bash existants ; taille et drapeaux viennent de ce contrôle. Module non raccordé au runtime, aucune exécution autorisée.

`TASK-20261127-002` n'a pas été réclamée : le transport MCP n'admet qu'une session gouvernée à la fois (`TRANSPORT_BINDING_CONFLICT`). Ce travail est donc resté sur GitHub.

[PR #657](https://github.com/Patricked-code/MCP/pull/657) porte les deux incréments.

## Reprise MCP, compatibilité et budget disque — 30/12/2026, 22:43 UTC

- Connecteur réactivé par le propriétaire ; la même session gouvernée est reprise. `main`, S1 et le runtime sont alignés sur `b840d29`.
- **S1** : 5,85 Go libres (93 %), 1 758 193 inodes libres (66 % utilisés).
- **Budget du déploiement** : environ 0,11 Go d'image, auxquels s'ajoutent les paquets Alpine et l'espace temporaire de construction, non mesurés ; prévoir 0,5 Go. **Retour arrière** : aucune nouvelle image. La marge est suffisante, mais le Governed Deploy ne vérifie pas l'espace libre : le relever juste avant la fusion.
- **Compatibilité** : le motif `INVENTORY_UNVERIFIED` est conservé, la cause passe dans `detail` (D06).
- **Croissance de S1** : une cause est trouvée et corrigée dans le `Dockerfile` (D07). Le premier déploiement coûtera encore une couche complète, les suivants environ 7 Mo.
- **Confidentialité** : aucune donnée sensible trouvée dans les fichiers de la PR.

## Relecture de ChatGPT traitée — 30/12/2026

- [8237301320](https://github.com/Patricked-code/MCP/issues/492#issuecomment-8237301320) : avis favorable sous conditions sur D06 et D07, D03 à D05 jugées cohérentes. Remarques traitées : limite de compatibilité documentée, test avec un client MCP réel et le cockpit, cohérence du verrou npm vérifiée, mise à jour gouvernée des paquets inscrite au TODO.
- `main` (`05d2b71`) réconcilié sans conflit.
- Session MCP perdue après un redémarrage : réponse `404` au lieu de `400`, ajoutée avec l'accord du propriétaire (D08).
- Communication : journal #492 déclaré à Rejoin ; réveil par la PR à prouver ; aucune livraison native Agent Bus.

## Nettoyage opérateur de S1 — 30 et 31/12/2026

Opération du propriétaire, pas de cette PR. Chiffres transmis par ChatGPT, non mesurés par Claude Code.

- Cache Docker vidé : 93 % → 91 % ([8237756144](https://github.com/Patricked-code/MCP/issues/492#issuecomment-8237756144)).
- Images : 287 → 127, environ 16,5 Gio gagnés ([8238925727](https://github.com/Patricked-code/MCP/issues/492#issuecomment-8238925727)). Contrôle en direct à 00:06 UTC : 70 %, 23 Go disponibles, production saine sur `50d5a5d` ([8238849159](https://github.com/Patricked-code/MCP/issues/492#issuecomment-8238849159)).
- **Écart de gouvernance** : ni l'externalisation ni la restauration identique n'étaient attestées avant la suppression, et le verrou partagé n'a pas été vérifié. L'archive conservée contient des métadonnées, pas des images restaurables. Cette opération ne certifie ni PRC17B ni AILM-09.

## PR #657 fusionnée, déployée et vérifiée — 31/12/2026

Fusion autorisée par le propriétaire dans la session Claude Code. `main` `8d95004`, déploiement gouverné réussi, conteneur sain sur cette révision à 00:26 UTC.

| Vérification en direct | Résultat |
| --- | --- |
| Inventaire Docker S1 et S2 | `OBSERVED` sur les deux hôtes |
| Images téléchargées par empreinte | 1 sur S1, 2 sur S2 : c'est le cas que l'ancien lecteur refusait |
| Images S1 (00:36 UTC) | 129, 10,22 Go, dont 87 issues du Governed Deploy ; 84 étiquettes de déploiement, 104 de retour arrière |
| Premier déploiement après D07 | 125 Mo et 8 492 inodes, comme prévu |
| Déploiement suivant (`fedb396`, documentaire) | 90 Ko et 14 inodes |
| Reconnexion MCP | session Claude Code rétablie seule après deux redémarrages |
| Rejoin par l'identifiant AILM | trouvé, 13 documents ; statut `PARTIAL` : journal de l'enfant et tâches non lus |

**Limites** : le second déploiement ne changeait pas le code ; le LAB prévoit environ 7 Mo dans ce cas. La reconnexion de ChatGPT n'est pas observée. Le contrôle `documentary-closure` échoue sur les 12 derniers déploiements, donc avant cette PR ; le déploiement technique n'en dépend pas.

## Identité des images et contrôle de l'espace — 31/12/2026

D09, #663 : fusion autorisée par le propriétaire dans la session Claude Code, après avis favorable de ChatGPT ([8244678837](https://github.com/Patricked-code/MCP/issues/492#issuecomment-8244678837)).

| Vérification en direct (31/12/2026) | Résultat |
| --- | --- |
| Déploiement de #663, `c9574da8` | réussi ; conteneur sain ; environ 10 Mo et 730 inodes consommés |
| Déploiement suivant, `b7780c15` : premier à passer par la phase `capacity` | réussi à 05:13 UTC ; conteneur sain |

**Non observés** : un refus réel, un retour arrière réel et les valeurs écrites dans l'attestation, qu'aucun outil ne lit encore.

## Inventaire des sauvegardes — 31/12/2026

[#669](https://github.com/Patricked-code/MCP/pull/669) (`backupStore`) : fusion autorisée par le propriétaire dans la session Claude Code, avis favorable de ChatGPT ([8245353276](https://github.com/Patricked-code/MCP/issues/492#issuecomment-8245353276)). `main` `ebbb28b8`, déploiement réussi à 06:33 UTC, conteneur sain, connexion MCP rétablie seule, 24,97 Go libres sur S1.

Premier audit réel, 31/12/2026 à 06:38 UTC, dossier Plesk par défaut sur les deux hôtes, aucune entrée ignorée :

| Archives candidates | S1 | S2 |
| --- | --- | --- |
| Fichiers | 1 554 | 1 839 |
| Taille logique | 3,34 Go | 21,52 Go |
| Plus récente (UTC) | 31/12/2026 01:15 | 31/12/2026 01:13 |
| Plus ancienne (UTC) | 25/12/2026 | 06/10/2026 |

**Portée** : reconnaissance par le nom seulement. Ces chiffres ne prouvent ni qu'une sauvegarde est complète, ni que chaque site est couvert, ni qu'une restauration fonctionne. Les archives comptées sont sur l'hôte qu'elles protègent ; leur copie externe n'est pas attestée ici. Un résultat à zéro ne vaudrait que pour ce dossier.

**Écart, hors AILM** : `finalize-documentation` a échoué (`G1_MERGE_UNVERIFIED`, cause masquée) et #681 est restée ouverte, ce qui a bloqué les corrections suivantes. Fusionnée ensuite avec l'accord du propriétaire (`main` `a811fdc9`). La fermeture automatique des corrections périmées ne fonctionne pas : son filtre GitHub exige un nom de branche complet. Analyse transmise au chantier responsable ([8246978293](https://github.com/Patricked-code/MCP/issues/492#issuecomment-8246978293)).

`TASK-20261127-001` est BLOCKED sur `FREEBOX_PRIVATE_CONFIGURATION_REQUIRED` : c'est la seule mesure d'AILM-01 encore absente.

## AILM-05, arguments et relecture du catalogue — 31/12/2026

Déployé le 01/01/2027 ([#683](https://github.com/Patricked-code/MCP/pull/683)), après relecture de ChatGPT sans réserve bloquante ([8289942061](https://github.com/Patricked-code/MCP/issues/492#issuecomment-8289942061)) et selon D11. `main` `5d2ebf37`, conteneur sain à 20:18 UTC, 25 Go libres sur S1. `TASK-20261127-002` réclamée dans sa propre session gouvernée : une session ne peut réclamer que la tâche de son périmètre.

- `bindScriptArguments` contrôle les valeurs fournies contre les types déclarés (D10). Rien n'est exécuté ni autorisé.
- Relecture de ChatGPT traitée : catalogue revalidé à chaque appel, objets non ordinaires refusés.
- `validateCatalog` applique désormais les règles de construction : il refuse un chemin sortant de `scripts/`, un argument en double et deux entrées pour la même révision d'un script.
- Le catalogue n'est pas raccordé au plan : aucun script candidat n'est configuré sur S1, et son consommateur est l'exécuteur AILM-06, bloqué.

`TASK-20261127-002` est BLOCKED sur `SCRIPT_CANDIDATES_PRIVATE_CONFIGURATION_REQUIRED` : le code est livré, aucun script candidat n'existe pour l'éprouver. AILM-05 n'est pas déclaré terminé.

## Sauvegardes de S1 : une seule nuit conservée — 01/01/2027

Audits `mcp_infrastructure_lifecycle` comparés, même dossier Plesk par défaut, aucune entrée ignorée :

| Archives candidates | S1, 31/12 à 06:38 UTC | S1, 01/01 à 20:14 UTC | S2, 01/01 à 20:14 UTC |
| --- | --- | --- | --- |
| Fichiers | 1 554 | 222 | 1 841 |
| Taille logique | 3,34 Go | 1,79 Go | 21,52 Go |
| Plus ancienne (UTC) | 25/12/2026 | 01/01/2027 01:13 | 06/10/2026 |
| Plus récente (UTC) | 31/12/2026 01:15 | 01/01/2027 01:17 | 01/01/2027 01:13 |

- **Constat** : les archives du 25 au 31/12 ne sont plus dans le dossier de S1. Le jeu restant a été écrit en quatre minutes, la nuit du 1er janvier.
- **Hypothèse, non vérifiée** : rotation Plesk, une sauvegarde complète hebdomadaire remplaçant la série précédente. Aucun outil AILM ne supprime ni ne planifie quoi que ce soit.
- **Risque** : si ce jeu est incomplet ou illisible, ce dossier n'offre pas de repli antérieur. Une copie externe n'est pas attestée ici.
- **Suite** : `distinctDays` (déployé par #702) donne le nombre de jours UTC où des fichiers ont été modifiés ; un grand nombre de fichiers ne peut plus cacher une seule nuit. Réglage de rétention à confirmer dans Plesk par le propriétaire ; aucun changement sans son accord.

## Jours couverts en production et programmation Plesk — 01/01/2027, 21:12 UTC

- [#702](https://github.com/Patricked-code/MCP/pull/702) fusionnée (`bb9699ec`), déployée, conteneur sain sur cette révision. Relecture de ChatGPT sans réserve bloquante ([8290845223](https://github.com/Patricked-code/MCP/issues/492#issuecomment-8290845223)).
- **Observé en direct**, archives candidates : S1 `distinctDays` 1 (222 fichiers), S2 `distinctDays` 21 (1 841 fichiers, du 06/10/2026 au 01/01/2027). `distinctDays` compte des jours de modification de fichiers, pas des points de restauration.
- **Candidat** : `backupSchedule` lit la programmation des sauvegardes dans la base de Plesk (niveau, destination, période, limite de sauvegardes complètes, dernier passage). Une seule commande fixe, deux `SELECT` (les groupes, puis le total de contrôle) ; aucun nom de site, d'adresse ou de stockage ne sort du serveur. Il dira si une limite explique la perte d'historique de S1. Il ne prouve ni succès ni restauration, et ne change aucun réglage.
- **LAB** : requête exécutée sur MariaDB 10.11 avec `ONLY_FULL_GROUP_BY` ; table vide, table remplie et table absente vérifiées. Le schéma réel de S1 et S2 reste à observer : s'il diffère, la mesure est refusée, jamais inventée.
- **`documentary-closure`** : reproduit localement sur `bb9699ec`, 23 écarts documentaires. Trois concernaient AILM ; ils sont traités par la déclaration d'équivalence de [SOURCE_OF_TRUTH](./WT-MCP-AILM-20261127-01__SOURCE_OF_TRUTH.md). Les 20 autres appartiennent au chantier parent PLESK (3), à `WT-IAM-20261205-01` (15) et à `WT-MCP-REJOIN-CONTINUITY-20261219-01` (2).

## Cause de l'historique court de S1 — 01/01/2027, 23:00 UTC

- [#709](https://github.com/Patricked-code/MCP/pull/709) fusionnée (`9a7e0055`) après une revue automatisée sans problème important, puis déployée. S1 exécute `2bb9ce7e`, qui la contient ; conteneur sain.

| Programmation Plesk active | S1 | S2 |
| --- | --- | --- |
| Fréquence | chaque jour, complète chaque semaine | chaque jour, complète chaque semaine |
| Sauvegardes complètes gardées | **1** | 2 |

- **Cause, établie par le réglage et les fichiers** : S1 ne garde qu'une sauvegarde complète. Quand la nouvelle complète hebdomadaire se termine, Plesk retire la précédente et ses incrémentales. La suppression elle-même n'a pas été observée dans les journaux de Plesk.
- **Recommandation au propriétaire** : garder 2 sauvegardes complètes sur S1. La série du 25 au 31/12 pesait 3,34 Go et S1 a 26,5 Go libres. Compatible avec la décision antérieure du propriétaire, qui demande de conserver la série précédente. Réglage à faire dans Plesk ; AILM ne modifie rien.

## Patrimoine privé rapproché — 01/01/2027

- **Accès** : le connecteur Drive privé du propriétaire fonctionne ici, en lecture. Couverture et limites de lecture : [CARTOGRAPHY](./WT-MCP-AILM-20261127-01__CARTOGRAPHY.md).
- **Archives locales de S2** : l'essentiel du volume provient probablement d'anciennes séries, mais des fichiers récents s'y mêlent (dernier du 01/01/2027, 21 jours distincts). Le dossier ne doit pas être traité comme un seul lot obsolète. À séparer par date ; aucune suppression.
- **Cadence Plesk** : une décision antérieure du propriétaire existe dans ses documents privés. Elle a été vérifiée pour la recommandation ci-dessus ; la consulter avant tout autre changement.
- **Écart principal** : aucun outil ne relie chaque base et chaque volume au mécanisme qui le sauvegarde. C'est l'unité suivante d'AILM-01, en lecture seule.

## Bases de données et volumes par projet — 01/01/2027

- **Déployé** par [#727](https://github.com/Patricked-code/MCP/pull/727) (`3038ef3a`) : `dataStores`, ajouté à l'audit de chaque hôte. Trois commandes fixes en lecture seule : volumes, conteneurs, puis nombre de bases Plesk par moteur.
- **Ce qu'il dit** : chaque volume Docker, son projet, s'il a été créé sans nom, et le moteur de base qui le monte. Un volume monté par un moteur peut contenir des données, des exports ou des réglages. Les noms de volumes et de projets Docker sont rendus tels quels, à un client authentifié. Aucun chemin de serveur ne sort ; les bases Plesk sont comptées, sans leur nom.
- **Ce qu'il ne dit pas** : `backupCoverage` vaut `NOT_ASSESSED`. Un moteur est reconnu par le nom de son image, puis par le port qu'il déclare. Un moteur reconnu par son port seul est compté à part (`recognisedByPortOnly`) : ce peut être un relais ou un outil de sauvegarde ; `NO_ENGINE_DETECTED` ne prouve donc pas qu'un volume est sans base. Un conteneur ou volume supprimé pendant la lecture provoque une seule relecture. Les bases installées hors Docker et hors Plesk ne sont pas vues.
- **Éprouvé** sur un vrai Docker isolé (volumes nommés, anonyme et inutilisé, montages de dossier, de mémoire et d'image, base arrêtée). Si la lecture Plesk échoue, le reste est rendu et `pleskDatabases` vaut `null`, jamais zéro.
- **Observé** le 02/01/2027 à 00:47 UTC : lecture complète sur S1 et S2, commande Plesk comprise. Tous les volumes de S2 sont rattachés à un projet, et chaque moteur de base trouvé a été reconnu par son image. Le détail par serveur se lit avec l'outil.

## Archives par mois — 02/01/2027

- **Déployé** par [#728](https://github.com/Patricked-code/MCP/pull/728) (`836b7fd2`) et **observé** le 02/01/2027 à 00:56 UTC sur S1 et S2 : `candidateArchivesByMonth`, ajouté à `backupStore`. Il répartit les archives par mois UTC de dernière modification, pour séparer les anciennes séries des fichiers récents.
- **Contrôle** : la somme des jours doit redonner exactement le nombre de fichiers, la taille, le nombre de jours et les dates extrêmes de la catégorie ; sinon la mesure est refusée.
- **Limite** : la date de modification n'identifie pas la tâche qui a créé le fichier. Aucune suppression.

## Dernier passage des sauvegardes automatiques de S2 — 02/01/2027

- **Déployé** par [#729](https://github.com/Patricked-code/MCP/pull/729) (`e0658f29`) et **observé** le 02/01/2027 à 01:05 UTC sur S2 : `lastRun`, ajouté à chaque minuteur de `existingBackupAutomation` : issue, code de sortie et date de fin, lus auprès de systemd.
- **Issues** : `EXITED_WITHOUT_ERROR`, `FAILED`, `RUNNING`, `NOT_RUN_SINCE_BOOT`. Une lecture impossible donne `null`, jamais un succès, et laisse visibles les minuteurs.
- **Limite** : un passage terminé sans erreur a pu reporter son travail. Ce n'est ni un reçu, ni une preuve de copie ou de restauration. systemd oublie ces valeurs au redémarrage du serveur.

## Demandes de confirmation répétées : causes et corrections — 02/01/2027

Demandé par le propriétaire dans la session Claude Code.

| Cause | Constat | Correction |
| --- | --- | --- |
| Robot G1 | Il cherchait ses anciennes corrections avec un préfixe de branche, alors que GitHub exige le nom complet : aucune n'était trouvée. Une fusion voisine pendant la finalisation laissait donc une PR ouverte, qui bloquait les suivantes (#681, puis #724) | `closeStaleG1Corrections` liste les PR ouvertes et ferme seulement celles du robot, de ce dépôt, pour un autre SHA. Essai à blanc sur l'API réelle : #724 seule |
| D11 | Obligeait chaque nouvelle session à redemander, et chaque PR à attendre ChatGPT | D11 étendue par le propriétaire |
| AGENTS | Réservait encore au propriétaire toute fusion vers la production | Ligne corrigée ; règle « quand solliciter le propriétaire » ajoutée |

Vérifiés, sans changement : les règles GitHub de `main` n'exigent aucune approbation humaine (CI `validate`, branche à jour, fils résolus) ; le parcours E2 et le Governed Deploy n'ajoutent aucune confirmation. La clôture documentaire globale (`documentary-closure`) reste `DOCUMENTARY_CLOSURE_BLOCKED` : elle dépend d'obligations de plusieurs chantiers, ne bloque ni fusion ni déploiement et n'est pas certifiée ici.

**Observé** le 02/01/2027 après déploiement de [#730](https://github.com/Patricked-code/MCP/pull/730) (`c8eb84aa`) : le robot a fermé #724 seul à 03:21 UTC, puis fusionné sa correction à jour #732 à 03:25 UTC. Aucune confirmation demandée.

## Lien entre les données et leurs sauvegardes — 02/01/2027

- **Déployé** par [#733](https://github.com/Patricked-code/MCP/pull/733) (`80832909`) : `backupCoverage`, ajouté à l'audit de chaque hôte. Sur S2, il lit auprès de systemd le script de chaque sauvegarde automatique, puis y cherche le nom des volumes existants et des conteneurs de base. Le chemin du script n'est pas écrit dans ce dépôt.
- **Résultat par volume** : `NAMED_IN_BACKUP_SCRIPT` avec le service concerné, sinon `UNKNOWN`. Les bases Plesk sont reliées à la programmation Plesk du serveur si elle est active.
- **Confidentialité** : seuls des noms de volumes sortent du serveur ; ni chemin, ni ligne de script, ni nom de conteneur.
- **Limites** : un nom présent dans un script est une piste à vérifier, pas une preuve de copie ; il peut aussi désigner une exclusion. Un nom construit par variable ou placé dans un autre fichier reste `UNKNOWN`. Un script illisible est déclaré.
- **Éprouvé** sur un Docker réel isolé, avec systemd simulé, sous bash et dash : commentaires et noms voisins ignorés.

- **Observé** le 02/01/2027 à 03:33 UTC : lecture complète sur S1 et S2, les deux scripts de S2 lus. Le détail par volume est remis au propriétaire, pas publié ici.

## Conservation de S1 : qualification — 02/01/2027

Analyse en lecture seule ; aucun réglage modifié.

- **Constat** : avec une seule sauvegarde complète conservée, l'historique repart à zéro après chaque complète hebdomadaire. Le 02/01/2027, S1 ne remonte qu'au 01/01.
- **Coût de deux complètes** : une série d'une semaine a pesé 3,34 Go, soit environ 3,4 Go de plus en permanence. Au moment de la rotation, environ 8,5 Go au total (deux séries et la nouvelle complète). S1 a 26 Go libres.
- **Gain** : au moins une semaine complète d'historique à tout moment.
- **Limites** : estimation sur une seule série ; ni la restauration ni une copie hors du serveur ne sont prouvées, et ce réglage ne les remplace pas.
- **Conclusion** : deux complètes sont faisables en espace. Le changement reste une décision du propriétaire, à faire dans Plesk.

## Journaux des conteneurs — 02/01/2027

- **Besoin** : le patrimoine historique demande de surveiller les journaux qui grossissent sans fin. `docker system df` ne les compte pas.
- **Déployé** par [#735](https://github.com/Patricked-code/MCP/pull/735) (`712a306b`) : `containerLogs`, ajouté à l'audit de chaque hôte. Par conteneur : projet, service, place occupée (fichiers tournés compris) et rotation `LIMITED`, `UNLIMITED` ou `NOT_ASSESSED`.
- **Limites** : seul le format `json-file` est mesuré ; une taille inconnue est comptée à part, jamais comme zéro. Une limite ou une étiquette illisible reste inconnue pour son conteneur, sans masquer les autres. Aucun chemin ni ligne de journal ne sort du serveur ; aucune rotation n'est modifiée.
- **Éprouvé** sur un Docker réel isolé, sous bash et dash : tailles identiques aux blocs occupés sur le disque ; démon arrêté, réponse `UNVERIFIED`.
- **Observé** le 02/01/2027 à 06:25 UTC : lecture complète sur S1 et S2. Le détail par conteneur est remis au propriétaire, pas publié ici.

## Reçus des sauvegardes automatiques — 02/01/2027

- **Besoin** : `lastRun` dit qu'un passage s'est terminé sans erreur, pas qu'une copie existe. Les scripts de S2 laissent un reçu après leurs propres contrôles.
- **Déployé** par [#738](https://github.com/Patricked-code/MCP/pull/738) (`20050915`), observé sur S2 le 02/01/2027 à 06:36 UTC : `copyReceipts`, ajouté à chaque sauvegarde automatique de S2. Il donne le nombre de reçus, les jours distincts et la date du dernier.
- **Limites** : un reçu est une déclaration du script. Seul le dossier qui porte le nom du service est compté, pour ne pas lui attribuer les reçus d'une autre sauvegarde. AILM ne relit pas la copie distante et ne la restaure pas ; `restoreVerified` reste faux. Aucun reçu trouvé donne « inconnu », jamais zéro.
- **Confidentialité** : ni chemin, ni nom de fichier, ni contenu ne sort du serveur.
- **Éprouvé** en environnement isolé, sous bash et dash, avec systemd simulé.
- **Passage instantané des volumes** : normal d'après le patrimoine privé. Ce service a un second créneau quotidien de rattrapage, sans effet quand la copie du jour est faite.

## Fichiers supprimés encore ouverts — 02/01/2027

- **Besoin** : un fichier supprimé garde sa place sur le disque tant qu'un processus le tient ouvert. Aucune liste de dossier ne le montre.
- **Déployé** par [#745](https://github.com/Patricked-code/MCP/pull/745) (`2435564d`), observé sur S1 et S2 le 02/01/2027 à 11:07 UTC : `deletedFiles`, ajouté à l'audit de chaque hôte. Il donne par processus le nombre de fichiers et la place occupée.
- **Limites** : un fichier est compté une fois, au premier processus trouvé. Les fichiers en mémoire sont écartés ; un système de fichiers inconnu est compté à part. Un fichier projeté en mémoire sans descripteur ouvert n'est pas vu. Un seul accès refusé rend la réponse `UNVERIFIED`, pour ne jamais afficher un faux zéro.
- **Confidentialité** : ni chemin, ni nom de fichier, ni contenu ne sort du serveur ; d'un processus, seul le premier mot du nom est donné. Aucun processus n'est arrêté ni redémarré.
- **Éprouvé** avec de vrais fichiers supprimés, sous bash et dash, avec et sans droits complets.

## Journaux hors conteneurs — 02/01/2027

- **Besoin** : `containerLogs` ne voit que Docker. Les journaux du système, de Plesk, des sites, de PM2 et de MySQL grossissent aussi.
- **Candidat** : `hostLogs`, ajouté à l'audit de chaque hôte. Il donne par famille le nombre de fichiers, la place occupée et la taille du plus gros.
- **Limites** : seuls les dossiers habituels de chaque famille sont lus ; `notFound` liste les familles sans dossier. Un fichier est compté une fois. Un dossier du système déplacé par un lien est lu ; un dossier de site ou de PM2 lié est ignoré. Un journal système gardé en mémoire n'est pas compté. Les journaux PostgreSQL ne sont pas mesurés. Une erreur ou un délai dépassé rend la réponse `UNVERIFIED`.
- **Confidentialité** : ni chemin, ni nom de site, ni contenu ne sort du serveur. Aucune rotation n'est modifiée.
- **Éprouvé** sur une arborescence isolée, sous bash et dash, avec et sans droits complets.

NEXT_ACTION: AILM-01 — déployer et observer `hostLogs`, puis mesurer la capacité Freebox quand sa configuration privée existe : AILM-02, 03 et 07 en dépendent. En parallèle : AILM-05 — raccorder le catalogue quand des scripts candidats sont configurés.
