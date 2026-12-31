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
