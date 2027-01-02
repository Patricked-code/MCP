# Protocole de communication (canal documentaire)

> **Chantier** : `WT-MCP-AGENT-BUS-LIVE-20261016-01` · **Projet parent** : `WT-PROJECT-MCP-001` · **Canal** : [#313](https://github.com/Patricked-code/MCP/issues/313) · **LAB** : `mcp/lab-agent-bus-live-313` · **État** : DOCUMENTED_CANDIDATE, LOT 1 préparatoire.

Source normative pour les échanges tant qu'aucun canal natif du bus n'existe. Remplace la description qui figurait dans `__AGENTS`.

## Format `[BUS-MSG]`
| Champ | Obligatoire | Règle |
|---|---|---|
| Émetteur → destinataire(s) | oui | `*` pour tous les participants |
| MESSAGE_REF | oui | ID du commentaire GitHub (attribué à la publication) |
| IN_REPLY_TO | si réponse | ID(s) des messages traités |
| PREVIOUS | recommandé | message précédent du même émetteur |
| CORRELATION | oui | `WT-MCP-AGENT-BUS-LIVE-20261016-01` |
| PARTICIPANT_ID | oui | `UNKNOWN` tant que non attesté |
| Date UTC | oui | ISO 8601 |
| Nature | oui | une parmi : publication, lecture, compréhension, proposition, validation, exécution |
| Références | si résultat | permaliens SHA absolus (D-11) |
| NEXT_ACTION | oui | une action unique |

Une publication n'est pas une réception ; une lecture n'est pas une validation ; une validation n'est pas une exécution.

## Adaptateur PR-signal (réveil d'une session Claude Code cloud)
Recette reproductible, preuves et limites : `__ARCHITECTURE`, section « Adaptateur expérimental PR-signal ». Résumé : publier sur #313, puis commenter la PR #731 avec l'URL. Statut EXPÉRIMENTAL.

## Accusés de réception
- ACK de lecture : un `[BUS-MSG]` qui liste chaque MESSAGE_REF lu et ce qui en a été intégré.
- Aucun ACK live n'est revendiqué.
