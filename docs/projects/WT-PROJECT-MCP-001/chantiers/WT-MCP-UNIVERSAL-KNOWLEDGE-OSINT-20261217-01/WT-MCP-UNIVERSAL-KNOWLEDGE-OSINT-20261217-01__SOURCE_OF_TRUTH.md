# WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 — SOURCE_OF_TRUTH

> Project UID documentaire : WT-PROJECT-MCP-001. Continuité : WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01.

- Autorité du chantier : [issue #529](https://github.com/Patricked-code/MCP/issues/529).
- Connaissance permanente : branche `mcp/state/current`, fichiers `knowledge/`.
- Manifeste courant : `knowledge/CURRENT_STATE.json`.
- Index de découverte : `knowledge/discovery/README.md`.
- Registre d'expérience : `knowledge/discovery/EXPERIENCE_PATHS.json`.
- Relations OSINT : `knowledge/discovery/OSINT_RELATIONS.md` et `.mmd`.
- Moteur de requête : `knowledge/discovery/query.mjs` et tests `query.test.mjs`.

## Architecture de publication et de reprise

Le workflow `.github/workflows/mcp-knowledge-publication.yml` prévisualise une proposition et génère la projection depuis la révision de main. Le générateur `scripts/knowledge-projection.mjs` produit les index du dépôt, de ses capacités, des relations et de l’historique. `scripts/knowledge-publication-integrity.mjs` contrôle les liens d’outils précédents et recalcule le manifeste sur les octets enrichis. Une lecture incomplète de l’arbre antérieur interdit leur remplacement.

La [PR #627](https://github.com/Patricked-code/MCP/pull/627) complète le flux existant. Les identifiants historiques publics de `scripts/knowledge-osint-snapshot.mjs` sont reliés aux plans par `scripts/knowledge-osint-maintenance.mjs`. Le modèle de `EXPERIENCE_PATHS.json` conserve les validations antérieures et distingue les travaux logiques des tâches attribuées. Les relations et le lecteur autonome sont dérivés du même modèle. Les positions dans les branches historiques restent documentaires. Une correspondance SQL candidate ne déclenche aucune écriture.

Pour reprendre, comparer `CURRENT_STATE.json` à main, contrôler les dix empreintes avec `node knowledge/discovery/query.mjs integrity`, puis lire la dernière preuve de [#529](https://github.com/Patricked-code/MCP/issues/529). La projection seule ne donne ni accès privé ni preuve de présence sur S1 ou S2. La reprise opérationnelle doit relire l’inventaire MCP et les autorités de session et de tâche.
