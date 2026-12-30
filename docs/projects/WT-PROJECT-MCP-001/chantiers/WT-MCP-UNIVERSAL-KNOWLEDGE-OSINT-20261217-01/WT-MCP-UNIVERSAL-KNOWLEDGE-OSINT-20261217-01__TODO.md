# WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 — TODO

> WT-PROJECT-MCP-001 · [#529](https://github.com/Patricked-code/MCP/issues/529) · Réconciliation du 30/12/2026 · [Orientation](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__DOCUMENT_AUTHORITIES.md) · [État de reprise](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__SUIVI.md)

## Checklist d’exécution et de certification

Référence de départ [CP-078](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8227500630). Chaque opération hérite de la clé PLAN-NN du [plan](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__IMPLEMENTATION_PLAN.md). Case cochée uniquement pour le contrôle indiqué. Pour chaque évolution, consigner responsable observé, date UTC, SHA, résultat, raison, URL de preuve et dépendance débloquée dans [SUIVI](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__SUIVI.md) et #529. Une absence de preuve maintient la réserve.

### 1. Origine, inventaire et réconciliation

- [x] 00 et 16 · Identité, transfert #441, journal #529, 14 documents résolus, composante #633 identifiée. [EVIDENCE_INDEX](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__EVIDENCE_INDEX.md).
- [x] 01 et 02 · Dictionnaire recalculé avec 42 tables, 190 champs et 55 références à des tables existantes. Schéma SQL fourni par #372 chargé seul en SQLite mémoire, 10 tables et 3 vues déclarées, integrity_check OK. La reconstruction étendue de CP-073 a un autre périmètre.
- [x] 01 · Clés, types, champs obligatoires, références, doublons et orphelins contrôlés sur les données des 42 tables, avec 73 contre-exemples détectés. Détail dans le [dictionnaire](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__SOURCE_OF_TRUTH.md).
- [ ] 01 · Reste ouvert. [Fiche des 38 tables](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__SOURCE_OF_TRUTH.md) établie et à transmettre à la PR #372. Faire confirmer par l’autorité UTL les 31 tables sans correspondance et les 7 candidats écartés. Énoncé d’origine : Pour chacune des lignes du [dictionnaire](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__SOURCE_OF_TRUTH.md), établir avec l’autorité source clé, type, cardinalité, format, provenance, nullabilité, exemple positif et contre-exemple. Produire tests de doublons et d’orphelins, documenter toute non-équivalence. Les quatre familles rapprochées dans CP-073 ne prouvent pas les autres.
- [x] 04, 05 et 06 · Sept blobs relus et identiques. Conserver les six apports de [l’instruction](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109562750), les anciennes versions et les PR ouvertes.
- [ ] 07, 08 et 16 · À vérifier. Relier la liste des 29 sujets et chaque descendant à la clé source, au mandat et à un critère. Qualifier les archives, les méthodes et les incidents hors échantillon. Vérifier la réciprocité des liens et la reprise de #633 sans héritage de droits. Joindre les divergences au journal. Recherche du 30 décembre dans les commentaires de #529, #441, #552, #235 et #633 et dans la projection : première mention du total 29 dans l’audit 8159774412, aucune liste associée trouvée.

### 2. Dépendances physiques et fonctionnelles

- [ ] 03 · Bloqué sur les preuves de [#617](https://github.com/Patricked-code/MCP/issues/617). Obtenir un inventaire autorisé par cible avec version, stockage applicable, rétention, politique d’accès, dernier instantané et mécanisme de retour. Aucun secret dans GitHub.
- [ ] 03 · Après inventaire, restaurer une copie isolée autorisée par cible, vérifier compte et empreinte avant et après redémarrage, isolation, reprise, déduplication et retour arrière. Joindre deux attestations horodatées ou une décision documentée de non-applicabilité par cible.
- [ ] 09 · Partiel. Partir de #235, définition MCPWork #514 et #555. Associer chaque candidat à une clé native avec source et version, ou à une non-équivalence motivée. Vérifier le refus hors périmètre et le raccordement privé sur données autorisées, conserver uniquement les références de preuve.
- [ ] 10 et 11 · À vérifier. Comparer inventaire live, catalogue, publication et métadonnées au même SHA. Pour chaque incident, conserver tentative, erreur, correction, contrôle de non-régression et résultat. Rapprocher les obligations sémantiques du rapport documentaire de leur autorité. Clôture documentaire expliquée au 30 décembre, voir [EVIDENCE_INDEX](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__EVIDENCE_INDEX.md).
- [ ] 15 · Bloqué sur trois attestations. Vérifier projet réel, installation CUG et périmètre de tâche par lectures natives autorisées, puis confronter le résultat à Rejoin. Le lecteur actuel ajoute ces réserves par construction. Résoudre chaque réserve uniquement à partir d’une preuve positive, tester absence, divergence et expiration. Ne revendiquer aucune tâche de tiers. Lecture native du 30 décembre, révision 269 de la file : TASK-20261227-001 porte l’identifiant de ce chantier dans son intentKey, état READY, sans propriétaire. Rejoin liste désormais ces tâches dans nativeTaskReferences, comme références déclarées. La réserve de tâche reste ouverte, car intentKey est écrit par un agent et ne vaut pas attestation. Projet et installation CUG restent sans preuve.

- [x] 08 et 16 · PCCPP et UNIMAP retrouvés par leur identifiant sur le serveur, voir [CP-080](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8235541394). Les 7 exigences sont affichées dans le cockpit exécuté en local.
- [ ] 08 et 16 · Étendre la couverture PCCPP aux autres dépôts du portefeuille selon accès et mandat.

### 3. Livraison, cockpit et reprise indépendante

- [x] 12 · Test initial en échec sur [#650](https://github.com/Patricked-code/MCP/actions/runs/52792809343). Le rendu isolé et la détection de dérive ont passé quatre tests locaux sur Node 24, imports TypeScript adaptés à l’exécution locale. Les tests de dépôt font foi pour l’intégration.
- [x] 12 et 13 · #650, #651, #654 et #655 fusionnées, déployées et vérifiées, voir [CP-080](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8235541394). La clôture documentaire globale reste bloquée hors du périmètre OSINT.
- [x] 07 et 14 · Recette automatique du parcours authentifié sur le serveur complet exécuté en local, code de b840d29d et données GitHub réelles, sur ordinateur et petit écran. Détail dans [EVIDENCE_INDEX](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__EVIDENCE_INDEX.md).
- [ ] 07 et 14 · Réserve précise. Ouvrir la même page en production avec une session du propriétaire. Aucune commande de recette du cockpit n’existe dans le workflow de preuves en lecture seule, et la session exige le jeton MCP, que l’agent ne possède pas.
- [ ] 15 · Recette utilisateur à faire valider. Joindre date, rôle autorisé, environnement, SHA, cas, attendu, obtenu, écarts et verdict. Conserver TC-35 historique et obtenir la preuve spécifique de TC-20.
- [ ] 17 et 19 · Comparer la table TASKS et EXPERIENCE_PATHS. Rejouer deux ingestions, vérifier absence de perte ou doublon, exécuter Discovery et comparer le delta. Contrôler dans MCP Knowledge Publication le job observe-osint-sources à chaque révision et lors de la planification. MATCH valide la comparaison ponctuelle. CHANGED impose analyse de la source. UNVERIFIED impose réobservation. Le job ne met pas à jour la référence et ne conditionne pas la génération. Relevé du 30 décembre : 8 passages réussis après push entre 20:19 et 21:38 UTC. Aucun passage planifié depuis l’ajout du job. Attendre les premiers.
- [ ] 18 · Après 19, effectuer une reprise sans contexte conversationnel. Vérifier 14 documents, 18 lignes complémentaires classées DOCUMENTARY_ONLY, dernier checkpoint, liens et action. Comparer toutes les exigences du plan, 14 travaux hérités et 18 complémentaires, attestations de domaine, UNIMAP, conditions de recette, inconnues et incidents. Obtenir décision explicite et périmètre signé ou référencé dans #529. Aucune clôture sur un simple succès de CI.

## Historique conservé avant la réconciliation du 30 décembre

> Project UID documentaire : WT-PROJECT-MCP-001. Continuité : WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01. État au 19/12/2026 ; aucun droit runtime implicite.

## À faire

- [ ] PR #539 merge (propriétaire)
- [ ] Reconnexion MCP OAuth
- [ ] Vérification `mcp_rejoin_continuity` PARTIAL
- [ ] FAMILY-06 methodIds vides — enrichir le modèle relationnel
- [ ] Alias français pour résolution dimensionnelle
- [ ] Publisher hookup : intégration auto-refresh WORK_CONTEXT
- [ ] LOT-17 actualisation différentielle : vérifier publisher propagation
- [ ] LOT-18 certification terminale : matrice complète
- [ ] LOT-19 maintenance permanente : lien publisher
- [ ] Sections 21-36 du mandat : traçabilité et capitalisation
