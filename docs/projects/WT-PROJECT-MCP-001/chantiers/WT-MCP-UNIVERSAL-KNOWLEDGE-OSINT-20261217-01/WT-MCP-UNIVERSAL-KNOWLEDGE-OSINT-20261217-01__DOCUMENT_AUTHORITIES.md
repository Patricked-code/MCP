# WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 — DOCUMENT_AUTHORITIES

> WT-PROJECT-MCP-001 · [#529](https://github.com/Patricked-code/MCP/issues/529) · Réconciliation du 30/12/2026 · [Orientation](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__DOCUMENT_AUTHORITIES.md) · [État de reprise](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__SUIVI.md)

## Accès par besoin

| Besoin | Autorité |
|---|---|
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
