# IMPLEMENTATION_PLAN — Sessions et transports MCP

`WT-MCP-MULTI-CLIENT-TRANSPORT-SESSION-20261229-01` · WT-PROJECT-MCP-001 · [#646](https://github.com/Patricked-code/MCP/issues/646) · [#647](https://github.com/Patricked-code/MCP/pull/647) · [Programme unique](../../../../governance/multi-client-transport-continuity-646.md)

## L08-01 et L08-03 · lecture sur 507cc99037

| Couche | Constat | Vérification avant évolution |
|---|---|---|
| src/tools/governedSessions.ts | agentIdentity obligatoire, 1 à 200 caractères | accepter une absence explicite du champ, conserver la validation des chaînes fournies |
| src/operationalMemory/sessionService.ts | entrée typée, copie vers la session puis le reçu | vérifier création sans agent, avec agent et ancien enregistrement |
| src/operationalMemory/types.ts | schémas de session et BootstrapReceipt exigent le champ | relire les deux générations, valider la sérialisation sans valeur inventée |
| src/server.ts | projection agentId avec repli vers agentId puis chaîne vide | tester qu’aucune clé vide ne regroupe des sessions distinctes |
| src/cug/receiptConsumer.ts et receiptConsumerWiring.ts | aucune mention directe du champ | contrôler aussi les validateurs indirects et la consommation réelle |

Conserver le principal authentifié et les contrôles d’appartenance. Tester deux sessions sans agent, deux principaux, un même agent, changement de transport, refus de révision obsolète et d’accès au parent non autorisé. Inventorier les données par agrégats avant migration. Sauvegarder, rejouer sur copie isolée puis contrôler identité, parent, révisions et droits. En cas d’écart interrompre la migration. Ne jamais substituer le nom du client au principal.

## L08-01 · consommateurs complémentaires sur 2f6f64844bfe

Dix fichiers source contenant agentIdentity repérés par recherche GitHub puis relus sur la branche. Les six compléments suivants s’ajoutent aux quatre références directes ci-dessus. L’analyse des données historiques reste ouverte.

| Composant dans src | Effet à prendre en compte | Critère de non-régression |
|---|---|---|
| currentState/service.ts | completeCoordinationSession exige une chaîne et conditionne la projection du checkpoint | consulter une session autorisée sans agent, vérifier ID, révision, checkpoint et verrous |
| governedWorkflow/adapters/session.ts | AgentCoordinationSessionProjection exige la chaîne | rendre l’absence explicite sans déduire une autorisation, propriété ou mutation |
| operationalMemory/operationalAudit.ts | auditText attend une chaîne lors de session.opened | conserver l’événement avec principal et identifiant de session, sans attribut fictif ni erreur |
| operationalMemory/eventJournal.ts | agentIdentity est autorisé et opaque pour session.opened | tester les deux formes de métadonnées et le masquage |
| governedContext/agentCoordination.ts | identité requise dans le contrat de coordination d’agent | dissocier le participant du travail, conserver la validation de toute participation déclarée |
| governedContext/candidateContinuity.ts | comparaison des identités de connexion, session et heartbeat | ne jamais accepter deux absences comme preuve d’identité ni supprimer le contrôle d’un agent existant |

### Scénarios de recette à rattacher à L08-14

1. Créer sans agent avec un principal IAM autorisé, acquitter le contexte, lire l’événement et le checkpoint. Vérifier la révision après reprise.
2. Charger une session antérieure avec agent et reçu. Vérifier la conservation de l’identité et le refus d’un heartbeat incompatible.
3. Changer de client et de transport avec le même principal après nouvelle admission. Vérifier le point de travail puis refuser le même essai sous un autre principal.
4. Comparer les compteurs avant et après migration sur copie autorisée. Restaurer la sauvegarde dans une destination distincte et vérifier les relations parent-enfant. Ne publier que les agrégats.

## CP044 — Validation du changement

[CP043](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8252215481) : CI 52952854964, 2531/2532, test 1154 échoue sur OPERATIONAL_STORE_INVALID_UPDATE. [CP044](https://github.com/Patricked-code/MCP/issues/646#issuecomment-8252274107) : commit 84724854eb4a50357fbecbd81e05f84158cfc711, [CI 52953337839](https://github.com/Patricked-code/MCP/actions/runs/52953337839), 2533/2533. Tests 1155 et 262–263 : deux sessions sans agent, persistance sur fichier temporaire, conservation du reçu historique avec agent, audit, refus d’un principal étranger, changement de client/transport et projection de coordination. Schéma de stockage et reçu restent en version 1. Pas de migration de données réelles ni recette de production.

agentIdentity devient facultatif dans l’ouverture, GovernedSessionRecord et BootstrapReceipt. En l’absence du champ, le service ne l’écrit pas et la projection ne l’invente pas. Le principal OAuth, la preuve de reprise, les verrous, le contrôle de révision et les correspondances des agents candidats restent inchangés. Le journal d’audit omet uniquement la métadonnée facultative. Vérification des données réelles sur une copie autorisée à traiter dans L08-13.
