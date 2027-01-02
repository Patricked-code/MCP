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

**Taille des documents.** Le lecteur de continuité ignore un document de plus de 180 000 octets, sans erreur visible dans le dossier. `EVIDENCE_INDEX` a dépassé cette limite dans #697 : le test du dossier complet l’a signalé avant la fusion. Contrôler la taille avant d’ajouter un tableau.

## Historique conservé avant la réconciliation du 30 décembre

> Project UID documentaire : WT-PROJECT-MCP-001. Continuité : WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01. État au 19/12/2026 ; aucun droit runtime implicite.

## Observations clés

- Le resolver de continuité (`src/tools/missionContinuity.ts`) scanne `markdown-inventory.json` sur main pour les patterns `docs/projects/<uid>/chantiers/<id>/<id>__<TYPE>.md`.
- Le routing des checkpoints vers l'issue #529 (au lieu de #430) est conditionnel sur le continuityId exact (PR #537, ligne 368).
- La fonction `qualifyWorkContext()` (query.mjs:75) compare `sourceCommit` entre GITHUB_WORK_INDEX et WORK_CONTEXT ; un mismatch produit STALE_OR_MISSING.
- Le publisher (`scripts/knowledge-projection.mjs`) ne gère que les index canoniques (7 fichiers) ; le contenu discovery est ajouté par PR directe sur `mcp/state/current`.
- L'isolation OSINT est testée : le test `missionContinuityTool.test.ts:473` vérifie que les checkpoints OSINT lisent #529 exclusivement.
- `EXPERIENCE_PATHS.json` est le registre du framework avec 19 méthodes, 142 issues, 24 dimensions, 40 familles, 20 lots.

## Registre structuré des échecs et résolutions (§28)

Registre conforme aux 20 champs du mandat §28. Chaque difficulté est identifiée par un `INC-NNN`. « Inconnu » lorsque la preuve manque. Aucun secret, identifiant personnel ni donnée sensible.

