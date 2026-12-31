# WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 — MISSION

> WT-PROJECT-MCP-001 · [#529](https://github.com/Patricked-code/MCP/issues/529) · Réconciliation du 30/12/2026 · [Orientation](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__DOCUMENT_AUTHORITIES.md) · [État de reprise](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__SUIVI.md)

## Finalité, limites et acteurs

Transformer les sources autorisées du MCP en connaissances que plusieurs agents peuvent retrouver par identifiant, examiner sur une révision précise, comparer dans le temps et utiliser pour préparer une intervention. Le projet parent est WT-PROJECT-MCP-001. Le journal propre existe depuis le transfert de #441 vers [#529](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7793863809). L’exploitation ne doit ni exposer le contenu privé ni confondre découverte, autorisation et exécution.

Le propriétaire valide le périmètre et la recette. Les contributeurs identifiés dans [EVIDENCE_INDEX](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__EVIDENCE_INDEX.md) produisent les changements sur PR, les workflows attestent leurs contrôles et les autorités de domaine qualifient leurs propres données. Distinguer le compte publiant d’une personne ou d’un agent individuel. La composante [UNIMAP](https://github.com/Patricked-code/MCP/issues/633) porte WT-OSINT-UNIMAP-20261228-01 et la transformation des investigations en programmes récursifs. Vérifier ses livrables et ses dépendances #621 séparément avant clôture.

## Historique conservé avant la réconciliation du 30 décembre

> Project UID documentaire : WT-PROJECT-MCP-001. Continuité : WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01. État au 19/12/2026 ; aucun droit runtime implicite.

Mandat [#529](https://github.com/Patricked-code/MCP/issues/529) : MCP Universal Intelligent Knowledge OSINT Framework. Construire un framework universel de capitalisation de connaissance, d'indexation structurée, de découverte intelligente et de continuité entre conversations et agents. Branche permanente de connaissance : `mcp/state/current`. Branche candidate de contribution : `mcp/osint-certification-529`. PR de référence : [#532](https://github.com/Patricked-code/MCP/pull/532). Critère terminal : autonomie réelle, qualification des 24 dimensions et 40 familles, certification terminale LOT-18.

## Fiche d'identité longue et évolutive (section 23 du mandat)

### Identité

| Champ | Valeur |
|-------|--------|
| Identifiant permanent | WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 |
| Nom officiel | MCP UNIVERSAL INTELLIGENT KNOWLEDGE OSINT FRAMEWORK |
| Désignations antérieures | « Capitalisation universelle des parcours d'intervention » (CP-002 sur #441), « Périmètre spécialisé enfant de réconciliation globale » (CP-003-A) |
| Alias | OSINT Framework, Knowledge Framework, Framework de connaissance universelle |
| Type de chantier | Chantier technique autonome |
| Nature | Framework de connaissance, d'indexation, de découverte et de continuité |
| Origine | Issue [#441](https://github.com/Patricked-code/MCP/issues/441) (WT-MCP-GLOBAL-RECONCILIATION-20261121-01), transféré comme chantier autonome le 2026-12-17 |
| Date de création | 2026-12-17T03:19:47Z (issue #529) |
| Propriétaire | GitHub [Patricked-code](https://github.com/Patricked-code) |
| Initiateur | Propriétaire, mandate via ChatGPT et Claude Code sessions successives |
| Autorité exclusive | [Issue #529](https://github.com/Patricked-code/MCP/issues/529) |
| Projet parent | WT-PROJECT-MCP-001 |
| Mission parente | WT-MCP-REGISTRY-RESOLUTION-20261121-01 (origine historique) |
| Position hiérarchique | Projet → Mission registre → Réconciliation globale (#441) → OSINT (#529, autonome) |
| Identifiants de continuité | WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 (résolvable via mcp_rejoin_continuity) |

### Finalité

| Champ | Valeur |
|-------|--------|
| Besoin initial | Réduire les redécouvertes coûteuses du repository, de son architecture et de ses méthodes |
| Problème à résoudre | Perte de connaissance entre conversations, agents et interventions successives |
| Objectif fondamental | Connaissance technique, architecturale, fonctionnelle, historique, opérationnelle, relationnelle, méthodologique et évolutive du MCP WealthTech |
| Résultats attendus | Framework autonome auto-enrichissant avec 24 dimensions, 40 familles, 42 tables, 190 champs, 55 FK, mesh ~62K nœuds / ~66K arêtes |
| Résultats obtenus | Publication automatique, lecteur (40 tests), publieur (82 tests), maillage 79 353 nœuds et 84 797 relations sur la source 06ae85f4. TC-35 confirmée le 22/12, historique. Réserves 01, 03, 09, 15 et 19 ouvertes, extension non certifiée |
| Critères de réussite | 35 critères terminaux (TC-01..TC-35), 61 critères de lot selon CP-046 |
| Conditions de livraison | Section 19 du mandat : tous les travaux intégrés, moteurs opérationnels, cycles démontrés, certification terminale |
| Conditions de maintenance | Publisher auto-enrichit à chaque push main ; maintenance différentielle active |

### Gouvernance

| Champ | Valeur |
|-------|--------|
| Instructions applicables | CLAUDE.md, AGENTS.md, mandat 36 sections (71130 octets) |
| Profil d'exécution | EXTERNAL_GOVERNED_RECOVERY |
| Autorisations attestées | Fusion gouvernée PRs OSINT, déploiement gouverné, publication branche connaissance |
| Restrictions | Pas de déploiement de mcp/state/current, pas d'écriture directe main, pas de secrets dans Git |
| Domaines de collision | knowledge/, scripts/knowledge-projection.mjs, tests/knowledge-projection.test.mjs |
| Dépendances externes | MCP runtime (réconciliation live), OAuth (reconnexion périodique) |

### Architecture actuelle

| Composant | Fichier/Mécanisme |
|-----------|-------------------|
| Publisher | scripts/knowledge-projection.mjs |
| Discovery engine | knowledge/discovery/query.mjs |
| Discovery tests | knowledge/discovery/query.test.mjs (40 tests) |
| Publisher tests | tests/knowledge-projection.test.mjs (82 tests au 31/12) |
| Cockpit route | /cockpit/osint |
| Surveillance planifiée | Job observe-osint-sources de mcp-knowledge-publication.yml |
| Knowledge branch | mcp/state/current (non déployable) |
| Entrée connaissance | knowledge/START_HERE.md |
| Manifeste | knowledge/CURRENT_STATE.json |
| Contexte de travail | knowledge/discovery/WORK_CONTEXT.json |
| Découverte | knowledge/discovery/README.md |
| Expérience | knowledge/discovery/EXPERIENCE_PATHS.json |
| Mesh | osintMesh(), taille donnée par `query.mjs mesh --summary` |
| Mermaid | renderOsintMermaid() — 14 vues |

### Filiation historique

1. **2026-11-21** — Issue #441 (WT-MCP-GLOBAL-RECONCILIATION-20261121-01) créée
2. **2026-12-17** — CP-002 sur #441 : « capitalisation universelle des parcours d'intervention »
3. **2026-12-17** — CP-003 : framework OSINT matérialisé sur mcp/state/current
4. **2026-12-17** — CP-003-A : rattachement hiérarchique documentaire
5. **2026-12-17** — CP-003-B : transfert d'autorité vers #529, chantier autonome
6. **2026-12-17** — Issue #529 créée comme autorité exclusive
7. **2026-12-17..19** — CP-004 à CP-004-E : construction initiale (72+123 opérations, 42 tables, 20 plans)
8. **2026-12-19** — PR #532 : première contribution formelle
9. **2026-12-19..24** — PRs #536-#573 : publisher, enrichments, corrections, certification
10. **2026-12-22** — TC-35 : réception confirmée par le propriétaire, puis CP-046
11. **2026-12-25..31** — depuis la PR #627 : maintenance différentielle, cockpit, monitoring, lecteur publié

### Références historiques des 29 sujets du corpus original

Le corpus original (25/12/2026, 165887 octets) couvre 29 sujets qui englobent et dépassent les 20 lots du programme :
1. Identité et périmètre canonique — 2. Niveaux de vérification — 3. Inventaire des domaines — 4. Registres, index et référentiels — 5. 42 tables logiques — 6. Fichiers structurants — 7. 24 States de connaissance — 8. 40 familles — 9. 19 méthodes — 10. 12 axes — 11. 20 lots — 12. Inventaire du maillage — 13. Moteurs logiciels retrouvés — 14. Moteurs complémentaires — 15. Interfaces d'interrogation — 16. Mécanismes du framework — 17. Frameworks à raccorder — 18. Sources de connaissance — 19. Parcours opérationnels — 20. Mécanismes de sécurité — 21. Maintenance et enrichissement — 22. Capacités MCP — 23. MCPWork/MCPWORK_MODULE — 24. 40 scénarios de recette — 25. Matrice de raccordement — 26. Vérification effective — 27. Inventaire de référence — 28. Fiche de vérification — 29. Travaux restants.
