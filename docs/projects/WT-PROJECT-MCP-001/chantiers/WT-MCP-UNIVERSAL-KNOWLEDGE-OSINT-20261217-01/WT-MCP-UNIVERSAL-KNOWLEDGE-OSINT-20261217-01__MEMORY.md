# WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 — MEMORY

> WT-PROJECT-MCP-001 · [#529](https://github.com/Patricked-code/MCP/issues/529) · Réconciliation du 30/12/2026 · [Orientation](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__DOCUMENT_AUTHORITIES.md) · [État de reprise](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__SUIVI.md)

## Discovery · contrôle avant publication

Le test du lecteur publié, `knowledge/discovery/query.test.mjs`, vit sur la branche mcp/state/current. La CI ne l’exécutait pas : un lien de méthode ajouté à STATE-14 l’aurait fait échouer après publication (#662, lien retiré à temps). `tests/knowledge-projection.test.mjs` simule désormais la publication suivante et exécute ce test. STATE-14 reste volontairement sans méthode.

## Acquis et erreurs à ne pas reproduire

[CP-003-B](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7793863809) fixe l’autonomie. [72 opérations](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7796168993) documente le rejeu du patch historique. [CP-046](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7943622677) conserve TC-35. [Bilan historique](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7950157161) rapporte 34 tests sur 35 et une réserve TC-20. Les 60 critères sur 61 rapportés dans [l’audit](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8159774412) n’établissent aucun taux actuel.

[CP-072](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8132740306) et [CP-073](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8155739683) expliquent les preuves du modèle. Après [CP-074](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8159079971), [CP-075](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8165212810), [CP-076](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8165432095) et [CP-077](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8165500266) documentent les fusions et la projection. Le dernier rapporte 187 tests, 10 empreintes, 77 218 nœuds et 82 308 relations. Ces nombres sont datés. L’échec TLS sur 52392942534 est historique. [CP-078](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8227500630) apporte une nouvelle preuve d’alignement et distingue le blocage documentaire. Ne pas relancer ce déploiement ancien.

Le journal ne démontre ni l’identité individuelle derrière chaque publication ni la disponibilité de toutes les archives privées. #552 est fusionnée à la vérification. Préserver son historique et utiliser le bus #313 selon ses règles. Toute lacune reste dans [TODO](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__TODO.md).

[Contrôle intermédiaire #650](https://github.com/Patricked-code/MCP/actions/runs/52793927995). Les tests complets ont révélé un accès trop précoce aux styles lors des imports circulaires et une constante de dépôt dupliquée. Calculer l’empreinte au rendu et réutiliser PROGRAM_REPOSITORY. Garder les tests des panneaux existants et l’inventaire multi-dépôts dans la recette.

**CI figée de #655.** La CI utilise Node 20. Un `assert.ok` sans message qui échoue peut y bloquer indéfiniment la construction du message d’erreur, et le job est annulé après 15 minutes sans indiquer le test. Cause : un lecteur simulé n’autorisait pas la nouvelle lecture de INTENTIONS. Correction dans le test, avec message explicite. Aucun test retiré. Devant une CI muette, rejouer la suite avec Node 20 avant de chercher ailleurs.

**Comparer des valeurs, pas des noms.** Le rapprochement UTL a montré qu’une clé commune peut n’avoir aucune valeur partagée, et qu’un petit entier peut coïncider par hasard. Vérifier aussi la date de fin d’une archive avant de conclure à une absence.

## Historique conservé avant la réconciliation du 30 décembre

> Project UID documentaire : WT-PROJECT-MCP-001. Continuité : WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01. État au 19/12/2026 ; aucun droit runtime implicite.

## Observations clés

- Le resolver de continuité (`src/tools/missionContinuity.ts`) scanne `markdown-inventory.json` sur main pour les patterns `docs/projects/<uid>/chantiers/<id>/<id>__<TYPE>.md`.
- Le routing des checkpoints vers l'issue #529 (au lieu de #430) est conditionnel sur le continuityId exact (PR #537, ligne 368).
- La fonction `qualifyWorkContext()` (query.mjs:75) compare `sourceCommit` entre GITHUB_WORK_INDEX et WORK_CONTEXT ; un mismatch produit STALE_OR_MISSING.
- Le publisher (`scripts/knowledge-projection.mjs`) ne gère que les index canoniques (7 fichiers) ; le contenu discovery est ajouté par PR directe sur `mcp/state/current`.
- L'isolation OSINT est testée : le test `missionContinuityTool.test.ts:473` vérifie que les checkpoints OSINT lisent #529 exclusivement.
- `EXPERIENCE_PATHS.json` est le registre du framework avec 19 méthodes, 142 issues, 24 dimensions, 40 familles, 20 lots.