### INC-001 — CI figée Node 20 / assert.ok sans message

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-001 |
| Date de détection | 2026-12-30 |
| Contexte | CI GitHub Actions, workflow `mcp-ci.yml`, Node 20.20.2 |
| Opération concernée | Exécution des tests `tests/missionContinuityTool.test.ts` |
| Symptôme | Étape « Read-only safety tests » sans sortie, annulée après 15 min |
| Erreur constatée | `assert.ok(expr)` sans message dans un mock dont l'erreur était capturée : Node 20 bloque dans `findColumn` / `parseExpressionAt` à 100 % CPU |
| Source de preuve | PR [#655](https://github.com/Patricked-code/MCP/pull/655), CI run figée, mémoire `node20-assert-ok-hang-in-ci` |
| Impact | Deux passages de CI annulés le 30 décembre 2026 après environ 15 minutes chacun ([52839685109](https://github.com/Patricked-code/MCP/actions/runs/52839685109), [52840942875](https://github.com/Patricked-code/MCP/actions/runs/52840942875)) |
| Élément bloqué | [#655](https://github.com/Patricked-code/MCP/pull/655), deux passages de CI annulés |
| Hypothèses documentées | Inconnu |
| Cause établie | Le lecteur simulé du test refusait le nouveau document INTENTIONS. L’assertion sans message échouait, et Node 20 tournait sans fin en construisant le message |
| Tentatives de résolution | Reproduction locale en Node 20 |
| Résultats des tentatives | Blocage reproduit en Node 20, absent en Node 22 |
| Solutions inefficaces | Inconnu |
| Solution retenue | Corriger le lecteur simulé et donner un message explicite à l’assertion concernée |
| Correction effectuée | Commit aee50584, fusionné par [#655](https://github.com/Patricked-code/MCP/pull/655) |
| Validation | CI réussie en 2 minutes ([52843491851](https://github.com/Patricked-code/MCP/actions/runs/52843491851)) |
| Conditions de réapparition | Tout `assert.ok(expr)` sans message sous Node 20, lorsque l'erreur est capturée en amont |
| Mesures préventives | Suites exécutées en Node 20 avant publication. Les autres assertions sans message ne sont pas inventoriées |
| État actuel | Résolu |
| Références | [#655](https://github.com/Patricked-code/MCP/pull/655) |

### INC-002 — Pagination manquante sur le canal #430

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-002 |
| Date de détection | 2026-12-19 |
| Contexte | Lecture des commentaires de l'issue #430 (canal de communication bidirectionnelle) |
| Opération concernée | `gh api repos/…/issues/430/comments` — lecture des instructions ChatGPT |
| Symptôme | Instructions récentes introuvables ; l'agent répond sur des messages anciens |
| Erreur constatée | L'API retourne 100 commentaires par page ; le canal en contenait 140+ ; la 2e page n'était pas lue |
| Source de preuve | Inconnu : CP-016 ne mentionne pas cet incident. Récit de session, sans trace publique retrouvée |
| Impact | Communication bidirectionnelle rompue ; instructions de supervision non reçues |
| Hypothèses documentées | Message non posté → réfutée. API en erreur → réfutée |
| Cause établie | Absence de `--paginate` ou de parcours explicite des pages dans l'appel `gh api` |
| Tentatives de résolution | 1. Lecture avec `per_page=100` seul → ne voyait que page 1 |
| Résultats des tentatives | Les messages récents restaient invisibles |
| Solutions inefficaces | Augmentation de `per_page` au-delà de 100 (limite GitHub) |
| Solution retenue | Ajout de `--paginate` à tous les appels `gh api` sur les issues à fort volume |
| Correction effectuée | Correction procédurale immédiate dans la session |
| Validation | Lecture complète des 140+ commentaires après correction |
| Conditions de réapparition | Tout canal GitHub dépassant 100 commentaires sans pagination |
| Mesures préventives | Convention : toujours utiliser `--paginate` pour la lecture des commentaires d'issues |
| État actuel | Résolu |
| Références | Inconnu |

### INC-003 — Déconnexions récurrentes du connecteur MCP OAuth

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-003 |
| Date de détection | 2026-12-17 |
| Contexte | Connecteur MCP `wealthtech_ssh_bridge` dans les sessions Claude Code Cloud |
| Opération concernée | `ping`, `mcp_reconcile_governed_context` et opérations MCP générales |
| Symptôme | Appels MCP échouent avec erreur de connexion ; la reconnexion nécessite une action utilisateur (déconnexion/reconnexion manuelle dans l'interface Claude) |
| Erreur constatée | Le connecteur OAuth perd sa session de manière intermittente ; cooldown de ~60-80 secondes entre tentatives |
| Source de preuve | Multiples interruptions documentées dans les CP sur #529, messages utilisateur répétés « le MCP est connecté » |
| Impact | Interruptions fréquentes du flux de travail ; impossibilité d'utiliser les outils MCP pendant les déconnexions |
| Hypothèses documentées | Timeout de session, expiration de token, problème réseau cloud → cause précise non établie |
| Cause établie | Inconnu — multiple facteurs possibles (timeout session OAuth, infrastructure cloud, proxy réseau) |
| Tentatives de résolution | 1. Attente du cooldown. 2. Reconnexion manuelle par l'utilisateur. 3. Rechargement de page |
| Résultats des tentatives | Accès rétabli après reconnexion lors des reprises documentées. Aucune solution automatique connue |
| Solutions inefficaces | Tentative de ping immédiat après erreur (cooldown nécessaire) |
| Solution retenue | Reconnexion manuelle par l'utilisateur + continuité GitHub-first pour les opérations indépendantes du MCP |
| Correction effectuée | Adoption de la politique GitHub-first (`.mcp/github-first-operational-policy.json`) pour réduire la dépendance au connecteur |
| Validation | Le travail progresse via GitHub pendant les déconnexions MCP |
| Conditions de réapparition | Sessions longues ; périodes d'inactivité du connecteur |
| Mesures préventives | GitHub-first par défaut ; MCP uniquement quand requis ; ne pas bloquer sur une reconnexion |
| État actuel | Contournement en place — cause racine non résolue |
| Références | `.mcp/github-first-operational-policy.json`, multiples CP sur [#529](https://github.com/Patricked-code/MCP/issues/529) |

### INC-004 — Faux positif du lecteur Discovery (entryPoint sur requête inventée)

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-004 |
| Date de détection | 2026-12-31 |
| Contexte | Tests de certification §35 du Discovery reader sur `mcp/state/current` |
| Opération concernée | `query.mjs` — résolution d'une requête inventée (n'existant pas dans le corpus) |
| Symptôme | Le lecteur retourne l'identifiant du chantier même pour une requête sans correspondance réelle |
| Erreur constatée | L’identifiant du chantier accompagne toute réponse. Les tests le prenaient pour une preuve de reconnaissance |
| Source de preuve | Message relay (session `session_01USXbAW9GudxYVVtdRb9fLz`), PR [#685](https://github.com/Patricked-code/MCP/pull/685) |
| Impact | Tests D, E, F de §35 considérés à tort comme passants ; fausse confiance dans la résolution |
| Hypothèses documentées | Inconnu |
| Cause établie | Le champ `continuityId` est constant dans la réponse. Le lecteur ne disposait d’aucun champ de reconnaissance pour un checkpoint, une PR ou un commit, et les tests n’avaient pas de requête témoin |
| Tentatives de résolution | Tests A à G rejoués avec une requête inventée |
| Résultats des tentatives | La requête inventée donnait le même identifiant. D, E et F n’étaient pas reconnus |
| Solutions inefficaces | Inconnu |
| Solution retenue | Champ `entryPoint` fondé sur une correspondance exacte, avec sa source, et requêtes témoins dans les tests |
| Correction effectuée | PR [#685](https://github.com/Patricked-code/MCP/pull/685), publication `916a149b` |
| Validation | Après correction : requêtes inventées → entryPoint nul ; requêtes valides (A-F) → résolution correcte |
| Conditions de réapparition | Test de reconnaissance sans requête témoin |
| Mesures préventives | Tests témoins obligatoires dans la suite Discovery (requêtes inventées = entryPoint nul) |
| État actuel | Résolu |
| Références | [#685](https://github.com/Patricked-code/MCP/pull/685), publication `916a149b`, [CP-091](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8247223621) |

### INC-005 — Drift documentaire post-déploiement

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-005 |
| Date de détection | 2026-12-24 |
| Contexte | Audit indépendant ChatGPT sur les quatre chantiers après multiples fusions et déploiements |
| Opération concernée | Vérification de l’état de production versionné après déploiement |
| Symptôme | `PRODUCTION_STATE.json` décrivait encore le commit b89b125 alors que `main` était à 8e65a058 |
| Erreur constatée | Références de commit et version d’état dépassées dans `PRODUCTION_STATE.json` |
| Source de preuve | [CP-063](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8030270860), [CP-064](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8030492448), [#571](https://github.com/Patricked-code/MCP/pull/571) |
| Impact | État documentaire en écart avec la production |
| Hypothèses documentées | Inconnu |
| Cause établie | Inconnu |
| Tentatives de résolution | Correction par [#571](https://github.com/Patricked-code/MCP/pull/571) |
| Résultats des tentatives | État aligné, déploiement 51569624327 réussi |
| Solutions inefficaces | Inconnu |
| Solution retenue | Correction des références. La mise à jour automatique après déploiement est une fonction distincte |
| Correction effectuée | [#571](https://github.com/Patricked-code/MCP/pull/571), commit 3bc112b4 |
| Validation | CP-064 : état global et documentation alignés, version 1870 |
| Conditions de réapparition | Mise à jour automatique bloquée, comme le 31 décembre 2026 avec [#681](https://github.com/Patricked-code/MCP/pull/681#issuecomment-8247218039), fusionnée depuis |
| Mesures préventives | Contrôler l’étape `finalize-documentation` après chaque déploiement. `npm run docs:check` ne mesure pas cet écart |
| État actuel | Résolu |
| Références | CP-063, CP-064, #571, #681 |

### INC-006 — Donnée personnelle dans une version de travail de MISSION.md

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-006 |
| Date de détection | 2026-12-31 |
| Contexte | Relecture d’une contribution avant fusion |
| Opération concernée | Rédaction initiale du document d'identité du chantier |
| Symptôme | Donnée personnelle présente dans une version de travail du document |
| Erreur constatée | Une donnée personnelle avait été ajoutée à une version de travail |
| Source de preuve | Relecture de [#668](https://github.com/Patricked-code/MCP/pull/668) |
| Impact | Limité à la version de travail. Les versions du document présentes sur `main` n’en contiennent pas |
| Hypothèses documentées | Inconnu |
| Cause établie | Rédaction sans contrôle de confidentialité préalable |
| Tentatives de résolution | Retrait avant fusion |
| Résultats des tentatives | Donnée absente de la version fusionnée |
| Solutions inefficaces | Inconnu |
| Solution retenue | Suppression des données personnelles + rappel de la règle « aucun secret ni donnée sensible dans Git » |
| Correction effectuée | Retrait dans [#668](https://github.com/Patricked-code/MCP/pull/668) avant sa fusion |
| Validation | Fichier relu après correction : aucune donnée personnelle restante |
| Conditions de réapparition | Rédaction de documents sans vérification de confidentialité |
| Mesures préventives | Vérification systématique de confidentialité avant commit de documents d'identité de chantier |
| État actuel | Résolu sur `main` |
| Références | [#668](https://github.com/Patricked-code/MCP/pull/668) |

### INC-007 — Documents de connaissance non classés, contrôle documentaire en échec

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-007 |
| Date de détection | 2026-12-17 |
| Contexte | Branche de connaissance `mcp/state/current` |
| Opération concernée | `Docs check` de la CI |
| Symptôme | Contrôle en échec, étapes suivantes ignorées |
| Erreur constatée | `markdown_inventory_drift` et `markdown_count_drift` : 296 fichiers déclarés, 303 réels |
| Source de preuve | [7796309965](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7796309965), [7797874257](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7797874257) |
| Impact | Aucune certification possible par la CI sur la branche |
| Hypothèses documentées | Inconnu |
| Cause établie | `classifyMarkdownPath` ne reconnaissait pas `knowledge/`, et le générateur refuse les fichiers non classés |
| Tentatives de résolution | Lecture des journaux, puis PR de validation séparée |
| Résultats des tentatives | 296 catégories préservées, inventaire de 303 exact |
| Solutions inefficaces | Inconnu |
| Solution retenue | Classer les sept fichiers et régénérer l’inventaire |
| Correction effectuée | [#530](https://github.com/Patricked-code/MCP/pull/530) |
| Validation | [7797989925](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7797989925) : inconnus toujours refusés |
| Conditions de réapparition | Nouveau Markdown sans classement |
| Mesures préventives | Test ciblé ajouté par la PR |
| État actuel | Résolu |
| Références | [#530](https://github.com/Patricked-code/MCP/pull/530) |

### INC-008 — WORK_CONTEXT absent de la publication automatique

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-008 |
| Date de détection | 2026-12-19 |
| Contexte | Publication de la connaissance |
| Opération concernée | `buildBundle()` de `scripts/knowledge-projection.mjs` |
| Symptôme | Champs dépassés dès que `main` avance |
| Erreur constatée | `WORK_CONTEXT.json` conservé mais jamais régénéré |
| Source de preuve | [7872079088](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7872079088), [#543](https://github.com/Patricked-code/MCP/pull/543) |
| Impact | Contexte des PR inexact pour la reprise |
| Hypothèses documentées | Inconnu |
| Cause établie | Le publieur produisait `GITHUB_WORK_INDEX` et jamais `WORK_CONTEXT` |
| Tentatives de résolution | Champ `draft` ajouté aux 48 entrées, puis correction du publieur |
| Résultats des tentatives | Le correctif des données ne traitait pas la cause |
| Solutions inefficaces | Corriger seulement les données publiées |
| Solution retenue | Générer le fichier à chaque publication |
| Correction effectuée | [#543](https://github.com/Patricked-code/MCP/pull/543) |
| Validation | [7872337584](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7872337584) : CI réussie |
| Conditions de réapparition | Fichier publié sans générateur |
| Mesures préventives | Test de génération ajouté par la PR |
| État actuel | Résolu |
| Références | [#543](https://github.com/Patricked-code/MCP/pull/543) |

### INC-009 — Lecteur Discovery et graphe Mermaid en désaccord

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-009 |
| Date de détection | 2026-12-19 |
| Contexte | Lecteur publié sur `mcp/state/current` |
| Opération concernée | `query.test.mjs`, tests 14 et 31 |
| Symptôme | 30 tests réussis sur 31, puis 29 sur 31 après la fusion de #552 |
| Erreur constatée | Libellé et statut du checkpoint différents entre le rendu et le lecteur |
| Source de preuve | [7875594622](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7875594622), [7935846926](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7935846926), [7942778423](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7942778423) |
| Impact | Publication non conforme au lecteur |
| Hypothèses documentées | Inconnu |
| Cause établie | Le publieur produisait un libellé dynamique, le lecteur gardait `CP-004` et `TO_DO` en dur |
| Tentatives de résolution | Quatre correctifs successifs : [#554](https://github.com/Patricked-code/MCP/pull/554), [#556](https://github.com/Patricked-code/MCP/pull/556), [#557](https://github.com/Patricked-code/MCP/pull/557), [#558](https://github.com/Patricked-code/MCP/pull/558) |
| Résultats des tentatives | #554 : chemin de reprise faux. #556 : statut encore différent. #557 : sans effet si le libellé est déjà corrigé. #558 : corrigé |
| Solutions inefficaces | #554, #556 et #557 pris seuls |
| Solution retenue | Remplacer le statut indépendamment du libellé |
| Correction effectuée | [#558](https://github.com/Patricked-code/MCP/pull/558) |
| Validation | [7942778423](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7942778423) : #558 fusionnée. [8102838851](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8102838851) : 31 tests sur 31 le 26/12 |
| Conditions de réapparition | Texte en dur dans le lecteur |
| Mesures préventives | Simuler la publication puis lancer `query.test.mjs` |
| État actuel | Résolu |
| Références | [#554](https://github.com/Patricked-code/MCP/pull/554), [#556](https://github.com/Patricked-code/MCP/pull/556), [#557](https://github.com/Patricked-code/MCP/pull/557), [#558](https://github.com/Patricked-code/MCP/pull/558) |

### INC-010 — Publication bloquée par la taille d’un index

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-010 |
| Date de détection | 2026-12-26 |
| Contexte | Publication de la connaissance |
| Opération concernée | Étape `generate` |
| Symptôme | Publications en échec |
| Erreur constatée | `INDEX_DIGEST_INVALID` |
| Source de preuve | [8085803635](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8085803635), [8102838851](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8102838851) |
| Impact | Connaissance publiée en retard de 42 commits sur `main` |
| Élément bloqué | `.github/workflows/mcp-knowledge-publication.yml`, étape `generate` |
| Hypothèses documentées | Inconnu |
| Cause établie | La condition confondait la limite de 8 Mio et l’empreinte |
| Tentatives de résolution | Test en échec d’abord, puis compaction sans perte |
| Résultats des tentatives | `ARCHITECTURE_INDEX` ramené à 6 231 319 octets |
| Solutions inefficaces | Inconnu |
| Solution retenue | Compacter seulement les JSON au-dessus de la limite |
| Correction effectuée | [#613](https://github.com/Patricked-code/MCP/pull/613) |
| Validation | [8132053515](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8132053515) : publication réussie |
| Conditions de réapparition | Index compacté qui dépasse encore 8 Mio |
| Mesures préventives | Limite et contrôle d’empreinte conservés |
| État actuel | Résolu |
| Références | [#613](https://github.com/Patricked-code/MCP/pull/613) |

### INC-011 — Empreinte fausse dans le manifeste publié

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-011 |
| Date de détection | 2026-12-26 |
| Contexte | Manifeste de `knowledge/` |
| Opération concernée | Contrôle indépendant des dix empreintes |
| Symptôme | Neuf empreintes sur dix concordent |
| Erreur constatée | `TOOL_SOURCE_LINKS.json` différent de son empreinte |
| Source de preuve | [8102838851](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8102838851) |
| Impact | Intégrité non vérifiable pour un fichier |
| Hypothèses documentées | Inconnu |
| Cause établie | Fichier enrichi après le calcul de son empreinte. Le lecteur ne vérifiait que sept entrées |
| Tentatives de résolution | Lecteur étendu par #615, contrôle du publieur par #616 |
| Résultats des tentatives | Neuf sur dix, puis dix sur dix |
| Solutions inefficaces | Inconnu |
| Solution retenue | Contrôler le manifeste après enrichissement |
| Correction effectuée | [#616](https://github.com/Patricked-code/MCP/pull/616) |
| Validation | [8132053515](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8132053515) : dix sur dix |
| Conditions de réapparition | Enrichissement après calcul de l’empreinte |
| Mesures préventives | Dix entrées vérifiées par le lecteur |
| État actuel | Résolu |
| Références | [#615](https://github.com/Patricked-code/MCP/pull/615), [#616](https://github.com/Patricked-code/MCP/pull/616) |

### INC-012 — Certificat TLS expiré pendant un déploiement

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-012 |
| Date de détection | 2026-12-28 |
| Contexte | Governed Deploy après #636 |
| Opération concernée | Étape 4 du déploiement |
| Symptôme | Déploiement arrêté, clôture documentaire ignorée |
| Erreur constatée | curl 60 : certificat expiré |
| Source de preuve | [8165500266](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8165500266) |
| Impact | Production de #636 non prouvée ce jour-là, connexions MCP refusées |
| Élément bloqué | [#636](https://github.com/Patricked-code/MCP/pull/636), déploiement arrêté puis réussi |
| Hypothèses documentées | Déduit : renouvellement non automatique. Les deux expirations sont séparées de 90 jours, durée courante d’un certificat. À vérifier par l’administration |
| Cause établie | Certificat expiré. Raison du non-renouvellement inconnue |
| Tentatives de résolution | Inconnu |
| Résultats des tentatives | Inconnu |
| Solutions inefficaces | Inconnu |
| Solution retenue | Rétablissement par l’administration autorisée |
| Correction effectuée | Inconnu |
| Validation | [8227500630](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8227500630) : lectures et déploiement réussis le 30/12 |
| Conditions de réapparition | Déjà survenu le 2026-09-29 ([#201](https://github.com/Patricked-code/MCP/issues/201)), rétabli le même jour. Déduit : nouvelle expiration possible vers la fin mars 2027 |
| Mesures préventives | Aucune attestée. Contrôle du renouvellement à demander à l’administration du domaine |
| État actuel | Rétabli, cause du non-renouvellement inconnue |
| Références | [52392942534](https://github.com/Patricked-code/MCP/actions/runs/52392942534), [#201](https://github.com/Patricked-code/MCP/issues/201), [5900673979](https://github.com/Patricked-code/MCP/issues/201#issuecomment-5900673979) |

### INC-013 — Régression d’affichage du cockpit avant fusion

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-013 |
| Date de détection | 2026-12-30 |
| Contexte | Développement de #650 |
| Opération concernée | Tests du cockpit |
| Symptôme | Tests initiaux en échec |
| Erreur constatée | Initialisation CSS et constante dupliquée |
| Source de preuve | [8227903158](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8227903158) |
| Impact | Aucun en production : corrigé avant fusion |
| Hypothèses documentées | Inconnu |
| Cause établie | Accès trop précoce aux styles lors des imports circulaires, et constante de dépôt dupliquée |
| Tentatives de résolution | Deux exécutions de CI |
| Résultats des tentatives | Suite complète réussie, 2 439 sur 2 439 |
| Solutions inefficaces | Inconnu |
| Solution retenue | Corriger la PR |
| Correction effectuée | [#650](https://github.com/Patricked-code/MCP/pull/650) |
| Validation | [8227903158](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8227903158) |
| Conditions de réapparition | Inconnu |
| Mesures préventives | Inconnu |
| État actuel | Résolu |
| Références | [52792809343](https://github.com/Patricked-code/MCP/actions/runs/52792809343), [#650](https://github.com/Patricked-code/MCP/pull/650) |

### INC-014 — Vues publiées figées

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-014 |
| Date de détection | 2026-12-31 |
| Contexte | Vues d’architecture et d’outils |
| Opération concernée | Publication de la connaissance |
| Symptôme | 231 modules affichés pour 274 réels |
| Erreur constatée | Vues inchangées depuis le 17/12 |
| Source de preuve | [8245306534](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8245306534) |
| Impact | Lecture d’une architecture dépassée |
| Hypothèses documentées | Inconnu |
| Cause établie | Le publieur ne régénérait pas ces deux vues |
| Tentatives de résolution | Fonction `renderCodeViews` |
| Résultats des tentatives | Rendu identique aux premiers fichiers publiés |
| Solutions inefficaces | Inconnu |
| Solution retenue | Régénérer les vues à chaque publication |
| Correction effectuée | [#673](https://github.com/Patricked-code/MCP/pull/673) |
| Validation | Trois tests ajoutés |
| Conditions de réapparition | Vue publiée sans générateur |
| Mesures préventives | Tests de rendu dans la PR |
| État actuel | Résolu |
| Références | [#673](https://github.com/Patricked-code/MCP/pull/673) |

### INC-015 — Clôture documentaire en échec à chaque déploiement

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-015 |
| Date de détection | 2026-12-27 |
| Contexte | Governed Deploy |
| Opération concernée | Job `documentary-closure` |
| Symptôme | Job en échec, déploiement technique réussi |
| Erreur constatée | `DOCUMENTARY_CLOSURE_BLOCKED` |
| Source de preuve | [8132053515](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8132053515), [8237596653](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8237596653), [53027146143](https://github.com/Patricked-code/MCP/actions/runs/53027146143) |
| Impact | Clôture automatique indisponible |
| Élément bloqué | `.github/workflows/mcp-deploy.yml`, job `documentary-closure` seulement |
| Hypothèses documentées | Inconnu |
| Cause établie | 20 obligations de trois autres chantiers, aucune OSINT. Le workflow exige aussi un état ATTESTED que le script ne produit pas |
| Tentatives de résolution | Lecture du rapport |
| Résultats des tentatives | Inconnu |
| Solutions inefficaces | Inconnu |
| Solution retenue | Inconnu |
| Correction effectuée | Inconnu |
| Validation | Inconnu |
| Conditions de réapparition | Chaque déploiement tant que les obligations restent ouvertes |
| Mesures préventives | Inconnu |
| État actuel | Ouvert, hors du périmètre OSINT |
| Références | [8237596653](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8237596653) |

### INC-016 — Bilan des sections 21 à 36 déclaré complet sans preuve suffisante

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-016 |
| Date de détection | 2026-12-31 |
| Contexte | Bilan du mandat complémentaire |
| Opération concernée | Statuts de `__EVIDENCE_INDEX.md` |
| Symptôme | 16 sections sur 16 déclarées couvertes |
| Erreur constatée | Lacunes écrites dans les tableaux eux-mêmes |
| Source de preuve | [8255078792](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8255078792), [8255124474](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8255124474) |
| Impact | Avancement surestimé, corrigé avant fusion |
| Hypothèses documentées | Inconnu |
| Cause établie | Présence d’un tableau prise pour une couverture |
| Tentatives de résolution | Relecture croisée et comparaison aux sources |
| Résultats des tentatives | Six sections remises en partiel |
| Solutions inefficaces | Inconnu |
| Solution retenue | Rectifier le bilan et citer une preuve par valeur |
| Correction effectuée | [8255124474](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8255124474), [#691](https://github.com/Patricked-code/MCP/pull/691) |
| Validation | 10 sections couvertes, 6 partielles |
| Conditions de réapparition | Statut écrit sans source ouverte |
| Mesures préventives | Contrôle par script des PR, fichiers et outils cités |
| État actuel | Résolu |
| Références | [#691](https://github.com/Patricked-code/MCP/pull/691), [#695](https://github.com/Patricked-code/MCP/pull/695) |

### INC-017 — Test du registre en échec après une publication

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-017 |
| Date de détection | 2027-01-01 |
| Contexte | Contrôle `validate-knowledge` des PR, qui relit le registre publié sur `mcp/state/current` |
| Opération concernée | Vérification de [#723](https://github.com/Patricked-code/MCP/pull/723) |
| Symptôme | Un test vert avant la publication devient rouge après, sans changement du code testé |
| Erreur constatée | Carte Mermaid refusée : `FAILED` au lieu de `OK` |
| Source de preuve | Job `validate-knowledge` sur le commit 09a10ab4, [#723](https://github.com/Patricked-code/MCP/pull/723) |
| Impact | Contrôle rouge pour toute PR testée entre la publication de [#721](https://github.com/Patricked-code/MCP/pull/721) et la fusion de [#723](https://github.com/Patricked-code/MCP/pull/723). Deux publications sautées sur `main` : [53210789300](https://github.com/Patricked-code/MCP/actions/runs/53210789300), [53211199345](https://github.com/Patricked-code/MCP/actions/runs/53211199345). Production non touchée. Rectifié le 2 janvier 2027 |
| Élément bloqué | [#723](https://github.com/Patricked-code/MCP/pull/723), contrôle `validate-knowledge` |
| Hypothèses documentées | Inconnu |
| Cause établie | Le test retire les checkpoints du journal sans retirer les validations qui en dépendent. Ces validations existent dans le registre depuis #721 |
| Tentatives de résolution | Reproduction locale après récupération de la publication courante |
| Résultats des tentatives | Échec reproduit. Il ne l’était pas avec une publication plus ancienne |
| Solutions inefficaces | Inconnu |
| Solution retenue | Enchaîner dans le test les deux étapes que le publieur enchaîne toujours |
| Correction effectuée | Commit 33796523, fusionné par [#723](https://github.com/Patricked-code/MCP/pull/723) |
| Validation | 95 tests réussis avec la publication courante, puis CI réussie |
| Conditions de réapparition | Un producteur ajoute au registre des lignes liées à un checkpoint, et un test ne rejoue qu’une partie du publieur |
| Mesures préventives | Rejouer la suite après chaque publication, avec `mcp/state/current` à jour |
| État actuel | Résolu |
| Références | [#721](https://github.com/Patricked-code/MCP/pull/721), [#723](https://github.com/Patricked-code/MCP/pull/723) |

### INC-018 — Second test du registre en échec après une publication

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-018 |
| Date de détection | 2027-01-02 |
| Contexte | Suite de tests relancée après la publication 759aa48e, qui suit [#742](https://github.com/Patricked-code/MCP/pull/742) |
| Opération concernée | Contrôle `validate-knowledge` des PR |
| Symptôme | Un test vert avant la publication devient rouge après, sans changement du code testé |
| Erreur constatée | La livraison 678 porte un champ `reviews` que le test n’attendait pas |
| Source de preuve | Exécution locale sur la publication 759aa48e, [#744](https://github.com/Patricked-code/MCP/pull/744) |
| Impact | Contrôle rouge possible pour toute PR testée avant la correction. Aucune PR bloquée au moment de la détection. Une publication sautée sur `main` : [53263198036](https://github.com/Patricked-code/MCP/actions/runs/53263198036). Production non touchée |
| Hypothèses documentées | Inconnu |
| Cause établie | Le test part du registre publié. Depuis [#742](https://github.com/Patricked-code/MCP/pull/742), ce registre contient les revues, et le publieur les conserve |
| Tentatives de résolution | Une seule |
| Résultats des tentatives | Réussie |
| Solutions inefficaces | La mesure d’INC-017, rejouer la suite après chaque publication : elle détecte le défaut trop tard |
| Solution retenue | Retirer les livraisons et publications existantes avant de construire le cas de test |
| Correction effectuée | Commit a4330637, [#744](https://github.com/Patricked-code/MCP/pull/744) |
| Validation | 287 tests réussis avec la publication courante |
| Conditions de réapparition | Un producteur enrichit une donnée qu’un test compare à une valeur fixe |
| Mesures préventives | Avant la fusion, rejouer la suite sur une publication simulée avec les nouveaux champs. Automatisé depuis le 2 janvier 2027 dans `validate-knowledge` (`scripts/knowledge-replay-simulated.sh`). Rejoué sur le cas réel : le contrôle échoue sur le même test |
| État actuel | Résolu |
| Références | INC-017, [#742](https://github.com/Patricked-code/MCP/pull/742), [#744](https://github.com/Patricked-code/MCP/pull/744) |

### INC-019 — Publication réussie signalée en échec

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-019 |
| Date de détection | 2027-01-02 |
| Contexte | Publication qui suit [#744](https://github.com/Patricked-code/MCP/pull/744) |
| Opération concernée | Job `publish` de `mcp-knowledge-publication.yml` |
| Symptôme | Workflow en échec alors que la publication 022a0d33 est présente et cohérente |
| Erreur constatée | `PUBLICATION_READBACK_FAILED` |
| Source de preuve | [53263803102](https://github.com/Patricked-code/MCP/actions/runs/53263803102) |
| Impact | Échec signalé à tort. Publication complète, vérifiée ensuite : 41 tables cohérentes, 40 tests du lecteur réussis |
| Hypothèses documentées | Déduit : GitHub a servi un instant l’ancienne référence. La réponse reçue n’est pas journalisée |
| Cause établie | Une seule relecture, moins d’une seconde après l’écriture, sans nouvel essai |
| Tentatives de résolution | Une seule |
| Résultats des tentatives | Réussie sur un cas simulé. Le cas réel n’est pas reproductible à la demande |
| Solutions inefficaces | Inconnu |
| Solution retenue | Relire jusqu’à cinq fois, sans jamais réécrire. Échec maintenu si le commit n’apparaît pas |
| Correction effectuée | Commit 1192c974, [#747](https://github.com/Patricked-code/MCP/pull/747) |
| Validation | Test en échec avant la correction, réussi après. 288 tests réussis |
| Conditions de réapparition | Référence encore ancienne après environ huit secondes |
| Mesures préventives | Refus d’écriture et relecture tardive portent désormais deux codes distincts |
| État actuel | Résolu |
| Références | [#744](https://github.com/Patricked-code/MCP/pull/744), [#747](https://github.com/Patricked-code/MCP/pull/747) |
