# Découverte permanente du MCP — navigation et interrogation

Cette extension indépendante de `mcp/state/current` ne construit ni ne déploie l'application. Elle consomme les index canoniques existants, sans nouveau registre ni modification de leurs empreintes.

## Accès direct

- [Architecture GitHub : domaines, modules et imports (Mermaid)](GITHUB_CODE_ARCHITECTURE.md)
- [Outils MCP : profils et contrats (Mermaid)](MCP_SOURCE_TOOLS.md)
- [Entrée canonique](../START_HERE.md) · [Manifeste](../CURRENT_STATE.json)
- [Tous les fichiers](../SOURCE_INDEX.json) · [Symboles, appels candidats, tests](../ARCHITECTURE_INDEX.json)
- [Capacités](../CAPABILITY_INDEX.json) · [Continuité](../CONTINUITY_INDEX.json)
- [PR, issues, branches](../GITHUB_WORK_INDEX.json) · [Historique](../HISTORY_INDEX.json)

## Interroger la connaissance sans rescanner le repository

Depuis un checkout de la branche, Node.js 20+ (aucune dépendance externe) :

```sh
node knowledge/discovery/query.mjs search "ping"
node knowledge/discovery/query.mjs impact src/index.ts
node knowledge/discovery/query.mjs views
node --test knowledge/discovery/query.test.mjs
```

Utiliser le chemin exact renvoyé par search pour impact. La commande vérifie le manifeste et les empreintes des index avant chaque consultation. Elle retourne les sources exact-SHA, symboles et lignes, imports, appels candidats, tests et contrats. Les résultats restent des candidats à confirmer ; les correspondances sémantiques et les appels dynamiques ne sont pas prouvés.

## Application déployée et Mermaid réel

1. Vérifier la fraîcheur de la projection contre `main`.
2. Interroger le MCP autorisé en lecture seule : ping, réconciliation, inventaire courant.
3. Fournir l'inventaire natif frais à la commande ci-dessous sur l'entrée standard privée. Ne pas enregistrer de données live dans ce dépôt public.

```sh
node knowledge/discovery/query.mjs runtime < /chemin/prive/inventory.json
```

Le résultat compare les noms et empreintes des contrats du profil HTTP, le SHA et la fraîcheur, restitue ALIGNED / DIFFERENCES / UNKNOWN et les Mermaid segmentés des outils réellement observés. Ce résultat n'accorde aucun droit.

## Préparer une intervention

Chercher le sujet, identifier les mécanismes réutilisables, sélectionner les modules, calculer les impacts et les tests, rapprocher la réalité du serveur, puis suivre les autorités et les deux admissions existantes. Aucune mutation du MCP depuis cette branche.

## Actualisation

Le workflow existant MCP Knowledge Publication continue d'actualiser les huit fichiers canoniques. Les commandes lisent les index de la branche au moment de l'exécution ; les pages Mermaid statiques sont des instantanés datés et ne sont pas automatiquement régénérées par ce workflow. `views` produit les graphes courants sans rescanner le code. L'automatisation de la régénération des pages rendues reste à raccorder sans modifier le cycle de déploiement.
