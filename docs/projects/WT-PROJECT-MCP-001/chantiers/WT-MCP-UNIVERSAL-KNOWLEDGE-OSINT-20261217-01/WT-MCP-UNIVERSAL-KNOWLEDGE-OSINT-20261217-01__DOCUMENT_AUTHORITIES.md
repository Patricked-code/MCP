# WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 — DOCUMENT_AUTHORITIES

> WT-PROJECT-MCP-001 · [#529](https://github.com/Patricked-code/MCP/issues/529) · Réconciliation du 30/12/2026 · [Orientation](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__DOCUMENT_AUTHORITIES.md) · [État de reprise](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__SUIVI.md)

## Accès par besoin

| Besoin | Autorité |
|---|---|
| Point d’entrée du dossier | [START_HERE](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__START_HERE.md) |
| Admission et consignes de travail | [AGENTS](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__AGENTS.md) |
| Finalité et périmètre | [MISSION](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__MISSION.md) |
| Exigences et objectifs | [INTENTIONS](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__INTENTIONS.md) |
| Architecture et dictionnaire des données | [SOURCE_OF_TRUTH](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__SOURCE_OF_TRUTH.md) |
| 20 lots, dépendances et acceptation | [IMPLEMENTATION_PLAN](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__IMPLEMENTATION_PLAN.md) |
| Ordre et conditions de passage | [ROADMAP](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__ROADMAP.md) |
| 14 travaux historiques et 18 opérations complémentaires | [TASKS](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__TASKS.md) |
| Checklist, blocages et recette | [TODO](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__TODO.md) |
| Arbitrages et réserves | [DECISIONS](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__DECISIONS.md) |
| Journal, dates, auteurs et preuves | [EVIDENCE_INDEX](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__EVIDENCE_INDEX.md) |
| Acquis à préserver et incidents | [MEMORY](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__MEMORY.md) |
| Observations et action courante | [SUIVI](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__SUIVI.md) |
| Reprise à froid | [CONTINUITY](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__CONTINUITY.md) |

[#529](https://github.com/Patricked-code/MCP/issues/529) conserve le mandat et les points d’arrêt. [#441](https://github.com/Patricked-code/MCP/issues/441) conserve l’origine. [#235](https://github.com/Patricked-code/MCP/issues/235) porte le programme MCP. [#313](https://github.com/Patricked-code/MCP/issues/313) porte le bus. [#555](https://github.com/Patricked-code/MCP/issues/555) porte CCKM. [#617](https://github.com/Patricked-code/MCP/issues/617) porte la persistance UEW. [#633](https://github.com/Patricked-code/MCP/issues/633) est la composante UNIMAP. Conserver les liens #618, #619 et #621. Aucune délégation de tâches entre ces autorités. Pour les sources, suivre le commit. Pour les autorisations et le déploiement, vérifier les autorités live et les attestations OIDC.

## Fondations documentaires et filiation

Les 14 types ci-dessus sont le format de ce chantier. Ils ne décrivent pas tout le patrimoine documentaire. Relevé du 31 décembre sur le commit 383e8afa, demandé dans [8244668419](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8244668419).

| Date | Fondation | Source | Ce qu’elle fixe |
|---|---|---|---|
| 01/07/2026 | Mémoire Loop | commit cfaa9cd9, `memory/LOOPBACK_WEALTHTECH_CURRENT.md` | Point de reprise et journal |
| 03/07/2026 | Instructions Loop Engineering, extrait Word | commit ec4cd5e0, `memory/LOOP_ENGINEERING_INSTRUCTIONS_DOCX_EXTRACT_20260702.md` | Section 5 : 20 documents obligatoires. Section 6 : 17 lectures ordonnées, puis relecture du point de reprise. Section 11 : 39 fichiers recommandés. Section 12 : 19 rubriques |
| 22/11/2026 | Types lus par Rejoin | `src/tools/missionContinuity.ts`, 5 types au commit c1c8bcac, listes actuelles au commit 6fbf4f72 | 14 types pour un chantier. 13 pour un sous-chantier : MANDATE, ARCHITECTURE et CARTOGRAPHY, sans MISSION, DOCUMENT_AUTHORITIES, INTENTIONS ni IMPLEMENTATION_PLAN |
| 24/11/2026 | Plan documentaire commun | [décision 7121508184](https://github.com/Patricked-code/MCP/issues/441#issuecomment-7121508184), [#464](https://github.com/Patricked-code/MCP/pull/464), `scripts/documentary-hierarchy.mjs` | Cinq catégories, 16 types locaux (les 14 plus ARCHITECTURE et CARTOGRAPHY), équivalences déclarées |

Les 20 documents s’appliquent au dépôt, les 14 et 16 types aux projets et chantiers. SUIVI, ROADMAP, TODO et TASKS sont les seuls noms communs aux deux listes. Les cinq catégories REPOSITORY, PROJECT, SUBPROJECT, WORKSTREAM et SUBWORKSTREAM viennent de #464, pas du document fondateur. Elles décrivent la nature d’un objet. Le moteur accepte plusieurs SUBPROJECT ou SUBWORKSTREAM imbriqués.

Ne pas confondre avec `Loop Engineering.docx`, reçu le 21 novembre, empreinte 91eb8a4f, déjà lu dans [SOURCE_READING_LOOP_ENGINEERING](../WT-MCP-REGISTRY-RESOLUTION-20261121-01/WT-MCP-REGISTRY-RESOLUTION-20261121-01__SOURCE_READING_LOOP_ENGINEERING_20261121.md).

### Présence dans le dépôt

| Espace de la section 11 | Présents | Constat |
|---|---|---|
| Documents de référence | 20 sur 20 à la racine, 19 sur 20 dans docs/ | README manque dans docs/ |
| memory/ | 0 sur 10 | Aucun des 10 noms dans l’historique Git du dépôt |
| agents/ | 0 sur 9 | Lus le 2 juillet dans un espace local, voir `memory/INTEGRATION_DOCS_AGENTS_LOOP_ENGINEERING_20260702.md`. Jamais versionnés ici |

La section 11 est une recommandation. L’absence de ces 19 fichiers n’est pas un écart à combler sans décision. L’équivalence avec les registres actuels reste à établir par leurs autorités.

### Écarts mesurés par le moteur natif

Commande en lecture seule : `node scripts/mcp-documentary-closure.mjs --plan <SHA du checkout>`. Statut BLOCKED_OR_UNVERIFIED. Source fondatrice reconnue, aucun écart pour ce chantier. Les 23 points relèvent d’autres autorités :

| Périmètre | Points | Détail |
|---|---|---|
| WT-IAM-20261205-01 | 15 | Seul CONTINUITY existe |
| WT-MCP-AILM-20261127-01 | 3 | DOCUMENT_AUTHORITIES, INTENTIONS, IMPLEMENTATION_PLAN |
| PLESK-FREEBOX-BACKUP-20261120-01 | 3 | ARCHITECTURE, CARTOGRAPHY, et le chemin AILM-492_IMPLEMENTATION_CHECKPOINT.md non reconnu |
| WT-MCP-REJOIN-CONTINUITY-20261219-01 | 2 | ARCHITECTURE, CARTOGRAPHY |

Les 3 points de WT-MCP-AILM-20261127-01 viennent d’une divergence entre deux règles natives. Rejoin n’exige pas ces types pour un sous-chantier, le plan commun les exige. L’arbitrage appartient à l’autorité du plan commun, [#441](https://github.com/Patricked-code/MCP/issues/441).

Un document manquant peut être remplacé par une équivalence déclarée par son autorité. Le moteur vérifie la présence et la lisibilité, pas le sens. Ce relevé ne certifie pas le patrimoine documentaire.

## Inventaire du dossier au 31 décembre 2026

Recherche sur main 4d0aa267 par ID, issue et nom de fichier, historique Git compris. Demandée dans [8244969468](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8244969468).

| Catégorie | Trouvé hors du dossier | Traitement |
|---|---|---|
| Documents propres au chantier sur main | Aucun, ni déplacé ni supprimé dans l’historique | Rien à rapatrier. Les 14 documents restent, START_HERE s’ajoute |
| Registres partagés | `docs/governance/markdown-inventory.json`, documents de WT-MCP-REJOIN-CONTINUITY-20261219-01 et WT-MCP-GITHUB-CONTROL-ORG-FIX-20261225-01 | Référencés, ils appartiennent à d’autres autorités |
| Code et tests | `scripts/knowledge-*.mjs`, `scripts/osint-dictionary-audit.mjs`, `scripts/enrich-experience-lots.mjs`, `src/web/cockpitOsint.ts` et leurs tests | Chemins conservés |
| Projections publiées | `knowledge/` sur `mcp/state/current` | Chemins conservés, le publieur, le lecteur et les tests en dépendent |

`GITHUB_CODE_ARCHITECTURE.md` et `MCP_SOURCE_TOOLS.md` étaient figées au 17 décembre, 231 modules affichés pour 274 réels. Le publieur les régénère désormais à chaque publication, avec `renderCodeViews`. Dans `OSINT_RELATIONS.md`, le publieur actualise le modèle des 42 tables et les neuf vues du registre, et conserve le texte rédigé. Les chiffres du maillage technique y restent ceux du 17 décembre, avec leur date et la commande qui donne les valeurs courantes.

Sources non retrouvées dans le dépôt ni dans les espaces accessibles à cette session : corpus OSINT_529_Corpus_Mission_2026-12-25, cartographie et mandat intégral du 19 décembre. INTENTIONS et ROADMAP ne prouvent donc pas une restitution intégrale du cahier des charges d’origine.

## Alimentation entre documents

Règles natives `IMPACT_TYPES` de `scripts/documentary-hierarchy.mjs`. Elles désignent les documents à relire. Aucun script n’écrit dans ce dossier : chaque mise à jour est une modification relue et versionnée.

| Document modifié | À relire dans le dossier |
|---|---|
| INTENTIONS | MEMORY, DECISIONS, MISSION, SOURCE_OF_TRUTH, ROADMAP, IMPLEMENTATION_PLAN, TASKS, TODO, SUIVI, CONTINUITY |
| DECISIONS | MEMORY, MISSION, AGENTS, SOURCE_OF_TRUTH, EVIDENCE_INDEX, ROADMAP, IMPLEMENTATION_PLAN, TASKS, TODO, SUIVI, CONTINUITY |
| MISSION | INTENTIONS, SOURCE_OF_TRUTH, EVIDENCE_INDEX, ROADMAP, IMPLEMENTATION_PLAN, TASKS, TODO, SUIVI, CONTINUITY |
| ROADMAP | IMPLEMENTATION_PLAN, TASKS, TODO, SUIVI, CONTINUITY |
| IMPLEMENTATION_PLAN | TASKS, TODO, SUIVI, EVIDENCE_INDEX, CONTINUITY |
| TASKS | TODO, SUIVI, EVIDENCE_INDEX, CONTINUITY |
| EVIDENCE_INDEX | TASKS, TODO, SUIVI, CONTINUITY |
| SOURCE_OF_TRUTH | DOCUMENT_AUTHORITIES, AGENTS, MEMORY, CONTINUITY |
| DOCUMENT_AUTHORITIES | SOURCE_OF_TRUTH, AGENTS, MEMORY, CONTINUITY |
| AGENTS | CONTINUITY, MEMORY |

ARCHITECTURE est lue dans SOURCE_OF_TRUTH et IMPLEMENTATION_PLAN, CARTOGRAPHY dans EVIDENCE_INDEX et SUIVI. Quand ces documents jouent ce rôle, ils appellent aussi les relectures d’ARCHITECTURE et de CARTOGRAPHY. Vers le projet, SUIVI, CONTINUITY, EVIDENCE_INDEX, TASKS et ROADMAP déclenchent une relecture des documents parents.

## Raccordements

État GitHub lu le 31 décembre. Un raccordement ne transfère ni autorité, ni tâche, ni droit.

| Raccordement | Objet | État | Lien avec ce chantier |
|---|---|---|---|
| [#441](https://github.com/Patricked-code/MCP/issues/441) | Réconciliation globale | Ouverte | Origine et plan documentaire commun |
| [#235](https://github.com/Patricked-code/MCP/issues/235) | Programme MCP | Ouverte | Programme parent |
| [#372](https://github.com/Patricked-code/MCP/pull/372) | Contrats UTL | PR ouverte | Lot 01, réponse attendue sur les correspondances |
| [#349](https://github.com/Patricked-code/MCP/issues/349), [#359](https://github.com/Patricked-code/MCP/issues/359) | Provisionnement S1/S2, pilote E2 | Ouverte, fermée | Lot 01, issues déjà présentes dans UTL |
| [#514](https://github.com/Patricked-code/MCP/pull/514) | MCPWork | PR ouverte | Lot 09, contrats d’outils |
| [#555](https://github.com/Patricked-code/MCP/issues/555) | CCKM | Ouverte | Lot 09, raccordement privé |
| [#617](https://github.com/Patricked-code/MCP/issues/617) | Persistance UEW | Ouverte | Lot 03, décision attendue |
| [#618](https://github.com/Patricked-code/MCP/issues/618) | Hiérarchie documentaire récursive et DEPTH | Ouverte | Profondeur des dossiers, compétence de cette issue |
| [#619](https://github.com/Patricked-code/MCP/issues/619), [#621](https://github.com/Patricked-code/MCP/issues/621) | Identités et sessions, méthodologie | Ouvertes | Références, sans dépendance démontrée |
| [#633](https://github.com/Patricked-code/MCP/issues/633) | UNIMAP | Ouverte | Composante de ce chantier |
| [#313](https://github.com/Patricked-code/MCP/issues/313) | Bus d’agents | Ouverte | Aucun raccordement actif |
| [#606](https://github.com/Patricked-code/MCP/issues/606), [#646](https://github.com/Patricked-code/MCP/issues/646) | Contrôle GitHub, transports multi-clients | Ouvertes | Citent #529, sans dépendance démontrée |
| [#430](https://github.com/Patricked-code/MCP/pull/430) | Journal de la mission registre | PR fermée, journal actif | Réponses et attestations du lot 15 |

## Découverte historique, recette du 31 décembre 2026

Demande : commentaires [8245705636](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8245705636) et [8245728961](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8245728961). Le nom URHKD qu’ils proposent désigne une démarche déjà portée par la méthode KNOWLEDGE-RECONCILIATION et par `query.mjs`. Aucun registre n’est créé. L’identifiant est inscrit depuis le 1er janvier 2027, voir plus bas.

Lecture directe de GitHub, sans Rejoin : 675 issues et PR, 2 309 commentaires, 563 remarques de revue. Les liens sont des citations dans les textes. Ils ne prouvent ni dépendance ni causalité.

| Contrôle | Résultat |
|---|---|
| Ancres | [CP-003](https://github.com/Patricked-code/MCP/issues/441#issuecomment-7793686323), [CP-003-A](https://github.com/Patricked-code/MCP/issues/441#issuecomment-7793741496), [CP-003-B](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7793863809), #524, #525 et #526 retrouvées |
| De l’origine à aujourd’hui | CP-003 vers #529, puis #673 |
| D’aujourd’hui à l’origine | #673 vers #529, puis CP-003. Les six ancres sont atteintes |
| Éléments portant l’ID | 191 : 172 commentaires, 16 PR, 3 issues |
| Éléments citant #529 sans l’ID, hors #529 | 97, surtout dans #430, #555, #552, #606 et #621 |
| Références non résolues | 339 cibles, qualifiées le 1er janvier : exécutions CI, autres dépôts, empreintes, numéros de test. Aucune source manquante du dépôt, [détail](./subchantiers/WT-MCP-URHKD-20261231-01/WT-MCP-URHKD-20261231-01__EVIDENCE_INDEX.md) |

**Écart trouvé.** Le registre publié s’arrêtait à CP-004-E. Le publieur y ajoute désormais les checkpoints titrés de #529, avec leur date et leur lien. Un numéro réutilisé garde ses deux entrées. Un titre ne vaut pas vérification du contenu.

**Numéros absents de #529.** CP-052, 055, 057, 059 à 062 et 069 sont dans #430. CP-056 et 058 sont dans #430 et #441. CP-048, 051 et 068 n’ont aucun titre retrouvé. CP-031 n’en a pas pour ce chantier.

### Origine et producteurs du registre

Historique complet de `knowledge/discovery/EXPERIENCE_PATHS.json` sur `mcp/state/current`, 74 commits lus.

| Date | Commit | Apport |
|---|---|---|
| 17/12 | [32b89cf5](https://github.com/Patricked-code/MCP/commit/32b89cf574fadfc4753c311ef460d01cda55b733) | Création, 19 méthodes |
| 17/12 | [49856af2](https://github.com/Patricked-code/MCP/commit/49856af23d5dcecb0f7aa4fb7c167678dc0b10ce) | `identityAndTracking`, 18 champs, 20 lots |
| 17/12 | [18a9bdd9](https://github.com/Patricked-code/MCP/commit/18a9bdd993075395241ec74adf3264a038ac7e2b) | `relationalModel`, 29 tables |
| 17/12 | [6b21dc0c](https://github.com/Patricked-code/MCP/commit/6b21dc0cbf4aea4f7ca5c170ea1ca4374efde35a) | 36 tables |
| 17/12 | [8f77ebec](https://github.com/Patricked-code/MCP/commit/8f77ebecaf52fe326076dee4e44513cdc6c40e51) | 42 tables |
| 19/12 | [d4c72031](https://github.com/Patricked-code/MCP/commit/d4c72031c117545ce3c168786cf85bdd4dfa3aaa) | Première évolution de structure par le publieur, 23 champs |
| 27/12 | [af7ebae7](https://github.com/Patricked-code/MCP/commit/af7ebae793e94e6e11cd2291d5cae36ee544d231) | 32 travaux, dont 18 complémentaires |

Contenu mesuré le 31 décembre : 42 tables, 190 champs, 55 clés étrangères, 40 familles, 23 champs d’identité.

Chaîne : #529 et `main`, puis `scripts/knowledge-projection.mjs` avec `scripts/knowledge-osint-maintenance.mjs`, puis `EXPERIENCE_PATHS.json`, puis `query.mjs` et les vues. Le fichier publié est une projection. Aucune base de données ne le porte.

La reprise publiée indique le dernier checkpoint titré de #529, dans `resume.latestJournalCheckpoint`. CP-004-E reste l’ancien point vérifié.

## Points d’entrée du lecteur publié

Commande : `node knowledge/discovery/query.mjs prepare "<entrée>"`. Lire `frameworkContinuity.entryPoint` et `directMatch`. Le champ `continuityId` seul ne prouve rien, il accompagne toute réponse.

| Entrée | Réponse |
| --- | --- |
| Identifiant du chantier, URL de #529, chemin complet de START_HERE | `directMatch` vrai |
| Identifiant complet ou URL d’un checkpoint | `CHECKPOINT` avec son commentaire source |
| Numéro seul, par exemple CP-088 | `CHECKPOINT` marqué `ambiguous`, d’autres chantiers utilisent la même numérotation |
| PR fusionnée du chantier ou son commit | `PULL_REQUEST` ou `COMMIT` avec l’URL de la PR |
| Nom exact d’une fonction du chantier, par exemple osintMesh | `COMPONENT` avec son fichier source |
| Travail complémentaire | `historicalMatch` de type `WORK` |
| Requête inconnue, PR ou commit d’un autre chantier | `entryPoint` nul |

Une PR est rattachée si elle est fusionnée et si son titre cite #529, l’identifiant ou le mot OSINT. Seuls son numéro et son commit sont publiés. Une PR du chantier au titre différent, une PR ouverte et un commit intermédiaire ne sont pas reconnus.

Les fonctions viennent des 6 scripts du chantier et du lecteur publié. L’index technique général ne couvre que TypeScript, il ne les contenait pas. Un nom d’un seul mot, une fonction interne ou un nom aussi présent ailleurs dans le dépôt donne des candidats, sans rattachement.

**Sous-chantier URHKD.** `WT-MCP-URHKD-20261231-01`, attribué par [8245894388](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8245894388), est inscrit depuis le 1er janvier 2027 avec l’accord direct du propriétaire. Son dossier porte la méthode, ses recettes et ses écarts : [CONTINUITY](./subchantiers/WT-MCP-URHKD-20261231-01/WT-MCP-URHKD-20261231-01__CONTINUITY.md). L’historique d’OSINT reste ici.

**Non couvert** : branches et commits hors index, sources privées, corpus du 25 décembre, mandat du 19 décembre.

## Historique conservé avant la réconciliation du 30 décembre

> Project UID documentaire : WT-PROJECT-MCP-001. Continuité : WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01.

- Propriétaire : Patricked-code.
- Issue d'autorité : [#529](https://github.com/Patricked-code/MCP/issues/529).
- Profil sélectionné : EXTERNAL_GOVERNED_RECOVERY.
- Branche de connaissance : `mcp/state/current` (permanente, jamais déployée).
- PR de contribution : [#532](https://github.com/Patricked-code/MCP/pull/532).
- Aucun Project Binding, CUG, Governed Session, Task ou Lock runtime attesté par ce document.

## Référentiel de types et autorité de la mission

| Famille | Documents du chantier | Périmètre de lecture |
| --- | --- | --- |
| ARCHITECTURE / CONVERGENCE | `__SOURCE_OF_TRUTH.md` et `__IMPLEMENTATION_PLAN.md` | Sources, contrôles et flux de publication des 20 lots |
| AUDIT / CARTOGRAPHY | `__EVIDENCE_INDEX.md` et `__SUIVI.md` | Liens entre les plans, les preuves, les tests et la reprise |

Ces correspondances réutilisent les documents du chantier. Le contrôle hiérarchique vérifie leur présence et leur lisibilité. La validation du contenu et les attestations de déploiement restent distinctes.
