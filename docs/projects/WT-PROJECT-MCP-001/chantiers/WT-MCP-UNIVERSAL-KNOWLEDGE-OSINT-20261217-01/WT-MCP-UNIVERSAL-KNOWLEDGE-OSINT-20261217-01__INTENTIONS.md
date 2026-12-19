# WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 — INTENTIONS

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
