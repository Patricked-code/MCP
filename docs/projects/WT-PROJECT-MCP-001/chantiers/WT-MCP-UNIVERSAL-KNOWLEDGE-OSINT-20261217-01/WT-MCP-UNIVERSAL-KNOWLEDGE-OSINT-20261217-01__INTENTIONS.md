# WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 — INTENTIONS

> WT-PROJECT-MCP-001 · [#529](https://github.com/Patricked-code/MCP/issues/529) · Réconciliation du 30/12/2026 · [Orientation](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__DOCUMENT_AUTHORITIES.md) · [État de reprise](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__SUIVI.md)

## Cahier des charges vérifiable

| Objectif du modèle | Exigence observable | Lots de contrôle |
|---|---|---|
| Connaissance universelle du MCP | Connaître code, architecture, contrats, runtime, travaux et dépendances présents, passés et futurs | 01, 02, 03, 04, 05, 06 |
| Capitaliser le savoir-faire | Retrouver les démarches réellement utilisées, erreurs, décisions, tests et modèles d’intégration | 07, 08, 09, 10, 11, 12, 13 |
| Réduire les redécouvertes | Restituer les acquis applicables, identifier le delta et préparer une intervention ciblée | 14, 15 |
| Maintenir continuité et autonomie technique | Identité propre, filiation, décisions, messages, historique, preuves et prompt permanent | 00, 16 |
| Actualiser durablement | Observer les changements, invalider seulement les éléments affectés et maintenir les projections | 17, 19 |
| Certifier sans régression | Prouver couverture et comportement, distinguer hypothèses, candidats, résultats et limites | 18 |

La demande du 30 décembre étend la restitution à un front-end utilisable. Depuis le cockpit, retrouver un travail par ID ou vocabulaire, distinguer les réserves, ouvrir preuve et suite, identifier la révision, refuser les accès non authentifiés et rendre visible toute indisponibilité. [Parcours de recette](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__TODO.md).

Les 29 sujets évoqués dans [l’audit précédent](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8159774412) restent à rapprocher d’une liste source versionnée. Ni les 20 lots ni les 18 opérations ne justifient à eux seuls ce total. Conserver cet écart tant que les identifiants et descendants ne sont pas prouvés.

## Principe PCCPP

`WT-PRINCIPLE-PCCPP-001` · Principe de capitalisation cumulative permanente du patrimoine · [décision du 30 décembre 2026](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8228531789).

Découvrir, vérifier, relier et historiser les constructions documentaires et matérielles anciennes, actuelles et futures, dans les périmètres autorisés, sans en sacrifier une au profit d’une autre. Conserver aussi la façon dont les chantiers ont été construits, pas seulement leur état final. Aucune copie de secret, aucun registre concurrent.

| Exigence PCCPP | Lots existants qui la portent | Maturité au 30 décembre |
|---|---|---|
| Découverte et inventaire du patrimoine | 01, 04, 05, 06 | Implémenté pour ce dépôt. Les autres dépôts du portefeuille ne sont pas couverts |
| Provenance, distinction déclaré et vérifié | 01, 16 | Implémenté, correspondances du lot 01 partielles |
| Méthodes de construction, incidents, corrections | 07, 08, 11 | Partiel, qualification hors échantillon ouverte |
| Historique, versions et non-régression | 12, 16, 17 | Implémenté |
| Actualisation permanente | 17, 19 | Implémenté, durée de surveillance à démontrer |
| Résolution par ID | 00, 14 | Implémenté et vérifié sur le serveur |
| Visibilité dans le cockpit | 07, 14 | Implémenté sur la page OSINT, parcours authentifié vérifié en local, recette en production à faire |

## Composante UNIMAP

`WT-OSINT-UNIMAP-20261228-01` · autorité [#633](https://github.com/Patricked-code/MCP/issues/633). Spécification seulement. Découverte et provenance relèvent des lots 01 et 05, reconstruction chronologique des lots 06 et 16, cartographies des lots 02 et 09, méthodes réutilisables du lot 08, delta du lot 17. La construction de programmes récursifs n’a pas de mise en œuvre attestée ici et reste à coordonner avec [#621](https://github.com/Patricked-code/MCP/issues/621). Aucune donnée privée PLESK dans ce dépôt.

## Historique conservé avant la réconciliation du 30 décembre

> Project UID documentaire : WT-PROJECT-MCP-001. Continuité : WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01. État au 19/12/2026 ; aucun droit runtime implicite.

## Intention du chantier

Construire un framework de connaissance universelle et autonome permettant à tout agent autorisé de :

1. Retrouver l'identité, le mandat et l'état d'un chantier par son seul identifiant de continuité.
2. Résoudre les 24 dimensions de connaissance et les 40 familles d'intervention par ID ou nom.
3. Qualifier l'état de la connaissance (fraîcheur, alignement, drifts).
4. Démarrer à froid sans contexte conversationnel préalable.
5. Préserver les enrichissements historiques lors des mises à jour.
6. Détecter et rejeter les données incomplètes ou périmées.
7. Ne jamais acquérir automatiquement de permissions runtime.

## Principes directeurs

- Connaissance dérivée de sources publiques, historique et non-autoritative.
- `permissionsGranted = false` invariant.
- Branche `mcp/state/current` : exposition permanente, jamais déployée.
- Branche `main` : source versionnée, publisher automatique.
- Aucune session, tâche ou lock runtime fabriqué.
