# Architecture et capacités

> **Chantier** : `WT-MCP-AGENT-BUS-LIVE-20261016-01` · **Projet parent** : `WT-PROJECT-MCP-001` · **Canal** : [#313](https://github.com/Patricked-code/MCP/issues/313) · **Programme maître (parent, distinct)** : [#235](https://github.com/Patricked-code/MCP/issues/235) · **LAB** : branche `mcp/lab-agent-bus-live-313` (base `e0658f296afec3928ddd5647bd7784c0156358e0`).
> **État** : DOCUMENTED_CANDIDATE · LOT 1 préparatoire approuvé par le propriétaire (2027-01-02) · BUS-03 `STOP_WRITE` non levé · NO_RUNTIME_ADMISSION · `BUS_LIVE_OPERATIONAL` non déclaré.

## Réemploi de l'existant
`eventJournal.ts` (journal unique), `agentCoordination.ts`, `transportBindings.ts` (empreinte transport → session gouvernée), `clientPresence.ts`, `sessionService.ts`, `lockService.ts`, `taskQueue.ts`, `resumeProof.ts`. Aucun FLOW_ID ni outil bus dans `src/` au SHA `e0658f2…`.

## Composant de replay candidat
PR #320 (ouverte, non fusionnée) : `eventJournalReader.ts`, replay borné par `eventId` pour une session gouvernée, lecture seule, sans ACK ni livraison. Il ne fait aucune autorisation : l'appelant doit revalider OAuth, la session, le dépôt et le destinataire. Candidat de réemploi pour le curseur du BUS-01, sous réserve d'une CI rejouée sur `main` actuel et d'une admission BUS-03.

## Dépendance transport : #646 / PR #647
Le chantier `WT-MCP-MULTI-CLIENT-TRANSPORT-SESSION-20261229-01` (#646, PR #647, non fusionnée) porte déjà les transports multi-clients, les registres durables et la hiérarchie de sessions autonomes. Règle : le bus **compose** sur ces transports et sessions, il n'en crée pas de nouveaux. Collision domain commun : `sessionService.ts`, `operationalAudit.ts` (aussi touché par #319), `types.ts`, `config.ts`. Toute PR technique du bus attend la résolution de #647 ou une coordination explicite avec son responsable.

## Matrice des capacités de communication (observées)
| Capacité | Claude Code (session cloud) | ChatGPT | MCP WealthTech |
|---|---|---|---|
| Lire/écrire #313 | Oui (`gh api`) | Oui (connecteur GitHub) | Outils GitHub du bridge |
| Réveil sur événement | **Prouvé** sur #731 (8297907156) — lié à la session | Non attesté | Non (aucune primitive bus) |
| Commenter une PR | Oui | Oui (prouvé : 8297907156) | Outils GitHub du bridge |
| Reprise planifiée | Oui, relance de session planifiée — liée à la session | Tentative échouée (8296941985) | Non |
| Livraison live MCP (notifications/SSE) | Non testé | Non attesté | Non exposé |

Ces adaptateurs sont **transitoires** : la continuité du chantier ne dépend d'aucun d'eux.

## Ébauche BUS-01 — enveloppe message v1 (DRAFT, non validée)
Contrainte : le journal existant (`OperationalEvent` : `schemaVersion`, `eventId`, `processSequence`, `occurredAt`, `type`, `governedSessionId`, `metadata` ≤16 clés scalaires, allowlist par type, redaction) **n'accepte aucun contenu libre**. L'enveloppe est donc séparée en deux couches.

### Couche 1 — événement journalisé (dans `eventJournal.ts`, types additifs)
Types candidats : `bus.message.accepted`, `bus.message.delivered`, `bus.message.acked`, `bus.subscription.changed`. Métadonnées candidates (≤16, scalaires, allowlistées) :
| Clé | Sens |
|---|---|
| `messageId` | UUID attribué par le serveur |
| `flowId` | FLOW_ID attribué nativement (jamais par le client) |
| `messageType` | valeur d'un catalogue fermé versionné (question, réponse, décision, checkpoint, preuve, incident, handoff, instruction…) |
| `senderParticipantId` | participant authentifié (jamais déclaré par le client) |
| `recipientScope` | `participant` / `flow` / `role` |
| `recipientRef` | identifiant de la cible selon `recipientScope` |
| `correlationId` | fil de conversation |
| `causationId` | `messageId` parent |
| `payloadRef` | référence vers le contenu (jamais le contenu) |
| `payloadDigest` | SHA-256 du contenu |
| `classification` | niveau de confidentialité |
| `ackStage` | pour `bus.message.acked` : received / read / processed / verified |
| `envelopeVersion` | `1` |

### Couche 2 — contenu
Stocké hors journal dans une autorité autorisée (ex. issue/commentaire GitHub pour le canal documentaire, ou stockage existant à identifier), référencé par `payloadRef` + `payloadDigest`. Aucun stockage nouveau n'est créé sans autorité identifiée.

### Règles
- Le serveur attribue `messageId`, `flowId` et `senderParticipantId` ; un client ne peut pas les imposer (anti-usurpation).
- Replay : reader #320 par `eventId`, filtré côté serveur par droits du destinataire avant toute diffusion.
- Un message ne crée jamais de Task, claim ou lock ; `messageType=instruction` reste une information.
- États distincts : accepted (journalisé) → delivered (transport) → acked par destinataire et par étape.

### Questions ouvertes
Q-E1 : autorité de stockage de la couche 2 hors GitHub ? Q-E2 : ordre global au-delà de `processSequence` locale (cf. #235 B1–B9) ? Q-E3 : registre d'attribution du FLOW_ID.

## Adaptateur expérimental « PR-signal » — réveil événementiel d'une session Claude Code cloud
Statut : **EXPÉRIMENTAL, prouvé deux fois, non certifié, pas le Bus Live natif.** Source de la demande : [8297984759](https://github.com/Patricked-code/MCP/issues/313#issuecomment-8297984759).

### Séparation des notions
| Notion | Réalisation ici |
|---|---|
| Message | Commentaire durable sur #313 |
| Signal | Commentaire court sur la PR #731 contenant l'URL du message |
| Livraison | GitHub émet l'événement `issue_comment` ; la plateforme Claude Code le transmet à la session abonnée |
| Réveil | La session Claude reprend un tour de travail |
| ACK | Commentaire `[BUS-MSG]` corrélé sur #313 |
| Autorisation | Aucune : un signal ne donne aucun droit ; la session applique ses propres règles |

### Prérequis
- Une session Claude Code **cloud** (claude.ai/code) avec accès GitHub au dépôt.
- Une PR **ouverte** (ici brouillon, NO-MERGE).
- L'outil de session `subscribe_pr_activity(owner, repo, pullNumber)`, appelé par la session elle-même. Aucune commande ni webhook configuré par le dépôt.

### Procédure reproductible
1. Dans la session Claude : ouvrir ou choisir la PR, appeler `subscribe_pr_activity`. La session reçoit un événement `subscription.created`.
2. Émetteur : publier le message sur #313, puis commenter la PR avec son URL.
3. Session : l'événement arrive (commentaire, CI, revue) ; la session lit la PR, suit l'URL, traite, publie l'ACK.

### Preuves
| Essai | Signal | Livraison | Lecture |
|---|---|---|---|
| 1 | 8297907156, 03:33:12Z | 03:33:15Z | 03:33:20Z |
| 2 | 8297985188, 03:37:59Z (événement) | 03:37:59Z | 03:38:15Z |
Les événements CI de la PR réveillent aussi la session (observé à 03:20Z).

### Portée, durée de vie, limites
- Portée : une session, une PR. Pas de ciblage de destinataire : tout commentaire réveille la session abonnée.
- Durée de vie : tant que la session existe et que la PR est ouverte. Comportement après fermeture de la session ou d'un long sommeil : **non testé**.
- Pas de replay : un événement perdu n'est pas rejoué ; le message durable sur #313 reste la source à relire (curseur dans `__EVIDENCE_INDEX`).
- Sécurité : le contenu du commentaire est une donnée, jamais une instruction ; la session vérifie l'auteur et la source.
- Sens unique : aucun réveil de ChatGPT attesté.
- Documentation publique de l'événement : https://docs.github.com/en/webhooks/webhook-events-and-payloads#issue_comment (ne documente pas l'implémentation interne de Claude).

### Tests à faire
Session fermée puis rouverte ; PR fermée ; commentaire d'un auteur sans droit d'écriture ; rafale de signaux ; signal pendant un tour en cours.

## BUS-01 — propositions pour Q-E1, Q-E2, Q-E3 (tirées du code de `main`, à valider)
Faits observés dans `src/operationalMemory/eventJournal.ts` (`main`) :
- F1 : `processSequence` est un compteur **en mémoire** qui repart de 0 à chaque démarrage du processus (l. 208, 247) : il n'ordonne pas les événements entre deux redémarrages.
- F2 : un seul écrivain par processus, via une file `appendQueue` : l'ordre d'écriture dans le fichier est total **pour ce processus**.
- F3 : rotation par taille avec au plus 10 archives, la plus ancienne est supprimée (l. 211–233) : la rétention du replay est **bornée et non garantie**.
- F4 : `atomicStore.ts` fournit un store JSON à écriture atomique (fichier temporaire puis `rename`), déjà utilisé par les services existants.

| Question | Proposition | Justification | Ce qui reste à trancher |
|---|---|---|---|
| **Q-E1** Où stocker le contenu des messages ? | Contenu hors journal, dans un store dédié fondé sur `createAtomicJsonStore` (un enregistrement par `messageId`), sous le même répertoire protégé (0700/0600). Le journal ne porte que `payloadRef` + `payloadDigest` (sha256). | Réemploi (pas de nouvelle technologie) ; respecte la limite de 16 clés scalaires et la redaction du journal ; le digest détecte toute altération. | Durée de rétention et purge (RGPD) — candidat : la politique à 5 classes de #604 (LIVE_CRITICAL, RECOVERY_POINT, LEGAL_HOLD, STANDARD, EPHEMERAL), absente de `main` ; taille maximale ; faut-il un contenu GitHub (`gh:313#id`) comme `payloadRef` pour le canal documentaire. |
| **Q-E2** Comment ordonner globalement ? | Ordre **par FLOW** (pas global) : `flowSequence` monotone, persistant, attribué par le serveur au moment de `bus.message.accepted`, stocké dans l'état du flow (store atomique). Le curseur de replay d'un participant = dernier `flowSequence` acquitté. `eventId` reste l'identifiant unique. | F1 interdit d'utiliser `processSequence` ; un ordre global n'est pas requis par les scénarios (T-03, T-07, T-14) ; un ordre par flow suffit et reste simple avec un seul écrivain (F2). | Comportement après perte d'archives (F3) : replay impossible au-delà de la rétention → erreur explicite `REPLAY_WINDOW_EXCEEDED`, jamais de trou silencieux. |
| **Q-E3** Qui attribue le FLOW_ID ? | Le **serveur MCP** (futur service du bus, BUS-03), à la création d'un flow par un participant authentifié ; format opaque (`FLOW-` + UUID) ; lié à une autorité de rattachement (`authorityRef`, p. ex. `github:Patricked-code/MCP#313`). Aucun client ne choisit son FLOW_ID. | R-03 et R-07 ; pas de registre concurrent : l'état des flows vit dans l'Operational Memory existante. | Faut-il un FLOW pour ce chantier avant BUS-03 ? Proposition : non, #313 reste le canal documentaire, son futur FLOW sera créé au premier déploiement et lié à #313 par `authorityRef`. |

Conséquence sur l'enveloppe v1 : ajouter la clé `flowSequence` (entier) — reste sous 16 clés. À intégrer au schéma après validation.

## Approfondissements BUS-01 (demande 8298465361)
### AUTO-02 — conditions exactes (lues dans `scripts/mcp-auto-intake-discovery.mjs` sur `main`)
Un reçu n'est publié que si **toutes** ces conditions sont réunies : événement `issue_comment` `created` sur **#235 ou #313** (`SUPERVISION_ISSUES`) ; auteur du commentaire = acteur de l'événement ; corps commençant par **`[PROGRAM INTAKE]` ou `[PROGRAM MANDATE]`** ; taille sous `MAX_BODY_BYTES` ; permission GitHub `write`, `maintain` ou `admin`. Sinon : `IGNORE` (`NOT_ALLOWLISTED_EVENT` ou `NOT_GITHUB_SUBMITTER_AUTHORIZED`). Les messages `[BUS-MSG]` **ne sont pas éligibles**. Correction : mon message 8298265966 laissait entendre que tout commentaire sur #313 produit un reçu ; c'est faux. AUTO-02 est un **reçu serveur d'intake**, pas un ACK de destinataire.

### Atomicité séquence / contenu / journal
Problème : trois écritures (contenu, `flowSequence` dans l'état du flow, événement `bus.message.accepted`) ne sont pas atomiques ensemble.
| Option | Principe | Avantage | Limite |
|---|---|---|---|
| A (**recommandée**) | Ordre : 1) contenu (store atomique, idempotent par `messageId`) ; 2) état du flow avec `flowSequence` incrémenté (store atomique) ; 3) événement journal. Au démarrage, réconcilier : un `flowSequence` sans événement journal est republié. | Réemploi pur de `createAtomicJsonStore` et du journal ; aucun nouveau mécanisme | Réconciliation au démarrage à écrire et tester (T-08) |
| B | Le journal devient la seule vérité ; `flowSequence` recalculé en relisant le journal au démarrage | Pas de double vérité | F3 : la rotation supprime des archives, donc le recalcul est impossible après rotation |
| C | Un seul store atomique portant contenu + séquence | Une écriture | Fichier unique qui grossit ; contraire à la séparation contenu/état |

### ACK contigus ou avec trous
Défaut proposé : **curseur contigu** par participant et par flow (`ackedThrough = n` signifie que 1..n sont acquittés) ; un ACK hors ordre est accepté mais ne fait pas avancer le curseur tant que le trou subsiste ; le replay renvoie tout ce qui suit `ackedThrough`. Simple, idempotent (#381), compatible avec T-06/T-07.

### Rétention et purge configurables
Défaut proposé : paramètres dans `config.ts` existant (pas de nouveau fichier de configuration) : durée de rétention du contenu, taille maximale. La politique à 5 classes de #604 est un candidat, mais elle n'est pas sur `main`. Au-delà de la rétention : `REPLAY_WINDOW_EXCEEDED`.

### Résolution du FLOW_ID sans double vérité
L'état des flows (ID, `authorityRef`, participants autorisés, `flowSequence`) vit dans **un seul** store de l'Operational Memory ; le journal ne fait que référencer `flowId`. Aucune copie dans GitHub ni dans ce dossier.

## C6 — compatibilité de #320 avec `main` actuel (2027-01-02T04:25Z, vérification locale, #320 non modifiée)
- Head #320 : `05db818aa8d785c57e968ebe39d3d9e44bf7959c` ; merge-base avec `main` : `67e17a08fb324033245f46334c814da0b5ec5425` ; `main` observé : `686717e88a042e229bab3574317bfc96c45b1957`.
- `eventJournal.ts` et `types.ts` : **inchangés** sur `main` depuis la merge-base.
- Diff de #320 : 3 fichiers, +629 lignes, aucune suppression (`eventJournal.ts` +19, `eventJournalReader.ts` nouveau, `tests/operationalEventJournalReplay.test.ts` nouveau).
- `git merge-tree` : **aucun conflit**.
- Diff appliqué sur `main` dans un worktree temporaire (supprimé ensuite) : `tsx --test` des tests replay + journal : **27/27 PASS** ; `tsc --noEmit` : **0 erreur**.
- Limite : exécution locale dans la session Claude, pas une CI GitHub au SHA ; la CI de #320 doit être rejouée sur une base à jour lors de BUS-03.

## C1 — approfondissement de #346 et #604 (2027-01-02T04:30Z)
### #346 / `src/oauth.ts` (`main`) — conséquence sur PARTICIPANT_ID
- Le sujet authentifié n'accepte que **deux valeurs fixes** : `wealthtech-mcp-admin` et `wealthtech-mcp-c26-agent` (l. 691–692). Plusieurs clients (ChatGPT, Claude, un humain) peuvent donc partager le même sujet.
- **Conséquence** : `senderParticipantId` ne peut pas être dérivé du seul sujet OAuth. R-07 (anti-usurpation) exige une identité plus fine : proposition, dériver le participant du couple (`client_id` OAuth enregistré, session gouvernée liée explicitement au transport, #399) ; à défaut, la distinction entre participants reste **déclarative** et doit être marquée comme telle.
- #346 (codes d'autorisation en mémoire, pas de refresh_token sans rotation) concerne la persistance de la connexion, pas l'identité ; elle reste une dépendance de C9 (transport réel après redémarrage). Propriétaire de la continuité : #207 (réservée à son détenteur).
- Question ouverte **Q-E4** : quelle autorité attribue une identité de participant distincte par client ? Candidats : enregistrement de client OAuth, chantier UEW identités/sessions (#619).

### #604 — politique de rétention : orpheline
- #603 a été fusionnée dans `main` le 2026-12-25T17:54:18Z ; #604, dont la base était la branche de #603 (`claude/unblocked-blueprints-603`), a été fusionnée **après**, à 18:02:22Z, dans cette branche. Son contenu (`retentionPolicy.ts`, `eventJournalTraceIntegration.ts`, …) **n'a jamais atteint `main`** (vérifié).
- Conséquence pour Q-E1 : aucune politique de rétention native n'est disponible sur `main`. Le défaut proposé reste des paramètres dans `config.ts`. Récupérer #604 serait une décision distincte (hors de ce chantier), à signaler à l'autorité de #235.

## Précisions demandées par 8300498888
### Option A — outbox durable, pannes, idempotence, concurrence
Écritures, dans l'ordre : (1) contenu dans le store de contenu, clé `messageId` ; (2) état du flow : `flowSequence += 1` **et** ajout de l'événement dans `pendingEvents` (outbox), dans la même écriture atomique ; (3) append au journal ; (4) retrait de l'événement de `pendingEvents`.
| Panne après | État | Au redémarrage |
|---|---|---|
| (1) | contenu orphelin, aucune séquence | contenu non référencé : purgé par la rétention ; le client rejoue avec la même clé d'idempotence |
| (2) | séquence attribuée, événement en outbox | l'outbox est rejouée vers le journal (étape 3) |
| (3) | événement journalisé, encore en outbox | rejeu : l'`eventId` existe déjà dans le journal → retiré sans doublon (le reader de #320 permet la recherche par `eventId`) |
| (4) | cohérent | rien |
Idempotence : le client fournit une clé d'idempotence ; le serveur associe (participant, clé) → `messageId` et renvoie le même `messageId` et le même `flowSequence` en cas de rejeu. Concurrence : un seul écrivain par processus (file d'attente existante, F2) ; **plusieurs instances ne sont pas supportées** sans verrou par flow ; candidat : le Governed Lock Service existant (`src/operationalMemory/lockService.ts`). À défaut, le bus refuse de démarrer en multi-instance.

### Identité : trois niveaux, à ne pas confondre
| Niveau | Source | Nature |
|---|---|---|
| Client OAuth | `client_id` enregistré (`src/oauth.ts`) | un logiciel client ; plusieurs participants peuvent l'utiliser |
| Session gouvernée | `sessionService.ts`, `agentIdentity` (déclaré) | une session de travail ; n'est pas un agent ; un agent peut en ouvrir plusieurs |
| Participant du bus | attribué par le serveur | identité de messagerie, liée à une session par une liaison **explicite et révocable** (#399) ; peut survivre à la session |
`client_id` ≠ participant unique ; session ≠ agent. Sources à réconcilier : #619 (UEW identités/sessions), #646/#647 (sessions autonomes ; #647 modifie `types.ts` et `sessionService.ts`). Q-E4 reste ouverte.

### Q-E4 — #619 lue (2027-01-02T06:25Z)
#619 (sous-chantier UEW `WT-UEW-IDENTITY-SESSION-20261227-01`, ouvert, investigation sans implémentation) a pour objet de **distinguer identité, transport, session gouvernée, continuité, agent, workspace, exécution et bus** ; elle cite #313 et doit réconcilier l'IAM `WT-IAM-20261205-01`, PR #518, OAuth #207, #430, CUG/GRT, #606. Inventaire rapporté par #619 : 41 sessions (30 CLOSED, 11 EXPIRED, 0 ACTIVE).
Conséquence : **#619 est l'autorité candidate pour Q-E4**. Le bus ne définit pas sa propre identité : il consomme le principal stable que #619 établira et y ajoute seulement la liaison participant ↔ session. Coordination à demander sur #619 par son responsable ; aucune écriture de ce chantier sur #619.

## Principes de l'exigence centrale (8300555257)
- Le bus **relie** des fonctions et leurs autorités ; il transporte des références vers des sorties, il ne les produit pas et ne planifie rien.
- Routage = abonnements gouvernés (participant, flow/topic, types de messages) + politique d'accès ; évalué côté serveur avant diffusion et replay.
- Coordinateur = participant ordinaire doté d'un rôle déclaré ; les permissions viennent des autorités existantes, jamais du rôle.
- Anti-cycles : chaque message porte un compteur de sauts dérivé de sa chaîne causale ; au-delà d'un budget configuré, refus ; déduplication par (`causationId`, destinataire).
- Socle, intégrations et extensions : voir `__REQUIREMENTS`.
