# WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 — TODO

> WT-PROJECT-MCP-001 · [#529](https://github.com/Patricked-code/MCP/issues/529) · Réconciliation du 30/12/2026 · [Orientation](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__DOCUMENT_AUTHORITIES.md) · [État de reprise](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__SUIVI.md)

## Checklist d’exécution et de certification

Référence de départ [CP-078](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8227500630). Chaque opération hérite de la clé PLAN-NN du [plan](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__IMPLEMENTATION_PLAN.md). Case cochée uniquement pour le contrôle indiqué. Pour chaque évolution, consigner responsable observé, date UTC, SHA, résultat, raison, URL de preuve et dépendance débloquée dans [SUIVI](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__SUIVI.md) et #529. Une absence de preuve maintient la réserve.

### 1. Origine, inventaire et réconciliation

- [x] 00 et 16 · Identité, transfert #441, journal #529, 14 documents résolus, composante #633 identifiée. [EVIDENCE_INDEX](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__EVIDENCE_INDEX.md).
- [x] 01 et 02 · Dictionnaire recalculé avec 42 tables, 190 champs et 55 références à des tables existantes. Schéma SQL fourni par #372 chargé seul en SQLite mémoire, 10 tables et 3 vues déclarées, integrity_check OK. La reconstruction étendue de CP-073 a un autre périmètre.
- [x] 01 · Clés, types, champs obligatoires, références, doublons et orphelins contrôlés sur les données des 42 tables, avec 73 contre-exemples détectés. Détail dans le [dictionnaire](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__SOURCE_OF_TRUTH.md).
- [ ] 01 · Reste ouvert. [Fiche des 38 tables](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__SOURCE_OF_TRUTH.md) établie et [transmise à la PR #372](https://github.com/Patricked-code/MCP/pull/372#issuecomment-8237270683). Faire confirmer par l’autorité UTL les 31 tables sans correspondance et les 7 candidats écartés. Énoncé d’origine : Pour chacune des lignes du [dictionnaire](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__SOURCE_OF_TRUTH.md), établir avec l’autorité source clé, type, cardinalité, format, provenance, nullabilité, exemple positif et contre-exemple. Produire tests de doublons et d’orphelins, documenter toute non-équivalence. Les quatre familles rapprochées dans CP-073 ne prouvent pas les autres.
- [x] 04, 05 et 06 · Sept blobs relus et identiques. Conserver les six apports de [l’instruction](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109562750), les anciennes versions et les PR ouvertes.
- [ ] 07, 08 et 16 · À vérifier. Relier la liste des 29 sujets et chaque descendant à la clé source, au mandat et à un critère. Qualifier les archives, les méthodes et les incidents hors échantillon. Vérifier la réciprocité des liens et la reprise de #633 sans héritage de droits. Joindre les divergences au journal. Recherche du 30 décembre dans les commentaires de #529, #441, #552, #235 et #633 et dans la projection : première mention du total 29 dans l’audit 8159774412, aucune liste associée trouvée. Recherche structurelle du 31 décembre étendue à 335 textes, même résultat : l’auteur de l’audit doit fournir la liste. Les 19 méthodes sont contrôlées, voir [EVIDENCE_INDEX](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__EVIDENCE_INDEX.md).

### 2. Dépendances physiques et fonctionnelles

- [ ] 03 · Bloqué sur les preuves de [#617](https://github.com/Patricked-code/MCP/issues/617). Obtenir un inventaire autorisé par cible avec version, stockage applicable, rétention, politique d’accès, dernier instantané et mécanisme de retour. Aucun secret dans GitHub.
- [x] 03 · Données propres à OSINT. La publication vit seulement sur la branche GitHub mcp/state/current. Aucun code du serveur ne l’écrit sur S1 ou S2. Révision 162b85e1c0379fc070e79fc27ab5d0d33c768b87 restaurée deux fois dans une copie isolée : 21 fichiers identiques, manifeste ou index altéré refusé, 40 tests du lecteur réussis.
- [ ] 03 · Faire confirmer par #617 la non-applicabilité de S1 et S2 aux données propres d’OSINT. Pour le reste du patrimoine, après inventaire, restaurer une copie isolée autorisée par cible, vérifier compte et empreinte avant et après redémarrage, isolation, reprise, déduplication et retour arrière. Joindre deux attestations horodatées ou une décision documentée de non-applicabilité par cible.
- [x] 09 · Contrats comparés par empreinte le 31 décembre : 170 des 172 outils historiques de #514 identiques, 2 modifiés, 8 sans empreinte de référence, 66 postérieurs à l’index avec leur PR ou commit d’origine. Détail dans [SOURCE_OF_TRUTH](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__SOURCE_OF_TRUTH.md).
- [ ] 09 · Partiel. Partir de #235, définition MCPWork #514 et #555. Associer chaque candidat à une clé native avec source et version, ou à une non-équivalence motivée. Vérifier le refus hors périmètre et le raccordement privé sur données autorisées, conserver uniquement les références de preuve.
- [x] 10 et 11 · Catalogue servi et catalogue publié identiques au commit 8d95004e, 246 noms et 246 empreintes.
- [ ] 10 et 11 · À vérifier. Comparer les métadonnées au même SHA. Pour chaque incident, conserver tentative, erreur, correction, contrôle de non-régression et résultat. Rapprocher les obligations sémantiques du rapport documentaire de leur autorité. Clôture documentaire expliquée au 30 décembre, voir [EVIDENCE_INDEX](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__EVIDENCE_INDEX.md).
- [ ] 15 · Bloqué sur trois attestations. Vérifier projet réel, installation CUG et périmètre de tâche par lectures natives autorisées, puis confronter le résultat à Rejoin. Le lecteur actuel ajoute ces réserves par construction. Résoudre chaque réserve uniquement à partir d’une preuve positive, tester absence, divergence et expiration. Ne revendiquer aucune tâche de tiers. Lecture native du 30 décembre, révision 269 de la file : TASK-20261227-001 porte l’identifiant de ce chantier dans son intentKey, état READY, sans propriétaire. Rejoin liste désormais ces tâches dans nativeTaskReferences, comme références déclarées. La réserve de tâche reste ouverte, car intentKey est écrit par un agent et ne vaut pas attestation. Projet : GitRegistry, identique en production et dans le dépôt, est au schéma 1 et ne déclare que CS-AFRICAFUNDS-001 et CS-STABLECOIN-001. WT-PROJECT-MCP-001 n’y a pas de fiche, donc aucune attestation n’est possible avant une décision de l’autorité GitRegistry. Rejoin rend ce constat dans projectBindingEvidence. CUG : le pilote ne vise que chainsolutions-wealthtech/universal-agent-engineering-system, aucune preuve pour ce dépôt.

- [x] 08 et 16 · PCCPP et UNIMAP retrouvés par leur identifiant sur le serveur, voir [CP-080](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8235541394). Les 7 exigences sont affichées dans le cockpit exécuté en local.
- [ ] 08 et 16 · Étendre la couverture PCCPP aux autres dépôts du portefeuille selon accès et mandat.

### 3. Livraison, cockpit et reprise indépendante

- [x] 12 · Test initial en échec sur [#650](https://github.com/Patricked-code/MCP/actions/runs/52792809343). Le rendu isolé et la détection de dérive ont passé quatre tests locaux sur Node 24, imports TypeScript adaptés à l’exécution locale. Les tests de dépôt font foi pour l’intégration.
- [x] 12 et 13 · #650, #651, #654 et #655 fusionnées, déployées et vérifiées, voir [CP-080](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8235541394). La clôture documentaire globale reste bloquée hors du périmètre OSINT.
- [x] 07 et 14 · Recette automatique du parcours authentifié sur le serveur complet exécuté en local, code de b840d29d et données GitHub réelles, sur ordinateur et petit écran. Détail dans [EVIDENCE_INDEX](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__EVIDENCE_INDEX.md).
- [ ] 07 et 14 · Réserve précise. Ouvrir la même page en production avec une session du propriétaire. Aucune commande de recette du cockpit n’existe dans le workflow de preuves en lecture seule, et la session exige le jeton MCP, que l’agent ne possède pas.
- [ ] 15 · Recette utilisateur à faire valider. Joindre date, rôle autorisé, environnement, SHA, cas, attendu, obtenu, écarts et verdict. Conserver TC-35 historique et obtenir la preuve spécifique de TC-20.
- [ ] 17 et 19 · Comparer la table TASKS et EXPERIENCE_PATHS. Rejouer deux ingestions, vérifier absence de perte ou doublon, exécuter Discovery et comparer le delta. Contrôler dans MCP Knowledge Publication le job observe-osint-sources à chaque révision et lors de la planification. MATCH valide la comparaison ponctuelle. CHANGED impose analyse de la source. UNVERIFIED impose réobservation. Le job ne met pas à jour la référence et ne conditionne pas la génération. Relevé du 30 décembre : 8 passages réussis après push entre 20:19 et 21:38 UTC. Premier [passage planifié](https://github.com/Patricked-code/MCP/actions/runs/52867120528) réussi le 31 décembre à 00:03 UTC. La surveillance dans la durée reste à démontrer.
- [ ] 18 · Après 19, effectuer une reprise sans contexte conversationnel. Vérifier 14 documents, 18 lignes complémentaires classées DOCUMENTARY_ONLY, dernier checkpoint, liens et action. Comparer toutes les exigences du plan, 14 travaux hérités et 18 complémentaires, attestations de domaine, UNIMAP, conditions de recette, inconnues et incidents. Obtenir décision explicite et périmètre signé ou référencé dans #529. Aucune clôture sur un simple succès de CI.

## Historique conservé avant la réconciliation du 30 décembre

> Project UID documentaire : WT-PROJECT-MCP-001. Continuité : WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01. État au 19/12/2026 ; aucun droit runtime implicite.

## À faire

- [x] PR #539 : fermée sans fusion, remplacée par l’actualisation du publisher
- [x] Reconnexion MCP OAuth
- [x] Vérification `mcp_rejoin_continuity` PARTIAL, [CP-080](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8235541394)
- [x] FAMILY-06 reliée à une méthode existante, comme candidat de pertinence. STATE-14 reste sans méthode, écart affiché
- [x] Alias français des 24 dimensions, champ labelFr, clé anglaise conservée
- [x] WORK_CONTEXT régénéré à chaque publication, commit source aligné, contrôlé le 31 décembre
- [x] LOT-17 : réingestion stable et propagation contrôlées, tests knowledge-projection
- [ ] LOT-18 certification terminale : matrice complète
- [ ] LOT-19 maintenance permanente : lien publisher
- [x] Point d’entrée local [START_HERE](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__START_HERE.md), inventaire, alimentation et raccordements.
- [ ] Obtenir du propriétaire le corpus du 25 décembre et le mandat du 19 décembre, absents du dépôt et des espaces accessibles. Ne publier que ce qui passe le contrôle de confidentialité.
- [x] Vues d’architecture et d’outils régénérées par le publieur, confirmé sur la publication de e27d79bc.
- [x] `OSINT_RELATIONS.md` : vues du registre actualisées, chiffres techniques datés. Confirmé sur la publication de f7fe5e12 : 758 nœuds, 1 575 relations.
- [x] Découverte historique depuis CP-003 dans les deux sens, voir DOCUMENT_AUTHORITIES.
- [x] Checkpoints de #529 ajoutés au registre, confirmé sur la publication de 4c766e1a : 107 checkpoints, 941 nœuds, 1 854 relations.
- [x] Reprise publiée reliée au dernier checkpoint de #529. Confirmé sur la publication de c7fb94b3.
- [x] 07 et 17 · Points d’entrée par checkpoint, PR et commit : vérifiés sur la publication 916a149b, avec requêtes témoins.
- [x] 07 et 17 · Point d’entrée par nom de fonction (test G) : vérifié sur la publication ff8b2255, avec requêtes témoins.
- [ ] Identifiant WT-MCP-URHKD-20261231-01 : obtenir la confirmation directe du propriétaire avant toute inscription. Rapprocher ensuite les 14 domaines du [commentaire 8245999726](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8245999726) des lots existants.
- [x] Fondations documentaires de juillet à novembre 2026 retrouvées, voir DOCUMENT_AUTHORITIES.
- [ ] Fondations documentaires : comparer les 10 fichiers memory/ et 9 fichiers agents/ recommandés aux registres actuels, avec leurs autorités. Obtenir une correction ou une équivalence déclarée pour les 23 écarts.
- [ ] Sections 21-36 du mandat : traçabilité et capitalisation. Titres connus depuis le [commentaire 8240167636](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8240167636). Textes complets à intégrer après contrôle de confidentialité
