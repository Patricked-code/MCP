# Exigences et traçabilité

> **Chantier** : `WT-MCP-AGENT-BUS-LIVE-20261016-01` · **Projet parent** : `WT-PROJECT-MCP-001` · **Canal** : [#313](https://github.com/Patricked-code/MCP/issues/313) · **LAB** : `mcp/lab-agent-bus-live-313` · **État** : DOCUMENTED_CANDIDATE, LOT 1 préparatoire.

| Exigence | Intention | Lot | Test d'acceptation (BUS-02) | État |
|---|---|---|---|---|
| R-01 Un seul journal | I-01 | SP-01 | Aucun nouveau store ; diff limité à `eventJournal.ts` additif | SPÉCIFIÉ |
| R-02 N:N, ≥3 participants | I-01 | SP-01/02 | T-03 | SPÉCIFIÉ |
| R-03 FLOW_ID attribué par le serveur, ni secret ni permission | I-02 | SP-01 | T-05, T-10 | OUVERT (Q-E3) |
| R-04 États accepté/livré/acquitté distincts, ACK par destinataire et étape | I-03 | SP-01 | T-06 | SPÉCIFIÉ (ébauche) |
| R-05 Replay par curseur après reconnexion | I-03 | SP-01 | T-07 | Composant candidat #320 |
| R-06 Filtrage des droits côté serveur avant diffusion et replay | I-03 | SP-01 | T-09 | SPÉCIFIÉ |
| R-07 Anti-usurpation (identité attribuée par le serveur) | I-03 | SP-01 | T-10 | SPÉCIFIÉ |
| R-08 Contenu hors journal, par référence et empreinte | I-03 | SP-01 | T-11 | OUVERT (Q-E1) |
| R-09 Aucun message ne crée Task, claim ou lock | I-06 | SP-01 | T-12 | SPÉCIFIÉ |
| R-10 Indépendance vis-à-vis de Claude et ChatGPT | I-04 | SP-P0 | T-13 | PARTIEL |
| R-11 Transports réutilisés depuis #647 | I-04 | SP-03 | revue de diff | D-12 |
| R-12 Programme propre distinct de #235 | I-08 | — | revue documentaire | FAIT |

## Exigence centrale (propriétaire, via [8300555257](https://github.com/Patricked-code/MCP/issues/313#issuecomment-8300555257))
BUS LIVE est le **cœur de circulation automatique des informations de l'écosystème**, pas une messagerie ChatGPT ↔ Claude. Il relie des fonctions et leurs autorités ; il n'est **ni** moteur de planification, **ni** orchestrateur, **ni** registre concurrent, **ni** autorité d'exécution.

| Exigence | Énoncé | Portée |
|---|---|---|
| R-13 | N participants indépendants de tous types (agents spécialisés ou polyvalents, humains, services, applications, moteurs) | SOCLE |
| R-14 | Relations configurables, multiples, gouvernées ; aucune subordination constitutive session → agent ; aucun héritage implicite de droits | SOCLE |
| R-15 | Topologies 1→1, 1→N, N→1, N→N, hiérarchique, fédérée ; flux simultanés isolés ; canaux/topics ; adhésion et départ dynamiques ; ciblage | SOCLE (fédérée : EXTENSION) |
| R-16 | Fanout et fanin **bornés** ; backpressure | SOCLE |
| R-17 | Coordinateurs : rôle, instance, moteur, autorité et permission distincts ; un coordinateur est un participant, pas une autorité | SOCLE (modèle) ; coordinateurs concrets : EXTENSION |
| R-18 | Messages typés : instruction, information, proposition, décision, découverte, connaissance, demande, réponse, événement, notification, résultat, preuve, incident, dépendance, blocage, checkpoint, handoff, ACK, validation, certification | SOCLE |
| R-19 | Identités distinctes BUS, FLOW, CHANNEL, TOPIC, PARTICIPANT, SESSION, CLIENT, CONNECTION, AGENT, CONTINUITY, chacune rattachée à son autorité | SOCLE (attribution : Q-E3, Q-E4) |
| R-20 | Provenance, corrélation, causalité, version, confidentialité, référence + digest | SOCLE |
| R-21 | Routage automatique des sorties ou références vers les consommateurs **autorisés**, selon des politiques et événements configurés ; chaînes et boucles de retour | SOCLE (mécanisme) ; politiques métier : INTÉGRATION |
| R-22 | Prévention des cycles et des tempêtes d'événements (budget de sauts, déduplication par causalité, limites de débit) | SOCLE |
| R-23 | Automatisation événementielle réelle **si** un transport est attesté ; sinon livraison persistante + replay + fallback explicite ; jamais de réveil revendiqué sans preuve | SOCLE |
| R-24 | Coordination inter-agents, inter-sessions, inter-conversations, inter-chantiers, inter-projets, inter-environnements, sous contrôle d'accès | SOCLE (inter-périmètre refusé par défaut) |
R-09 (aucun message ne confère claim, lock, task, write ou deploy) s'applique à toutes.

### Socle, intégrations, extensions
- **SOCLE** (certifié en BUS-04) : R-01..R-24 sauf mentions contraires.
- **INTÉGRATIONS à vérifier** (consomment le socle, n'en font pas partie) : transports #647 ; identités #619 ; connaissance CCKM #555, OSINT #529, UNIMAP #633 ; méthode UEW #621 ; 80 fonctions candidates (`__CARTOGRAPHY`) ; GRT (rapporté).
- **EXTENSIONS futures** : fédération entre serveurs, coordinateurs concrets, agents des 80 fonctions. La clôture de BUS LIVE **n'exige pas** de construire ces agents ni ces projets.

## Matrice de traçabilité exigence → contrat → composant → test → preuve → état
| Exigence | Contrat | Composant (BUS-03) | Test | Preuve attendue | État |
|---|---|---|---|---|---|
| R-01 journal unique | journal existant | `eventJournal.ts` (additif) | T-13 | diff limité | SPÉCIFIÉ |
| R-02, R-13 N participants | enveloppe v1 | `agentBus.ts` | T-03, T-16 | CI | SPÉCIFIÉ |
| R-03, R-19 identifiants | `__IDENTIFIERS` | store des flows | T-05, T-10 | CI | OUVERT (Q-E3, Q-E4) |
| R-04 états d'ACK | enveloppe v1 `ackStage` | `agentBus.ts` | T-06 | CI | SPÉCIFIÉ |
| R-05 replay | curseur `ackedThrough` | reader #320 | T-07 | CI | COMPOSANT CANDIDAT |
| R-06, R-24 droits, inter-périmètre | politique d'accès | `agentBus.ts` | T-09, T-21 | CI | SPÉCIFIÉ |
| R-07 anti-usurpation | Q-E4 | liaison participant ↔ session | T-10 | CI | OUVERT (#619) |
| R-08 contenu par référence | Q-E1 | store de contenu | T-11 | CI | PROPOSÉ |
| R-09 aucun effet d'autorité | — | `agentBus.ts` | T-12 | CI | SPÉCIFIÉ |
| R-14 relations gouvernées | modèle de liaison | store des flows | T-17 | CI | SPÉCIFIÉ |
| R-15 topologies, flux isolés | enveloppe `recipientScope` | routage | T-05, T-18 | CI | SPÉCIFIÉ |
| R-16 fanout/fanin bornés | quotas | routage | T-15, T-19 | CI | SPÉCIFIÉ |
| R-17 coordinateurs | rôle ≠ autorité | — (participant ordinaire) | T-20 | CI | SPÉCIFIÉ |
| R-18 types de messages | `messageType` (à étendre) | schéma | T-22 | ajv + CI | ÉCART : schéma v1 n'a que 10 types |
| R-20 provenance, causalité | `correlationId`, `causationId` | enveloppe | T-23 | CI | SPÉCIFIÉ |
| R-21 routage automatique | politiques d'abonnement | routage | T-24 | CI | SPÉCIFIÉ |
| R-22 cycles, tempêtes | budget de sauts | routage | T-25 | CI | SPÉCIFIÉ |
| R-23 transport ou fallback | matrice de capacités | transports #647 | T-07, C-01, C-02 | recette réelle | DÉPEND #647 |

Écart identifié : `messageType` de l'enveloppe v1 liste 10 types ; R-18 en demande 20. À corriger dans le schéma après validation de BUS-01.
