# Journal permanent (append-only)

> **Chantier** : `WT-MCP-AGENT-BUS-LIVE-20261016-01` · **Projet parent** : `WT-PROJECT-MCP-001` · **Canal** : [#313](https://github.com/Patricked-code/MCP/issues/313) · **Programme maître (parent, distinct)** : [#235](https://github.com/Patricked-code/MCP/issues/235) · **LAB** : branche `mcp/lab-agent-bus-live-313` (base `e0658f296afec3928ddd5647bd7784c0156358e0`).
> **État** : DOCUMENTED_CANDIDATE · LOT 1 préparatoire approuvé par le propriétaire (2027-01-02) · BUS-03 `STOP_WRITE` non levé · NO_RUNTIME_ADMISSION · `BUS_LIVE_OPERATIONAL` non déclaré.

## 2027-01-02T02:33Z — Arrivée Claude Code
Découverte directe ; ACK [8296899071](https://github.com/Patricked-code/MCP/issues/313#issuecomment-8296899071) ; main `e0658f2…`.

## 2027-01-02 — Constitution LAB (LOT 1)
- Lus : 8296858578, 8296941985, 8296991025, 8297040667, 8297212323, 8297408258.
- LAB observé : `mcp/lab-agent-bus-live-313` = `e0658f2…` (0/0 avec main).
- Modèles natifs lus : GITHUB-CONTROL-ORG-FIX (14 fichiers), AUTONOMY-24X7, AILM.
- Constat : réveil de session Claude par commentaire de PR abonnée prouvé par AILM ; aucun réveil ChatGPT attesté.
- Constat : PR #320 ouverte sur la branche historique du bus.
- Actions : dossier chantier créé (ce commit). NEXT_ACTION : PR brouillon LAB + abonnement, ACK #313, inventaire BUS-00.

## 2027-01-02T03:30Z — Itération BUS-00 n°1
- Publiés : ACK corrélé #313/8297689014 ; PR brouillon [NO-MERGE] #731 (abonnement de la session Claude) ; relance planifiée 04:20Z.
- Lu #235 B1–B9 (6219204801) : confirme l'absence de reader/curseur, de SSE, de messages/ACK ; design minimal additif proposé à l'époque (`agent_bus_publish/subscribe/fetch_since/ack` sous OAuth/WRITE gate), non implémenté.
- Correction : branche historique du bus = PR #320 ouverte (pas #312). Voir `__MEMORY`.
- NEXT_ACTION : lire #320 (diff), #319, #321 ; inventaire complet paginé.

## 2027-01-02T03:40Z — Preuve P0 et intégration de 4 messages
- Lus : 8297492137 (instruction persistante → D-08), 8297584535 (priorité à la traçabilité → D-09), 8297671934 (identités, FLOW_ID), 8297906695 (ACK de ChatGPT, #320 conservée → D-10).
- P0-2 prouvé : le commentaire 8297907156 sur #731 a réveillé la session Claude (événement 03:33:15Z).
- E3 confirmé dans le code : le résolveur lit `main` seulement.
- FLOW_ID : `NOT_ASSIGNED`, aucune autorité d'attribution native.
- NEXT_ACTION : diff de #320 et CI au SHA exact, puis #319 et #321.

## 2027-01-02T03:50Z — BUS-00 : #320, #319, #321
- #320 : reader de replay borné, CI verte au head ; `eventJournal.ts` inchangé sur `main` depuis le merge-base. Candidat pour le curseur BUS-01 (BL-T14).
- #319 : aucune collision avec #320.
- #321 : profil `MCP-AGENT-AUTO-INTAKE-BUS-001` déclaré sans droits ni binding, hors `main`.
- NEXT_ACTION : inventaire paginé des issues et PR ; première ébauche de l'enveloppe message v1 (BL-T10).

## 2027-01-02T04:00Z — Inventaire et dépendance #646/#647
- Inventaire : 734 issues et PR recensées, 78 pertinentes par titre.
- #647 porte déjà les transports multi-clients et les sessions autonomes → D-12, SP-03 dépend de #647.
- #559 : l'indexation du chantier passe par une PR docs vers `main` (hors LOT 1).
- NEXT_ACTION : lire #646 (issue), #213/#215 (présence), #395, #389 ; ébauche de l'enveloppe message v1.

## 2027-01-02T04:10Z — Ébauche enveloppe v1
- Ébauche BUS-01 en deux couches (événement journalisé allowlisté / contenu par référence), questions Q-E1..Q-E3.
- NEXT_ACTION : lire #646, #213/#215, #395, #389 ; relire #313.

## 2027-01-02T04:15Z — Capitalisation P0 (8297984759)
- Adaptateur PR-signal documenté dans `__ARCHITECTURE` ; essai 2 prouvé ; plan v0.3.
- Publication vers CCKM/OSINT/UNIMAP/UEW : à proposer dans leurs canaux (pas d'écriture dans leurs dossiers).
- NEXT_ACTION : lire #646, #213/#215, #395, #389.

## 2027-01-02T04:25Z — Enrichissement matériel (8298019244)
- Ajoutés (11) : `__MANDATE`, `__START_HERE`, `__COVERAGE_AUDIT` (suffixes natifs) ; `__COMMUNICATION_PROTOCOL`, `__IDENTIFIERS`, `__ENVIRONMENT`, `__REQUIREMENTS`, `__DEPENDENCIES`, `__TEST_PLAN`, `__RISKS` ; `__MESSAGE_ENVELOPE_V1.schema.json` (documentaire).
- Modifiés : `__AGENTS` et `__CONTINUITY` (contenus déplacés, remplacés par renvois), `__DOCUMENT_AUTHORITIES`, `__SOURCE_OF_TRUTH`, `__CARTOGRAPHY`.
- NEXT_ACTION : lire #646, #213/#215, #395, #389.

## 2027-01-02T04:35Z — Architecture documentaire (8298058894)
- `__CURRENT_STATE` ajouté ; `__DOCUMENT_AUTHORITIES` étendu (inventaire réel 28 fichiers, rangement logique en 9 groupes, fiche par document, graphe de production, filiation GRT/MCP/UEW) ; dictionnaire WBS dans `__ROADMAP`.
- GRT inaccessible à cette session (403) : filiation GRT marquée non vérifiée.
- Pas de sous-dossiers : le résolveur n'indexerait pas un sous-dossier.

## 2027-01-02T04:50Z — Expérimentation MD/JSON/schéma (8298103359)
- Fiche BL-EXP-001 + schéma + banc ajv : 8/8 cas PASS ; schéma d'enveloppe v1 compilé en strict.
- Reconstruction à froid : voir `__EXPERIMENTS` (ajoutée après push).
- Reconstruction à froid au SHA `64baca2` : 8/8 PASS, empreinte identique.
- NEXT_ACTION : lire #646, #213/#215, #395, #389.

## 2027-01-02T04:05Z — Recentrage BUS LIVE (8298243957)
- Généalogie reconstituée dans `__MEMORY` ; AUTO-02 identifié sur `main` (reçus automatiques sur #313).
- Décompte des 36 dimensions corrigé : 12/17/5/2.
- `__CURRENT_STATE` : état par lot BUS-00..04, permissions manquantes, NEXT_ACTION unique (terminer BUS-01).

## 2027-01-02T04:15Z — BUS-01 : propositions Q-E1..3
- Faits F1–F4 relevés dans `eventJournal.ts` / `atomicStore.ts` ; propositions dans `__ARCHITECTURE`.
- Dossier d'admission BUS-02 préparé (`__TEST_PLAN`), non demandé.

## 2027-01-02T04:10Z — BUS-00 : lot de 19 sources
- 13 lues, 4 écartées, 2 à approfondir (#346, #604). #604 fusionnée hors `main`.

## 2027-01-02T04:20Z — Plan de clôture (8298465361)
- C1–C12 intégrées ; approfondissements BUS-01 ; patrimoine à conserver indexé dans `__MEMORY`.
- Correction : AUTO-02 ne produit de reçu que pour `[PROGRAM INTAKE]`/`[PROGRAM MANDATE]` sur #235/#313.
- C6 : #320 compatible avec `main` (aucun conflit, 27/27 PASS, tsc 0, local).
- C1 fait : sujets OAuth fixes (Q-E4 ouverte) ; #604 orpheline.
- C7 : dossier d'admission BUS-03 préparé (`__ROADMAP`). LOT 1 : plus d'étape indépendante admissible ; en attente de décisions.

## 2027-01-02T06:20Z — Autorité DISCOVERY (8300498888)
- `__DISCOVERIES` créé (13 fiches BL-DISC) ; liens ajoutés ; tableau décisionnel dans `__CURRENT_STATE` ; option A et identité précisées.
- #619 lue : autorité candidate de Q-E4.

## 2027-01-02T06:35Z — Exigence centrale (8300555257)
- R-13..R-24, matrice de traçabilité, socle/intégrations/extensions ; T-16..T-25, R-02, R-03 ; principes dans `__ARCHITECTURE`. Écart : 10 types de message sur 20.
- M-04 reçu (décision annoncée BUS-02/03 en LAB), non appliquée : confirmation du propriétaire demandée dans la session Claude.\n
- Contrôle des collisions au HEAD `686717e` : #647 (config.ts, types.ts), #320 (journal).
- 2027-01-02 : BUS-02 RED (7052270) puis BUS-03 GREEN (57b3293) sur PR #739 ; relais OSINT livré. Reste : CI exact SHA, recette R-01/R-03, T-08 crash entre chaque écriture, rétention configurée.
