// Derived from the issue #235 source checkpoints, not a new authority.
export const productionDefinition = {
  "schemaVersion": 1,
  "kind": "NON_AUTHORITATIVE_CAPABILITY_PRODUCTION_PROJECTION",
  "workstream": "MCP-EXT-CATALOGUE-20261202-02",
  "sourceRevision": "f6129da2fce517efef9817ee080ff378010f2185",
  "sourceIndexPath": "docs/governance/mcp-capability-requirements-index-20261202.json",
  "sources": [
    {
      "commentId": 7336317997,
      "url": "https://github.com/Patricked-code/MCP/issues/235#issuecomment-7336317997",
      "createdAt": "2026-12-02T05:48:39Z",
      "characters": 14376
    },
    {
      "commentId": 7336740226,
      "url": "https://github.com/Patricked-code/MCP/issues/235#issuecomment-7336740226",
      "createdAt": "2026-12-02T06:11:49Z",
      "characters": 18145
    },
    {
      "commentId": 7336741105,
      "url": "https://github.com/Patricked-code/MCP/issues/235#issuecomment-7336741105",
      "createdAt": "2026-12-02T06:11:52Z",
      "characters": 17610
    },
    {
      "commentId": 7336742123,
      "url": "https://github.com/Patricked-code/MCP/issues/235#issuecomment-7336742123",
      "createdAt": "2026-12-02T06:11:56Z",
      "characters": 22508
    },
    {
      "commentId": 7336742982,
      "url": "https://github.com/Patricked-code/MCP/issues/235#issuecomment-7336742982",
      "createdAt": "2026-12-02T06:11:58Z",
      "characters": 33222
    },
    {
      "commentId": 7336796305,
      "url": "https://github.com/Patricked-code/MCP/issues/235#issuecomment-7336796305",
      "createdAt": "2026-12-02T06:14:47Z",
      "characters": 29275
    },
    {
      "commentId": 7335160346,
      "url": "https://github.com/Patricked-code/MCP/issues/235#issuecomment-7335160346",
      "createdAt": "2026-12-02T04:41:21Z",
      "characters": 54127
    },
    {
      "commentId": 7336179949,
      "url": "https://github.com/Patricked-code/MCP/issues/235#issuecomment-7336179949",
      "createdAt": "2026-12-02T05:40:43Z",
      "characters": 38799
    },
    {
      "commentId": 7336370526,
      "url": "https://github.com/Patricked-code/MCP/issues/235#issuecomment-7336370526",
      "createdAt": "2026-12-02T05:51:38Z",
      "characters": 25980
    },
    {
      "commentId": 7336832683,
      "url": "https://github.com/Patricked-code/MCP/issues/235#issuecomment-7336832683",
      "createdAt": "2026-12-02T06:16:40Z",
      "characters": 7713
    }
  ],
  "expectedCounts": {
    "stages": 11,
    "fields": 357,
    "actions": 61,
    "producers": 50,
    "targets": 89,
    "lots": 37,
    "native": 120,
    "candidates": 967
  },
  "stages": [
    {
      "id": "00",
      "fieldCount": 38,
      "actionCount": 6,
      "title": "Inventaire"
    },
    {
      "id": "01",
      "fieldCount": 40,
      "actionCount": 6,
      "title": "Identification"
    },
    {
      "id": "02",
      "fieldCount": 32,
      "actionCount": 6,
      "title": "Qualification"
    },
    {
      "id": "03",
      "fieldCount": 30,
      "actionCount": 5,
      "title": "Conception"
    },
    {
      "id": "04",
      "fieldCount": 35,
      "actionCount": 5,
      "title": "Planification"
    },
    {
      "id": "05",
      "fieldCount": 24,
      "actionCount": 5,
      "title": "Environnement"
    },
    {
      "id": "06",
      "fieldCount": 22,
      "actionCount": 4,
      "title": "Distribution"
    },
    {
      "id": "07",
      "fieldCount": 30,
      "actionCount": 6,
      "title": "TDD"
    },
    {
      "id": "08",
      "fieldCount": 35,
      "actionCount": 7,
      "title": "Programmation"
    },
    {
      "id": "09",
      "fieldCount": 35,
      "actionCount": 5,
      "title": "Vérification"
    },
    {
      "id": "10",
      "fieldCount": 36,
      "actionCount": 6,
      "title": "Certification"
    }
  ],
  "fields": [
    {
      "id": "00.01",
      "label": "Identifiant canonique si applicable"
    },
    {
      "id": "00.02",
      "label": "Nom exposé par le MCP"
    },
    {
      "id": "00.03",
      "label": "Nom interne ou symbole TypeScript"
    },
    {
      "id": "00.04",
      "label": "Description fonctionnelle"
    },
    {
      "id": "00.05",
      "label": "Nature interface/service/helper/ressource"
    },
    {
      "id": "00.06",
      "label": "Famille fonctionnelle et lot"
    },
    {
      "id": "00.07",
      "label": "Alias et anciens noms attestés"
    },
    {
      "id": "00.08",
      "label": "Dépôt GitHub"
    },
    {
      "id": "00.09",
      "label": "SHA de référence"
    },
    {
      "id": "00.10",
      "label": "Branche"
    },
    {
      "id": "00.11",
      "label": "Fichier de déclaration ou d'enregistrement"
    },
    {
      "id": "00.12",
      "label": "Ligne et symbole"
    },
    {
      "id": "00.13",
      "label": "Handler MCP"
    },
    {
      "id": "00.14",
      "label": "Service ou module métier"
    },
    {
      "id": "00.15",
      "label": "Composants appelés"
    },
    {
      "id": "00.16",
      "label": "Composants appelants"
    },
    {
      "id": "00.17",
      "label": "Schéma d'entrée"
    },
    {
      "id": "00.18",
      "label": "Contrat de sortie"
    },
    {
      "id": "00.19",
      "label": "Erreurs et exceptions"
    },
    {
      "id": "00.20",
      "label": "Effets produits"
    },
    {
      "id": "00.21",
      "label": "Profil de transport et conditions d'enregistrement"
    },
    {
      "id": "00.22",
      "label": "Surface et annotations"
    },
    {
      "id": "00.23",
      "label": "Empreinte du contrat"
    },
    {
      "id": "00.24",
      "label": "Point d'entrée et chaîne d'enregistrement"
    },
    {
      "id": "00.25",
      "label": "Services, clients et adaptateurs réutilisables"
    },
    {
      "id": "00.26",
      "label": "Dépendances internes et externes"
    },
    {
      "id": "00.27",
      "label": "Configuration et prérequis sans secrets"
    },
    {
      "id": "00.28",
      "label": "Autorité et contrôles d'accès"
    },
    {
      "id": "00.29",
      "label": "Scopes, conditions et protections"
    },
    {
      "id": "00.30",
      "label": "Fichiers de tests et assertions"
    },
    {
      "id": "00.31",
      "label": "CI, PR et commits"
    },
    {
      "id": "00.32",
      "label": "État du déploiement"
    },
    {
      "id": "00.33",
      "label": "Découverte et invocation client"
    },
    {
      "id": "00.34",
      "label": "Risques et restrictions"
    },
    {
      "id": "00.35",
      "label": "Domaines de collision et responsables attestés"
    },
    {
      "id": "00.36",
      "label": "Sources, versions, dates et preuves"
    },
    {
      "id": "00.37",
      "label": "Informations inconnues et limites"
    },
    {
      "id": "00.38",
      "label": "Investigations complémentaires"
    },
    {
      "id": "01.01",
      "label": "Identifiant canonique"
    },
    {
      "id": "01.02",
      "label": "Nom technique exact"
    },
    {
      "id": "01.03",
      "label": "Nom fonctionnel"
    },
    {
      "id": "01.04",
      "label": "Nature native ou candidate"
    },
    {
      "id": "01.05",
      "label": "Alias et anciens noms connus"
    },
    {
      "id": "01.06",
      "label": "Identifiant du chantier"
    },
    {
      "id": "01.07",
      "label": "Bloc fonctionnel"
    },
    {
      "id": "01.08",
      "label": "Famille fonctionnelle"
    },
    {
      "id": "01.09",
      "label": "Sous-famille fonctionnelle"
    },
    {
      "id": "01.10",
      "label": "Lot technique"
    },
    {
      "id": "01.11",
      "label": "Sous-lot"
    },
    {
      "id": "01.12",
      "label": "Domaine d'intervention"
    },
    {
      "id": "01.13",
      "label": "Type d'opération"
    },
    {
      "id": "01.14",
      "label": "Description fonctionnelle"
    },
    {
      "id": "01.15",
      "label": "Objectif principal"
    },
    {
      "id": "01.16",
      "label": "Fonctionnalités attendues"
    },
    {
      "id": "01.17",
      "label": "Comportement attendu"
    },
    {
      "id": "01.18",
      "label": "Données d'entrée attendues"
    },
    {
      "id": "01.19",
      "label": "Données de sortie attendues"
    },
    {
      "id": "01.20",
      "label": "Effets attendus"
    },
    {
      "id": "01.21",
      "label": "Critères d'acceptation fonctionnels"
    },
    {
      "id": "01.22",
      "label": "Limites et exclusions"
    },
    {
      "id": "01.23",
      "label": "Système cible"
    },
    {
      "id": "01.24",
      "label": "Ressource cible"
    },
    {
      "id": "01.25",
      "label": "Interfaces concernées"
    },
    {
      "id": "01.26",
      "label": "Périmètre d'utilisation"
    },
    {
      "id": "01.27",
      "label": "Technologies concernées"
    },
    {
      "id": "01.28",
      "label": "Fonctions associées"
    },
    {
      "id": "01.29",
      "label": "Dépendances fonctionnelles connues"
    },
    {
      "id": "01.30",
      "label": "Composants existants potentiellement réutilisables"
    },
    {
      "id": "01.31",
      "label": "Équivalences potentielles"
    },
    {
      "id": "01.32",
      "label": "Classification de risque connue"
    },
    {
      "id": "01.33",
      "label": "Autorités existantes concernées"
    },
    {
      "id": "01.34",
      "label": "Contraintes et restrictions connues"
    },
    {
      "id": "01.35",
      "label": "Document source"
    },
    {
      "id": "01.36",
      "label": "Référence exacte dans la source"
    },
    {
      "id": "01.37",
      "label": "SHA ou version de référence"
    },
    {
      "id": "01.38",
      "label": "Références GitHub associées"
    },
    {
      "id": "01.39",
      "label": "Statut initial du rapprochement"
    },
    {
      "id": "01.40",
      "label": "Informations manquantes ou incertaines"
    },
    {
      "id": "02.01",
      "label": "Statut fonctionnel réel"
    },
    {
      "id": "02.02",
      "label": "Existence ou absence d'implémentation"
    },
    {
      "id": "02.03",
      "label": "Nom de l'implémentation existante"
    },
    {
      "id": "02.04",
      "label": "Fonction équivalente éventuelle"
    },
    {
      "id": "02.05",
      "label": "Dépôt"
    },
    {
      "id": "02.06",
      "label": "Branche"
    },
    {
      "id": "02.07",
      "label": "SHA de référence"
    },
    {
      "id": "02.08",
      "label": "Fichier source"
    },
    {
      "id": "02.09",
      "label": "Module ou classe"
    },
    {
      "id": "02.10",
      "label": "Fonction interne existante"
    },
    {
      "id": "02.11",
      "label": "Handler MCP"
    },
    {
      "id": "02.12",
      "label": "Enregistrement dans le serveur MCP"
    },
    {
      "id": "02.13",
      "label": "Présence dans la cartographie"
    },
    {
      "id": "02.14",
      "label": "Fonctionnalités couvertes"
    },
    {
      "id": "02.15",
      "label": "Fonctionnalités manquantes"
    },
    {
      "id": "02.16",
      "label": "Critères d'acceptation satisfaits"
    },
    {
      "id": "02.17",
      "label": "Critères non satisfaits"
    },
    {
      "id": "02.18",
      "label": "Composants à réutiliser"
    },
    {
      "id": "02.19",
      "label": "Composants à compléter"
    },
    {
      "id": "02.20",
      "label": "Composants à créer"
    },
    {
      "id": "02.21",
      "label": "Dépendances identifiées"
    },
    {
      "id": "02.22",
      "label": "Tests existants"
    },
    {
      "id": "02.23",
      "label": "Tests manquants"
    },
    {
      "id": "02.24",
      "label": "PR existantes"
    },
    {
      "id": "02.25",
      "label": "Travaux concurrents attestés"
    },
    {
      "id": "02.26",
      "label": "Collisions potentielles"
    },
    {
      "id": "02.27",
      "label": "Autorisations et mécanismes de sécurité existants"
    },
    {
      "id": "02.28",
      "label": "Restrictions d'implémentation"
    },
    {
      "id": "02.29",
      "label": "Justification de qualification"
    },
    {
      "id": "02.30",
      "label": "Preuves techniques"
    },
    {
      "id": "02.31",
      "label": "Action technique nécessaire"
    },
    {
      "id": "02.32",
      "label": "Admissibilité pour la conception"
    },
    {
      "id": "03.01",
      "label": "Identifiant de conception technique"
    },
    {
      "id": "03.02",
      "label": "Périmètre exact du développement"
    },
    {
      "id": "03.03",
      "label": "Architecture retenue"
    },
    {
      "id": "03.04",
      "label": "Approches examinées"
    },
    {
      "id": "03.05",
      "label": "Justification du choix"
    },
    {
      "id": "03.06",
      "label": "Composants réutilisés"
    },
    {
      "id": "03.07",
      "label": "Composants à compléter"
    },
    {
      "id": "03.08",
      "label": "Composants nouveaux"
    },
    {
      "id": "03.09",
      "label": "Service technique responsable"
    },
    {
      "id": "03.10",
      "label": "Modules concernés"
    },
    {
      "id": "03.11",
      "label": "Interfaces fonctionnelles proposées"
    },
    {
      "id": "03.12",
      "label": "Contrat des paramètres d'entrée"
    },
    {
      "id": "03.13",
      "label": "Contrat des données de sortie"
    },
    {
      "id": "03.14",
      "label": "Effets autorisés"
    },
    {
      "id": "03.15",
      "label": "Comportement nominal"
    },
    {
      "id": "03.16",
      "label": "Comportements exceptionnels"
    },
    {
      "id": "03.17",
      "label": "Codes et catégories d'erreurs"
    },
    {
      "id": "03.18",
      "label": "Dépendances techniques"
    },
    {
      "id": "03.19",
      "label": "Fonctions partageant la même implémentation"
    },
    {
      "id": "03.20",
      "label": "Ordre de construction"
    },
    {
      "id": "03.21",
      "label": "Contraintes de concurrence"
    },
    {
      "id": "03.22",
      "label": "Contrôles de sécurité"
    },
    {
      "id": "03.23",
      "label": "Mécanismes de gouvernance à réutiliser"
    },
    {
      "id": "03.24",
      "label": "Idempotence si applicable"
    },
    {
      "id": "03.25",
      "label": "Gestion des échecs partiels"
    },
    {
      "id": "03.26",
      "label": "Stratégie de restauration si applicable"
    },
    {
      "id": "03.27",
      "label": "Stratégie de tests"
    },
    {
      "id": "03.28",
      "label": "Critères d'acceptation techniques"
    },
    {
      "id": "03.29",
      "label": "Risques techniques"
    },
    {
      "id": "03.30",
      "label": "Référence de conception retenue et validée"
    },
    {
      "id": "04.01",
      "label": "Identifiant du plan"
    },
    {
      "id": "04.02",
      "label": "Référence du document de conception"
    },
    {
      "id": "04.03",
      "label": "Lot définitif"
    },
    {
      "id": "04.04",
      "label": "Sous-lot"
    },
    {
      "id": "04.05",
      "label": "Liste des tâches"
    },
    {
      "id": "04.06",
      "label": "Ordre des tâches"
    },
    {
      "id": "04.07",
      "label": "Dépendances entre tâches"
    },
    {
      "id": "04.08",
      "label": "Tâches parallélisables"
    },
    {
      "id": "04.09",
      "label": "Fichiers à créer"
    },
    {
      "id": "04.10",
      "label": "Fichiers à modifier"
    },
    {
      "id": "04.11",
      "label": "Fichiers à préserver"
    },
    {
      "id": "04.12",
      "label": "Modules et classes à implémenter"
    },
    {
      "id": "04.13",
      "label": "Signatures exactes"
    },
    {
      "id": "04.14",
      "label": "Types TypeScript"
    },
    {
      "id": "04.15",
      "label": "Schémas de validation"
    },
    {
      "id": "04.16",
      "label": "Contrats entre composants"
    },
    {
      "id": "04.17",
      "label": "Handlers MCP à créer ou compléter"
    },
    {
      "id": "04.18",
      "label": "Mécanismes d'enregistrement"
    },
    {
      "id": "04.19",
      "label": "Tests RED à programmer"
    },
    {
      "id": "04.20",
      "label": "Résultats RED attendus"
    },
    {
      "id": "04.21",
      "label": "Étapes d'implémentation GREEN"
    },
    {
      "id": "04.22",
      "label": "Tests GREEN attendus"
    },
    {
      "id": "04.23",
      "label": "Tests de non-régression"
    },
    {
      "id": "04.24",
      "label": "Tests de sécurité"
    },
    {
      "id": "04.25",
      "label": "Tests d'intégration"
    },
    {
      "id": "04.26",
      "label": "Commandes de vérification"
    },
    {
      "id": "04.27",
      "label": "Résultats attendus des commandes"
    },
    {
      "id": "04.28",
      "label": "Stratégie de commits"
    },
    {
      "id": "04.29",
      "label": "Critères de fin d'implémentation"
    },
    {
      "id": "04.30",
      "label": "Conditions d'admissibilité de la branche"
    },
    {
      "id": "04.31",
      "label": "Contraintes communes aux développeurs"
    },
    {
      "id": "04.32",
      "label": "Points prioritaires de revue"
    },
    {
      "id": "04.33",
      "label": "Plan de raccordement au MCP"
    },
    {
      "id": "04.34",
      "label": "Plan d'intégration GitHub-first"
    },
    {
      "id": "04.35",
      "label": "Référence du plan enregistré et vérifié"
    },
    {
      "id": "05.01",
      "label": "Dépôt cible"
    },
    {
      "id": "05.02",
      "label": "Branche de référence"
    },
    {
      "id": "05.03",
      "label": "SHA exact"
    },
    {
      "id": "05.04",
      "label": "Branche de développement"
    },
    {
      "id": "05.05",
      "label": "Identifiant du worktree"
    },
    {
      "id": "05.06",
      "label": "Chemin du worktree"
    },
    {
      "id": "05.07",
      "label": "Identifiant d'espace de travail"
    },
    {
      "id": "05.08",
      "label": "Fonctions rattachées"
    },
    {
      "id": "05.09",
      "label": "Lots rattachés"
    },
    {
      "id": "05.10",
      "label": "Périmètre des fichiers autorisés"
    },
    {
      "id": "05.11",
      "label": "Fichiers partagés à protéger"
    },
    {
      "id": "05.12",
      "label": "Contrôle des branches concurrentes"
    },
    {
      "id": "05.13",
      "label": "Contrôle des collisions"
    },
    {
      "id": "05.14",
      "label": "Autorité GitHub utilisée"
    },
    {
      "id": "05.15",
      "label": "Permissions observées"
    },
    {
      "id": "05.16",
      "label": "État du checkout"
    },
    {
      "id": "05.17",
      "label": "Version de l'environnement"
    },
    {
      "id": "05.18",
      "label": "Dépendances installées"
    },
    {
      "id": "05.19",
      "label": "Commandes de préparation exécutées"
    },
    {
      "id": "05.20",
      "label": "Résultats des tests initiaux"
    },
    {
      "id": "05.21",
      "label": "État de propreté Git"
    },
    {
      "id": "05.22",
      "label": "Preuve d'isolation"
    },
    {
      "id": "05.23",
      "label": "Admissibilité de l'espace"
    },
    {
      "id": "05.24",
      "label": "Checkpoint de préparation"
    },
    {
      "id": "06.01",
      "label": "Identifiant du lot distribué"
    },
    {
      "id": "06.02",
      "label": "Fonctions concernées"
    },
    {
      "id": "06.03",
      "label": "Identifiant de l'exécutant réel"
    },
    {
      "id": "06.04",
      "label": "Type d'exécutant"
    },
    {
      "id": "06.05",
      "label": "Agent, worker ou conversation responsable"
    },
    {
      "id": "06.06",
      "label": "Mode d'exécution"
    },
    {
      "id": "06.07",
      "label": "Skills Superpowers mobilisés"
    },
    {
      "id": "06.08",
      "label": "Instructions transmises"
    },
    {
      "id": "06.09",
      "label": "Référence du plan"
    },
    {
      "id": "06.10",
      "label": "Espace attribué"
    },
    {
      "id": "06.11",
      "label": "Branche associée"
    },
    {
      "id": "06.12",
      "label": "Périmètre autorisé"
    },
    {
      "id": "06.13",
      "label": "Dépendances à respecter"
    },
    {
      "id": "06.14",
      "label": "Travaux indépendants parallélisables"
    },
    {
      "id": "06.15",
      "label": "Travaux séquentiels"
    },
    {
      "id": "06.16",
      "label": "Ressources disponibles"
    },
    {
      "id": "06.17",
      "label": "Conditions d'arrêt"
    },
    {
      "id": "06.18",
      "label": "Conditions de reprise"
    },
    {
      "id": "06.19",
      "label": "Résultat attendu"
    },
    {
      "id": "06.20",
      "label": "Critères de restitution"
    },
    {
      "id": "06.21",
      "label": "Preuve de distribution effective"
    },
    {
      "id": "06.22",
      "label": "État de prise en charge"
    },
    {
      "id": "07.01",
      "label": "Identifiant du cycle TDD"
    },
    {
      "id": "07.02",
      "label": "Fonction testée"
    },
    {
      "id": "07.03",
      "label": "Fichier de tests"
    },
    {
      "id": "07.04",
      "label": "Noms exacts des tests"
    },
    {
      "id": "07.05",
      "label": "Cas nominaux"
    },
    {
      "id": "07.06",
      "label": "Cas exceptionnels"
    },
    {
      "id": "07.07",
      "label": "Cas limites"
    },
    {
      "id": "07.08",
      "label": "Cas de sécurité"
    },
    {
      "id": "07.09",
      "label": "Cas de refus d'autorisation"
    },
    {
      "id": "07.10",
      "label": "Tests de concurrence si applicable"
    },
    {
      "id": "07.11",
      "label": "Tests d'idempotence si applicable"
    },
    {
      "id": "07.12",
      "label": "Tests d'échecs partiels"
    },
    {
      "id": "07.13",
      "label": "Tests de restauration si applicable"
    },
    {
      "id": "07.14",
      "label": "Commande RED exécutée"
    },
    {
      "id": "07.15",
      "label": "Résultat RED observé"
    },
    {
      "id": "07.16",
      "label": "Cause attendue de l'échec"
    },
    {
      "id": "07.17",
      "label": "Preuve d'échec pour la bonne raison"
    },
    {
      "id": "07.18",
      "label": "SHA ou empreinte du candidat RED"
    },
    {
      "id": "07.19",
      "label": "Commande GREEN exécutée"
    },
    {
      "id": "07.20",
      "label": "Résultat GREEN observé"
    },
    {
      "id": "07.21",
      "label": "SHA ou empreinte du candidat GREEN"
    },
    {
      "id": "07.22",
      "label": "Nombre de tests exécutés"
    },
    {
      "id": "07.23",
      "label": "Nombre de tests réussis"
    },
    {
      "id": "07.24",
      "label": "Nombre de tests échoués"
    },
    {
      "id": "07.25",
      "label": "Nombre de tests ignorés"
    },
    {
      "id": "07.26",
      "label": "Opérations de refactorisation"
    },
    {
      "id": "07.27",
      "label": "Résultats après refactorisation"
    },
    {
      "id": "07.28",
      "label": "Résultats de non-régression"
    },
    {
      "id": "07.29",
      "label": "Couverture des critères"
    },
    {
      "id": "07.30",
      "label": "Journaux et preuves TDD"
    },
    {
      "id": "08.01",
      "label": "Identifiant d'implémentation"
    },
    {
      "id": "08.02",
      "label": "Nom de la fonction implémentée"
    },
    {
      "id": "08.03",
      "label": "Contrat effectivement implémenté"
    },
    {
      "id": "08.04",
      "label": "Fichier source principal"
    },
    {
      "id": "08.05",
      "label": "Fichiers complémentaires"
    },
    {
      "id": "08.06",
      "label": "Modules créés"
    },
    {
      "id": "08.07",
      "label": "Modules modifiés"
    },
    {
      "id": "08.08",
      "label": "Composants réutilisés"
    },
    {
      "id": "08.09",
      "label": "Classes et fonctions internes"
    },
    {
      "id": "08.10",
      "label": "Adaptateur technique"
    },
    {
      "id": "08.11",
      "label": "Handler MCP"
    },
    {
      "id": "08.12",
      "label": "Schéma d'entrée réel"
    },
    {
      "id": "08.13",
      "label": "Structure de sortie réelle"
    },
    {
      "id": "08.14",
      "label": "Gestion des erreurs"
    },
    {
      "id": "08.15",
      "label": "Contrôles de sécurité implémentés"
    },
    {
      "id": "08.16",
      "label": "Autorités existantes raccordées"
    },
    {
      "id": "08.17",
      "label": "Gestion des effets"
    },
    {
      "id": "08.18",
      "label": "Gestion de l'idempotence"
    },
    {
      "id": "08.19",
      "label": "Gestion des échecs partiels"
    },
    {
      "id": "08.20",
      "label": "Raccordement au serveur MCP"
    },
    {
      "id": "08.21",
      "label": "Enregistrement dans le catalogue"
    },
    {
      "id": "08.22",
      "label": "Cartographie du candidat"
    },
    {
      "id": "08.23",
      "label": "Documentation technique produite"
    },
    {
      "id": "08.24",
      "label": "Tâches du plan exécutées"
    },
    {
      "id": "08.25",
      "label": "Tâches non exécutées"
    },
    {
      "id": "08.26",
      "label": "Écarts au plan justifiés"
    },
    {
      "id": "08.27",
      "label": "Commits"
    },
    {
      "id": "08.28",
      "label": "SHA exact du candidat"
    },
    {
      "id": "08.29",
      "label": "Branche"
    },
    {
      "id": "08.30",
      "label": "Résultat typecheck"
    },
    {
      "id": "08.31",
      "label": "Résultat build"
    },
    {
      "id": "08.32",
      "label": "Résultat des tests fonctionnels"
    },
    {
      "id": "08.33",
      "label": "Résultat des tests d'intégration"
    },
    {
      "id": "08.34",
      "label": "Statut réel de programmation"
    },
    {
      "id": "08.35",
      "label": "Preuves d'implémentation"
    },
    {
      "id": "09.01",
      "label": "Identifiant de revue"
    },
    {
      "id": "09.02",
      "label": "SHA soumis à revue"
    },
    {
      "id": "09.03",
      "label": "Identité du réviseur"
    },
    {
      "id": "09.04",
      "label": "Nature de la revue"
    },
    {
      "id": "09.05",
      "label": "Indépendance réelle"
    },
    {
      "id": "09.06",
      "label": "Conformité fonctionnelle"
    },
    {
      "id": "09.07",
      "label": "Conformité à la conception"
    },
    {
      "id": "09.08",
      "label": "Conformité au plan"
    },
    {
      "id": "09.09",
      "label": "Qualité du code"
    },
    {
      "id": "09.10",
      "label": "Respect des contrats"
    },
    {
      "id": "09.11",
      "label": "Contrôle des duplications"
    },
    {
      "id": "09.12",
      "label": "Contrôle de non-régression"
    },
    {
      "id": "09.13",
      "label": "Contrôle des permissions"
    },
    {
      "id": "09.14",
      "label": "Contrôle des secrets"
    },
    {
      "id": "09.15",
      "label": "Contrôle des opérations sensibles"
    },
    {
      "id": "09.16",
      "label": "Contrôle des collisions"
    },
    {
      "id": "09.17",
      "label": "Observations critiques"
    },
    {
      "id": "09.18",
      "label": "Observations importantes"
    },
    {
      "id": "09.19",
      "label": "Observations mineures"
    },
    {
      "id": "09.20",
      "label": "Corrections réalisées"
    },
    {
      "id": "09.21",
      "label": "Observations non résolues"
    },
    {
      "id": "09.22",
      "label": "Justification des décisions"
    },
    {
      "id": "09.23",
      "label": "SHA après corrections"
    },
    {
      "id": "09.24",
      "label": "Typecheck final"
    },
    {
      "id": "09.25",
      "label": "Build final"
    },
    {
      "id": "09.26",
      "label": "Tests ciblés"
    },
    {
      "id": "09.27",
      "label": "Suite de non-régression"
    },
    {
      "id": "09.28",
      "label": "Contrôles de gouvernance"
    },
    {
      "id": "09.29",
      "label": "Contrôles de sécurité"
    },
    {
      "id": "09.30",
      "label": "Identifiant PR"
    },
    {
      "id": "09.31",
      "label": "Identifiant workflow CI"
    },
    {
      "id": "09.32",
      "label": "Conclusion CI exact-SHA"
    },
    {
      "id": "09.33",
      "label": "Contrôles GitHub obligatoires"
    },
    {
      "id": "09.34",
      "label": "Admissibilité pour fusion"
    },
    {
      "id": "09.35",
      "label": "Rapport et liens de preuve"
    },
    {
      "id": "10.01",
      "label": "Identifiant de livraison"
    },
    {
      "id": "10.02",
      "label": "Identifiant de la fonction"
    },
    {
      "id": "10.03",
      "label": "PR intégrée"
    },
    {
      "id": "10.04",
      "label": "SHA candidat approuvé"
    },
    {
      "id": "10.05",
      "label": "SHA de fusion"
    },
    {
      "id": "10.06",
      "label": "Date de fusion"
    },
    {
      "id": "10.07",
      "label": "Respect des protections de branche"
    },
    {
      "id": "10.08",
      "label": "Preuve de fusion"
    },
    {
      "id": "10.09",
      "label": "CI main"
    },
    {
      "id": "10.10",
      "label": "Identifiant Governed Deploy"
    },
    {
      "id": "10.11",
      "label": "SHA soumis au déploiement"
    },
    {
      "id": "10.12",
      "label": "Résultat du déploiement"
    },
    {
      "id": "10.13",
      "label": "Étapes internes exécutées"
    },
    {
      "id": "10.14",
      "label": "Serveur cible"
    },
    {
      "id": "10.15",
      "label": "SHA déployé"
    },
    {
      "id": "10.16",
      "label": "Révision runtime"
    },
    {
      "id": "10.17",
      "label": "Version Live State"
    },
    {
      "id": "10.18",
      "label": "Alignement GitHub/serveur"
    },
    {
      "id": "10.19",
      "label": "Santé runtime"
    },
    {
      "id": "10.20",
      "label": "Présence catalogue runtime"
    },
    {
      "id": "10.21",
      "label": "Découverte client"
    },
    {
      "id": "10.22",
      "label": "Schéma exposé"
    },
    {
      "id": "10.23",
      "label": "Invocation réelle"
    },
    {
      "id": "10.24",
      "label": "Paramètres non sensibles du test"
    },
    {
      "id": "10.25",
      "label": "Résultat fonctionnel observé"
    },
    {
      "id": "10.26",
      "label": "Effets observés"
    },
    {
      "id": "10.27",
      "label": "Reçu d'exécution"
    },
    {
      "id": "10.28",
      "label": "Vérification des restrictions"
    },
    {
      "id": "10.29",
      "label": "Vérification des erreurs attendues"
    },
    {
      "id": "10.30",
      "label": "Non-régression runtime"
    },
    {
      "id": "10.31",
      "label": "Certification fonctionnelle"
    },
    {
      "id": "10.32",
      "label": "Certification client"
    },
    {
      "id": "10.33",
      "label": "Réserves"
    },
    {
      "id": "10.34",
      "label": "Références des preuves"
    },
    {
      "id": "10.35",
      "label": "Date de certification"
    },
    {
      "id": "10.36",
      "label": "Checkpoint final"
    }
  ],
  "actions": [
    {
      "id": "ACT-00-Z01",
      "stage": "00",
      "criterion": "Z01",
      "title": "Figer la baseline et réconcilier GitHub/S1/runtime",
      "inputs": "Dépôt autorisé, ref GitHub et profil HTTP/standalone",
      "direct": [
        "MCP-NATIVE-0081",
        "MCP-CAP-0721",
        "MCP-CAP-0584"
      ],
      "support": [
        "MCP-CAP-0719",
        "MCP-NATIVE-0085"
      ],
      "targets": [],
      "method": "GitHub lecture + ping/réconciliation/inventaire MCP; jamais de mutation S1 pour inventorier",
      "output": "SHA/profil/date et preuves d'alignement; dérive explicite, pas de correction automatique",
      "fields": [
        "00.08",
        "00.09",
        "00.10",
        "00.21",
        "00.32",
        "00.36"
      ],
      "validation": "Comparaison SHA exact, fraîcheur et profil; état divergent non masqué",
      "next": [
        "01",
        "02",
        "05",
        "10"
      ]
    },
    {
      "id": "ACT-00-Z02",
      "stage": "00",
      "criterion": "Z02",
      "title": "Inventorier et rapprocher les outils et contrats",
      "inputs": "00.Z01; index 1087; cartographie de la même révision",
      "direct": [
        "MCP-CAP-0165",
        "MCP-CAP-0721",
        "MCP-CAP-0163"
      ],
      "support": [
        "MCP-CAP-0153",
        "MCP-CAP-0155"
      ],
      "targets": [
        "MCP-CAP-0162"
      ],
      "method": "Cartographie GitHub + inventaire runtime si CAT non callable",
      "output": "Liste paginée dédupliquée, identités, profils, surface et digest",
      "fields": [
        "00.01",
        "00.02",
        "00.05",
        "00.06",
        "00.07",
        "00.22",
        "00.23"
      ],
      "validation": "Parcourir toutes pages, même digest, noms uniques, compte et profil concordants; pas d'absence de code inférée",
      "next": [
        "01",
        "02",
        "09",
        "10"
      ]
    },
    {
      "id": "ACT-00-Z03",
      "stage": "00",
      "criterion": "Z03",
      "title": "Cartographier déclarations, handlers, symboles et appels",
      "inputs": "00.Z01/Z02; arbre et blobs exact-SHA",
      "direct": [
        "MCP-CAP-0586"
      ],
      "support": [
        "MCP-NATIVE-0061",
        "MCP-NATIVE-0099",
        "MCP-NATIVE-0120"
      ],
      "targets": [
        "MCP-CAP-0119",
        "MCP-CAP-0540",
        "MCP-CAP-0541",
        "MCP-CAP-0542",
        "MCP-CAP-0543",
        "MCP-CAP-0544"
      ],
      "method": "GitHub blobs + analyse TypeScript locale isolée; S1 lecture seulement si aligné",
      "output": "Arbre et graphe source sourcé, registrations conditionnelles, services et dépendances",
      "fields": [
        "00.03",
        "00.04",
        "00.11",
        "00.12",
        "00.13",
        "00.14",
        "00.15",
        "00.16",
        "00.24",
        "00.25",
        "00.26"
      ],
      "validation": "Arbre complet ou limites explicites; suivre imports/appels; distinction handler/service; ne pas assimiler recherche textuelle à graphe exhaustif",
      "next": [
        "01",
        "02",
        "03",
        "04"
      ]
    },
    {
      "id": "ACT-00-Z04",
      "stage": "00",
      "criterion": "Z04",
      "title": "Extraire contrats, effets et autorités de l'existant",
      "inputs": "00.Z02/Z03; schémas/handlers/gates et config non sensible",
      "direct": [
        "MCP-CAP-0155",
        "MCP-CAP-0117"
      ],
      "support": [
        "MCP-NATIVE-0022",
        "MCP-NATIVE-0074"
      ],
      "targets": [
        "MCP-CAP-0108",
        "MCP-CAP-0110",
        "MCP-CAP-0170"
      ],
      "method": "Code et tests au SHA; analyse Superpowers; autorité existante",
      "output": "Schémas, résultats et erreurs observés dans sources, effets réels, droits et restrictions",
      "fields": [
        "00.17",
        "00.18",
        "00.19",
        "00.20",
        "00.27",
        "00.28",
        "00.29",
        "00.34"
      ],
      "validation": "Lire handler/gate réel, pas seulement surface/annotation; distinguer attendu/observé; pas de secrets",
      "next": [
        "01",
        "02",
        "03",
        "08",
        "09"
      ]
    },
    {
      "id": "ACT-00-Z05",
      "stage": "00",
      "criterion": "Z05",
      "title": "Inventorier tests, preuves historiques et collisions",
      "inputs": "00.Z01/Z03; PR, branches et tests",
      "direct": [
        "MCP-NATIVE-0028",
        "MCP-CAP-0607",
        "MCP-NATIVE-0030"
      ],
      "support": [
        "MCP-CAP-0171",
        "MCP-CAP-0195",
        "MCP-CAP-0203"
      ],
      "targets": [
        "MCP-CAP-0112",
        "MCP-CAP-0151"
      ],
      "method": "GitHub liste PR et fichiers; scan tests; vérifier attestation authentifiée",
      "output": "Références tests/CI/PR, attestations client si présentes, travaux concurrents",
      "fields": [
        "00.30",
        "00.31",
        "00.33",
        "00.35"
      ],
      "validation": "PR ouvertes et fichiers pertinents vérifiés avec pagination; preuves exact-SHA; client non attesté reste inconnu",
      "next": [
        "02",
        "05",
        "09",
        "10"
      ]
    },
    {
      "id": "ACT-00-Z06",
      "stage": "00",
      "criterion": "Z06",
      "title": "Persister inventaire et lacunes par périmètre",
      "inputs": "00.Z01–Z05; résultats et preuves",
      "direct": [],
      "support": [
        "MCP-CAP-0718"
      ],
      "targets": [
        "MCP-CAP-0732",
        "MCP-CAP-0733"
      ],
      "method": "Issue #235/artefact versionné; checkpoint MCP seulement session légitime",
      "output": "Matrice versionnée, lacunes, reçu de périmètre et relecture",
      "fields": [
        "00.37",
        "00.38"
      ],
      "validation": "Couverture réelle déclarée; références accessibles; comparaison exacte du contenu; pas de clôture exhaustive si incomplet",
      "next": [
        "01",
        "02",
        "03"
      ]
    },
    {
      "id": "ACT-01-I01",
      "stage": "01",
      "criterion": "I01",
      "title": "Identifier les exigences et vérifier leur unicité",
      "inputs": "Index canonique + 00.Z02",
      "direct": [
        "MCP-CAP-0154"
      ],
      "support": [
        "MCP-CAP-0165"
      ],
      "targets": [
        "MCP-CAP-0726"
      ],
      "method": "Lire index exact, vérifier unicité par script",
      "output": "ID, nom, nature et alias connus, référence du chantier",
      "fields": [
        "01.01",
        "01.02",
        "01.03",
        "01.04",
        "01.05",
        "01.06"
      ],
      "validation": "ID/nom uniques dans index; alias inconnus explicites; résultat recherche non substitut au catalogue cible",
      "next": [
        "02"
      ]
    },
    {
      "id": "ACT-01-I02",
      "stage": "01",
      "criterion": "I02",
      "title": "Classer et rattacher les sources",
      "inputs": "I01; plan 37 lots/159 sous-lots; sources fondatrices",
      "direct": [],
      "support": [
        "MCP-CAP-0153",
        "MCP-CAP-0721"
      ],
      "targets": [
        "MCP-CAP-0726"
      ],
      "method": "Lire plan et documents fondateurs; rapprochement déterministe",
      "output": "Familles/lots/sous-lots, nature opération, provenance exacte",
      "fields": [
        "01.07",
        "01.08",
        "01.09",
        "01.10",
        "01.11",
        "01.12",
        "01.13",
        "01.35",
        "01.36",
        "01.37",
        "01.38"
      ],
      "validation": "Classification et noms correspondent aux sources; natives N_A motivé pour lot; GD-U != index 1087",
      "next": [
        "02",
        "03"
      ]
    },
    {
      "id": "ACT-01-I03",
      "stage": "01",
      "criterion": "I03",
      "title": "Établir la définition fonctionnelle attendue",
      "inputs": "I01/I02; exigences originales indépendantes; 00.Z04",
      "direct": [
        "MCP-CAP-0155"
      ],
      "support": [
        "MCP-CAP-0154"
      ],
      "targets": [
        "MCP-CAP-0726"
      ],
      "method": "Lire source fondatrice, analyser avec Superpowers; contrat existant = observation",
      "output": "Description, objectif, fonctionnalités et comportement attendu",
      "fields": [
        "01.14",
        "01.15",
        "01.16",
        "01.17"
      ],
      "validation": "Source d'exigence distincte du contrat observé; suffisamment précis pour comparaison; pas de circularité",
      "next": [
        "02",
        "03"
      ]
    },
    {
      "id": "ACT-01-I04",
      "stage": "01",
      "criterion": "I04",
      "title": "Consolider interfaces, cibles, effets, acceptation et relations",
      "inputs": "I03; 00.Z03/Z04; sources et contraintes",
      "direct": [
        "MCP-CAP-0117",
        "MCP-CAP-0155"
      ],
      "support": [
        "MCP-NATIVE-0022",
        "MCP-NATIVE-0074"
      ],
      "targets": [
        "MCP-CAP-0157",
        "MCP-CAP-0108"
      ],
      "method": "Analyse fonctionnelle des sources + contrat observé",
      "output": "Entrées/sorties attendues, cibles, restrictions, critères, relations et risques",
      "fields": [
        "01.18",
        "01.19",
        "01.20",
        "01.21",
        "01.22",
        "01.23",
        "01.24",
        "01.25",
        "01.26",
        "01.27",
        "01.28",
        "01.29",
        "01.30",
        "01.31",
        "01.32",
        "01.33",
        "01.34"
      ],
      "validation": "Données indispensables au comparateur disponibles; effets/gates explicites; inconnues non bloquantes identifiées",
      "next": [
        "02",
        "03",
        "07"
      ]
    },
    {
      "id": "ACT-01-I05",
      "stage": "01",
      "criterion": "I05",
      "title": "Rapprocher avec la baseline et identifier les inconnues",
      "inputs": "I01–I04; 00.Z02/Z03",
      "direct": [
        "MCP-CAP-0172"
      ],
      "support": [
        "MCP-CAP-0154",
        "MCP-CAP-0721"
      ],
      "targets": [
        "MCP-CAP-0158"
      ],
      "method": "Jointure index/baseline; sources et PR",
      "output": "État exact enregistré/non enregistré/inconnu par profil et informations manquantes",
      "fields": [
        "01.39",
        "01.40"
      ],
      "validation": "Ne pas déduire absence fonctionnelle du diagnostic registre; 40 champs contrôlés; lacunes bloquantes listées",
      "next": [
        "02"
      ]
    },
    {
      "id": "ACT-01-I06",
      "stage": "01",
      "criterion": "I06",
      "title": "Enregistrer, relire et produire handoff 01→02",
      "inputs": "I01–I05; fiche 40 champs et preuves",
      "direct": [],
      "support": [
        "MCP-CAP-0718"
      ],
      "targets": [
        "MCP-CAP-0732",
        "MCP-CAP-0733"
      ],
      "method": "GitHub #235 ou artefact autorisé; checkpoint gouverné si session réelle",
      "output": "Fiche versionnée, reçu I01-I06, liaison aux entrées 02",
      "fields": [
        "01.35",
        "01.36",
        "01.37",
        "01.38",
        "01.40"
      ],
      "validation": "Relecture exacte; tous critères applicables PASS; reçu distinct; admission 02 seulement si données utilisables",
      "next": [
        "02"
      ]
    },
    {
      "id": "ACT-02-Q01",
      "stage": "02",
      "criterion": "Q01",
      "title": "Rechercher implémentation exacte dans code et catalogue",
      "inputs": "01 clôturée; 00 baseline et symboles",
      "direct": [
        "MCP-CAP-0586",
        "MCP-CAP-0155"
      ],
      "support": [
        "MCP-CAP-0154",
        "MCP-NATIVE-0099",
        "MCP-NATIVE-0120"
      ],
      "targets": [
        "MCP-CAP-0541",
        "MCP-CAP-0542"
      ],
      "method": "GitHub fetch source + analyse locale isolée",
      "output": "Correspondance code/handler/registration, repo/ref/path/symbole et preuves",
      "fields": [
        "02.02",
        "02.03",
        "02.04",
        "02.05",
        "02.06",
        "02.07",
        "02.08",
        "02.09",
        "02.10",
        "02.11",
        "02.12",
        "02.13"
      ],
      "validation": "SHA exact; profil vérifié; l'absence de correspondance exige investigation code/équivalents",
      "next": [
        "03"
      ]
    },
    {
      "id": "ACT-02-Q02",
      "stage": "02",
      "criterion": "Q02",
      "title": "Rechercher équivalences et travaux concurrents",
      "inputs": "Q01; branches et PR pertinentes; noms/alias",
      "direct": [
        "MCP-CAP-0607",
        "MCP-NATIVE-0025"
      ],
      "support": [
        "MCP-CAP-0203",
        "MCP-CAP-0204"
      ],
      "targets": [
        "MCP-CAP-0112",
        "MCP-CAP-0157"
      ],
      "method": "GitHub liste PR, fichiers/diffs, analyse de code; préserver #510/CAT",
      "output": "Implémentations équivalentes potentielles et conflits/propriétaires",
      "fields": [
        "02.03",
        "02.04",
        "02.24",
        "02.25",
        "02.26"
      ],
      "validation": "Comparer comportements et non seulement noms; scan PR fichiers pertinent; pas de claim inventé",
      "next": [
        "03",
        "05",
        "06"
      ]
    },
    {
      "id": "ACT-02-Q03",
      "stage": "02",
      "criterion": "Q03",
      "title": "Mesurer couverture et delta fonctionnel",
      "inputs": "01.14–22; Q01/Q02; tests et contrats observés",
      "direct": [
        "MCP-CAP-0155",
        "MCP-CAP-0117"
      ],
      "support": [
        "MCP-CAP-0171",
        "MCP-CAP-0172"
      ],
      "targets": [
        "MCP-CAP-0142",
        "MCP-CAP-0128"
      ],
      "method": "Analyse source et tests ciblés en environnement admissible",
      "output": "Matrice exigence/comportement/test, couvert/manquant/inconnu",
      "fields": [
        "02.14",
        "02.15",
        "02.16",
        "02.17",
        "02.22",
        "02.23"
      ],
      "validation": "Comparaison à exigence indépendante; coverage CAT = surface client, pas couverture métier; tests et écarts démontrés",
      "next": [
        "03",
        "07"
      ]
    },
    {
      "id": "ACT-02-Q04",
      "stage": "02",
      "criterion": "Q04",
      "title": "Décider réutiliser, compléter, créer ou attendre",
      "inputs": "Q01–Q03; contraintes et preuves",
      "direct": [],
      "support": [
        "MCP-CAP-0172",
        "MCP-NATIVE-0074"
      ],
      "targets": [
        "MCP-CAP-0128",
        "MCP-CAP-0158"
      ],
      "method": "Superpowers analyse et décision selon mandat; contrôle humain si requis",
      "output": "Route REUSE_EXACT/REUSE_EQUIVALENT/EXTEND_EXISTING/NEW_IMPLEMENTATION/WAIT_CONCURRENT/INVESTIGATE_UNKNOWN",
      "fields": [
        "02.01",
        "02.18",
        "02.19",
        "02.20",
        "02.29",
        "02.30",
        "02.31",
        "02.32"
      ],
      "validation": "Décision justifiée par delta et preuves; aucune nouvelle fonction si équivalent suffisant",
      "next": [
        "03",
        "09",
        "10"
      ]
    },
    {
      "id": "ACT-02-Q05",
      "stage": "02",
      "criterion": "Q05",
      "title": "Établir dépendances, risques et restrictions",
      "inputs": "Q01–Q04; 00.Z04/Z05",
      "direct": [],
      "support": [
        "MCP-CAP-0203",
        "MCP-NATIVE-0074",
        "MCP-NATIVE-0022"
      ],
      "targets": [
        "MCP-CAP-0015",
        "MCP-CAP-0016",
        "MCP-CAP-0157",
        "MCP-CAP-0108",
        "MCP-CAP-0112"
      ],
      "method": "Analyse de graphe et code; #510 candidate non callable; gouvernance existante",
      "output": "Dépendances et prérequis, risques, périmètre d'autorisation",
      "fields": [
        "02.21",
        "02.27",
        "02.28"
      ],
      "validation": "Distinguer dépendance de tâche/capacité/composant; cycle et collision documentés; droits non inférés",
      "next": [
        "03",
        "04",
        "05",
        "06"
      ]
    },
    {
      "id": "ACT-02-Q06",
      "stage": "02",
      "criterion": "Q06",
      "title": "Persister qualification et décision",
      "inputs": "Q01–Q05; fiche 32 champs et preuves",
      "direct": [],
      "support": [
        "MCP-CAP-0718"
      ],
      "targets": [
        "MCP-CAP-0732",
        "MCP-CAP-0733"
      ],
      "method": "GitHub #235/plan de lot; mécanisme checkpoint si autorisé",
      "output": "Qualification versionnée, clôture, route et admission suivante",
      "fields": [
        "02.29",
        "02.30",
        "02.31",
        "02.32"
      ],
      "validation": "Relecture et contrôle des six critères; ne pas planifier un delta inconnu; N_A justifié pour réutilisation",
      "next": [
        "03",
        "09",
        "10"
      ]
    },
    {
      "id": "ACT-03-B01",
      "stage": "03",
      "criterion": "B01",
      "title": "Étudier le delta et les composants réutilisables",
      "inputs": "02 clôturée; 00 architecture et Q04/Q05",
      "direct": [],
      "support": [
        "MCP-CAP-0586",
        "MCP-CAP-0155"
      ],
      "targets": [
        "MCP-CAP-0543",
        "MCP-CAP-0544",
        "MCP-CAP-0157"
      ],
      "method": "brainstorming + lecture sources exactes",
      "output": "Périmètre, modules, réutilisation, ordre et dépendances",
      "fields": [
        "03.02",
        "03.06",
        "03.07",
        "03.08",
        "03.09",
        "03.10",
        "03.18",
        "03.19",
        "03.20",
        "03.21"
      ],
      "validation": "Vérifier code existant; choix fondé sur points d'intégration; aucune duplication connue",
      "next": [
        "04"
      ]
    },
    {
      "id": "ACT-03-B02",
      "stage": "03",
      "criterion": "B02",
      "title": "Choisir et valider l'architecture",
      "inputs": "B01; alternatives et exigences",
      "direct": [],
      "support": [
        "MCP-NATIVE-0074"
      ],
      "targets": [
        "MCP-CAP-0121"
      ],
      "method": "brainstorming; validation propriétaire si requise",
      "output": "Conception retenue, options et décision motivée",
      "fields": [
        "03.01",
        "03.03",
        "03.04",
        "03.05",
        "03.30"
      ],
      "validation": "Validation selon mandat et skill; décisions/risques explicites, pas d'autorisation nouvelle",
      "next": [
        "04"
      ]
    },
    {
      "id": "ACT-03-B03",
      "stage": "03",
      "criterion": "B03",
      "title": "Définir interfaces, effets, sécurité et acceptation",
      "inputs": "B01/B02; 01.18–22; 00.Z04",
      "direct": [
        "MCP-CAP-0117",
        "MCP-CAP-0155"
      ],
      "support": [
        "MCP-NATIVE-0022",
        "MCP-NATIVE-0074"
      ],
      "targets": [
        "MCP-CAP-0108",
        "MCP-CAP-0110",
        "MCP-CAP-0159"
      ],
      "method": "brainstorming et analyse des contrôles existants",
      "output": "Contrats proposés, comportements/erreurs, gates, acceptation, restauration si applicable",
      "fields": [
        "03.11",
        "03.12",
        "03.13",
        "03.14",
        "03.15",
        "03.16",
        "03.17",
        "03.22",
        "03.23",
        "03.24",
        "03.25",
        "03.26",
        "03.28"
      ],
      "validation": "Contrat attendu distingué de l'observé; permissions fail-closed; effet et erreurs bornés",
      "next": [
        "04",
        "07",
        "08"
      ]
    },
    {
      "id": "ACT-03-B04",
      "stage": "03",
      "criterion": "B04",
      "title": "Formaliser conception et stratégie de tests",
      "inputs": "B01–B03",
      "direct": [],
      "support": [
        "MCP-CAP-0718"
      ],
      "targets": [
        "MCP-CAP-0121",
        "MCP-CAP-0727"
      ],
      "method": "brainstorming, GitHub document de conception",
      "output": "Conception versionnée, tests envisagés, risques et références",
      "fields": [
        "03.27",
        "03.29",
        "03.30"
      ],
      "validation": "Document exploitable relu; 30 champs avec références et règles conditionnelles",
      "next": [
        "04"
      ]
    },
    {
      "id": "ACT-03-B05",
      "stage": "03",
      "criterion": "B05",
      "title": "Contrôler non-duplication et limites",
      "inputs": "B01–B04; Q04/Q05",
      "direct": [
        "MCP-CAP-0172"
      ],
      "support": [
        "MCP-CAP-0154",
        "MCP-NATIVE-0025"
      ],
      "targets": [
        "MCP-CAP-0157",
        "MCP-CAP-0112"
      ],
      "method": "brainstorming, revue de conception et sources",
      "output": "Vérification finale des choix et limites",
      "fields": [
        "03.05",
        "03.21",
        "03.29"
      ],
      "validation": "Comparer services équivalents, conflits, delta; pas d'invention d'architecture",
      "next": [
        "04"
      ]
    },
    {
      "id": "ACT-04-P01",
      "stage": "04",
      "criterion": "P01",
      "title": "Découper le plan par lot et tâches dépendantes",
      "inputs": "03 clôturée; capacité IDs et conception",
      "direct": [],
      "support": [
        "MCP-CAP-0203",
        "MCP-CAP-0204"
      ],
      "targets": [
        "MCP-CAP-0121",
        "MCP-CAP-0024"
      ],
      "method": "writing-plans; registre existant si autorité réelle",
      "output": "Plan, tâches, ordre et liens par capacité",
      "fields": [
        "04.01",
        "04.02",
        "04.03",
        "04.04",
        "04.05",
        "04.06",
        "04.07",
        "04.08"
      ],
      "validation": "Plan exécutable avec mapping explicite des IDs; ne pas matérialiser arbitrairement tâches runtime",
      "next": [
        "05",
        "06"
      ]
    },
    {
      "id": "ACT-04-P02",
      "stage": "04",
      "criterion": "P02",
      "title": "Définir fichiers, signatures, schémas et tests",
      "inputs": "P01; B03; 00.Z03/Z04",
      "direct": [],
      "support": [
        "MCP-CAP-0117",
        "MCP-CAP-0586"
      ],
      "targets": [
        "MCP-CAP-0547",
        "MCP-CAP-0548",
        "MCP-CAP-0123"
      ],
      "method": "writing-plans + inspection repo",
      "output": "Plan exact par fichier, code/interfaces attendus, RED/GREEN et commandes",
      "fields": [
        "04.09",
        "04.10",
        "04.11",
        "04.12",
        "04.13",
        "04.14",
        "04.15",
        "04.16",
        "04.17",
        "04.18",
        "04.19",
        "04.20",
        "04.21",
        "04.22",
        "04.23",
        "04.24",
        "04.25",
        "04.26",
        "04.27"
      ],
      "validation": "Chaque modification/test est localisable, assertions et résultat attendu précis; rien d'inventé comme code réalisé",
      "next": [
        "05",
        "07",
        "08"
      ]
    },
    {
      "id": "ACT-04-P03",
      "stage": "04",
      "criterion": "P03",
      "title": "Définir vérifications, conditions et raccordement",
      "inputs": "P01/P02; Q05, B03",
      "direct": [],
      "support": [
        "MCP-CAP-0588",
        "MCP-CAP-0587",
        "MCP-NATIVE-0074"
      ],
      "targets": [
        "MCP-CAP-0129",
        "MCP-CAP-0635"
      ],
      "method": "writing-plans + runbook GitHub-first",
      "output": "Critères de fin, contrôles et plan GitHub-first",
      "fields": [
        "04.29",
        "04.30",
        "04.31",
        "04.33",
        "04.34"
      ],
      "validation": "Respect gates/protections observées; périmètre et dépendances compatibles; actions externes admissibles",
      "next": [
        "05",
        "09",
        "10"
      ]
    },
    {
      "id": "ACT-04-P04",
      "stage": "04",
      "criterion": "P04",
      "title": "Vérifier cohérence, commits et revue du plan",
      "inputs": "P01–P03",
      "direct": [],
      "support": [
        "MCP-NATIVE-0025",
        "MCP-CAP-0584"
      ],
      "targets": [
        "MCP-CAP-0125",
        "MCP-CAP-0128"
      ],
      "method": "writing-plans; revue du plan",
      "output": "Stratégie de commits et points de revue",
      "fields": [
        "04.28",
        "04.32"
      ],
      "validation": "Plan relu contre exigences, code, tests et périmètre; pas d'engagement fictif d'un réviseur",
      "next": [
        "05",
        "09"
      ]
    },
    {
      "id": "ACT-04-P05",
      "stage": "04",
      "criterion": "P05",
      "title": "Enregistrer le plan exploitable",
      "inputs": "P01–P04; plan 35 champs",
      "direct": [],
      "support": [
        "MCP-CAP-0718"
      ],
      "targets": [
        "MCP-CAP-0727",
        "MCP-CAP-0732"
      ],
      "method": "GitHub plan/issue; checkpoint selon autorité",
      "output": "Plan versionné relu, reçu et admission 05",
      "fields": [
        "04.35"
      ],
      "validation": "Référence exacte et relecture; entrées 05 présentes; pas de programmation anticipée",
      "next": [
        "05"
      ]
    },
    {
      "id": "ACT-05-W01",
      "stage": "05",
      "criterion": "W01",
      "title": "Figer branche et base exacte",
      "inputs": "04 clôturée; dépôt et périmètre",
      "direct": [
        "MCP-CAP-0584",
        "MCP-CAP-0585"
      ],
      "support": [
        "MCP-CAP-0582"
      ],
      "targets": [
        "MCP-CAP-0566"
      ],
      "method": "GitHub-first et using-git-worktrees",
      "output": "SHA, repo, branche de travail ou proposition à créer",
      "fields": [
        "05.01",
        "05.02",
        "05.03",
        "05.04"
      ],
      "validation": "HEAD observé, branche cible admissible, autre intervenant préservé",
      "next": [
        "06",
        "07",
        "08"
      ]
    },
    {
      "id": "ACT-05-W02",
      "stage": "05",
      "criterion": "W02",
      "title": "Créer espace réellement isolé",
      "inputs": "W01; plan P02; accès Git local autorisé",
      "direct": [],
      "support": [
        "MCP-CAP-0591"
      ],
      "targets": [
        "MCP-CAP-0120",
        "MCP-CAP-0545",
        "MCP-CAP-0546"
      ],
      "method": "using-git-worktrees; git worktree réel; branche gouvernée conditionnelle",
      "output": "Worktree/alternative attestée, checkout et rattachement fonctions",
      "fields": [
        "05.05",
        "05.06",
        "05.07",
        "05.08",
        "05.09",
        "05.16",
        "05.22"
      ],
      "validation": "Preuve réelle d'isolation; branche seule != worktree; pas de mutation du checkout production",
      "next": [
        "06",
        "07",
        "08"
      ]
    },
    {
      "id": "ACT-05-W03",
      "stage": "05",
      "criterion": "W03",
      "title": "Contrôler permissions et collisions",
      "inputs": "W01/W02; Q02/Q05; PR ouvertes",
      "direct": [
        "MCP-CAP-0587",
        "MCP-CAP-0588",
        "MCP-NATIVE-0031"
      ],
      "support": [
        "MCP-CAP-0195",
        "MCP-CAP-0203",
        "MCP-NATIVE-0074"
      ],
      "targets": [
        "MCP-CAP-0112",
        "MCP-CAP-0583"
      ],
      "method": "GitHub PR/files et preflight; mécanismes session/lock uniquement applicables",
      "output": "Périmètre fichiers, propriétaires, règles et permissions observées",
      "fields": [
        "05.10",
        "05.11",
        "05.12",
        "05.13",
        "05.14",
        "05.15"
      ],
      "validation": "Contrôle PR/fichiers, ressources/identité, pas de verrou ou accès fictif",
      "next": [
        "06",
        "08"
      ]
    },
    {
      "id": "ACT-05-W04",
      "stage": "05",
      "criterion": "W04",
      "title": "Préparer dépendances et exécuter baseline",
      "inputs": "W02/W03; commandes projet",
      "direct": [],
      "support": [
        "MCP-NATIVE-0028"
      ],
      "targets": [
        "MCP-CAP-0552",
        "MCP-CAP-0553",
        "MCP-CAP-0554",
        "MCP-CAP-0555",
        "MCP-CAP-0557",
        "MCP-CAP-0579"
      ],
      "method": "using-git-worktrees + environnement de développement local/CI autorisé; pas de typecheck S1 pour candidat isolé",
      "output": "Versions, installation, commandes et tests initiaux, état Git",
      "fields": [
        "05.17",
        "05.18",
        "05.19",
        "05.20",
        "05.21"
      ],
      "validation": "Commandes réellement exécutées dans isolation; exit code/logs; baseline échecs identifiés",
      "next": [
        "06",
        "07"
      ]
    },
    {
      "id": "ACT-05-W05",
      "stage": "05",
      "criterion": "W05",
      "title": "Attester préparation et admission",
      "inputs": "W01–W04; preuves worktree/baseline",
      "direct": [],
      "support": [
        "MCP-NATIVE-0074"
      ],
      "targets": [
        "MCP-CAP-0733"
      ],
      "method": "GitHub checkpoint/plan; session réelle si applicable",
      "output": "Reçu de préparation, admissibilité et checkpoint",
      "fields": [
        "05.23",
        "05.24"
      ],
      "validation": "Vérifier environnement réel, périmètre et baseline; persistance et relecture",
      "next": [
        "06"
      ]
    },
    {
      "id": "ACT-06-D01",
      "stage": "06",
      "criterion": "D01",
      "title": "Évaluer dépendances, ressources et parallélisme",
      "inputs": "05 clôturée; 02.Q05; plan 04",
      "direct": [
        "MCP-CAP-0203",
        "MCP-CAP-0204"
      ],
      "support": [
        "MCP-CAP-0721"
      ],
      "targets": [
        "MCP-CAP-0015",
        "MCP-CAP-0016",
        "MCP-CAP-0020",
        "MCP-CAP-0209",
        "MCP-CAP-0210",
        "MCP-CAP-0070"
      ],
      "method": "dispatching-parallel-agents + graphe/scan scope local",
      "output": "Travaux indépendants/séquentiels, dépendances et ressources",
      "fields": [
        "06.13",
        "06.14",
        "06.15",
        "06.16"
      ],
      "validation": "Dépendances et collisions vérifiées; outils #510 non enregistrés; pas de parallélisme sans exécutants disponibles",
      "next": [
        "07"
      ]
    },
    {
      "id": "ACT-06-D02",
      "stage": "06",
      "criterion": "D02",
      "title": "Identifier exécutant réel et méthode",
      "inputs": "D01; disponibilité de l'hôte et skills",
      "direct": [],
      "support": [
        "MCP-CAP-0194",
        "MCP-CAP-0195"
      ],
      "targets": [
        "MCP-CAP-0029",
        "MCP-CAP-0035",
        "MCP-CAP-0060",
        "MCP-CAP-0061",
        "MCP-CAP-0063",
        "MCP-CAP-0076"
      ],
      "method": "Superpowers réel; executing-plans direct si aucun lanceur agent",
      "output": "Identité et mode direct/agent/worker, skill réellement chargé",
      "fields": [
        "06.03",
        "06.04",
        "06.05",
        "06.06",
        "06.07"
      ],
      "validation": "Pas de sous-agent ou worker fictif; existence de session != agent démarré",
      "next": [
        "07"
      ]
    },
    {
      "id": "ACT-06-D03",
      "stage": "06",
      "criterion": "D03",
      "title": "Transmettre mandat et plan",
      "inputs": "D01/D02; plan et environnement",
      "direct": [],
      "support": [
        "MCP-CAP-0204"
      ],
      "targets": [
        "MCP-CAP-0005",
        "MCP-CAP-0006",
        "MCP-CAP-0076"
      ],
      "method": "dispatching-parallel-agents / exécution directe",
      "output": "Mandat borné, instructions, références, conditions de reprise",
      "fields": [
        "06.01",
        "06.02",
        "06.08",
        "06.09",
        "06.10",
        "06.11",
        "06.12",
        "06.17",
        "06.18",
        "06.19",
        "06.20"
      ],
      "validation": "Transmission à un exécutant réel; pas de task créée sans autorité; scope exact",
      "next": [
        "07"
      ]
    },
    {
      "id": "ACT-06-D04",
      "stage": "06",
      "criterion": "D04",
      "title": "Attester prise en charge et, si applicable, claim gouverné",
      "inputs": "D01–D03; tâche et session réelles si parcours interne",
      "direct": [],
      "support": [
        "MCP-CAP-0206",
        "MCP-CAP-0204",
        "MCP-CAP-0203"
      ],
      "targets": [
        "MCP-CAP-0064",
        "MCP-CAP-0069"
      ],
      "method": "Parcours externe sans claim; parcours interne seulement conditions existantes",
      "output": "Preuve d'acceptation/claim réel ou mode direct enregistré",
      "fields": [
        "06.21",
        "06.22"
      ],
      "validation": "Claim uniquement si tâche existante admissible, bootstrap/session/versions exacts; aucune attribution externe fictive",
      "next": [
        "07"
      ]
    },
    {
      "id": "ACT-07-T01",
      "stage": "07",
      "criterion": "T01",
      "title": "Écrire tests couvrant delta et risques",
      "inputs": "06 clôturée; 03/04 contrats et critères",
      "direct": [],
      "support": [
        "MCP-CAP-0117",
        "MCP-CAP-0155"
      ],
      "targets": [
        "MCP-CAP-0123",
        "MCP-CAP-0554",
        "MCP-CAP-0555",
        "MCP-CAP-0556"
      ],
      "method": "test-driven-development; édition en worktree réel",
      "output": "Fichiers tests, cas et assertions attendues",
      "fields": [
        "07.01",
        "07.02",
        "07.03",
        "07.04",
        "07.05",
        "07.06",
        "07.07",
        "07.08",
        "07.09",
        "07.10",
        "07.11",
        "07.12",
        "07.13"
      ],
      "validation": "Tests ciblent comportement manquant et risques; N_A motivé pour cas inapplicables",
      "next": [
        "08"
      ]
    },
    {
      "id": "ACT-07-T02",
      "stage": "07",
      "criterion": "T02",
      "title": "Exécuter RED et constater l'échec attendu",
      "inputs": "T01; environnement exact et commandes 04",
      "direct": [],
      "support": [
        "MCP-NATIVE-0028"
      ],
      "targets": [
        "MCP-CAP-0554",
        "MCP-CAP-0555",
        "MCP-CAP-0123"
      ],
      "method": "test-driven-development; runner de test isolé",
      "output": "Commande, code de sortie, échec attendu, candidat RED",
      "fields": [
        "07.14",
        "07.15",
        "07.16",
        "07.17",
        "07.18"
      ],
      "validation": "Échec pour bonne raison, pas configuration cassée; SHA/diff/logs conservés",
      "next": [
        "08"
      ]
    },
    {
      "id": "ACT-07-T03",
      "stage": "07",
      "criterion": "T03",
      "title": "Transmettre le jalon RED à 08",
      "inputs": "T02 validée; plan, workspace et autorité",
      "direct": [],
      "support": [
        "MCP-CAP-0204"
      ],
      "targets": [
        "MCP-CAP-0732"
      ],
      "method": "Handoff documentaire réel; exécution 08 avec executing-plans",
      "output": "Reçu de jalon RED et entrées 08 liées",
      "fields": [
        "07.18"
      ],
      "validation": "T01/T02 valides; 07 non déclarée CLOSED; aucune fausse clôture",
      "next": [
        "08"
      ]
    },
    {
      "id": "ACT-07-T04",
      "stage": "07",
      "criterion": "T04",
      "title": "Exécuter GREEN après implémentation",
      "inputs": "08.E02/E03; mêmes assertions RED et candidat",
      "direct": [],
      "support": [
        "MCP-NATIVE-0028"
      ],
      "targets": [
        "MCP-CAP-0554",
        "MCP-CAP-0555",
        "MCP-CAP-0556"
      ],
      "method": "test-driven-development + runner isolé",
      "output": "Résultats réels GREEN, compte tests, SHA/diff",
      "fields": [
        "07.19",
        "07.20",
        "07.21",
        "07.22",
        "07.23",
        "07.24",
        "07.25"
      ],
      "validation": "Mêmes tests pertinents passent; pas d'assertion affaiblie; logs et codes de sortie",
      "next": [
        "07",
        "09"
      ]
    },
    {
      "id": "ACT-07-T05",
      "stage": "07",
      "criterion": "T05",
      "title": "Refactoriser et contrôler non-régression",
      "inputs": "T04; code candidat",
      "direct": [],
      "support": [
        "MCP-NATIVE-0028"
      ],
      "targets": [
        "MCP-CAP-0562",
        "MCP-CAP-0127"
      ],
      "method": "test-driven-development / systematic-debugging",
      "output": "Diff refactor, tests après refactor et non-régression",
      "fields": [
        "07.26",
        "07.27",
        "07.28"
      ],
      "validation": "Pas de régression; nouvelle preuve sur code exact; refactor N_A motivé",
      "next": [
        "09"
      ]
    },
    {
      "id": "ACT-07-T06",
      "stage": "07",
      "criterion": "T06",
      "title": "Clôturer cycle TDD",
      "inputs": "T01–T05; résultat 08 et preuves",
      "direct": [],
      "support": [
        "MCP-CAP-0718"
      ],
      "targets": [
        "MCP-CAP-0128",
        "MCP-CAP-0733"
      ],
      "method": "verification-before-completion; GitHub preuve de lot",
      "output": "Couverture acceptation, dossier RED/GREEN, reçu TDD",
      "fields": [
        "07.29",
        "07.30"
      ],
      "validation": "Critères applicables satisfaits; preuve RED→GREEN; reçu relu; 09 exige clôtures 07 ET 08",
      "next": [
        "09"
      ]
    },
    {
      "id": "ACT-08-E01",
      "stage": "08",
      "criterion": "E01",
      "title": "Charger plan, preuve RED et périmètre",
      "inputs": "07.T03; 04/05/06",
      "direct": [],
      "support": [
        "MCP-CAP-0204",
        "MCP-NATIVE-0074"
      ],
      "targets": [
        "MCP-CAP-0121"
      ],
      "method": "executing-plans/subagent-driven-development réel",
      "output": "Plan opérationnel lié aux actions/IDs et écarts de prise en charge",
      "fields": [
        "08.01",
        "08.02",
        "08.24",
        "08.25"
      ],
      "validation": "Plan, RED et workspace accessibles, scope et autorité valides",
      "next": [
        "08"
      ]
    },
    {
      "id": "ACT-08-E02",
      "stage": "08",
      "criterion": "E02",
      "title": "Programmer code et raccordements",
      "inputs": "E01; conception et tests RED",
      "direct": [],
      "support": [
        "MCP-CAP-0593",
        "MCP-CAP-0592",
        "MCP-CAP-0117"
      ],
      "targets": [
        "MCP-CAP-0122",
        "MCP-CAP-0549",
        "MCP-CAP-0547"
      ],
      "method": "executing-plans; édition/test local; publication gouvernée après vérification",
      "output": "Code/diff, service/handler, contrat, registration, cartographie et documentation",
      "fields": [
        "08.03",
        "08.04",
        "08.05",
        "08.06",
        "08.07",
        "08.08",
        "08.09",
        "08.10",
        "08.11",
        "08.12",
        "08.13",
        "08.20",
        "08.21",
        "08.22",
        "08.23"
      ],
      "validation": "Code réel dans espace autorisé; générateur cartographie et tests; pas de stub; GitHub commit n'est pas programmation en soi",
      "next": [
        "07",
        "09"
      ]
    },
    {
      "id": "ACT-08-E03",
      "stage": "08",
      "criterion": "E03",
      "title": "Implémenter contrôles de sécurité et erreurs",
      "inputs": "E01/E02; B03 et 00.Z04",
      "direct": [],
      "support": [
        "MCP-NATIVE-0074",
        "MCP-NATIVE-0022"
      ],
      "targets": [
        "MCP-CAP-0108",
        "MCP-CAP-0110",
        "MCP-CAP-0548"
      ],
      "method": "executing-plans et tests sécurité isolés",
      "output": "Contrôles réels, effets, erreurs, idempotence/échecs partiels",
      "fields": [
        "08.14",
        "08.15",
        "08.16",
        "08.17",
        "08.18",
        "08.19"
      ],
      "validation": "Tests négatifs, fail-closed, pas de bypass ou extension de droits; contraintes applicables",
      "next": [
        "07",
        "09"
      ]
    },
    {
      "id": "ACT-08-E04",
      "stage": "08",
      "criterion": "E04",
      "title": "Créer commits et identifier candidat",
      "inputs": "E02/E03; tests locaux applicables; branche exacte",
      "direct": [
        "MCP-CAP-0585",
        "MCP-CAP-0584"
      ],
      "support": [
        "MCP-CAP-0592",
        "MCP-CAP-0593"
      ],
      "targets": [
        "MCP-CAP-0561",
        "MCP-CAP-0572",
        "MCP-CAP-0573"
      ],
      "method": "Git local + GitHub-first; mutation native seulement droits réels",
      "output": "Commits réels, SHA et branche du candidat",
      "fields": [
        "08.27",
        "08.28",
        "08.29"
      ],
      "validation": "Écriture sur branche autorisée non tierce, expectedHeadSha, pas force; relecture GitHub; jamais main direct",
      "next": [
        "09"
      ]
    },
    {
      "id": "ACT-08-E05",
      "stage": "08",
      "criterion": "E05",
      "title": "Exécuter qualité et tests du candidat",
      "inputs": "E02/E03; commandes 04 et workspace",
      "direct": [],
      "support": [
        "MCP-NATIVE-0028",
        "MCP-NATIVE-0030"
      ],
      "targets": [
        "MCP-CAP-0552",
        "MCP-CAP-0553",
        "MCP-CAP-0554",
        "MCP-CAP-0555",
        "MCP-CAP-0557",
        "MCP-CAP-0124"
      ],
      "method": "executing-plans + runner isolé / CI exacte",
      "output": "Typecheck, build, tests fonctionnels et intégration effectivement observés",
      "fields": [
        "08.30",
        "08.31",
        "08.32",
        "08.33"
      ],
      "validation": "Exit code réel, versions exactes, 0 échec obligatoire; ne pas utiliser S1 production pour prouver un candidat non déployé",
      "next": [
        "07",
        "09"
      ]
    },
    {
      "id": "ACT-08-E06",
      "stage": "08",
      "criterion": "E06",
      "title": "Contrôler plan, écarts et enregistrer code livré au candidat",
      "inputs": "E01–E05; sorties et preuves",
      "direct": [
        "MCP-NATIVE-0025"
      ],
      "support": [
        "MCP-CAP-0718"
      ],
      "targets": [
        "MCP-CAP-0128",
        "MCP-CAP-0562"
      ],
      "method": "verification-before-completion; GitHub checkpoint",
      "output": "Écarts justifiés, statut programmation et preuves versionnées",
      "fields": [
        "08.26",
        "08.34",
        "08.35"
      ],
      "validation": "Diff correspond au plan et IDs; vérifications fraîches; reçu E01–E07 seulement une fois toutes satisfaites",
      "next": [
        "09"
      ]
    },
    {
      "id": "ACT-08-E07",
      "stage": "08",
      "criterion": "E07",
      "title": "Retourner GREEN vers le cycle TDD",
      "inputs": "E02–E05; résultat test exact et version candidat",
      "direct": [],
      "support": [
        "MCP-NATIVE-0028"
      ],
      "targets": [
        "MCP-CAP-0128"
      ],
      "method": "Handoff TDD, pas de transition automatique présumée",
      "output": "Référence GREEN utilisée en 07.T04/T06",
      "fields": [
        "08.32",
        "08.35"
      ],
      "validation": "Test et code corrélés; clôture conjointe 07/08 nécessaire avant 09",
      "next": [
        "07",
        "09"
      ]
    },
    {
      "id": "ACT-09-V01",
      "stage": "09",
      "criterion": "V01",
      "title": "Soumettre candidat et réaliser revue",
      "inputs": "07+08 clôturées; SHA exact, diff et plan",
      "direct": [
        "MCP-CAP-0607",
        "MCP-CAP-0609",
        "MCP-CAP-0610"
      ],
      "support": [
        "MCP-CAP-0606"
      ],
      "targets": [
        "MCP-CAP-0125",
        "MCP-CAP-0611"
      ],
      "method": "requesting-code-review; GitHub PR/reviewer réel, auto-revue identifiée",
      "output": "PR et revue réelle, auteur/indépendance, conformité et collision",
      "fields": [
        "09.01",
        "09.02",
        "09.03",
        "09.04",
        "09.05",
        "09.06",
        "09.07",
        "09.08",
        "09.09",
        "09.10",
        "09.16",
        "09.30"
      ],
      "validation": "Revue sur candidat exact selon règle; indépendance seulement attestée; PR réelle et autorisée",
      "next": [
        "10"
      ]
    },
    {
      "id": "ACT-09-V02",
      "stage": "09",
      "criterion": "V02",
      "title": "Traiter observations et corriger",
      "inputs": "V01; findings et candidat",
      "direct": [
        "MCP-CAP-0610",
        "MCP-CAP-0585"
      ],
      "support": [
        "MCP-CAP-0612",
        "MCP-CAP-0613"
      ],
      "targets": [
        "MCP-CAP-0126",
        "MCP-CAP-0127",
        "MCP-CAP-0629",
        "MCP-CAP-0630"
      ],
      "method": "systematic-debugging + executing-plans + receiving-code-review",
      "output": "Corrections réelles, SHA après correction, observations résolues",
      "fields": [
        "09.17",
        "09.18",
        "09.19",
        "09.20",
        "09.21",
        "09.22",
        "09.23"
      ],
      "validation": "receiving-code-review: vérifier constat; correction via 08; pas de résolution de thread sans preuve; réévaluer CI/revue si SHA change",
      "next": [
        "08",
        "09",
        "10"
      ]
    },
    {
      "id": "ACT-09-V03",
      "stage": "09",
      "criterion": "V03",
      "title": "Exécuter vérifications, sécurité et CI exact-SHA",
      "inputs": "V01/V02; candidat actuel et plan tests",
      "direct": [
        "MCP-NATIVE-0028",
        "MCP-NATIVE-0030"
      ],
      "support": [
        "MCP-CAP-0167",
        "MCP-CAP-0164"
      ],
      "targets": [
        "MCP-CAP-0559",
        "MCP-CAP-0560",
        "MCP-CAP-0562",
        "MCP-CAP-0622",
        "MCP-CAP-0623",
        "MCP-CAP-0624",
        "MCP-CAP-0634"
      ],
      "method": "verification-before-completion + GitHub Actions et tests isolés",
      "output": "Résultats qualité/sécurité/CI et IDs; comparaison contrat si profil observé",
      "fields": [
        "09.11",
        "09.12",
        "09.13",
        "09.14",
        "09.15",
        "09.24",
        "09.25",
        "09.26",
        "09.27",
        "09.28",
        "09.29",
        "09.31",
        "09.32"
      ],
      "validation": "CI succès sur SHA exact et jobs applicables exécutés; CAT compare catalogue runtime actuel, pas contrat du candidat non déployé; tests locaux/CI candidat",
      "next": [
        "10"
      ]
    },
    {
      "id": "ACT-09-V04",
      "stage": "09",
      "criterion": "V04",
      "title": "Vérifier conditions de fusion",
      "inputs": "V03; PR, reviews, protections et SHA",
      "direct": [
        "MCP-CAP-0588",
        "MCP-CAP-0587",
        "MCP-CAP-0607",
        "MCP-CAP-0610"
      ],
      "support": [
        "MCP-CAP-0608"
      ],
      "targets": [
        "MCP-CAP-0635",
        "MCP-CAP-0628"
      ],
      "method": "GitHub-first; marque ready seulement si autorisé et nécessaire",
      "output": "Admissibilité et règles réellement observées",
      "fields": [
        "09.33",
        "09.34"
      ],
      "validation": "Required checks exact, PR non draft avant merge, branche à jour selon ruleset, pas de blocage/ownership; pas de merge implicite",
      "next": [
        "10"
      ]
    },
    {
      "id": "ACT-09-V05",
      "stage": "09",
      "criterion": "V05",
      "title": "Enregistrer revue et preuve de clôture",
      "inputs": "V01–V04; rapport de 35 champs et références",
      "direct": [],
      "support": [
        "MCP-CAP-0718"
      ],
      "targets": [
        "MCP-CAP-0732",
        "MCP-CAP-0733"
      ],
      "method": "GitHub checkpoint; mécanismes gouvernés applicables",
      "output": "Reçu de vérification et handoff 10",
      "fields": [
        "09.35"
      ],
      "validation": "Relecture; exact SHA, critères V01–V05, pas de findings bloquants",
      "next": [
        "10"
      ]
    },
    {
      "id": "ACT-10-C01",
      "stage": "10",
      "criterion": "C01",
      "title": "Fusionner le candidat admissible",
      "inputs": "09 clôturée; PR exacte, ruleset et autorité",
      "direct": [
        "MCP-CAP-0607",
        "MCP-CAP-0585"
      ],
      "support": [
        "MCP-CAP-0616"
      ],
      "targets": [
        "MCP-CAP-0129"
      ],
      "method": "finishing-a-development-branch + parcours GitHub-first protégé",
      "output": "PR réellement fusionnée, SHA merge, preuves de protection",
      "fields": [
        "10.01",
        "10.02",
        "10.03",
        "10.04",
        "10.05",
        "10.06",
        "10.07",
        "10.08"
      ],
      "validation": "Recontrôler HEAD et checks/conditions juste avant; mutation conditionnelle via autorité, relecture merged=true; aucune fusion répétée si déjà faite",
      "next": [
        "10"
      ]
    },
    {
      "id": "ACT-10-C02",
      "stage": "10",
      "criterion": "C02",
      "title": "Observer CI main et Governed Deploy réel",
      "inputs": "C01; SHA admissible et workflow existant",
      "direct": [
        "MCP-NATIVE-0030",
        "MCP-NATIVE-0028",
        "MCP-CAP-0596"
      ],
      "support": [
        "MCP-CAP-0719"
      ],
      "targets": [
        "MCP-CAP-0641",
        "MCP-CAP-0647",
        "MCP-CAP-0648",
        "MCP-CAP-0649",
        "MCP-CAP-0651",
        "MCP-CAP-0781"
      ],
      "method": "GitHub Actions workflow existant et preuve jobs/logs; relance seulement admise",
      "output": "CI exacte, ID run/job, exécution réelle, cible et SHA déployé",
      "fields": [
        "10.09",
        "10.10",
        "10.11",
        "10.12",
        "10.13",
        "10.14",
        "10.15",
        "10.16"
      ],
      "validation": "Job de déploiement exécuté et réussi (pas SKIPPED), CI main exacte et autorité; ne pas assimiler sync/restart ou projet S2 au Governed Deploy MCP",
      "next": [
        "10"
      ]
    },
    {
      "id": "ACT-10-C03",
      "stage": "10",
      "criterion": "C03",
      "title": "Vérifier révision, santé et catalogue runtime",
      "inputs": "C02; expectedRevision/digest issu candidat intégré",
      "direct": [
        "MCP-NATIVE-0081",
        "MCP-CAP-0721",
        "MCP-CAP-0174"
      ],
      "support": [
        "MCP-NATIVE-0085",
        "MCP-CAP-0163"
      ],
      "targets": [
        "MCP-CAP-0652",
        "MCP-CAP-0653"
      ],
      "method": "ping/réconciliation/inventaire et GitHub preuves séparées",
      "output": "Live State frais, santé/alignement, présence outil et empreinte",
      "fields": [
        "10.17",
        "10.18",
        "10.19",
        "10.20"
      ],
      "validation": "SHA main/S1/runtime attendu, catalogue cohérent, MATCH exact; release projection ne prouve ni CI ni invocation",
      "next": [
        "10",
        "00"
      ]
    },
    {
      "id": "ACT-10-C04",
      "stage": "10",
      "criterion": "C04",
      "title": "Découvrir et invoquer individuellement depuis client autorisé",
      "inputs": "C03; protocole certification, schéma et droits applicables",
      "direct": [
        "MCP-CAP-0117",
        "MCP-CAP-0171"
      ],
      "support": [
        "MCP-NATIVE-0065",
        "MCP-CAP-0155"
      ],
      "targets": [
        "MCP-CAP-0168",
        "MCP-CAP-0142",
        "MCP-CAP-0654"
      ],
      "method": "Client MCP autorisé et tests sûrs; aucun effet de prod uniquement pour tester",
      "output": "Attestation découverte et véritable résultat d'invocation avec paramètres non sensibles",
      "fields": [
        "10.21",
        "10.22",
        "10.23",
        "10.24",
        "10.25"
      ],
      "validation": "Client réel, invocation cible distincte des outils de catalogue; attestation surface != invocation; absence d'accès bloque cette preuve",
      "next": [
        "10"
      ]
    },
    {
      "id": "ACT-10-C05",
      "stage": "10",
      "criterion": "C05",
      "title": "Vérifier effets, refus et non-régression runtime",
      "inputs": "C04; contrat, autorisations, tests d'acceptation",
      "direct": [],
      "support": [
        "MCP-CAP-0172",
        "MCP-CAP-0171"
      ],
      "targets": [
        "MCP-CAP-0115",
        "MCP-CAP-0161",
        "MCP-CAP-0142",
        "MCP-CAP-0654"
      ],
      "method": "Tests de certification ciblés; environnement de recette si effet sensible",
      "output": "Reçus d'exécution, effets/refus observés, vérification restrictions",
      "fields": [
        "10.26",
        "10.27",
        "10.28",
        "10.29",
        "10.30"
      ],
      "validation": "Résultat réel des tests autorisés; pas de test destructif; preuves de non-régression; aucun reçu fictif",
      "next": [
        "10"
      ]
    },
    {
      "id": "ACT-10-C06",
      "stage": "10",
      "criterion": "C06",
      "title": "Certifier, persister et transmettre à maintenance",
      "inputs": "C01–C05; preuves de clôture individuelle",
      "direct": [],
      "support": [
        "MCP-CAP-0722",
        "MCP-CAP-0721"
      ],
      "targets": [
        "MCP-CAP-0733",
        "MCP-CAP-0659"
      ],
      "method": "GitHub checkpoint ou session légitime; réactualisation 00 sans écraser baseline",
      "output": "Verdict certification, réserves, date/reçu et nouvelle observation 00",
      "fields": [
        "10.31",
        "10.32",
        "10.33",
        "10.34",
        "10.35",
        "10.36"
      ],
      "validation": "Tous C01–C06 applicables PASS; relecture; réserve bloquante empêche certification; historique conservé",
      "next": [
        "00",
        "maintenance"
      ]
    }
  ],
  "producers": [
    {
      "id": "MCP-NATIVE-0022",
      "name": "get_write_tools_context",
      "surface": "read",
      "clientAdvertised": true,
      "required": [],
      "optional": [],
      "digest": "4e8d5f89b7a0768bf83a46f7e26e4b3729591f650ed318e9d1c4fd5abfcdf355",
      "description": "Liste les projets et opérations d’écriture contrôlées disponibles. Aucun secret n’est exposé."
    },
    {
      "id": "MCP-NATIVE-0025",
      "name": "github_compare_refs",
      "surface": "read",
      "clientAdvertised": true,
      "required": [
        "organization",
        "repository",
        "base",
        "head"
      ],
      "optional": [],
      "digest": "5f9bd7c81628fac37fbc164e2aec1a48098bae94cb8d714805a89bea0917872b",
      "description": "Compare en lecture deux références GitHub et retourne les écarts sans patch brut."
    },
    {
      "id": "MCP-CAP-0591",
      "name": "github_create_branch",
      "surface": "scoped-write",
      "clientAdvertised": true,
      "required": [
        "organization",
        "repository",
        "branch",
        "baseSha"
      ],
      "optional": [],
      "digest": "14cc16b6a62eece3c8db4513951e5d730d3cd92205da0dad2d74811a022f0bd9",
      "description": "Crée une branche GitHub gouvernée depuis un SHA exact."
    },
    {
      "id": "MCP-CAP-0592",
      "name": "github_create_commit",
      "surface": "scoped-write",
      "clientAdvertised": true,
      "required": [
        "organization",
        "repository",
        "branch",
        "expectedHeadSha",
        "message",
        "files"
      ],
      "optional": [],
      "digest": "efd3eaee0754beadc90e7ef67907fc32b9bbebb293c091c425ce107dd3652f7d",
      "description": "Crée un commit multi-fichiers et avance la branche en non-force uniquement depuis le head exact attendu."
    },
    {
      "id": "MCP-CAP-0593",
      "name": "github_create_or_update_file",
      "surface": "scoped-write",
      "clientAdvertised": true,
      "required": [
        "organization",
        "repository",
        "branch",
        "expectedHeadSha",
        "message",
        "path",
        "contentBase64"
      ],
      "optional": [],
      "digest": "28b39f6f610629d018a47301fd2b301821187c0762ca88d23167c54410f7ad69",
      "description": "Crée ou met à jour un fichier via un commit gouverné lié au head exact."
    },
    {
      "id": "MCP-CAP-0606",
      "name": "github_create_pull_request",
      "surface": "scoped-write",
      "clientAdvertised": true,
      "required": [
        "organization",
        "repository",
        "title",
        "head",
        "targetBase",
        "expectedHeadSha",
        "body",
        "draft"
      ],
      "optional": [],
      "digest": "d79bcb45bfd0d644c956cbd43872dacea085df802346a5ab2f9067a96ca0a7a4",
      "description": "Crée une pull request gouvernée après relecture du SHA exact de sa branche head."
    },
    {
      "id": "MCP-CAP-0584",
      "name": "github_get_branch_state",
      "surface": "read",
      "clientAdvertised": true,
      "required": [
        "organization",
        "repository",
        "branch"
      ],
      "optional": [],
      "digest": "d037667d5fb4226423dead8d77f8ca2608822f63499e13e058111ccb328a2880",
      "description": "Lecture bornée de l’état d’une branche GitHub et de son SHA exact."
    },
    {
      "id": "MCP-NATIVE-0028",
      "name": "github_get_commit_checks",
      "surface": "read",
      "clientAdvertised": true,
      "required": [
        "organization",
        "repository",
        "ref"
      ],
      "optional": [],
      "digest": "b00691a419bf5adc92a8fa9933d5ebdbad0a84d13b4dc620ef4bfddce4dd6ffa",
      "description": "Retourne en lecture les check-runs bornés d’un commit."
    },
    {
      "id": "MCP-CAP-0585",
      "name": "github_get_commit_state",
      "surface": "read",
      "clientAdvertised": true,
      "required": [
        "organization",
        "repository",
        "ref"
      ],
      "optional": [],
      "digest": "534b71960bd1a6e8ac20baa3ae5546ef4edce21dad22b9702d7e0fce41bb0c4c",
      "description": "Lecture bornée d’un commit GitHub."
    },
    {
      "id": "MCP-CAP-0596",
      "name": "github_get_deployments",
      "surface": "read",
      "clientAdvertised": true,
      "required": [
        "organization",
        "repository"
      ],
      "optional": [],
      "digest": "c1eeb443309f76307bbbe656b26bacc6ae76bcb98fc93138312eebe4bbfe5b26",
      "description": "Retourne en lecture les deployments du repository."
    },
    {
      "id": "MCP-CAP-0609",
      "name": "github_get_pull_request_reviews",
      "surface": "read",
      "clientAdvertised": true,
      "required": [
        "organization",
        "repository",
        "pullRequestNumber"
      ],
      "optional": [],
      "digest": "ee33d6da8c198c00e9a2dffa954153082508feb4ce90e6ca71ad498cb78668ee",
      "description": "Retourne en lecture les reviews d’une pull request sans corps libre."
    },
    {
      "id": "MCP-CAP-0607",
      "name": "github_get_pull_request_state",
      "surface": "read",
      "clientAdvertised": true,
      "required": [
        "organization",
        "repository",
        "pullRequestNumber"
      ],
      "optional": [],
      "digest": "7f6ec30bac4b7b554b2ce0bdae6834bcf75bf3dd93d16cad027c795441d76ace",
      "description": "Lecture bornée de l’état d’une pull request GitHub."
    },
    {
      "id": "MCP-CAP-0582",
      "name": "github_get_repository_state",
      "surface": "read",
      "clientAdvertised": true,
      "required": [
        "organization",
        "repository"
      ],
      "optional": [],
      "digest": "8cfe824f46c9d6eb9681581990b9acca429fea103ed11af3506b9ad507815236",
      "description": "Lecture bornée de l’état d’un repository GitHub configuré."
    },
    {
      "id": "MCP-CAP-0588",
      "name": "github_get_required_checks",
      "surface": "read",
      "clientAdvertised": true,
      "required": [
        "organization",
        "repository",
        "branch"
      ],
      "optional": [],
      "digest": "0401d85c3567ebab052333b3cdebfec02ebc4e55b879706cc384346579212353",
      "description": "Résout les required checks actifs pour une branche et les lie à son HEAD exact."
    },
    {
      "id": "MCP-CAP-0610",
      "name": "github_get_review_threads",
      "surface": "read",
      "clientAdvertised": true,
      "required": [
        "organization",
        "repository",
        "pullRequestNumber"
      ],
      "optional": [],
      "digest": "4e077701ffb63be57811e6d1e4423528a4900bbe10ed443441f74831f50f9fda",
      "description": "Retourne en lecture les review threads bornés d’une pull request sans payload GraphQL brut."
    },
    {
      "id": "MCP-CAP-0587",
      "name": "github_get_rulesets",
      "surface": "read",
      "clientAdvertised": true,
      "required": [
        "organization",
        "repository"
      ],
      "optional": [],
      "digest": "839e51a705ba5118f9fb3731f5f93a6445ecc0fbec87cbe2a8cb2c3358c6bd7b",
      "description": "Retourne en lecture les rulesets du repository sans mutation."
    },
    {
      "id": "MCP-CAP-0586",
      "name": "github_get_tree",
      "surface": "read",
      "clientAdvertised": true,
      "required": [
        "organization",
        "repository",
        "ref"
      ],
      "optional": [
        "recursive",
        "limit"
      ],
      "digest": "66dc3c6aa8cfa5392fe2a3baa44e46f0980d470ddde1627d576ec7407e7eef5a",
      "description": "Retourne un arbre GitHub borné sans développer le contenu des blobs."
    },
    {
      "id": "MCP-NATIVE-0030",
      "name": "github_get_workflow_runs",
      "surface": "read",
      "clientAdvertised": true,
      "required": [
        "organization",
        "repository"
      ],
      "optional": [
        "headSha"
      ],
      "digest": "fa71a06864d6107b77b60798c9392644519001219fa004e4a9a09bbb44e5fd27",
      "description": "Retourne en lecture les exécutions GitHub Actions d’un repository, filtrables par SHA."
    },
    {
      "id": "MCP-CAP-0608",
      "name": "github_mark_pr_ready",
      "surface": "scoped-write",
      "clientAdvertised": true,
      "required": [
        "organization",
        "repository",
        "pullRequestNumber",
        "expectedHeadSha"
      ],
      "optional": [],
      "digest": "c50ea2e2543cb7fb41294a90a6110f903005cf10014ef81be2dca4558c5d8b04",
      "description": "Marque une pull request Draft comme ready uniquement si son head exact correspond encore à l’attendu."
    },
    {
      "id": "MCP-CAP-0616",
      "name": "github_merge_pull_request",
      "surface": "scoped-write",
      "clientAdvertised": true,
      "required": [
        "organization",
        "repository",
        "pullRequestNumber",
        "expectedHeadSha",
        "mergeMethod"
      ],
      "optional": [],
      "digest": "6bf4b63b7c62143397c0e7aac4ddcd609b9657dc0156ab010a89ac02ac1fe212",
      "description": "Fusionne une pull request uniquement au head exact attendu, non Draft et avec check-runs observés verts."
    },
    {
      "id": "MCP-NATIVE-0031",
      "name": "github_pr_authorization_diagnostic",
      "surface": "read",
      "clientAdvertised": true,
      "required": [
        "owner",
        "repo"
      ],
      "optional": [
        "pullRequestNumber"
      ],
      "digest": "3468afd62e7acd4cdefff09fe6f2df2904d82baf87c05b82109a341bbb0eeb91",
      "description": "Teste en lecture seule l’authentification GitHub, la visibilité du dépôt et la lecture des pull requests avec le credential du serveur MCP. Aucun token n’est affiché."
    },
    {
      "id": "MCP-CAP-0612",
      "name": "github_reply_review_thread",
      "surface": "scoped-write",
      "clientAdvertised": true,
      "required": [
        "organization",
        "repository",
        "pullRequestNumber",
        "expectedHeadSha",
        "threadId",
        "body"
      ],
      "optional": [],
      "digest": "b1d8fdfae09f7fcaa9a723a5dc2d8c93e162b7bc44ee42ef8bd0664517ea9064",
      "description": "Répond à un review thread précis après validation du head exact de la pull request."
    },
    {
      "id": "MCP-CAP-0613",
      "name": "github_resolve_review_thread",
      "surface": "scoped-write",
      "clientAdvertised": true,
      "required": [
        "organization",
        "repository",
        "pullRequestNumber",
        "expectedHeadSha",
        "threadId"
      ],
      "optional": [],
      "digest": "2ba7fe37f97330db52be16afe35c1c9ac7cd96f3a036c74ca5d5e956fb8810de",
      "description": "Résout un review thread précis après validation du head exact de la pull request."
    },
    {
      "id": "MCP-NATIVE-0061",
      "name": "list_mcp_code_files_s1",
      "surface": "read",
      "clientAdvertised": true,
      "required": [],
      "optional": [],
      "digest": "914d3d602ce1f148e9d79e533c2b1d52b7667ea2ffb1033739fbcbda75ce1322",
      "description": "Liste les fichiers utiles du code MCP sur S1, hors secrets et node_modules."
    },
    {
      "id": "MCP-NATIVE-0065",
      "name": "mcp_attest_client_tool_surface",
      "surface": "read",
      "clientAdvertised": true,
      "required": [
        "governedSessionId",
        "expectedSessionRevision",
        "surface",
        "capabilities",
        "provenance",
        "validitySeconds"
      ],
      "optional": [],
      "digest": "54ff12b324b109689cdb026e92c1255cea7d99623b017606252b0733a58aa5c3",
      "description": "Enregistre une attestation bornée (≤ 5 min, horodatée par le serveur) de la surface d’outils observée par le client. Elle informe la callabilité, ne vaut jamais autorisation."
    },
    {
      "id": "MCP-CAP-0206",
      "name": "mcp_claim_next_governed_task",
      "surface": "operational-write",
      "clientAdvertised": true,
      "required": [
        "governedSessionId",
        "expectedSessionRevision",
        "expectedBootstrapReceiptId",
        "expectedStateVersion",
        "expectedStoreRevision"
      ],
      "optional": [
        "targetTask"
      ],
      "digest": "6d4cf8eb6d245251cedb95ded1feee87c66d7e9bba2bd5067e85f28b15ccb929",
      "description": "Réclame atomiquement la première tâche exécutable selon priorité puis séquence. targetTask optionnel : claim exact dans une session OAuth liée au transport et au Task ID, sans repli vers une autre tâche."
    },
    {
      "id": "MCP-CAP-0722",
      "name": "mcp_create_governed_checkpoint",
      "surface": "read",
      "clientAdvertised": true,
      "required": [
        "governedSessionId",
        "expectedSessionRevision",
        "expectedStateVersion",
        "completedAction",
        "resultCode",
        "pullRequestNumber",
        "observedHeadSha",
        "blockers",
        "nextAction"
      ],
      "optional": [],
      "digest": "2ca1f2adf4b1373cec2da0a78a816daab2f4de5484718dec1176c136c71eed18",
      "description": "Crée un checkpoint borné après acquittement du contexte opérationnel."
    },
    {
      "id": "MCP-CAP-0172",
      "name": "mcp_diagnose_missing_capability",
      "surface": "read",
      "clientAdvertised": false,
      "required": [
        "name"
      ],
      "optional": [],
      "digest": "4706b0b471ed7a2c126502db02b76fa77b968dc84c5ba58f9761e425ef86b577",
      "description": "Distingue absence du registre et callabilite cliente non attestee, sans inferer de droits."
    },
    {
      "id": "MCP-CAP-0153",
      "name": "mcp_discover_capabilities",
      "surface": "read",
      "clientAdvertised": false,
      "required": [],
      "optional": [
        "offset",
        "limit"
      ],
      "digest": "5a086228eb558e43e94390788eb5557ce1c891e417002d198eaacd338649b507",
      "description": "Decouvre les cibles GD-U et leurs raccordements au catalogue natif, sans autorisation implicite."
    },
    {
      "id": "MCP-CAP-0165",
      "name": "mcp_get_capability_catalogue",
      "surface": "read",
      "clientAdvertised": false,
      "required": [],
      "optional": [
        "offset",
        "limit"
      ],
      "digest": "9c98aea151437b94bdad4335a9d7a4d98e5b82e6cb4a97b71a3c9212da8bee81",
      "description": "Liste paginee des outils MCP enregistres et de leurs empreintes de contrat."
    },
    {
      "id": "MCP-CAP-0155",
      "name": "mcp_get_capability_contract",
      "surface": "read",
      "clientAdvertised": false,
      "required": [
        "name"
      ],
      "optional": [],
      "digest": "612874093b99e94756c15211e882c54cec10ea153206fe17c281bd200de1fdba",
      "description": "Retourne le contrat exact d'un outil MCP enregistre, sans autoriser son execution."
    },
    {
      "id": "MCP-CAP-0171",
      "name": "mcp_get_capability_coverage",
      "surface": "read",
      "clientAdvertised": false,
      "required": [],
      "optional": [],
      "digest": "f72479363403f04a27d4942398143b23d4e3ce839ad444a66eced091f3f90934",
      "description": "Compare les outils enregistres aux observations de la session cliente courante."
    },
    {
      "id": "MCP-CAP-0163",
      "name": "mcp_get_capability_version",
      "surface": "read",
      "clientAdvertised": false,
      "required": [
        "name"
      ],
      "optional": [],
      "digest": "8763f08c75fb35502a9b483513caca6f1c66a0c6b1b60dd70a82dbf3fa27b5e6",
      "description": "Retourne la version du catalogue et les empreintes exactes du contrat et du schema."
    },
    {
      "id": "MCP-CAP-0721",
      "name": "mcp_get_current_state_inventory",
      "surface": "read",
      "clientAdvertised": true,
      "required": [],
      "optional": [],
      "digest": "20a9861ac28faa311c2365fff7929ce220fafde8dad8d1ea24abedad912e9275",
      "description": "Retourne la dernière cartographie dérivée, la baseline d’audit, les sessions et la file de travail."
    },
    {
      "id": "MCP-NATIVE-0074",
      "name": "mcp_get_governed_context",
      "surface": "read",
      "clientAdvertised": true,
      "required": [],
      "optional": [],
      "digest": "01354d532be3d2e2b307b85e247c67c2111aa85b6115279549642d8b372c31f8",
      "description": "Lit le contexte gouverné courant depuis les caches et stores sans forcer de réconciliation."
    },
    {
      "id": "MCP-CAP-0194",
      "name": "mcp_get_governed_session",
      "surface": "read",
      "clientAdvertised": true,
      "required": [
        "governedSessionId"
      ],
      "optional": [],
      "digest": "2d08c0003ad4f6cbc7afedf55b02eda03eee514533e66307f48db011f8bed8c6",
      "description": "Retourne une governed session visible sans secret ni identifiant de transport brut."
    },
    {
      "id": "MCP-CAP-0204",
      "name": "mcp_get_governed_task",
      "surface": "read",
      "clientAdvertised": true,
      "required": [
        "taskId"
      ],
      "optional": [],
      "digest": "d3c53df7e2b18cefbd69f4d8231a6b6909b5ba022467bb014c75436f9948a73e",
      "description": "Retourne une tâche gouvernée visible par son Task ID."
    },
    {
      "id": "MCP-CAP-0719",
      "name": "mcp_get_live_state",
      "surface": "read",
      "clientAdvertised": true,
      "required": [],
      "optional": [],
      "digest": "a6dd9a64fdeb27a57824961717d8267a09f34b1dba70d5170e13bc8665c36edc",
      "description": "Retourne le dernier état opérationnel partagé GitHub/S1/runtime/documentation avec fraîcheur, alignement et prochaine action. Lecture uniquement."
    },
    {
      "id": "MCP-CAP-0117",
      "name": "mcp_get_tool_schema",
      "surface": "read",
      "clientAdvertised": false,
      "required": [
        "name"
      ],
      "optional": [],
      "digest": "c654bd0f434d6ce75cbbe5c3cce5be1bd5cf8e14f765de58e2e344fb330b1ca3",
      "description": "Retourne le schema d'entree exact d'un outil MCP enregistre."
    },
    {
      "id": "MCP-CAP-0203",
      "name": "mcp_get_work_queue",
      "surface": "read",
      "clientAdvertised": true,
      "required": [],
      "optional": [],
      "digest": "3392d3fcc60e11286fe91446e6365b02d1a13ce717a2aebe3bdfd79a059d2193",
      "description": "Retourne la file de travail gouvernée visible, ordonnée et révisionnée."
    },
    {
      "id": "MCP-CAP-0195",
      "name": "mcp_list_governed_sessions",
      "surface": "read",
      "clientAdvertised": true,
      "required": [],
      "optional": [],
      "digest": "24e8acfcf06e5009cc3320a4ef5340839b8974d58f26afd5d809c356df025453",
      "description": "Liste uniquement les governed sessions visibles par l’identité courante."
    },
    {
      "id": "MCP-NATIVE-0081",
      "name": "mcp_reconcile_governed_context",
      "surface": "read",
      "clientAdvertised": true,
      "required": [],
      "optional": [],
      "digest": "b96722d8a2fa3f9e47ae09c4b71cbb9c282a5c402020322a34b6ef9fd1a108d5",
      "description": "Force une observation read-only Live State et GitHub, puis compose le contexte gouverné."
    },
    {
      "id": "MCP-CAP-0718",
      "name": "mcp_rejoin_continuity",
      "surface": "read",
      "clientAdvertised": true,
      "required": [
        "continuityId"
      ],
      "optional": [
        "historyOffset",
        "historyLimit"
      ],
      "digest": "dd95b286ba0b09155be221e08307b4fe68193dafcc49c1fa4f6d18be4bf276f5",
      "description": "From a Continuity ID only, recover the mission documents and evidenced history from the canonical public MCP GitHub repository. Reports missing Project Binding, CUG, Task Queue and runtime authorities without guessing them; NEVER claims a task or writes. Requires an authenticated MCP connection."
    },
    {
      "id": "MCP-NATIVE-0085",
      "name": "mcp_runtime_image_attestation_s1",
      "surface": "read",
      "clientAdvertised": true,
      "required": [],
      "optional": [],
      "digest": "6acc514dc0f567cb8accd1a8cef87539889e7f71bbde61db8b6e7b1e096116bb",
      "description": "Retourne une attestation bornée du conteneur et de son image Docker active sur S1, sans environnement, mounts, commandes, réseaux ni labels arbitraires."
    },
    {
      "id": "MCP-CAP-0154",
      "name": "mcp_search_capabilities",
      "surface": "read",
      "clientAdvertised": false,
      "required": [
        "query"
      ],
      "optional": [
        "offset",
        "limit"
      ],
      "digest": "6ff1a214d7ab0ecbb8631f8da82e984790fad0e510632dfdea2cbe50390639e2",
      "description": "Recherche litterale et paginee dans les contrats MCP enregistres."
    },
    {
      "id": "MCP-CAP-0164",
      "name": "mcp_validate_capability_contract",
      "surface": "read",
      "clientAdvertised": false,
      "required": [
        "name",
        "expectedDigest"
      ],
      "optional": [],
      "digest": "2967c2d74219f273b72deebf45d268dfc8d4e2562ad485d458cb8d6c67bde2ac",
      "description": "Compare une empreinte de contrat attendue au contrat natif actuel, sans invocation."
    },
    {
      "id": "MCP-CAP-0167",
      "name": "mcp_validate_tool_schema",
      "surface": "read",
      "clientAdvertised": false,
      "required": [
        "name",
        "expectedDigest"
      ],
      "optional": [],
      "digest": "3fc7d19a75bd5d319d0200a0b2a9d301e64961f3c2aa7ba7addb0f5d0a07b37f",
      "description": "Compare une empreinte de schema attendue au schema natif actuel, sans invocation."
    },
    {
      "id": "MCP-CAP-0174",
      "name": "mcp_verify_capability_release",
      "surface": "read",
      "clientAdvertised": false,
      "required": [
        "name",
        "expectedDigest",
        "expectedRevision"
      ],
      "optional": [],
      "digest": "8fa76a549d5e7a31ee3b6015a423d676deb042239b63ee9b87cd413c688a7de6",
      "description": "Compare le contrat et la revision attendus aux preuves Live State courantes, sans invocation."
    },
    {
      "id": "MCP-NATIVE-0099",
      "name": "read_mcp_code_file_s1",
      "surface": "read",
      "clientAdvertised": true,
      "required": [
        "path"
      ],
      "optional": [],
      "digest": "7d847ef4ddd1087c09b9db7f24b9c7b0a5d769ea2a2ff1a18b51ef1f26c3f571",
      "description": "Lit un fichier texte autorisé du code MCP sur S1, avec masquage de secrets."
    },
    {
      "id": "MCP-NATIVE-0120",
      "name": "search_mcp_code_s1",
      "surface": "read",
      "clientAdvertised": true,
      "required": [
        "query"
      ],
      "optional": [],
      "digest": "171fc0a4649c4808a912f2c1b5c84803ebfab4f9e14d73b061ae726a31d3e2ff",
      "description": "Recherche un terme dans le code MCP sur S1, hors secrets et node_modules."
    }
  ],
  "targets": [
    {
      "id": "MCP-CAP-0005",
      "name": "mcp_dispatch_task_by_id",
      "families": [
        "A01"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0006",
      "name": "mcp_dispatch_parallel_tasks",
      "families": [
        "A01"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0015",
      "name": "mcp_get_task_dependency_graph",
      "families": [
        "A02"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0016",
      "name": "mcp_analyze_task_dependencies",
      "families": [
        "A02"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0020",
      "name": "mcp_get_critical_path",
      "families": [
        "A02"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0024",
      "name": "mcp_recalculate_execution_plan",
      "families": [
        "A02"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0029",
      "name": "mcp_resolve_required_skills",
      "families": [
        "A03"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0035",
      "name": "mcp_load_skill",
      "families": [
        "A03"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0060",
      "name": "mcp_get_agent_capabilities",
      "families": [
        "A05"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0061",
      "name": "mcp_resolve_agent_for_task",
      "families": [
        "A05"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0063",
      "name": "mcp_start_agent_run",
      "families": [
        "A05"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0064",
      "name": "mcp_get_agent_run_status",
      "families": [
        "A05"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0069",
      "name": "mcp_get_agent_run_evidence",
      "families": [
        "A05"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0070",
      "name": "mcp_get_agent_workload",
      "families": [
        "A05"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0076",
      "name": "mcp_dispatch_worker_task",
      "families": [
        "A06"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0108",
      "name": "mcp_get_effective_permissions",
      "families": [
        "A09",
        "B02"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0110",
      "name": "mcp_preview_operation_effects",
      "families": [
        "A09"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0112",
      "name": "mcp_get_resource_conflicts",
      "families": [
        "A09",
        "B03"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0115",
      "name": "mcp_verify_execution_receipt",
      "families": [
        "A09"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0119",
      "name": "mcp_analyze_repository",
      "families": [
        "A10"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0120",
      "name": "mcp_create_isolated_workspace",
      "families": [
        "A10"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0121",
      "name": "mcp_prepare_development_plan",
      "families": [
        "A10"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0122",
      "name": "mcp_apply_governed_patch",
      "families": [
        "A10"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0123",
      "name": "mcp_execute_test_suite",
      "families": [
        "A10"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0124",
      "name": "mcp_execute_quality_checks",
      "families": [
        "A10"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0125",
      "name": "mcp_request_independent_review",
      "families": [
        "A10"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0126",
      "name": "mcp_analyze_ci_failure",
      "families": [
        "A10"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0127",
      "name": "mcp_prepare_regression_fix",
      "families": [
        "A10"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0128",
      "name": "mcp_verify_development_result",
      "families": [
        "A10"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0129",
      "name": "mcp_prepare_governed_release",
      "families": [
        "A10"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0142",
      "name": "mcp_run_capability_acceptance_tests",
      "families": [
        "A11"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0151",
      "name": "mcp_get_evidence_manifest",
      "families": [
        "A12"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0157",
      "name": "mcp_get_capability_dependencies",
      "families": [
        "A13",
        "B01"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0158",
      "name": "mcp_check_capability_readiness",
      "families": [
        "A13"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0159",
      "name": "mcp_preview_capability_invocation",
      "families": [
        "A13"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0161",
      "name": "mcp_get_capability_execution_receipt",
      "families": [
        "A13"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0162",
      "name": "mcp_reconcile_capability_registry",
      "families": [
        "A13"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0168",
      "name": "mcp_test_tool_connectivity",
      "families": [
        "B01"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0170",
      "name": "mcp_get_capability_permissions",
      "families": [
        "B01"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0209",
      "name": "mcp_get_task_dependencies",
      "families": [
        "B04"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0210",
      "name": "mcp_get_blocked_work",
      "families": [
        "B04"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0540",
      "name": "development_list_files",
      "families": [
        "B22"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0541",
      "name": "development_read_file",
      "families": [
        "B22"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0542",
      "name": "development_search_code",
      "families": [
        "B22"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0543",
      "name": "development_get_dependency_graph",
      "families": [
        "B22"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0544",
      "name": "development_get_architecture_map",
      "families": [
        "B22"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0545",
      "name": "development_prepare_workspace",
      "families": [
        "B22"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0546",
      "name": "development_create_worktree",
      "families": [
        "B22"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0547",
      "name": "development_prepare_patch",
      "families": [
        "B22"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0548",
      "name": "development_validate_patch",
      "families": [
        "B22"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0549",
      "name": "development_apply_workspace_patch",
      "families": [
        "B22"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0552",
      "name": "development_run_lint",
      "families": [
        "B22"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0553",
      "name": "development_run_typecheck",
      "families": [
        "B22"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0554",
      "name": "development_run_unit_tests",
      "families": [
        "B22"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0555",
      "name": "development_run_integration_tests",
      "families": [
        "B22"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0556",
      "name": "development_run_e2e_tests",
      "families": [
        "B22"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0557",
      "name": "development_run_build",
      "families": [
        "B22"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0559",
      "name": "development_scan_dependencies",
      "families": [
        "B22"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0560",
      "name": "development_scan_secrets",
      "families": [
        "B22"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0561",
      "name": "development_prepare_commit",
      "families": [
        "B22"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0562",
      "name": "development_verify_non_regression",
      "families": [
        "B22"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0566",
      "name": "git_get_head_revision",
      "families": [
        "B23"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0572",
      "name": "git_create_commit",
      "families": [
        "B23"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0573",
      "name": "git_push_approved_branch",
      "families": [
        "B23"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0579",
      "name": "git_verify_clean_worktree",
      "families": [
        "B23"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0583",
      "name": "github_get_repository_permissions",
      "families": [
        "B24"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0611",
      "name": "github_request_review",
      "families": [
        "B25"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0622",
      "name": "ci_get_run_jobs",
      "families": [
        "B26"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0623",
      "name": "ci_get_job_logs",
      "families": [
        "B26"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0624",
      "name": "ci_get_failed_steps",
      "families": [
        "B26"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0628",
      "name": "ci_validate_required_checks",
      "families": [
        "B26"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0629",
      "name": "ci_diagnose_failure",
      "families": [
        "B26"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0630",
      "name": "ci_prepare_fix",
      "families": [
        "B26"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0634",
      "name": "ci_verify_exact_sha_success",
      "families": [
        "B26"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0635",
      "name": "ci_get_release_readiness",
      "families": [
        "B26"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0641",
      "name": "deploy_verify_ci_attestation",
      "families": [
        "B27"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0647",
      "name": "deploy_request_admission",
      "families": [
        "B27"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0648",
      "name": "deploy_submit_governed_release",
      "families": [
        "B27"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0649",
      "name": "deploy_get_status",
      "families": [
        "B27"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0651",
      "name": "deploy_get_receipt",
      "families": [
        "B27"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0652",
      "name": "deploy_verify_runtime_revision",
      "families": [
        "B27"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0653",
      "name": "deploy_verify_runtime_health",
      "families": [
        "B27"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0654",
      "name": "deploy_run_smoke_tests",
      "families": [
        "B27"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0659",
      "name": "deploy_verify_documentary_closure",
      "families": [
        "B27"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0726",
      "name": "continuity_get_requirements",
      "families": [
        "B32"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0727",
      "name": "continuity_get_implementation_plan",
      "families": [
        "B32"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0732",
      "name": "continuity_append_verified_contribution",
      "families": [
        "B32"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0733",
      "name": "continuity_verify_checkpoint",
      "families": [
        "B32"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    },
    {
      "id": "MCP-CAP-0781",
      "name": "github_rerun_workflow",
      "families": [
        "C01"
      ],
      "status": "NOT_REGISTERED_ON_STANDALONE_SNAPSHOT"
    }
  ],
  "lots": [
    {
      "lot": "QUEUE",
      "families": [
        "A01",
        "A02",
        "B04"
      ],
      "scope": 38,
      "actionIds": [
        "ACT-02-Q05",
        "ACT-04-P01",
        "ACT-06-D01",
        "ACT-06-D04"
      ],
      "triggerInput": "Dépendances et tâche gouvernée existante, révisions et session réelle",
      "expectedResult": "File révisionnée, état, dépendances et reçu de prise en charge si applicable",
      "registeredExactInLot": [
        "MCP-CAP-0203 mcp_get_work_queue",
        "MCP-CAP-0204 mcp_get_governed_task",
        "MCP-CAP-0205 mcp_materialize_program_blueprint",
        "MCP-CAP-0206 mcp_claim_next_governed_task",
        "MCP-CAP-0207 mcp_transition_governed_task"
      ],
      "conditionalSupport": [
        "MCP-CAP-0203 mcp_get_work_queue",
        "MCP-CAP-0204 mcp_get_governed_task",
        "MCP-CAP-0206 mcp_claim_next_governed_task",
        "MCP-CAP-0207 mcp_transition_governed_task"
      ],
      "targetExamples": [
        "MCP-CAP-0001 mcp_claim_governed_task_by_id",
        "MCP-CAP-0002 mcp_list_executable_tasks",
        "MCP-CAP-0003 mcp_explain_task_eligibility"
      ],
      "qualificationRule": "Pas de conversion automatique des vues documentaires en tâches; #510 candidate, pas outil runtime",
      "capabilityIds": [
        "MCP-CAP-0001",
        "MCP-CAP-0002",
        "MCP-CAP-0003",
        "MCP-CAP-0004",
        "MCP-CAP-0005",
        "MCP-CAP-0006",
        "MCP-CAP-0007",
        "MCP-CAP-0008",
        "MCP-CAP-0009",
        "MCP-CAP-0010",
        "MCP-CAP-0011",
        "MCP-CAP-0012",
        "MCP-CAP-0013",
        "MCP-CAP-0014",
        "MCP-CAP-0015",
        "MCP-CAP-0016",
        "MCP-CAP-0017",
        "MCP-CAP-0018",
        "MCP-CAP-0019",
        "MCP-CAP-0020",
        "MCP-CAP-0021",
        "MCP-CAP-0022",
        "MCP-CAP-0023",
        "MCP-CAP-0024",
        "MCP-CAP-0203",
        "MCP-CAP-0204",
        "MCP-CAP-0205",
        "MCP-CAP-0206",
        "MCP-CAP-0207",
        "MCP-CAP-0208",
        "MCP-CAP-0209",
        "MCP-CAP-0210",
        "MCP-CAP-0211",
        "MCP-CAP-0212",
        "MCP-CAP-0213",
        "MCP-CAP-0214",
        "MCP-CAP-0215",
        "MCP-CAP-0216"
      ]
    },
    {
      "lot": "SKILL",
      "families": [
        "A03"
      ],
      "scope": 16,
      "actionIds": [
        "ACT-03-B02",
        "ACT-04-P01",
        "ACT-06-D02",
        "ACT-07-T01"
      ],
      "triggerInput": "Skill installé et version, mandat, environnement",
      "expectedResult": "Skill effectivement chargé, méthode et preuve d'usage",
      "registeredExactInLot": [],
      "conditionalSupport": [],
      "targetExamples": [
        "MCP-CAP-0025 mcp_discover_skills",
        "MCP-CAP-0026 mcp_list_skills",
        "MCP-CAP-0027 mcp_get_skill"
      ],
      "qualificationRule": "Utiliser Superpowers/hôte réel; absence d'outil natif de registre de skills ne bloque pas son usage",
      "capabilityIds": [
        "MCP-CAP-0025",
        "MCP-CAP-0026",
        "MCP-CAP-0027",
        "MCP-CAP-0028",
        "MCP-CAP-0029",
        "MCP-CAP-0030",
        "MCP-CAP-0031",
        "MCP-CAP-0032",
        "MCP-CAP-0033",
        "MCP-CAP-0034",
        "MCP-CAP-0035",
        "MCP-CAP-0036",
        "MCP-CAP-0037",
        "MCP-CAP-0038",
        "MCP-CAP-0039",
        "MCP-CAP-0040"
      ]
    },
    {
      "lot": "PLUGIN",
      "families": [
        "A04"
      ],
      "scope": 17,
      "actionIds": [
        "ACT-00-Z04",
        "ACT-05-W03",
        "ACT-06-D02",
        "ACT-10-C04"
      ],
      "triggerInput": "Connecteur nécessaire, source et identité autorisées",
      "expectedResult": "Disponibilité et périmètre d'accès observés",
      "registeredExactInLot": [],
      "conditionalSupport": [],
      "targetExamples": [
        "MCP-CAP-0041 mcp_discover_plugins",
        "MCP-CAP-0042 mcp_list_plugins",
        "MCP-CAP-0043 mcp_get_plugin_manifest"
      ],
      "qualificationRule": "Découverte des connecteurs de l'hôte; aucune installation/permission implicite",
      "capabilityIds": [
        "MCP-CAP-0041",
        "MCP-CAP-0042",
        "MCP-CAP-0043",
        "MCP-CAP-0044",
        "MCP-CAP-0045",
        "MCP-CAP-0046",
        "MCP-CAP-0047",
        "MCP-CAP-0048",
        "MCP-CAP-0049",
        "MCP-CAP-0050",
        "MCP-CAP-0051",
        "MCP-CAP-0052",
        "MCP-CAP-0053",
        "MCP-CAP-0054",
        "MCP-CAP-0055",
        "MCP-CAP-0056",
        "MCP-CAP-0057"
      ]
    },
    {
      "lot": "AGENT",
      "families": [
        "A05"
      ],
      "scope": 14,
      "actionIds": [
        "ACT-06-D02",
        "ACT-06-D03",
        "ACT-06-D04"
      ],
      "triggerInput": "Sous-lot indépendant, plan, worktree et lanceur réel",
      "expectedResult": "Identité, prise en charge et résultat d'agent réel",
      "registeredExactInLot": [],
      "conditionalSupport": [
        "MCP-CAP-0195 mcp_list_governed_sessions"
      ],
      "targetExamples": [
        "MCP-CAP-0058 mcp_discover_agents",
        "MCP-CAP-0059 mcp_list_agents",
        "MCP-CAP-0060 mcp_get_agent_capabilities"
      ],
      "qualificationRule": "Session != agent; exécution directe si lanceur indisponible",
      "capabilityIds": [
        "MCP-CAP-0058",
        "MCP-CAP-0059",
        "MCP-CAP-0060",
        "MCP-CAP-0061",
        "MCP-CAP-0062",
        "MCP-CAP-0063",
        "MCP-CAP-0064",
        "MCP-CAP-0065",
        "MCP-CAP-0066",
        "MCP-CAP-0067",
        "MCP-CAP-0068",
        "MCP-CAP-0069",
        "MCP-CAP-0070",
        "MCP-CAP-0071"
      ]
    },
    {
      "lot": "WORKER",
      "families": [
        "A06",
        "B31"
      ],
      "scope": 29,
      "actionIds": [
        "ACT-06-D01",
        "ACT-06-D04",
        "ACT-08-E05"
      ],
      "triggerInput": "Worker/exécuteur existant et ressource autorisée",
      "expectedResult": "Capacité, job réel et reçu",
      "registeredExactInLot": [],
      "conditionalSupport": [
        "MCP-NATIVE-0034 github_project_v2_workflow_catalogue",
        "MCP-NATIVE-0035 github_project_v2_workflow_preflight",
        "MCP-NATIVE-0036 github_project_v2_workflow_run_readonly"
      ],
      "targetExamples": [
        "MCP-CAP-0072 mcp_list_workers",
        "MCP-CAP-0073 mcp_get_worker_status",
        "MCP-CAP-0074 mcp_get_worker_capacity"
      ],
      "qualificationRule": "Workflow GitHub Projects en lecture != worker actif; ne pas prétendre lancement autonome",
      "capabilityIds": [
        "MCP-CAP-0072",
        "MCP-CAP-0073",
        "MCP-CAP-0074",
        "MCP-CAP-0075",
        "MCP-CAP-0076",
        "MCP-CAP-0077",
        "MCP-CAP-0078",
        "MCP-CAP-0079",
        "MCP-CAP-0080",
        "MCP-CAP-0081",
        "MCP-CAP-0082",
        "MCP-CAP-0083",
        "MCP-CAP-0084",
        "MCP-CAP-0702",
        "MCP-CAP-0703",
        "MCP-CAP-0704",
        "MCP-CAP-0705",
        "MCP-CAP-0706",
        "MCP-CAP-0707",
        "MCP-CAP-0708",
        "MCP-CAP-0709",
        "MCP-CAP-0710",
        "MCP-CAP-0711",
        "MCP-CAP-0712",
        "MCP-CAP-0713",
        "MCP-CAP-0714",
        "MCP-CAP-0715",
        "MCP-CAP-0716",
        "MCP-CAP-0717"
      ]
    },
    {
      "lot": "FLOW",
      "families": [
        "A07",
        "C13"
      ],
      "scope": 22,
      "actionIds": [
        "ACT-04-P03",
        "ACT-06-D03",
        "ACT-10-C02"
      ],
      "triggerInput": "Workflow et contrat identifiés; déclencheur réel",
      "expectedResult": "Définition, run et résultats exact-SHA",
      "registeredExactInLot": [],
      "conditionalSupport": [
        "MCP-NATIVE-0030 github_get_workflow_runs"
      ],
      "targetExamples": [
        "MCP-CAP-0085 mcp_list_workflows",
        "MCP-CAP-0086 mcp_get_workflow_contract",
        "MCP-CAP-0087 mcp_plan_workflow_execution"
      ],
      "qualificationRule": "GitHub Actions et workflows existants; aucune création d'ordonnanceur",
      "capabilityIds": [
        "MCP-CAP-0085",
        "MCP-CAP-0086",
        "MCP-CAP-0087",
        "MCP-CAP-0088",
        "MCP-CAP-0089",
        "MCP-CAP-0090",
        "MCP-CAP-0091",
        "MCP-CAP-0092",
        "MCP-CAP-0093",
        "MCP-CAP-0094",
        "MCP-CAP-0095",
        "MCP-CAP-0096",
        "MCP-CAP-0949",
        "MCP-CAP-0950",
        "MCP-CAP-0951",
        "MCP-CAP-0952",
        "MCP-CAP-0953",
        "MCP-CAP-0954",
        "MCP-CAP-0955",
        "MCP-CAP-0956",
        "MCP-CAP-0957",
        "MCP-CAP-0958"
      ]
    },
    {
      "lot": "REMED",
      "families": [
        "A08",
        "B29",
        "B33"
      ],
      "scope": 36,
      "actionIds": [
        "ACT-02-Q05",
        "ACT-07-T05",
        "ACT-09-V02",
        "ACT-09-V03"
      ],
      "triggerInput": "Anomalie observée, log et reproduction",
      "expectedResult": "Cause vérifiée, correction et nouveau résultat",
      "registeredExactInLot": [],
      "conditionalSupport": [
        "MCP-NATIVE-0068 mcp_container_logs_s1",
        "MCP-NATIVE-0028 github_get_commit_checks",
        "MCP-NATIVE-0030 github_get_workflow_runs"
      ],
      "targetExamples": [
        "MCP-CAP-0097 mcp_detect_task_stagnation",
        "MCP-CAP-0098 mcp_diagnose_task_blocker",
        "MCP-CAP-0099 mcp_classify_blocker"
      ],
      "qualificationRule": "systematic-debugging et logs exacts; pas de réparation automatique non autorisée",
      "capabilityIds": [
        "MCP-CAP-0097",
        "MCP-CAP-0098",
        "MCP-CAP-0099",
        "MCP-CAP-0100",
        "MCP-CAP-0101",
        "MCP-CAP-0102",
        "MCP-CAP-0103",
        "MCP-CAP-0104",
        "MCP-CAP-0105",
        "MCP-CAP-0106",
        "MCP-CAP-0674",
        "MCP-CAP-0675",
        "MCP-CAP-0676",
        "MCP-CAP-0677",
        "MCP-CAP-0678",
        "MCP-CAP-0679",
        "MCP-CAP-0680",
        "MCP-CAP-0681",
        "MCP-CAP-0682",
        "MCP-CAP-0683",
        "MCP-CAP-0684",
        "MCP-CAP-0685",
        "MCP-CAP-0686",
        "MCP-CAP-0687",
        "MCP-CAP-0736",
        "MCP-CAP-0737",
        "MCP-CAP-0738",
        "MCP-CAP-0739",
        "MCP-CAP-0740",
        "MCP-CAP-0741",
        "MCP-CAP-0742",
        "MCP-CAP-0743",
        "MCP-CAP-0744",
        "MCP-CAP-0745",
        "MCP-CAP-0746",
        "MCP-CAP-0747"
      ]
    },
    {
      "lot": "GOV",
      "families": [
        "A09",
        "B02"
      ],
      "scope": 26,
      "actionIds": [
        "ACT-00-Z04",
        "ACT-02-Q05",
        "ACT-05-W03",
        "ACT-08-E03",
        "ACT-10-C01"
      ],
      "triggerInput": "Cible, identité, contexte et politique",
      "expectedResult": "Autorité applicable, refus/conditions, preuve d'admissibilité",
      "registeredExactInLot": [
        "MCP-CAP-0117 mcp_get_tool_schema"
      ],
      "conditionalSupport": [
        "MCP-NATIVE-0074 mcp_get_governed_context",
        "MCP-NATIVE-0022 get_write_tools_context",
        "MCP-CAP-0587 github_get_rulesets",
        "MCP-CAP-0588 github_get_required_checks"
      ],
      "targetExamples": [
        "MCP-CAP-0107 mcp_get_effective_capabilities",
        "MCP-CAP-0108 mcp_get_effective_permissions",
        "MCP-CAP-0109 mcp_explain_operation_admission"
      ],
      "qualificationRule": "Contrat et surface ne valent pas droit; toutes mutations gardent gates existantes",
      "capabilityIds": [
        "MCP-CAP-0107",
        "MCP-CAP-0108",
        "MCP-CAP-0109",
        "MCP-CAP-0110",
        "MCP-CAP-0111",
        "MCP-CAP-0112",
        "MCP-CAP-0113",
        "MCP-CAP-0114",
        "MCP-CAP-0115",
        "MCP-CAP-0116",
        "MCP-CAP-0117",
        "MCP-CAP-0118",
        "MCP-CAP-0175",
        "MCP-CAP-0176",
        "MCP-CAP-0177",
        "MCP-CAP-0178",
        "MCP-CAP-0179",
        "MCP-CAP-0180",
        "MCP-CAP-0181",
        "MCP-CAP-0182",
        "MCP-CAP-0183",
        "MCP-CAP-0184",
        "MCP-CAP-0185",
        "MCP-CAP-0186",
        "MCP-CAP-0187",
        "MCP-CAP-0188"
      ]
    },
    {
      "lot": "DEV",
      "families": [
        "A10",
        "B22"
      ],
      "scope": 36,
      "actionIds": [
        "ACT-00-Z03",
        "ACT-03-B01",
        "ACT-04-P02",
        "ACT-05-W02",
        "ACT-07-T02",
        "ACT-08-E02",
        "ACT-08-E05"
      ],
      "triggerInput": "Repo, SHA, conception, workspace et tests",
      "expectedResult": "Code, graphes, diff, tests, build et preuves",
      "registeredExactInLot": [],
      "conditionalSupport": [
        "MCP-NATIVE-0061 list_mcp_code_files_s1",
        "MCP-NATIVE-0099 read_mcp_code_file_s1",
        "MCP-NATIVE-0120 search_mcp_code_s1"
      ],
      "targetExamples": [
        "MCP-CAP-0119 mcp_analyze_repository",
        "MCP-CAP-0120 mcp_create_isolated_workspace",
        "MCP-CAP-0121 mcp_prepare_development_plan"
      ],
      "qualificationRule": "Lecture S1 si aligné; programmation/test candidat en worktree/hôte isolé; outils S1 non substituts",
      "capabilityIds": [
        "MCP-CAP-0119",
        "MCP-CAP-0120",
        "MCP-CAP-0121",
        "MCP-CAP-0122",
        "MCP-CAP-0123",
        "MCP-CAP-0124",
        "MCP-CAP-0125",
        "MCP-CAP-0126",
        "MCP-CAP-0127",
        "MCP-CAP-0128",
        "MCP-CAP-0129",
        "MCP-CAP-0130",
        "MCP-CAP-0539",
        "MCP-CAP-0540",
        "MCP-CAP-0541",
        "MCP-CAP-0542",
        "MCP-CAP-0543",
        "MCP-CAP-0544",
        "MCP-CAP-0545",
        "MCP-CAP-0546",
        "MCP-CAP-0547",
        "MCP-CAP-0548",
        "MCP-CAP-0549",
        "MCP-CAP-0550",
        "MCP-CAP-0551",
        "MCP-CAP-0552",
        "MCP-CAP-0553",
        "MCP-CAP-0554",
        "MCP-CAP-0555",
        "MCP-CAP-0556",
        "MCP-CAP-0557",
        "MCP-CAP-0558",
        "MCP-CAP-0559",
        "MCP-CAP-0560",
        "MCP-CAP-0561",
        "MCP-CAP-0562"
      ]
    },
    {
      "lot": "OBS",
      "families": [
        "A11",
        "B28"
      ],
      "scope": 26,
      "actionIds": [
        "ACT-00-Z01",
        "ACT-09-V03",
        "ACT-10-C03",
        "ACT-10-C05"
      ],
      "triggerInput": "Révision et cible observée, critères de santé",
      "expectedResult": "Logs, santé et métriques/attestations disponibles",
      "registeredExactInLot": [],
      "conditionalSupport": [
        "MCP-CAP-0719 mcp_get_live_state",
        "MCP-NATIVE-0085 mcp_runtime_image_attestation_s1",
        "MCP-NATIVE-0068 mcp_container_logs_s1",
        "MCP-NATIVE-0018 docker_status_s1"
      ],
      "targetExamples": [
        "MCP-CAP-0131 mcp_get_orchestration_status",
        "MCP-CAP-0132 mcp_get_project_execution_status",
        "MCP-CAP-0133 mcp_get_active_executions"
      ],
      "qualificationRule": "Distinguer santé globale, preuve fonctionnelle et invocation individuelle",
      "capabilityIds": [
        "MCP-CAP-0131",
        "MCP-CAP-0132",
        "MCP-CAP-0133",
        "MCP-CAP-0134",
        "MCP-CAP-0135",
        "MCP-CAP-0136",
        "MCP-CAP-0137",
        "MCP-CAP-0138",
        "MCP-CAP-0139",
        "MCP-CAP-0140",
        "MCP-CAP-0141",
        "MCP-CAP-0142",
        "MCP-CAP-0660",
        "MCP-CAP-0661",
        "MCP-CAP-0662",
        "MCP-CAP-0663",
        "MCP-CAP-0664",
        "MCP-CAP-0665",
        "MCP-CAP-0666",
        "MCP-CAP-0667",
        "MCP-CAP-0668",
        "MCP-CAP-0669",
        "MCP-CAP-0670",
        "MCP-CAP-0671",
        "MCP-CAP-0672",
        "MCP-CAP-0673"
      ]
    },
    {
      "lot": "CONT",
      "families": [
        "A12",
        "B32"
      ],
      "scope": 28,
      "actionIds": [
        "ACT-00-Z06",
        "ACT-01-I06",
        "ACT-02-Q06",
        "ACT-09-V05",
        "ACT-10-C06"
      ],
      "triggerInput": "Continuité, action et preuves exactes",
      "expectedResult": "Checkpoint, référence et relecture",
      "registeredExactInLot": [
        "MCP-CAP-0718 mcp_rejoin_continuity",
        "MCP-CAP-0719 mcp_get_live_state",
        "MCP-CAP-0720 mcp_reconcile_live_state",
        "MCP-CAP-0721 mcp_get_current_state_inventory",
        "MCP-CAP-0722 mcp_create_governed_checkpoint"
      ],
      "conditionalSupport": [
        "MCP-CAP-0718 mcp_rejoin_continuity",
        "MCP-CAP-0722 mcp_create_governed_checkpoint",
        "MCP-CAP-0721 mcp_get_current_state_inventory"
      ],
      "targetExamples": [
        "MCP-CAP-0143 mcp_resolve_project_knowledge",
        "MCP-CAP-0144 mcp_get_project_instruction_refs",
        "MCP-CAP-0145 mcp_get_project_skill_requirements"
      ],
      "qualificationRule": "GitHub externe déjà utilisé; checkpoint natif seulement session et version admissibles",
      "capabilityIds": [
        "MCP-CAP-0143",
        "MCP-CAP-0144",
        "MCP-CAP-0145",
        "MCP-CAP-0146",
        "MCP-CAP-0147",
        "MCP-CAP-0148",
        "MCP-CAP-0149",
        "MCP-CAP-0150",
        "MCP-CAP-0151",
        "MCP-CAP-0152",
        "MCP-CAP-0718",
        "MCP-CAP-0719",
        "MCP-CAP-0720",
        "MCP-CAP-0721",
        "MCP-CAP-0722",
        "MCP-CAP-0723",
        "MCP-CAP-0724",
        "MCP-CAP-0725",
        "MCP-CAP-0726",
        "MCP-CAP-0727",
        "MCP-CAP-0728",
        "MCP-CAP-0729",
        "MCP-CAP-0730",
        "MCP-CAP-0731",
        "MCP-CAP-0732",
        "MCP-CAP-0733",
        "MCP-CAP-0734",
        "MCP-CAP-0735"
      ]
    },
    {
      "lot": "CAT",
      "families": [
        "A13",
        "B01"
      ],
      "scope": 22,
      "actionIds": [
        "ACT-00-Z02",
        "ACT-01-I03",
        "ACT-02-Q03",
        "ACT-09-V03",
        "ACT-10-C03"
      ],
      "triggerInput": "Nom, pagination, digest et révision attendus",
      "expectedResult": "Catalogue, contrat, versions, diagnostics et preuves",
      "registeredExactInLot": [
        "MCP-CAP-0153 mcp_discover_capabilities",
        "MCP-CAP-0154 mcp_search_capabilities",
        "MCP-CAP-0155 mcp_get_capability_contract",
        "MCP-CAP-0163 mcp_get_capability_version",
        "MCP-CAP-0164 mcp_validate_capability_contract",
        "MCP-CAP-0165 mcp_get_capability_catalogue",
        "MCP-CAP-0167 mcp_validate_tool_schema",
        "MCP-CAP-0171 mcp_get_capability_coverage",
        "MCP-CAP-0172 mcp_diagnose_missing_capability",
        "MCP-CAP-0174 mcp_verify_capability_release"
      ],
      "conditionalSupport": [
        "MCP-CAP-0165 mcp_get_capability_catalogue",
        "MCP-CAP-0154 mcp_search_capabilities",
        "MCP-CAP-0155 mcp_get_capability_contract",
        "MCP-CAP-0167 mcp_validate_tool_schema",
        "MCP-CAP-0174 mcp_verify_capability_release"
      ],
      "targetExamples": [
        "MCP-CAP-0156 mcp_resolve_capabilities_for_task",
        "MCP-CAP-0157 mcp_get_capability_dependencies",
        "MCP-CAP-0158 mcp_check_capability_readiness"
      ],
      "qualificationRule": "Pas de preuve de couverture métier, autorisation ou invocation par simple comparaison",
      "capabilityIds": [
        "MCP-CAP-0153",
        "MCP-CAP-0154",
        "MCP-CAP-0155",
        "MCP-CAP-0156",
        "MCP-CAP-0157",
        "MCP-CAP-0158",
        "MCP-CAP-0159",
        "MCP-CAP-0160",
        "MCP-CAP-0161",
        "MCP-CAP-0162",
        "MCP-CAP-0163",
        "MCP-CAP-0164",
        "MCP-CAP-0165",
        "MCP-CAP-0166",
        "MCP-CAP-0167",
        "MCP-CAP-0168",
        "MCP-CAP-0169",
        "MCP-CAP-0170",
        "MCP-CAP-0171",
        "MCP-CAP-0172",
        "MCP-CAP-0173",
        "MCP-CAP-0174"
      ]
    },
    {
      "lot": "SESSION",
      "families": [
        "B03"
      ],
      "scope": 14,
      "actionIds": [
        "ACT-05-W03",
        "ACT-06-D04",
        "ACT-10-C04",
        "ACT-10-C06"
      ],
      "triggerInput": "Identité transport, scope/session/révisions et autorité",
      "expectedResult": "Session, lock ou attestation réellement admissible",
      "registeredExactInLot": [
        "MCP-CAP-0189 mcp_open_governed_session",
        "MCP-CAP-0190 mcp_resume_governed_session",
        "MCP-CAP-0191 mcp_governed_session_heartbeat",
        "MCP-CAP-0192 mcp_pause_governed_session",
        "MCP-CAP-0193 mcp_close_governed_session",
        "MCP-CAP-0194 mcp_get_governed_session",
        "MCP-CAP-0195 mcp_list_governed_sessions",
        "MCP-CAP-0196 mcp_acquire_governed_lock",
        "MCP-CAP-0197 mcp_release_governed_lock"
      ],
      "conditionalSupport": [
        "MCP-CAP-0194 mcp_get_governed_session",
        "MCP-CAP-0195 mcp_list_governed_sessions",
        "MCP-CAP-0189 mcp_open_governed_session",
        "MCP-CAP-0190 mcp_resume_governed_session",
        "MCP-CAP-0196 mcp_acquire_governed_lock",
        "MCP-CAP-0197 mcp_release_governed_lock"
      ],
      "targetExamples": [
        "MCP-CAP-0198 mcp_renew_governed_lease",
        "MCP-CAP-0199 mcp_verify_fencing_token",
        "MCP-CAP-0200 mcp_reconcile_expired_claims"
      ],
      "qualificationRule": "Aucune session/lock artificielle pour parcours externe; respecter scope et expiration",
      "capabilityIds": [
        "MCP-CAP-0189",
        "MCP-CAP-0190",
        "MCP-CAP-0191",
        "MCP-CAP-0192",
        "MCP-CAP-0193",
        "MCP-CAP-0194",
        "MCP-CAP-0195",
        "MCP-CAP-0196",
        "MCP-CAP-0197",
        "MCP-CAP-0198",
        "MCP-CAP-0199",
        "MCP-CAP-0200",
        "MCP-CAP-0201",
        "MCP-CAP-0202"
      ]
    },
    {
      "lot": "INFRA",
      "families": [
        "B05"
      ],
      "scope": 15,
      "actionIds": [
        "ACT-00-Z01",
        "ACT-00-Z03",
        "ACT-02-Q05",
        "ACT-03-B01",
        "ACT-10-C03"
      ],
      "triggerInput": "Serveur/projet et ressources autorisés",
      "expectedResult": "Inventaire, cibles, capacités et dépendances observées",
      "registeredExactInLot": [],
      "conditionalSupport": [
        "MCP-NATIVE-0021 get_project_context",
        "MCP-NATIVE-0007 check_disk_s1",
        "MCP-NATIVE-0008 check_disk_s2",
        "MCP-NATIVE-0057 list_domains_s1",
        "MCP-NATIVE-0058 list_domains_s2"
      ],
      "targetExamples": [
        "MCP-CAP-0217 infra_list_servers",
        "MCP-CAP-0218 infra_get_server_identity",
        "MCP-CAP-0219 infra_get_server_inventory"
      ],
      "qualificationRule": "Pas de prétention inventaire universel complet; compléter par sources et diagnostics bornés",
      "capabilityIds": [
        "MCP-CAP-0217",
        "MCP-CAP-0218",
        "MCP-CAP-0219",
        "MCP-CAP-0220",
        "MCP-CAP-0221",
        "MCP-CAP-0222",
        "MCP-CAP-0223",
        "MCP-CAP-0224",
        "MCP-CAP-0225",
        "MCP-CAP-0226",
        "MCP-CAP-0227",
        "MCP-CAP-0228",
        "MCP-CAP-0229",
        "MCP-CAP-0230",
        "MCP-CAP-0231"
      ]
    },
    {
      "lot": "EXEC",
      "families": [
        "B06"
      ],
      "scope": 16,
      "actionIds": [
        "ACT-03-B03",
        "ACT-07-T01",
        "ACT-08-E03",
        "ACT-10-C05"
      ],
      "triggerInput": "Contrat opération, arguments bornés, cible et droits",
      "expectedResult": "Préflight, résultat/refus et reçu d'effet",
      "registeredExactInLot": [],
      "conditionalSupport": [
        "MCP-NATIVE-0022 get_write_tools_context",
        "MCP-NATIVE-0020 exec_repo_script_s2"
      ],
      "targetExamples": [
        "MCP-CAP-0232 system_get_operation_catalogue",
        "MCP-CAP-0233 system_get_operation_schema",
        "MCP-CAP-0234 system_prepare_operation"
      ],
      "qualificationRule": "exec_repo_script_s2 limité aux scripts/dépôts autorisés; pas de shell générique ni exécution pour écrire MCP",
      "capabilityIds": [
        "MCP-CAP-0232",
        "MCP-CAP-0233",
        "MCP-CAP-0234",
        "MCP-CAP-0235",
        "MCP-CAP-0236",
        "MCP-CAP-0237",
        "MCP-CAP-0238",
        "MCP-CAP-0239",
        "MCP-CAP-0240",
        "MCP-CAP-0241",
        "MCP-CAP-0242",
        "MCP-CAP-0243",
        "MCP-CAP-0244",
        "MCP-CAP-0245",
        "MCP-CAP-0246",
        "MCP-CAP-0247"
      ]
    },
    {
      "lot": "SCRIPT",
      "families": [
        "B07"
      ],
      "scope": 19,
      "actionIds": [
        "ACT-00-Z03",
        "ACT-03-B01",
        "ACT-04-P02",
        "ACT-08-E03",
        "ACT-10-C05"
      ],
      "triggerInput": "Script/révision/empreinte, arguments et autorisation",
      "expectedResult": "Source versionnée, validation et résultat borné",
      "registeredExactInLot": [],
      "conditionalSupport": [
        "MCP-NATIVE-0077 mcp_infrastructure_lifecycle",
        "MCP-NATIVE-0020 exec_repo_script_s2"
      ],
      "targetExamples": [
        "MCP-CAP-0248 script_list_catalogue",
        "MCP-CAP-0249 script_get_metadata",
        "MCP-CAP-0250 script_get_revision"
      ],
      "qualificationRule": "AILM plan lecture seule; exécution S2 seulement scripts autorisés; pas de validation universelle déduite",
      "capabilityIds": [
        "MCP-CAP-0248",
        "MCP-CAP-0249",
        "MCP-CAP-0250",
        "MCP-CAP-0251",
        "MCP-CAP-0252",
        "MCP-CAP-0253",
        "MCP-CAP-0254",
        "MCP-CAP-0255",
        "MCP-CAP-0256",
        "MCP-CAP-0257",
        "MCP-CAP-0258",
        "MCP-CAP-0259",
        "MCP-CAP-0260",
        "MCP-CAP-0261",
        "MCP-CAP-0262",
        "MCP-CAP-0263",
        "MCP-CAP-0264",
        "MCP-CAP-0265",
        "MCP-CAP-0266"
      ]
    },
    {
      "lot": "LINUX",
      "families": [
        "B08"
      ],
      "scope": 18,
      "actionIds": [
        "ACT-00-Z03",
        "ACT-02-Q05",
        "ACT-03-B03",
        "ACT-10-C05"
      ],
      "triggerInput": "Serveur/ressource, état et périmètre",
      "expectedResult": "État système et preuve de contrôle, opération si autorisée",
      "registeredExactInLot": [],
      "conditionalSupport": [
        "MCP-NATIVE-0007 check_disk_s1",
        "MCP-NATIVE-0008 check_disk_s2"
      ],
      "targetExamples": [
        "MCP-CAP-0267 linux_get_system_information",
        "MCP-CAP-0268 linux_get_uptime",
        "MCP-CAP-0269 linux_get_cpu_usage"
      ],
      "qualificationRule": "Diagnostics disque seulement; pas d'accès système général par inférence",
      "capabilityIds": [
        "MCP-CAP-0267",
        "MCP-CAP-0268",
        "MCP-CAP-0269",
        "MCP-CAP-0270",
        "MCP-CAP-0271",
        "MCP-CAP-0272",
        "MCP-CAP-0273",
        "MCP-CAP-0274",
        "MCP-CAP-0275",
        "MCP-CAP-0276",
        "MCP-CAP-0277",
        "MCP-CAP-0278",
        "MCP-CAP-0279",
        "MCP-CAP-0280",
        "MCP-CAP-0281",
        "MCP-CAP-0282",
        "MCP-CAP-0283",
        "MCP-CAP-0284"
      ]
    },
    {
      "lot": "FILE",
      "families": [
        "B09",
        "C02"
      ],
      "scope": 36,
      "actionIds": [
        "ACT-00-Z03",
        "ACT-03-B01",
        "ACT-04-P02",
        "ACT-08-E02",
        "ACT-10-C05"
      ],
      "triggerInput": "Chemin autorisé, SHA/contenu et effet attendu",
      "expectedResult": "Inventaire/contenu/diff et reçu d'écriture si autorisée",
      "registeredExactInLot": [],
      "conditionalSupport": [
        "MCP-NATIVE-0061 list_mcp_code_files_s1",
        "MCP-NATIVE-0099 read_mcp_code_file_s1",
        "MCP-NATIVE-0120 search_mcp_code_s1",
        "MCP-NATIVE-0051 legacy_vhost_read_file_s1",
        "MCP-NATIVE-0053 legacy_vhost_write_file_s1"
      ],
      "targetExamples": [
        "MCP-CAP-0285 filesystem_list_directory",
        "MCP-CAP-0286 filesystem_get_metadata",
        "MCP-CAP-0287 filesystem_read_file"
      ],
      "qualificationRule": "Outils legacy limités à leurs vhosts; code MCP via branche GitHub-first, pas patch direct S1",
      "capabilityIds": [
        "MCP-CAP-0285",
        "MCP-CAP-0286",
        "MCP-CAP-0287",
        "MCP-CAP-0288",
        "MCP-CAP-0289",
        "MCP-CAP-0290",
        "MCP-CAP-0291",
        "MCP-CAP-0292",
        "MCP-CAP-0293",
        "MCP-CAP-0294",
        "MCP-CAP-0295",
        "MCP-CAP-0296",
        "MCP-CAP-0297",
        "MCP-CAP-0298",
        "MCP-CAP-0299",
        "MCP-CAP-0300",
        "MCP-CAP-0301",
        "MCP-CAP-0302",
        "MCP-CAP-0785",
        "MCP-CAP-0786",
        "MCP-CAP-0787",
        "MCP-CAP-0788",
        "MCP-CAP-0789",
        "MCP-CAP-0790",
        "MCP-CAP-0791",
        "MCP-CAP-0792",
        "MCP-CAP-0793",
        "MCP-CAP-0794",
        "MCP-CAP-0795",
        "MCP-CAP-0796",
        "MCP-CAP-0797",
        "MCP-CAP-0798",
        "MCP-CAP-0799",
        "MCP-CAP-0800",
        "MCP-CAP-0801",
        "MCP-CAP-0802"
      ]
    },
    {
      "lot": "SVC",
      "families": [
        "B10",
        "C07"
      ],
      "scope": 35,
      "actionIds": [
        "ACT-00-Z03",
        "ACT-02-Q05",
        "ACT-03-B03",
        "ACT-10-C05"
      ],
      "triggerInput": "Service/timer identifié, cible et autorité",
      "expectedResult": "Statut, dépendances, plan et preuve d'action",
      "registeredExactInLot": [],
      "conditionalSupport": [],
      "targetExamples": [
        "MCP-CAP-0303 service_list",
        "MCP-CAP-0304 service_get_status",
        "MCP-CAP-0305 service_get_dependencies"
      ],
      "qualificationRule": "Pas d'outil systemd universel établi; diagnostic autorisé/CI et compléter capacité manquante si delta",
      "capabilityIds": [
        "MCP-CAP-0303",
        "MCP-CAP-0304",
        "MCP-CAP-0305",
        "MCP-CAP-0306",
        "MCP-CAP-0307",
        "MCP-CAP-0308",
        "MCP-CAP-0309",
        "MCP-CAP-0310",
        "MCP-CAP-0311",
        "MCP-CAP-0312",
        "MCP-CAP-0313",
        "MCP-CAP-0314",
        "MCP-CAP-0315",
        "MCP-CAP-0316",
        "MCP-CAP-0317",
        "MCP-CAP-0318",
        "MCP-CAP-0319",
        "MCP-CAP-0320",
        "MCP-CAP-0321",
        "MCP-CAP-0322",
        "MCP-CAP-0865",
        "MCP-CAP-0866",
        "MCP-CAP-0867",
        "MCP-CAP-0868",
        "MCP-CAP-0869",
        "MCP-CAP-0870",
        "MCP-CAP-0871",
        "MCP-CAP-0872",
        "MCP-CAP-0873",
        "MCP-CAP-0874",
        "MCP-CAP-0875",
        "MCP-CAP-0876",
        "MCP-CAP-0877",
        "MCP-CAP-0878",
        "MCP-CAP-0879"
      ]
    },
    {
      "lot": "DOCKER",
      "families": [
        "B11",
        "C08"
      ],
      "scope": 41,
      "actionIds": [
        "ACT-00-Z03",
        "ACT-05-W04",
        "ACT-08-E05",
        "ACT-10-C03"
      ],
      "triggerInput": "Conteneur/projet/image et révision",
      "expectedResult": "État conteneur, build candidat et attestation runtime",
      "registeredExactInLot": [],
      "conditionalSupport": [
        "MCP-NATIVE-0018 docker_status_s1",
        "MCP-NATIVE-0019 docker_status_s2",
        "MCP-NATIVE-0085 mcp_runtime_image_attestation_s1",
        "MCP-NATIVE-0068 mcp_container_logs_s1"
      ],
      "targetExamples": [
        "MCP-CAP-0323 docker_list_containers",
        "MCP-CAP-0324 docker_inspect_container",
        "MCP-CAP-0325 docker_get_container_health"
      ],
      "qualificationRule": "Ne pas utiliser runtime production comme workspace; build/cleanup autorisés seulement",
      "capabilityIds": [
        "MCP-CAP-0323",
        "MCP-CAP-0324",
        "MCP-CAP-0325",
        "MCP-CAP-0326",
        "MCP-CAP-0327",
        "MCP-CAP-0328",
        "MCP-CAP-0329",
        "MCP-CAP-0330",
        "MCP-CAP-0331",
        "MCP-CAP-0332",
        "MCP-CAP-0333",
        "MCP-CAP-0334",
        "MCP-CAP-0335",
        "MCP-CAP-0336",
        "MCP-CAP-0337",
        "MCP-CAP-0338",
        "MCP-CAP-0339",
        "MCP-CAP-0340",
        "MCP-CAP-0341",
        "MCP-CAP-0342",
        "MCP-CAP-0343",
        "MCP-CAP-0344",
        "MCP-CAP-0345",
        "MCP-CAP-0346",
        "MCP-CAP-0347",
        "MCP-CAP-0880",
        "MCP-CAP-0881",
        "MCP-CAP-0882",
        "MCP-CAP-0883",
        "MCP-CAP-0884",
        "MCP-CAP-0885",
        "MCP-CAP-0886",
        "MCP-CAP-0887",
        "MCP-CAP-0888",
        "MCP-CAP-0889",
        "MCP-CAP-0890",
        "MCP-CAP-0891",
        "MCP-CAP-0892",
        "MCP-CAP-0893",
        "MCP-CAP-0894",
        "MCP-CAP-0895"
      ]
    },
    {
      "lot": "PM2",
      "families": [
        "B12"
      ],
      "scope": 10,
      "actionIds": [
        "ACT-00-Z03",
        "ACT-02-Q05",
        "ACT-10-C03"
      ],
      "triggerInput": "Serveur et application concernée",
      "expectedResult": "Processus observés et statut",
      "registeredExactInLot": [],
      "conditionalSupport": [
        "MCP-NATIVE-0097 pm2_status_s1",
        "MCP-NATIVE-0098 pm2_status_s2"
      ],
      "targetExamples": [
        "MCP-CAP-0348 process_manager_list",
        "MCP-CAP-0349 process_manager_list_apps",
        "MCP-CAP-0350 process_manager_get_status"
      ],
      "qualificationRule": "Liste PM2 n'atteste pas test métier; aucune mutation PM2 universelle déduite",
      "capabilityIds": [
        "MCP-CAP-0348",
        "MCP-CAP-0349",
        "MCP-CAP-0350",
        "MCP-CAP-0351",
        "MCP-CAP-0352",
        "MCP-CAP-0353",
        "MCP-CAP-0354",
        "MCP-CAP-0355",
        "MCP-CAP-0356",
        "MCP-CAP-0357"
      ]
    },
    {
      "lot": "PLESK",
      "families": [
        "B13",
        "C03"
      ],
      "scope": 49,
      "actionIds": [
        "ACT-00-Z03",
        "ACT-03-B03",
        "ACT-08-E03",
        "ACT-10-C05"
      ],
      "triggerInput": "Serveur, subscription, domaine et cible autorisée",
      "expectedResult": "Inventaire/preview et résultat de provisioning admissible",
      "registeredExactInLot": [],
      "conditionalSupport": [
        "MCP-NATIVE-0057 list_domains_s1",
        "MCP-NATIVE-0058 list_domains_s2",
        "MCP-NATIVE-0096 plesk_subdomain_preview_s1s2"
      ],
      "targetExamples": [
        "MCP-CAP-0358 plesk_get_server_information",
        "MCP-CAP-0359 plesk_list_subscriptions",
        "MCP-CAP-0360 plesk_list_domains"
      ],
      "qualificationRule": "Preview sans écriture; workflow Plesk/E3 réel obligatoire pour effet",
      "capabilityIds": [
        "MCP-CAP-0358",
        "MCP-CAP-0359",
        "MCP-CAP-0360",
        "MCP-CAP-0361",
        "MCP-CAP-0362",
        "MCP-CAP-0363",
        "MCP-CAP-0364",
        "MCP-CAP-0365",
        "MCP-CAP-0366",
        "MCP-CAP-0367",
        "MCP-CAP-0368",
        "MCP-CAP-0369",
        "MCP-CAP-0370",
        "MCP-CAP-0371",
        "MCP-CAP-0372",
        "MCP-CAP-0373",
        "MCP-CAP-0374",
        "MCP-CAP-0375",
        "MCP-CAP-0376",
        "MCP-CAP-0377",
        "MCP-CAP-0378",
        "MCP-CAP-0379",
        "MCP-CAP-0380",
        "MCP-CAP-0381",
        "MCP-CAP-0803",
        "MCP-CAP-0804",
        "MCP-CAP-0805",
        "MCP-CAP-0806",
        "MCP-CAP-0807",
        "MCP-CAP-0808",
        "MCP-CAP-0809",
        "MCP-CAP-0810",
        "MCP-CAP-0811",
        "MCP-CAP-0812",
        "MCP-CAP-0813",
        "MCP-CAP-0814",
        "MCP-CAP-0815",
        "MCP-CAP-0816",
        "MCP-CAP-0817",
        "MCP-CAP-0818",
        "MCP-CAP-0819",
        "MCP-CAP-0820",
        "MCP-CAP-0821",
        "MCP-CAP-0822",
        "MCP-CAP-0823",
        "MCP-CAP-0824",
        "MCP-CAP-0825",
        "MCP-CAP-0826",
        "MCP-CAP-0827"
      ]
    },
    {
      "lot": "WEB",
      "families": [
        "B14",
        "C05"
      ],
      "scope": 22,
      "actionIds": [
        "ACT-00-Z03",
        "ACT-07-T01",
        "ACT-10-C04",
        "ACT-10-C05"
      ],
      "triggerInput": "Domaine/URL et certificat/service attendu",
      "expectedResult": "Contrôle HTTPS, réponse et test applicatif",
      "registeredExactInLot": [],
      "conditionalSupport": [
        "MCP-NATIVE-0014 curl_domain"
      ],
      "targetExamples": [
        "MCP-CAP-0382 webserver_list_instances",
        "MCP-CAP-0383 webserver_get_vhost_configuration",
        "MCP-CAP-0384 webserver_get_proxy_routes"
      ],
      "qualificationRule": "curl -I != validation complète TLS ou test fonctionnel; client autorisé",
      "capabilityIds": [
        "MCP-CAP-0382",
        "MCP-CAP-0383",
        "MCP-CAP-0384",
        "MCP-CAP-0385",
        "MCP-CAP-0386",
        "MCP-CAP-0387",
        "MCP-CAP-0388",
        "MCP-CAP-0389",
        "MCP-CAP-0390",
        "MCP-CAP-0391",
        "MCP-CAP-0392",
        "MCP-CAP-0393",
        "MCP-CAP-0394",
        "MCP-CAP-0395",
        "MCP-CAP-0396",
        "MCP-CAP-0836",
        "MCP-CAP-0837",
        "MCP-CAP-0838",
        "MCP-CAP-0839",
        "MCP-CAP-0840",
        "MCP-CAP-0841",
        "MCP-CAP-0842"
      ]
    },
    {
      "lot": "NET",
      "families": [
        "B15",
        "C04",
        "C11"
      ],
      "scope": 38,
      "actionIds": [
        "ACT-00-Z03",
        "ACT-03-B03",
        "ACT-10-C05"
      ],
      "triggerInput": "Interface/route/DNS/port et cible autorisée",
      "expectedResult": "Diagnostic réseau et effet gouverné si nécessaire",
      "registeredExactInLot": [],
      "conditionalSupport": [],
      "targetExamples": [
        "MCP-CAP-0397 network_get_interfaces",
        "MCP-CAP-0398 network_get_routes",
        "MCP-CAP-0399 network_get_listening_ports"
      ],
      "qualificationRule": "Pas d'outil universel attesté; inspections autorisées, pas de règle firewall/DNS arbitraire",
      "capabilityIds": [
        "MCP-CAP-0397",
        "MCP-CAP-0398",
        "MCP-CAP-0399",
        "MCP-CAP-0400",
        "MCP-CAP-0401",
        "MCP-CAP-0402",
        "MCP-CAP-0403",
        "MCP-CAP-0404",
        "MCP-CAP-0405",
        "MCP-CAP-0406",
        "MCP-CAP-0407",
        "MCP-CAP-0408",
        "MCP-CAP-0409",
        "MCP-CAP-0410",
        "MCP-CAP-0411",
        "MCP-CAP-0412",
        "MCP-CAP-0413",
        "MCP-CAP-0414",
        "MCP-CAP-0828",
        "MCP-CAP-0829",
        "MCP-CAP-0830",
        "MCP-CAP-0831",
        "MCP-CAP-0832",
        "MCP-CAP-0833",
        "MCP-CAP-0834",
        "MCP-CAP-0835",
        "MCP-CAP-0923",
        "MCP-CAP-0924",
        "MCP-CAP-0925",
        "MCP-CAP-0926",
        "MCP-CAP-0927",
        "MCP-CAP-0928",
        "MCP-CAP-0929",
        "MCP-CAP-0930",
        "MCP-CAP-0931",
        "MCP-CAP-0932",
        "MCP-CAP-0933",
        "MCP-CAP-0934"
      ]
    },
    {
      "lot": "DB",
      "families": [
        "B16",
        "C06"
      ],
      "scope": 49,
      "actionIds": [
        "ACT-00-Z03",
        "ACT-03-B03",
        "ACT-07-T01",
        "ACT-08-E03",
        "ACT-10-C05"
      ],
      "triggerInput": "Instance/schema cible, rôle et contrat",
      "expectedResult": "Schéma/lecture autorisée, migration candidate et preuve contrôlée",
      "registeredExactInLot": [],
      "conditionalSupport": [
        "MCP-NATIVE-0104 run_sql_readonly_s2",
        "MCP-NATIVE-0006 brvm_run_sql_readonly_s2"
      ],
      "targetExamples": [
        "MCP-CAP-0415 database_list_instances",
        "MCP-CAP-0416 database_get_engine_information",
        "MCP-CAP-0417 database_list_databases"
      ],
      "qualificationRule": "SELECT borné aux bases configurées; aucune création, grant ou migration déduite",
      "capabilityIds": [
        "MCP-CAP-0415",
        "MCP-CAP-0416",
        "MCP-CAP-0417",
        "MCP-CAP-0418",
        "MCP-CAP-0419",
        "MCP-CAP-0420",
        "MCP-CAP-0421",
        "MCP-CAP-0422",
        "MCP-CAP-0423",
        "MCP-CAP-0424",
        "MCP-CAP-0425",
        "MCP-CAP-0426",
        "MCP-CAP-0427",
        "MCP-CAP-0428",
        "MCP-CAP-0429",
        "MCP-CAP-0430",
        "MCP-CAP-0431",
        "MCP-CAP-0432",
        "MCP-CAP-0433",
        "MCP-CAP-0434",
        "MCP-CAP-0435",
        "MCP-CAP-0436",
        "MCP-CAP-0437",
        "MCP-CAP-0438",
        "MCP-CAP-0439",
        "MCP-CAP-0440",
        "MCP-CAP-0441",
        "MCP-CAP-0843",
        "MCP-CAP-0844",
        "MCP-CAP-0845",
        "MCP-CAP-0846",
        "MCP-CAP-0847",
        "MCP-CAP-0848",
        "MCP-CAP-0849",
        "MCP-CAP-0850",
        "MCP-CAP-0851",
        "MCP-CAP-0852",
        "MCP-CAP-0853",
        "MCP-CAP-0854",
        "MCP-CAP-0855",
        "MCP-CAP-0856",
        "MCP-CAP-0857",
        "MCP-CAP-0858",
        "MCP-CAP-0859",
        "MCP-CAP-0860",
        "MCP-CAP-0861",
        "MCP-CAP-0862",
        "MCP-CAP-0863",
        "MCP-CAP-0864"
      ]
    },
    {
      "lot": "STORAGE",
      "families": [
        "B17"
      ],
      "scope": 15,
      "actionIds": [
        "ACT-00-Z01",
        "ACT-02-Q05",
        "ACT-05-W04",
        "ACT-10-C03"
      ],
      "triggerInput": "Volume/serveur autorisé, seuils et protection",
      "expectedResult": "Capacité et état observés, prérequis stockage",
      "registeredExactInLot": [],
      "conditionalSupport": [
        "MCP-NATIVE-0007 check_disk_s1",
        "MCP-NATIVE-0008 check_disk_s2",
        "MCP-NATIVE-0059 list_large_files_s1",
        "MCP-NATIVE-0060 list_large_files_s2"
      ],
      "targetExamples": [
        "MCP-CAP-0442 storage_list_devices",
        "MCP-CAP-0443 storage_list_mounts",
        "MCP-CAP-0444 storage_get_capacity"
      ],
      "qualificationRule": "Inventaire/diagnostic != suppression ou capacité totale garantie",
      "capabilityIds": [
        "MCP-CAP-0442",
        "MCP-CAP-0443",
        "MCP-CAP-0444",
        "MCP-CAP-0445",
        "MCP-CAP-0446",
        "MCP-CAP-0447",
        "MCP-CAP-0448",
        "MCP-CAP-0449",
        "MCP-CAP-0450",
        "MCP-CAP-0451",
        "MCP-CAP-0452",
        "MCP-CAP-0453",
        "MCP-CAP-0454",
        "MCP-CAP-0455",
        "MCP-CAP-0456"
      ]
    },
    {
      "lot": "REMOTE",
      "families": [
        "B18"
      ],
      "scope": 18,
      "actionIds": [
        "ACT-00-Z03",
        "ACT-02-Q05",
        "ACT-03-B03",
        "ACT-10-C05"
      ],
      "triggerInput": "Cible distante et configuration autorisée",
      "expectedResult": "Disponibilité, capacité et reçus si observation admissible",
      "registeredExactInLot": [],
      "conditionalSupport": [
        "MCP-NATIVE-0077 mcp_infrastructure_lifecycle"
      ],
      "targetExamples": [
        "MCP-CAP-0457 remote_storage_list_targets",
        "MCP-CAP-0458 remote_storage_get_target_identity",
        "MCP-CAP-0459 remote_storage_get_capacity"
      ],
      "qualificationRule": "AILM signale Freebox non raccordée dans contrat actuel; ne pas inférer accès FTPS universel",
      "capabilityIds": [
        "MCP-CAP-0457",
        "MCP-CAP-0458",
        "MCP-CAP-0459",
        "MCP-CAP-0460",
        "MCP-CAP-0461",
        "MCP-CAP-0462",
        "MCP-CAP-0463",
        "MCP-CAP-0464",
        "MCP-CAP-0465",
        "MCP-CAP-0466",
        "MCP-CAP-0467",
        "MCP-CAP-0468",
        "MCP-CAP-0469",
        "MCP-CAP-0470",
        "MCP-CAP-0471",
        "MCP-CAP-0472",
        "MCP-CAP-0473",
        "MCP-CAP-0474"
      ]
    },
    {
      "lot": "BACKUP",
      "families": [
        "B19"
      ],
      "scope": 24,
      "actionIds": [
        "ACT-00-Z03",
        "ACT-02-Q05",
        "ACT-03-B03",
        "ACT-10-C05"
      ],
      "triggerInput": "Producteur et politique, source et cible autorisées",
      "expectedResult": "Inventaire sauvegardes et preuve restauration si test admissible",
      "registeredExactInLot": [],
      "conditionalSupport": [
        "MCP-NATIVE-0055 list_backups_s1",
        "MCP-NATIVE-0056 list_backups_s2"
      ],
      "targetExamples": [
        "MCP-CAP-0475 backup_list_producers",
        "MCP-CAP-0476 backup_get_producer_configuration",
        "MCP-CAP-0477 backup_get_producer_activity"
      ],
      "qualificationRule": "Listes potentielles seulement, pas de restauration attestée ni purge",
      "capabilityIds": [
        "MCP-CAP-0475",
        "MCP-CAP-0476",
        "MCP-CAP-0477",
        "MCP-CAP-0478",
        "MCP-CAP-0479",
        "MCP-CAP-0480",
        "MCP-CAP-0481",
        "MCP-CAP-0482",
        "MCP-CAP-0483",
        "MCP-CAP-0484",
        "MCP-CAP-0485",
        "MCP-CAP-0486",
        "MCP-CAP-0487",
        "MCP-CAP-0488",
        "MCP-CAP-0489",
        "MCP-CAP-0490",
        "MCP-CAP-0491",
        "MCP-CAP-0492",
        "MCP-CAP-0493",
        "MCP-CAP-0494",
        "MCP-CAP-0495",
        "MCP-CAP-0496",
        "MCP-CAP-0497",
        "MCP-CAP-0498"
      ]
    },
    {
      "lot": "AILM",
      "families": [
        "B20",
        "C12"
      ],
      "scope": 31,
      "actionIds": [
        "ACT-00-Z03",
        "ACT-02-Q05",
        "ACT-03-B03",
        "ACT-10-C05"
      ],
      "triggerInput": "Scope S1/S2, protections, politique rétention et récupération",
      "expectedResult": "Préflight et plan de maintenance, reçus si action admise",
      "registeredExactInLot": [],
      "conditionalSupport": [
        "MCP-NATIVE-0077 mcp_infrastructure_lifecycle",
        "MCP-NATIVE-0010 cleanup_plan_s1",
        "MCP-NATIVE-0011 cleanup_plan_s2",
        "MCP-NATIVE-0012 cleanup_s2_leaf_preflight"
      ],
      "targetExamples": [
        "MCP-CAP-0499 retention_get_policy",
        "MCP-CAP-0500 retention_list_candidates",
        "MCP-CAP-0501 retention_classify_candidates"
      ],
      "qualificationRule": "Plan/preflight sans suppression; protéger propriétaire AILM #492 et gates réelles",
      "capabilityIds": [
        "MCP-CAP-0499",
        "MCP-CAP-0500",
        "MCP-CAP-0501",
        "MCP-CAP-0502",
        "MCP-CAP-0503",
        "MCP-CAP-0504",
        "MCP-CAP-0505",
        "MCP-CAP-0506",
        "MCP-CAP-0507",
        "MCP-CAP-0508",
        "MCP-CAP-0509",
        "MCP-CAP-0510",
        "MCP-CAP-0511",
        "MCP-CAP-0512",
        "MCP-CAP-0513",
        "MCP-CAP-0514",
        "MCP-CAP-0515",
        "MCP-CAP-0935",
        "MCP-CAP-0936",
        "MCP-CAP-0937",
        "MCP-CAP-0938",
        "MCP-CAP-0939",
        "MCP-CAP-0940",
        "MCP-CAP-0941",
        "MCP-CAP-0942",
        "MCP-CAP-0943",
        "MCP-CAP-0944",
        "MCP-CAP-0945",
        "MCP-CAP-0946",
        "MCP-CAP-0947",
        "MCP-CAP-0948"
      ]
    },
    {
      "lot": "APP",
      "families": [
        "B21",
        "C09"
      ],
      "scope": 41,
      "actionIds": [
        "ACT-00-Z03",
        "ACT-03-B01",
        "ACT-04-P02",
        "ACT-08-E05",
        "ACT-10-C05"
      ],
      "triggerInput": "Projet/cible autorisés, contrat build/test/deploy",
      "expectedResult": "Contexte et preuves projet exactes",
      "registeredExactInLot": [],
      "conditionalSupport": [
        "MCP-NATIVE-0021 get_project_context",
        "MCP-NATIVE-0024 git_status_project_s2",
        "MCP-NATIVE-0112 sadiaaf_projects_context_s1",
        "MCP-NATIVE-0039 legacy_funds_api_status_s2"
      ],
      "targetExamples": [
        "MCP-CAP-0516 application_list_registered",
        "MCP-CAP-0517 application_get_context",
        "MCP-CAP-0518 application_get_architecture"
      ],
      "qualificationRule": "Outils applicatifs limités à leur scope, pas deploy d'un projet arbitraire",
      "capabilityIds": [
        "MCP-CAP-0516",
        "MCP-CAP-0517",
        "MCP-CAP-0518",
        "MCP-CAP-0519",
        "MCP-CAP-0520",
        "MCP-CAP-0521",
        "MCP-CAP-0522",
        "MCP-CAP-0523",
        "MCP-CAP-0524",
        "MCP-CAP-0525",
        "MCP-CAP-0526",
        "MCP-CAP-0527",
        "MCP-CAP-0528",
        "MCP-CAP-0529",
        "MCP-CAP-0530",
        "MCP-CAP-0531",
        "MCP-CAP-0532",
        "MCP-CAP-0533",
        "MCP-CAP-0534",
        "MCP-CAP-0535",
        "MCP-CAP-0536",
        "MCP-CAP-0537",
        "MCP-CAP-0538",
        "MCP-CAP-0896",
        "MCP-CAP-0897",
        "MCP-CAP-0898",
        "MCP-CAP-0899",
        "MCP-CAP-0900",
        "MCP-CAP-0901",
        "MCP-CAP-0902",
        "MCP-CAP-0903",
        "MCP-CAP-0904",
        "MCP-CAP-0905",
        "MCP-CAP-0906",
        "MCP-CAP-0907",
        "MCP-CAP-0908",
        "MCP-CAP-0909",
        "MCP-CAP-0910",
        "MCP-CAP-0911",
        "MCP-CAP-0912",
        "MCP-CAP-0913"
      ]
    },
    {
      "lot": "GIT",
      "families": [
        "B23"
      ],
      "scope": 17,
      "actionIds": [
        "ACT-00-Z01",
        "ACT-05-W01",
        "ACT-05-W02",
        "ACT-08-E04",
        "ACT-09-V04"
      ],
      "triggerInput": "Repo, ref, branche et SHA exacts",
      "expectedResult": "État, diff, commit et preuve de protection",
      "registeredExactInLot": [],
      "conditionalSupport": [
        "MCP-NATIVE-0076 mcp_git_status_s1",
        "MCP-NATIVE-0075 mcp_git_diff_s1",
        "MCP-NATIVE-0025 github_compare_refs",
        "MCP-CAP-0585 github_get_commit_state"
      ],
      "targetExamples": [
        "MCP-CAP-0563 git_get_repository_status",
        "MCP-CAP-0564 git_get_remote_configuration",
        "MCP-CAP-0565 git_get_current_branch"
      ],
      "qualificationRule": "Git local/isolé pour candidats; jamais synchro forcée ou modification branche tierce",
      "capabilityIds": [
        "MCP-CAP-0563",
        "MCP-CAP-0564",
        "MCP-CAP-0565",
        "MCP-CAP-0566",
        "MCP-CAP-0567",
        "MCP-CAP-0568",
        "MCP-CAP-0569",
        "MCP-CAP-0570",
        "MCP-CAP-0571",
        "MCP-CAP-0572",
        "MCP-CAP-0573",
        "MCP-CAP-0574",
        "MCP-CAP-0575",
        "MCP-CAP-0576",
        "MCP-CAP-0577",
        "MCP-CAP-0578",
        "MCP-CAP-0579"
      ]
    },
    {
      "lot": "GH",
      "families": [
        "B24",
        "B25",
        "C01"
      ],
      "scope": 61,
      "actionIds": [
        "ACT-00-Z03",
        "ACT-05-W03",
        "ACT-08-E04",
        "ACT-09-V01",
        "ACT-09-V04",
        "ACT-10-C01"
      ],
      "triggerInput": "Organisation/dépôt configurés, SHA, PR et droits",
      "expectedResult": "Arbre, branches, commits, reviews, checks et merge si admis",
      "registeredExactInLot": [
        "MCP-CAP-0580 github_account_inventory",
        "MCP-CAP-0581 github_org_inventory",
        "MCP-CAP-0582 github_get_repository_state",
        "MCP-CAP-0584 github_get_branch_state",
        "MCP-CAP-0585 github_get_commit_state",
        "MCP-CAP-0586 github_get_tree",
        "MCP-CAP-0587 github_get_rulesets",
        "MCP-CAP-0588 github_get_required_checks",
        "MCP-CAP-0591 github_create_branch",
        "MCP-CAP-0592 github_create_commit",
        "MCP-CAP-0593 github_create_or_update_file",
        "MCP-CAP-0594 github_get_webhooks",
        "MCP-CAP-0595 github_get_releases",
        "MCP-CAP-0596 github_get_deployments",
        "MCP-CAP-0606 github_create_pull_request",
        "MCP-CAP-0607 github_get_pull_request_state",
        "MCP-CAP-0608 github_mark_pr_ready",
        "MCP-CAP-0609 github_get_pull_request_reviews",
        "MCP-CAP-0610 github_get_review_threads",
        "MCP-CAP-0612 github_reply_review_thread",
        "MCP-CAP-0613 github_resolve_review_thread",
        "MCP-CAP-0616 github_merge_pull_request"
      ],
      "conditionalSupport": [
        "MCP-CAP-0586 github_get_tree",
        "MCP-CAP-0584 github_get_branch_state",
        "MCP-CAP-0588 github_get_required_checks",
        "MCP-CAP-0592 github_create_commit",
        "MCP-CAP-0606 github_create_pull_request",
        "MCP-CAP-0616 github_merge_pull_request"
      ],
      "targetExamples": [
        "MCP-CAP-0583 github_get_repository_permissions",
        "MCP-CAP-0589 github_prepare_repository_creation",
        "MCP-CAP-0590 github_create_approved_repository"
      ],
      "qualificationRule": "GitHub-first externe si admissible, scope et expectedHeadSha, pas main direct",
      "capabilityIds": [
        "MCP-CAP-0580",
        "MCP-CAP-0581",
        "MCP-CAP-0582",
        "MCP-CAP-0583",
        "MCP-CAP-0584",
        "MCP-CAP-0585",
        "MCP-CAP-0586",
        "MCP-CAP-0587",
        "MCP-CAP-0588",
        "MCP-CAP-0589",
        "MCP-CAP-0590",
        "MCP-CAP-0591",
        "MCP-CAP-0592",
        "MCP-CAP-0593",
        "MCP-CAP-0594",
        "MCP-CAP-0595",
        "MCP-CAP-0596",
        "MCP-CAP-0597",
        "MCP-CAP-0598",
        "MCP-CAP-0599",
        "MCP-CAP-0600",
        "MCP-CAP-0601",
        "MCP-CAP-0602",
        "MCP-CAP-0603",
        "MCP-CAP-0604",
        "MCP-CAP-0605",
        "MCP-CAP-0606",
        "MCP-CAP-0607",
        "MCP-CAP-0608",
        "MCP-CAP-0609",
        "MCP-CAP-0610",
        "MCP-CAP-0611",
        "MCP-CAP-0612",
        "MCP-CAP-0613",
        "MCP-CAP-0614",
        "MCP-CAP-0615",
        "MCP-CAP-0616",
        "MCP-CAP-0617",
        "MCP-CAP-0762",
        "MCP-CAP-0763",
        "MCP-CAP-0764",
        "MCP-CAP-0765",
        "MCP-CAP-0766",
        "MCP-CAP-0767",
        "MCP-CAP-0768",
        "MCP-CAP-0769",
        "MCP-CAP-0770",
        "MCP-CAP-0771",
        "MCP-CAP-0772",
        "MCP-CAP-0773",
        "MCP-CAP-0774",
        "MCP-CAP-0775",
        "MCP-CAP-0776",
        "MCP-CAP-0777",
        "MCP-CAP-0778",
        "MCP-CAP-0779",
        "MCP-CAP-0780",
        "MCP-CAP-0781",
        "MCP-CAP-0782",
        "MCP-CAP-0783",
        "MCP-CAP-0784"
      ]
    },
    {
      "lot": "CI",
      "families": [
        "B26"
      ],
      "scope": 18,
      "actionIds": [
        "ACT-05-W04",
        "ACT-07-T02",
        "ACT-08-E05",
        "ACT-09-V03",
        "ACT-10-C02"
      ],
      "triggerInput": "Candidat, workflow et SHA, preuve job",
      "expectedResult": "Run/checks/jobs/logs, échec et résultat exact",
      "registeredExactInLot": [],
      "conditionalSupport": [
        "MCP-NATIVE-0028 github_get_commit_checks",
        "MCP-NATIVE-0030 github_get_workflow_runs"
      ],
      "targetExamples": [
        "MCP-CAP-0618 ci_list_workflows",
        "MCP-CAP-0619 ci_get_workflow_definition",
        "MCP-CAP-0620 ci_get_workflow_runs"
      ],
      "qualificationRule": "GitHub API/Actions pour jobs/logs/relances; run SUCCESS seul ne prouve pas job exécuté",
      "capabilityIds": [
        "MCP-CAP-0618",
        "MCP-CAP-0619",
        "MCP-CAP-0620",
        "MCP-CAP-0621",
        "MCP-CAP-0622",
        "MCP-CAP-0623",
        "MCP-CAP-0624",
        "MCP-CAP-0625",
        "MCP-CAP-0626",
        "MCP-CAP-0627",
        "MCP-CAP-0628",
        "MCP-CAP-0629",
        "MCP-CAP-0630",
        "MCP-CAP-0631",
        "MCP-CAP-0632",
        "MCP-CAP-0633",
        "MCP-CAP-0634",
        "MCP-CAP-0635"
      ]
    },
    {
      "lot": "DEPLOY",
      "families": [
        "B27"
      ],
      "scope": 24,
      "actionIds": [
        "ACT-04-P03",
        "ACT-09-V04",
        "ACT-10-C02",
        "ACT-10-C03"
      ],
      "triggerInput": "SHA admissible, workflow et cible, gates",
      "expectedResult": "Run deploy réel, SHA et santé, attestation",
      "registeredExactInLot": [],
      "conditionalSupport": [
        "MCP-CAP-0596 github_get_deployments",
        "MCP-NATIVE-0030 github_get_workflow_runs",
        "MCP-NATIVE-0081 mcp_reconcile_governed_context",
        "MCP-NATIVE-0085 mcp_runtime_image_attestation_s1"
      ],
      "targetExamples": [
        "MCP-CAP-0636 deploy_list_targets",
        "MCP-CAP-0637 deploy_get_target_contract",
        "MCP-CAP-0638 deploy_get_current_revision"
      ],
      "qualificationRule": "Governed Deploy existant autorité; aucun substitut sync/restart ou outil de projet S2",
      "capabilityIds": [
        "MCP-CAP-0636",
        "MCP-CAP-0637",
        "MCP-CAP-0638",
        "MCP-CAP-0639",
        "MCP-CAP-0640",
        "MCP-CAP-0641",
        "MCP-CAP-0642",
        "MCP-CAP-0643",
        "MCP-CAP-0644",
        "MCP-CAP-0645",
        "MCP-CAP-0646",
        "MCP-CAP-0647",
        "MCP-CAP-0648",
        "MCP-CAP-0649",
        "MCP-CAP-0650",
        "MCP-CAP-0651",
        "MCP-CAP-0652",
        "MCP-CAP-0653",
        "MCP-CAP-0654",
        "MCP-CAP-0655",
        "MCP-CAP-0656",
        "MCP-CAP-0657",
        "MCP-CAP-0658",
        "MCP-CAP-0659"
      ]
    },
    {
      "lot": "SEC",
      "families": [
        "B30",
        "C10"
      ],
      "scope": 23,
      "actionIds": [
        "ACT-00-Z04",
        "ACT-05-W03",
        "ACT-08-E03",
        "ACT-09-V03",
        "ACT-10-C05"
      ],
      "triggerInput": "Contrat, scope, politique et cible",
      "expectedResult": "Contrôles secrets/permissions et preuves de refus",
      "registeredExactInLot": [],
      "conditionalSupport": [
        "MCP-NATIVE-0119 scan_mcp_secrets_s1",
        "MCP-NATIVE-0031 github_pr_authorization_diagnostic",
        "MCP-NATIVE-0022 get_write_tools_context"
      ],
      "targetExamples": [
        "MCP-CAP-0688 security_get_effective_access",
        "MCP-CAP-0689 security_audit_access_scope",
        "MCP-CAP-0690 security_get_credential_status"
      ],
      "qualificationRule": "Pas de secrets retournés; scan S1 ne valide pas candidat isolé",
      "capabilityIds": [
        "MCP-CAP-0688",
        "MCP-CAP-0689",
        "MCP-CAP-0690",
        "MCP-CAP-0691",
        "MCP-CAP-0692",
        "MCP-CAP-0693",
        "MCP-CAP-0694",
        "MCP-CAP-0695",
        "MCP-CAP-0696",
        "MCP-CAP-0697",
        "MCP-CAP-0698",
        "MCP-CAP-0699",
        "MCP-CAP-0700",
        "MCP-CAP-0701",
        "MCP-CAP-0914",
        "MCP-CAP-0915",
        "MCP-CAP-0916",
        "MCP-CAP-0917",
        "MCP-CAP-0918",
        "MCP-CAP-0919",
        "MCP-CAP-0920",
        "MCP-CAP-0921",
        "MCP-CAP-0922"
      ]
    },
    {
      "lot": "COCKPIT",
      "families": [
        "B34"
      ],
      "scope": 14,
      "actionIds": [
        "ACT-06-D01",
        "ACT-09-V05",
        "ACT-10-C06"
      ],
      "triggerInput": "Matrice, états et preuves versionnés",
      "expectedResult": "Vue progression, blocages et next action",
      "registeredExactInLot": [],
      "conditionalSupport": [
        "MCP-CAP-0721 mcp_get_current_state_inventory",
        "MCP-CAP-0719 mcp_get_live_state",
        "MCP-CAP-0203 mcp_get_work_queue"
      ],
      "targetExamples": [
        "MCP-CAP-0748 cockpit_get_global_health",
        "MCP-CAP-0749 cockpit_get_server_health",
        "MCP-CAP-0750 cockpit_get_application_health"
      ],
      "qualificationRule": "Projection existante partielle, pas dashboard du nouveau cycle déjà raccordé",
      "capabilityIds": [
        "MCP-CAP-0748",
        "MCP-CAP-0749",
        "MCP-CAP-0750",
        "MCP-CAP-0751",
        "MCP-CAP-0752",
        "MCP-CAP-0753",
        "MCP-CAP-0754",
        "MCP-CAP-0755",
        "MCP-CAP-0756",
        "MCP-CAP-0757",
        "MCP-CAP-0758",
        "MCP-CAP-0759",
        "MCP-CAP-0760",
        "MCP-CAP-0761"
      ]
    },
    {
      "lot": "REG",
      "families": [
        "C14"
      ],
      "scope": 9,
      "actionIds": [
        "ACT-00-Z02",
        "ACT-01-I02",
        "ACT-02-Q04",
        "ACT-10-C06"
      ],
      "triggerInput": "Identités canoniques et ressources attestées",
      "expectedResult": "Rapprochement versionné et décision",
      "registeredExactInLot": [],
      "conditionalSupport": [
        "MCP-NATIVE-0037 github_registry_v2_dry_run",
        "MCP-CAP-0721 mcp_get_current_state_inventory"
      ],
      "targetExamples": [
        "MCP-CAP-0959 registry_register_project",
        "MCP-CAP-0960 registry_register_resource",
        "MCP-CAP-0961 registry_update_resource"
      ],
      "qualificationRule": "Dry-run mémoire uniquement; aucune nouvelle autorité, pas d'écriture inférée",
      "capabilityIds": [
        "MCP-CAP-0959",
        "MCP-CAP-0960",
        "MCP-CAP-0961",
        "MCP-CAP-0962",
        "MCP-CAP-0963",
        "MCP-CAP-0964",
        "MCP-CAP-0965",
        "MCP-CAP-0966",
        "MCP-CAP-0967"
      ]
    }
  ],
  "sublots": [
    {
      "id": "A01.01",
      "lot": "QUEUE",
      "family": "A01",
      "capabilityIds": [
        "MCP-CAP-0001",
        "MCP-CAP-0002",
        "MCP-CAP-0003",
        "MCP-CAP-0004",
        "MCP-CAP-0005",
        "MCP-CAP-0006"
      ]
    },
    {
      "id": "A01.02",
      "lot": "QUEUE",
      "family": "A01",
      "capabilityIds": [
        "MCP-CAP-0007",
        "MCP-CAP-0008",
        "MCP-CAP-0009",
        "MCP-CAP-0010"
      ]
    },
    {
      "id": "A01.03",
      "lot": "QUEUE",
      "family": "A01",
      "capabilityIds": [
        "MCP-CAP-0011",
        "MCP-CAP-0012",
        "MCP-CAP-0013",
        "MCP-CAP-0014"
      ]
    },
    {
      "id": "A02.01",
      "lot": "QUEUE",
      "family": "A02",
      "capabilityIds": [
        "MCP-CAP-0015",
        "MCP-CAP-0016",
        "MCP-CAP-0017",
        "MCP-CAP-0018",
        "MCP-CAP-0019",
        "MCP-CAP-0020"
      ]
    },
    {
      "id": "A02.02",
      "lot": "QUEUE",
      "family": "A02",
      "capabilityIds": [
        "MCP-CAP-0021",
        "MCP-CAP-0022",
        "MCP-CAP-0023",
        "MCP-CAP-0024"
      ]
    },
    {
      "id": "A03.01",
      "lot": "SKILL",
      "family": "A03",
      "capabilityIds": [
        "MCP-CAP-0025",
        "MCP-CAP-0026",
        "MCP-CAP-0027",
        "MCP-CAP-0028",
        "MCP-CAP-0029",
        "MCP-CAP-0030",
        "MCP-CAP-0031"
      ]
    },
    {
      "id": "A03.02",
      "lot": "SKILL",
      "family": "A03",
      "capabilityIds": [
        "MCP-CAP-0032",
        "MCP-CAP-0033",
        "MCP-CAP-0034",
        "MCP-CAP-0035"
      ]
    },
    {
      "id": "A03.03",
      "lot": "SKILL",
      "family": "A03",
      "capabilityIds": [
        "MCP-CAP-0036",
        "MCP-CAP-0037",
        "MCP-CAP-0038",
        "MCP-CAP-0039",
        "MCP-CAP-0040"
      ]
    },
    {
      "id": "A04.01",
      "lot": "PLUGIN",
      "family": "A04",
      "capabilityIds": [
        "MCP-CAP-0041",
        "MCP-CAP-0042",
        "MCP-CAP-0043",
        "MCP-CAP-0044",
        "MCP-CAP-0045",
        "MCP-CAP-0046"
      ]
    },
    {
      "id": "A04.02",
      "lot": "PLUGIN",
      "family": "A04",
      "capabilityIds": [
        "MCP-CAP-0047",
        "MCP-CAP-0048",
        "MCP-CAP-0049",
        "MCP-CAP-0050",
        "MCP-CAP-0051",
        "MCP-CAP-0052"
      ]
    },
    {
      "id": "A04.03",
      "lot": "PLUGIN",
      "family": "A04",
      "capabilityIds": [
        "MCP-CAP-0053",
        "MCP-CAP-0054",
        "MCP-CAP-0055",
        "MCP-CAP-0056",
        "MCP-CAP-0057"
      ]
    },
    {
      "id": "A05.01",
      "lot": "AGENT",
      "family": "A05",
      "capabilityIds": [
        "MCP-CAP-0058",
        "MCP-CAP-0059",
        "MCP-CAP-0060",
        "MCP-CAP-0061",
        "MCP-CAP-0062"
      ]
    },
    {
      "id": "A05.02",
      "lot": "AGENT",
      "family": "A05",
      "capabilityIds": [
        "MCP-CAP-0063",
        "MCP-CAP-0064",
        "MCP-CAP-0065",
        "MCP-CAP-0066",
        "MCP-CAP-0067",
        "MCP-CAP-0068",
        "MCP-CAP-0069",
        "MCP-CAP-0070",
        "MCP-CAP-0071"
      ]
    },
    {
      "id": "A06.01",
      "lot": "WORKER",
      "family": "A06",
      "capabilityIds": [
        "MCP-CAP-0072",
        "MCP-CAP-0073",
        "MCP-CAP-0074",
        "MCP-CAP-0075",
        "MCP-CAP-0076"
      ]
    },
    {
      "id": "A06.02",
      "lot": "WORKER",
      "family": "A06",
      "capabilityIds": [
        "MCP-CAP-0077",
        "MCP-CAP-0078",
        "MCP-CAP-0079",
        "MCP-CAP-0080",
        "MCP-CAP-0081",
        "MCP-CAP-0082",
        "MCP-CAP-0083",
        "MCP-CAP-0084"
      ]
    },
    {
      "id": "A07.01",
      "lot": "FLOW",
      "family": "A07",
      "capabilityIds": [
        "MCP-CAP-0085",
        "MCP-CAP-0086",
        "MCP-CAP-0087",
        "MCP-CAP-0088",
        "MCP-CAP-0089"
      ]
    },
    {
      "id": "A07.02",
      "lot": "FLOW",
      "family": "A07",
      "capabilityIds": [
        "MCP-CAP-0090",
        "MCP-CAP-0091",
        "MCP-CAP-0092",
        "MCP-CAP-0093",
        "MCP-CAP-0094",
        "MCP-CAP-0095",
        "MCP-CAP-0096"
      ]
    },
    {
      "id": "A08.01",
      "lot": "REMED",
      "family": "A08",
      "capabilityIds": [
        "MCP-CAP-0097",
        "MCP-CAP-0098",
        "MCP-CAP-0099",
        "MCP-CAP-0100",
        "MCP-CAP-0101",
        "MCP-CAP-0102"
      ]
    },
    {
      "id": "A08.02",
      "lot": "REMED",
      "family": "A08",
      "capabilityIds": [
        "MCP-CAP-0103",
        "MCP-CAP-0104",
        "MCP-CAP-0105",
        "MCP-CAP-0106"
      ]
    },
    {
      "id": "A09.01",
      "lot": "GOV",
      "family": "A09",
      "capabilityIds": [
        "MCP-CAP-0107",
        "MCP-CAP-0108",
        "MCP-CAP-0109",
        "MCP-CAP-0110",
        "MCP-CAP-0111"
      ]
    },
    {
      "id": "A09.02",
      "lot": "GOV",
      "family": "A09",
      "capabilityIds": [
        "MCP-CAP-0112",
        "MCP-CAP-0113",
        "MCP-CAP-0114",
        "MCP-CAP-0115",
        "MCP-CAP-0116",
        "MCP-CAP-0117",
        "MCP-CAP-0118"
      ]
    },
    {
      "id": "A10.01",
      "lot": "DEV",
      "family": "A10",
      "capabilityIds": [
        "MCP-CAP-0119",
        "MCP-CAP-0120",
        "MCP-CAP-0121",
        "MCP-CAP-0122",
        "MCP-CAP-0123",
        "MCP-CAP-0124"
      ]
    },
    {
      "id": "A10.02",
      "lot": "DEV",
      "family": "A10",
      "capabilityIds": [
        "MCP-CAP-0125",
        "MCP-CAP-0126",
        "MCP-CAP-0127",
        "MCP-CAP-0128",
        "MCP-CAP-0129",
        "MCP-CAP-0130"
      ]
    },
    {
      "id": "A11.01",
      "lot": "OBS",
      "family": "A11",
      "capabilityIds": [
        "MCP-CAP-0131",
        "MCP-CAP-0132",
        "MCP-CAP-0133",
        "MCP-CAP-0134",
        "MCP-CAP-0135",
        "MCP-CAP-0136",
        "MCP-CAP-0137"
      ]
    },
    {
      "id": "A11.02",
      "lot": "OBS",
      "family": "A11",
      "capabilityIds": [
        "MCP-CAP-0138",
        "MCP-CAP-0139",
        "MCP-CAP-0140",
        "MCP-CAP-0141",
        "MCP-CAP-0142"
      ]
    },
    {
      "id": "A12.01",
      "lot": "CONT",
      "family": "A12",
      "capabilityIds": [
        "MCP-CAP-0143",
        "MCP-CAP-0144",
        "MCP-CAP-0145",
        "MCP-CAP-0146",
        "MCP-CAP-0147"
      ]
    },
    {
      "id": "A12.02",
      "lot": "CONT",
      "family": "A12",
      "capabilityIds": [
        "MCP-CAP-0148",
        "MCP-CAP-0149",
        "MCP-CAP-0150",
        "MCP-CAP-0151",
        "MCP-CAP-0152"
      ]
    },
    {
      "id": "A13.01",
      "lot": "CAT",
      "family": "A13",
      "capabilityIds": [
        "MCP-CAP-0153",
        "MCP-CAP-0154",
        "MCP-CAP-0155"
      ]
    },
    {
      "id": "A13.02",
      "lot": "CAT",
      "family": "A13",
      "capabilityIds": [
        "MCP-CAP-0156",
        "MCP-CAP-0157",
        "MCP-CAP-0158",
        "MCP-CAP-0159",
        "MCP-CAP-0160",
        "MCP-CAP-0161",
        "MCP-CAP-0162"
      ]
    },
    {
      "id": "A13.03",
      "lot": "CAT",
      "family": "A13",
      "capabilityIds": [
        "MCP-CAP-0163",
        "MCP-CAP-0164"
      ]
    },
    {
      "id": "B01.01",
      "lot": "CAT",
      "family": "B01",
      "capabilityIds": [
        "MCP-CAP-0165",
        "MCP-CAP-0166",
        "MCP-CAP-0167",
        "MCP-CAP-0168",
        "MCP-CAP-0169",
        "MCP-CAP-0170"
      ]
    },
    {
      "id": "B01.02",
      "lot": "CAT",
      "family": "B01",
      "capabilityIds": [
        "MCP-CAP-0171",
        "MCP-CAP-0172",
        "MCP-CAP-0173",
        "MCP-CAP-0174"
      ]
    },
    {
      "id": "B02.01",
      "lot": "GOV",
      "family": "B02",
      "capabilityIds": [
        "MCP-CAP-0175",
        "MCP-CAP-0176",
        "MCP-CAP-0177",
        "MCP-CAP-0178",
        "MCP-CAP-0179",
        "MCP-CAP-0180"
      ]
    },
    {
      "id": "B02.02",
      "lot": "GOV",
      "family": "B02",
      "capabilityIds": [
        "MCP-CAP-0181",
        "MCP-CAP-0182",
        "MCP-CAP-0183",
        "MCP-CAP-0184",
        "MCP-CAP-0185",
        "MCP-CAP-0186",
        "MCP-CAP-0187",
        "MCP-CAP-0188"
      ]
    },
    {
      "id": "B03.01",
      "lot": "SESSION",
      "family": "B03",
      "capabilityIds": [
        "MCP-CAP-0189",
        "MCP-CAP-0190",
        "MCP-CAP-0191",
        "MCP-CAP-0192",
        "MCP-CAP-0193",
        "MCP-CAP-0194",
        "MCP-CAP-0195",
        "MCP-CAP-0196",
        "MCP-CAP-0197"
      ]
    },
    {
      "id": "B03.02",
      "lot": "SESSION",
      "family": "B03",
      "capabilityIds": [
        "MCP-CAP-0198",
        "MCP-CAP-0199",
        "MCP-CAP-0200",
        "MCP-CAP-0201",
        "MCP-CAP-0202"
      ]
    },
    {
      "id": "B04.01",
      "lot": "QUEUE",
      "family": "B04",
      "capabilityIds": [
        "MCP-CAP-0203",
        "MCP-CAP-0204",
        "MCP-CAP-0205",
        "MCP-CAP-0206",
        "MCP-CAP-0207",
        "MCP-CAP-0208"
      ]
    },
    {
      "id": "B04.02",
      "lot": "QUEUE",
      "family": "B04",
      "capabilityIds": [
        "MCP-CAP-0209",
        "MCP-CAP-0210",
        "MCP-CAP-0211",
        "MCP-CAP-0212",
        "MCP-CAP-0213",
        "MCP-CAP-0214",
        "MCP-CAP-0215",
        "MCP-CAP-0216"
      ]
    },
    {
      "id": "B05.01",
      "lot": "INFRA",
      "family": "B05",
      "capabilityIds": [
        "MCP-CAP-0217",
        "MCP-CAP-0218",
        "MCP-CAP-0219",
        "MCP-CAP-0220",
        "MCP-CAP-0221",
        "MCP-CAP-0222",
        "MCP-CAP-0223"
      ]
    },
    {
      "id": "B05.02",
      "lot": "INFRA",
      "family": "B05",
      "capabilityIds": [
        "MCP-CAP-0224",
        "MCP-CAP-0225",
        "MCP-CAP-0226",
        "MCP-CAP-0227",
        "MCP-CAP-0228",
        "MCP-CAP-0229",
        "MCP-CAP-0230",
        "MCP-CAP-0231"
      ]
    },
    {
      "id": "B06.01",
      "lot": "EXEC",
      "family": "B06",
      "capabilityIds": [
        "MCP-CAP-0232",
        "MCP-CAP-0233",
        "MCP-CAP-0234",
        "MCP-CAP-0235",
        "MCP-CAP-0236",
        "MCP-CAP-0237"
      ]
    },
    {
      "id": "B06.02",
      "lot": "EXEC",
      "family": "B06",
      "capabilityIds": [
        "MCP-CAP-0238",
        "MCP-CAP-0239",
        "MCP-CAP-0240",
        "MCP-CAP-0241",
        "MCP-CAP-0242"
      ]
    },
    {
      "id": "B06.03",
      "lot": "EXEC",
      "family": "B06",
      "capabilityIds": [
        "MCP-CAP-0243",
        "MCP-CAP-0244",
        "MCP-CAP-0245",
        "MCP-CAP-0246",
        "MCP-CAP-0247"
      ]
    },
    {
      "id": "B07.01",
      "lot": "SCRIPT",
      "family": "B07",
      "capabilityIds": [
        "MCP-CAP-0248",
        "MCP-CAP-0249",
        "MCP-CAP-0250",
        "MCP-CAP-0251",
        "MCP-CAP-0252",
        "MCP-CAP-0253",
        "MCP-CAP-0254"
      ]
    },
    {
      "id": "B07.02",
      "lot": "SCRIPT",
      "family": "B07",
      "capabilityIds": [
        "MCP-CAP-0255",
        "MCP-CAP-0256",
        "MCP-CAP-0257",
        "MCP-CAP-0258",
        "MCP-CAP-0259",
        "MCP-CAP-0260",
        "MCP-CAP-0261"
      ]
    },
    {
      "id": "B07.03",
      "lot": "SCRIPT",
      "family": "B07",
      "capabilityIds": [
        "MCP-CAP-0262",
        "MCP-CAP-0263",
        "MCP-CAP-0264",
        "MCP-CAP-0265",
        "MCP-CAP-0266"
      ]
    },
    {
      "id": "B08.01",
      "lot": "LINUX",
      "family": "B08",
      "capabilityIds": [
        "MCP-CAP-0267",
        "MCP-CAP-0268",
        "MCP-CAP-0269",
        "MCP-CAP-0270",
        "MCP-CAP-0271",
        "MCP-CAP-0272",
        "MCP-CAP-0273",
        "MCP-CAP-0274",
        "MCP-CAP-0275",
        "MCP-CAP-0276"
      ]
    },
    {
      "id": "B08.02",
      "lot": "LINUX",
      "family": "B08",
      "capabilityIds": [
        "MCP-CAP-0277",
        "MCP-CAP-0278",
        "MCP-CAP-0279",
        "MCP-CAP-0280",
        "MCP-CAP-0281",
        "MCP-CAP-0282",
        "MCP-CAP-0283",
        "MCP-CAP-0284"
      ]
    },
    {
      "id": "B09.01",
      "lot": "FILE",
      "family": "B09",
      "capabilityIds": [
        "MCP-CAP-0285",
        "MCP-CAP-0286",
        "MCP-CAP-0287",
        "MCP-CAP-0288",
        "MCP-CAP-0289",
        "MCP-CAP-0290",
        "MCP-CAP-0291"
      ]
    },
    {
      "id": "B09.02",
      "lot": "FILE",
      "family": "B09",
      "capabilityIds": [
        "MCP-CAP-0292",
        "MCP-CAP-0293",
        "MCP-CAP-0294",
        "MCP-CAP-0295",
        "MCP-CAP-0296",
        "MCP-CAP-0297",
        "MCP-CAP-0298"
      ]
    },
    {
      "id": "B09.03",
      "lot": "FILE",
      "family": "B09",
      "capabilityIds": [
        "MCP-CAP-0299",
        "MCP-CAP-0300",
        "MCP-CAP-0301",
        "MCP-CAP-0302"
      ]
    },
    {
      "id": "B10.01",
      "lot": "SVC",
      "family": "B10",
      "capabilityIds": [
        "MCP-CAP-0303",
        "MCP-CAP-0304",
        "MCP-CAP-0305",
        "MCP-CAP-0306",
        "MCP-CAP-0307",
        "MCP-CAP-0308"
      ]
    },
    {
      "id": "B10.02",
      "lot": "SVC",
      "family": "B10",
      "capabilityIds": [
        "MCP-CAP-0309",
        "MCP-CAP-0310",
        "MCP-CAP-0311",
        "MCP-CAP-0312",
        "MCP-CAP-0313"
      ]
    },
    {
      "id": "B10.03",
      "lot": "SVC",
      "family": "B10",
      "capabilityIds": [
        "MCP-CAP-0314",
        "MCP-CAP-0315",
        "MCP-CAP-0316",
        "MCP-CAP-0317",
        "MCP-CAP-0318",
        "MCP-CAP-0319",
        "MCP-CAP-0320",
        "MCP-CAP-0321",
        "MCP-CAP-0322"
      ]
    },
    {
      "id": "B11.01",
      "lot": "DOCKER",
      "family": "B11",
      "capabilityIds": [
        "MCP-CAP-0323",
        "MCP-CAP-0324",
        "MCP-CAP-0325",
        "MCP-CAP-0326",
        "MCP-CAP-0327",
        "MCP-CAP-0328",
        "MCP-CAP-0329",
        "MCP-CAP-0330"
      ]
    },
    {
      "id": "B11.02",
      "lot": "DOCKER",
      "family": "B11",
      "capabilityIds": [
        "MCP-CAP-0331",
        "MCP-CAP-0332",
        "MCP-CAP-0333",
        "MCP-CAP-0334",
        "MCP-CAP-0335"
      ]
    },
    {
      "id": "B11.03",
      "lot": "DOCKER",
      "family": "B11",
      "capabilityIds": [
        "MCP-CAP-0336",
        "MCP-CAP-0337",
        "MCP-CAP-0338",
        "MCP-CAP-0339",
        "MCP-CAP-0340",
        "MCP-CAP-0341"
      ]
    },
    {
      "id": "B11.04",
      "lot": "DOCKER",
      "family": "B11",
      "capabilityIds": [
        "MCP-CAP-0342",
        "MCP-CAP-0343",
        "MCP-CAP-0344",
        "MCP-CAP-0345",
        "MCP-CAP-0346",
        "MCP-CAP-0347"
      ]
    },
    {
      "id": "B12.01",
      "lot": "PM2",
      "family": "B12",
      "capabilityIds": [
        "MCP-CAP-0348",
        "MCP-CAP-0349",
        "MCP-CAP-0350",
        "MCP-CAP-0351",
        "MCP-CAP-0352",
        "MCP-CAP-0353"
      ]
    },
    {
      "id": "B12.02",
      "lot": "PM2",
      "family": "B12",
      "capabilityIds": [
        "MCP-CAP-0354",
        "MCP-CAP-0355",
        "MCP-CAP-0356",
        "MCP-CAP-0357"
      ]
    },
    {
      "id": "B13.01",
      "lot": "PLESK",
      "family": "B13",
      "capabilityIds": [
        "MCP-CAP-0358",
        "MCP-CAP-0359",
        "MCP-CAP-0360",
        "MCP-CAP-0361",
        "MCP-CAP-0362",
        "MCP-CAP-0363",
        "MCP-CAP-0364",
        "MCP-CAP-0365"
      ]
    },
    {
      "id": "B13.02",
      "lot": "PLESK",
      "family": "B13",
      "capabilityIds": [
        "MCP-CAP-0366",
        "MCP-CAP-0367",
        "MCP-CAP-0368",
        "MCP-CAP-0369",
        "MCP-CAP-0370",
        "MCP-CAP-0371",
        "MCP-CAP-0372"
      ]
    },
    {
      "id": "B13.03",
      "lot": "PLESK",
      "family": "B13",
      "capabilityIds": [
        "MCP-CAP-0373",
        "MCP-CAP-0374",
        "MCP-CAP-0375"
      ]
    },
    {
      "id": "B13.04",
      "lot": "PLESK",
      "family": "B13",
      "capabilityIds": [
        "MCP-CAP-0376",
        "MCP-CAP-0377",
        "MCP-CAP-0378",
        "MCP-CAP-0379",
        "MCP-CAP-0380",
        "MCP-CAP-0381"
      ]
    },
    {
      "id": "B14.01",
      "lot": "WEB",
      "family": "B14",
      "capabilityIds": [
        "MCP-CAP-0382",
        "MCP-CAP-0383",
        "MCP-CAP-0384",
        "MCP-CAP-0385",
        "MCP-CAP-0386",
        "MCP-CAP-0387"
      ]
    },
    {
      "id": "B14.02",
      "lot": "WEB",
      "family": "B14",
      "capabilityIds": [
        "MCP-CAP-0388",
        "MCP-CAP-0389",
        "MCP-CAP-0390",
        "MCP-CAP-0391",
        "MCP-CAP-0392"
      ]
    },
    {
      "id": "B14.03",
      "lot": "WEB",
      "family": "B14",
      "capabilityIds": [
        "MCP-CAP-0393",
        "MCP-CAP-0394",
        "MCP-CAP-0395",
        "MCP-CAP-0396"
      ]
    },
    {
      "id": "B15.01",
      "lot": "NET",
      "family": "B15",
      "capabilityIds": [
        "MCP-CAP-0397",
        "MCP-CAP-0398",
        "MCP-CAP-0399",
        "MCP-CAP-0400",
        "MCP-CAP-0401",
        "MCP-CAP-0402",
        "MCP-CAP-0403"
      ]
    },
    {
      "id": "B15.02",
      "lot": "NET",
      "family": "B15",
      "capabilityIds": [
        "MCP-CAP-0404",
        "MCP-CAP-0405",
        "MCP-CAP-0406"
      ]
    },
    {
      "id": "B15.03",
      "lot": "NET",
      "family": "B15",
      "capabilityIds": [
        "MCP-CAP-0407",
        "MCP-CAP-0408",
        "MCP-CAP-0409",
        "MCP-CAP-0410",
        "MCP-CAP-0411",
        "MCP-CAP-0412",
        "MCP-CAP-0413",
        "MCP-CAP-0414"
      ]
    },
    {
      "id": "B16.01",
      "lot": "DB",
      "family": "B16",
      "capabilityIds": [
        "MCP-CAP-0415",
        "MCP-CAP-0416",
        "MCP-CAP-0417",
        "MCP-CAP-0418",
        "MCP-CAP-0419",
        "MCP-CAP-0420",
        "MCP-CAP-0421",
        "MCP-CAP-0422"
      ]
    },
    {
      "id": "B16.02",
      "lot": "DB",
      "family": "B16",
      "capabilityIds": [
        "MCP-CAP-0423",
        "MCP-CAP-0424",
        "MCP-CAP-0425",
        "MCP-CAP-0426",
        "MCP-CAP-0427",
        "MCP-CAP-0428",
        "MCP-CAP-0429",
        "MCP-CAP-0430"
      ]
    },
    {
      "id": "B16.03",
      "lot": "DB",
      "family": "B16",
      "capabilityIds": [
        "MCP-CAP-0431",
        "MCP-CAP-0432",
        "MCP-CAP-0433",
        "MCP-CAP-0434",
        "MCP-CAP-0435"
      ]
    },
    {
      "id": "B16.04",
      "lot": "DB",
      "family": "B16",
      "capabilityIds": [
        "MCP-CAP-0436",
        "MCP-CAP-0437",
        "MCP-CAP-0438",
        "MCP-CAP-0439",
        "MCP-CAP-0440",
        "MCP-CAP-0441"
      ]
    },
    {
      "id": "B17.01",
      "lot": "STORAGE",
      "family": "B17",
      "capabilityIds": [
        "MCP-CAP-0442",
        "MCP-CAP-0443",
        "MCP-CAP-0444",
        "MCP-CAP-0445",
        "MCP-CAP-0446",
        "MCP-CAP-0447",
        "MCP-CAP-0448",
        "MCP-CAP-0449"
      ]
    },
    {
      "id": "B17.02",
      "lot": "STORAGE",
      "family": "B17",
      "capabilityIds": [
        "MCP-CAP-0450",
        "MCP-CAP-0451",
        "MCP-CAP-0452",
        "MCP-CAP-0453",
        "MCP-CAP-0454",
        "MCP-CAP-0455",
        "MCP-CAP-0456"
      ]
    },
    {
      "id": "B18.01",
      "lot": "REMOTE",
      "family": "B18",
      "capabilityIds": [
        "MCP-CAP-0457",
        "MCP-CAP-0458",
        "MCP-CAP-0459",
        "MCP-CAP-0460",
        "MCP-CAP-0461",
        "MCP-CAP-0462",
        "MCP-CAP-0463"
      ]
    },
    {
      "id": "B18.02",
      "lot": "REMOTE",
      "family": "B18",
      "capabilityIds": [
        "MCP-CAP-0464",
        "MCP-CAP-0465",
        "MCP-CAP-0466",
        "MCP-CAP-0467",
        "MCP-CAP-0468",
        "MCP-CAP-0469",
        "MCP-CAP-0470"
      ]
    },
    {
      "id": "B18.03",
      "lot": "REMOTE",
      "family": "B18",
      "capabilityIds": [
        "MCP-CAP-0471",
        "MCP-CAP-0472",
        "MCP-CAP-0473",
        "MCP-CAP-0474"
      ]
    },
    {
      "id": "B19.01",
      "lot": "BACKUP",
      "family": "B19",
      "capabilityIds": [
        "MCP-CAP-0475",
        "MCP-CAP-0476",
        "MCP-CAP-0477",
        "MCP-CAP-0478",
        "MCP-CAP-0479",
        "MCP-CAP-0480",
        "MCP-CAP-0481"
      ]
    },
    {
      "id": "B19.02",
      "lot": "BACKUP",
      "family": "B19",
      "capabilityIds": [
        "MCP-CAP-0482",
        "MCP-CAP-0483",
        "MCP-CAP-0484",
        "MCP-CAP-0485",
        "MCP-CAP-0486",
        "MCP-CAP-0487",
        "MCP-CAP-0488"
      ]
    },
    {
      "id": "B19.03",
      "lot": "BACKUP",
      "family": "B19",
      "capabilityIds": [
        "MCP-CAP-0489",
        "MCP-CAP-0490",
        "MCP-CAP-0491",
        "MCP-CAP-0492",
        "MCP-CAP-0493",
        "MCP-CAP-0494"
      ]
    },
    {
      "id": "B19.04",
      "lot": "BACKUP",
      "family": "B19",
      "capabilityIds": [
        "MCP-CAP-0495",
        "MCP-CAP-0496",
        "MCP-CAP-0497",
        "MCP-CAP-0498"
      ]
    },
    {
      "id": "B20.01",
      "lot": "AILM",
      "family": "B20",
      "capabilityIds": [
        "MCP-CAP-0499",
        "MCP-CAP-0500",
        "MCP-CAP-0501",
        "MCP-CAP-0502",
        "MCP-CAP-0503",
        "MCP-CAP-0504"
      ]
    },
    {
      "id": "B20.02",
      "lot": "AILM",
      "family": "B20",
      "capabilityIds": [
        "MCP-CAP-0505",
        "MCP-CAP-0506",
        "MCP-CAP-0507",
        "MCP-CAP-0508",
        "MCP-CAP-0509",
        "MCP-CAP-0510",
        "MCP-CAP-0511"
      ]
    },
    {
      "id": "B20.03",
      "lot": "AILM",
      "family": "B20",
      "capabilityIds": [
        "MCP-CAP-0512",
        "MCP-CAP-0513",
        "MCP-CAP-0514",
        "MCP-CAP-0515"
      ]
    },
    {
      "id": "B21.01",
      "lot": "APP",
      "family": "B21",
      "capabilityIds": [
        "MCP-CAP-0516",
        "MCP-CAP-0517",
        "MCP-CAP-0518",
        "MCP-CAP-0519",
        "MCP-CAP-0520",
        "MCP-CAP-0521",
        "MCP-CAP-0522",
        "MCP-CAP-0523",
        "MCP-CAP-0524",
        "MCP-CAP-0525"
      ]
    },
    {
      "id": "B21.02",
      "lot": "APP",
      "family": "B21",
      "capabilityIds": [
        "MCP-CAP-0526",
        "MCP-CAP-0527",
        "MCP-CAP-0528",
        "MCP-CAP-0529",
        "MCP-CAP-0530",
        "MCP-CAP-0531"
      ]
    },
    {
      "id": "B21.03",
      "lot": "APP",
      "family": "B21",
      "capabilityIds": [
        "MCP-CAP-0532",
        "MCP-CAP-0533",
        "MCP-CAP-0534",
        "MCP-CAP-0535",
        "MCP-CAP-0536",
        "MCP-CAP-0537",
        "MCP-CAP-0538"
      ]
    },
    {
      "id": "B22.01",
      "lot": "DEV",
      "family": "B22",
      "capabilityIds": [
        "MCP-CAP-0539",
        "MCP-CAP-0540",
        "MCP-CAP-0541",
        "MCP-CAP-0542",
        "MCP-CAP-0543",
        "MCP-CAP-0544"
      ]
    },
    {
      "id": "B22.02",
      "lot": "DEV",
      "family": "B22",
      "capabilityIds": [
        "MCP-CAP-0545",
        "MCP-CAP-0546",
        "MCP-CAP-0547",
        "MCP-CAP-0548",
        "MCP-CAP-0549",
        "MCP-CAP-0550"
      ]
    },
    {
      "id": "B22.03",
      "lot": "DEV",
      "family": "B22",
      "capabilityIds": [
        "MCP-CAP-0551",
        "MCP-CAP-0552",
        "MCP-CAP-0553",
        "MCP-CAP-0554",
        "MCP-CAP-0555",
        "MCP-CAP-0556",
        "MCP-CAP-0557",
        "MCP-CAP-0558"
      ]
    },
    {
      "id": "B22.04",
      "lot": "DEV",
      "family": "B22",
      "capabilityIds": [
        "MCP-CAP-0559",
        "MCP-CAP-0560",
        "MCP-CAP-0561",
        "MCP-CAP-0562"
      ]
    },
    {
      "id": "B23.01",
      "lot": "GIT",
      "family": "B23",
      "capabilityIds": [
        "MCP-CAP-0563",
        "MCP-CAP-0564",
        "MCP-CAP-0565",
        "MCP-CAP-0566",
        "MCP-CAP-0567",
        "MCP-CAP-0568",
        "MCP-CAP-0569"
      ]
    },
    {
      "id": "B23.02",
      "lot": "GIT",
      "family": "B23",
      "capabilityIds": [
        "MCP-CAP-0570",
        "MCP-CAP-0571",
        "MCP-CAP-0572",
        "MCP-CAP-0573",
        "MCP-CAP-0574",
        "MCP-CAP-0575",
        "MCP-CAP-0576"
      ]
    },
    {
      "id": "B23.03",
      "lot": "GIT",
      "family": "B23",
      "capabilityIds": [
        "MCP-CAP-0577",
        "MCP-CAP-0578",
        "MCP-CAP-0579"
      ]
    },
    {
      "id": "B24.01",
      "lot": "GH",
      "family": "B24",
      "capabilityIds": [
        "MCP-CAP-0580",
        "MCP-CAP-0581",
        "MCP-CAP-0582",
        "MCP-CAP-0583",
        "MCP-CAP-0584",
        "MCP-CAP-0585",
        "MCP-CAP-0586",
        "MCP-CAP-0587",
        "MCP-CAP-0588"
      ]
    },
    {
      "id": "B24.02",
      "lot": "GH",
      "family": "B24",
      "capabilityIds": [
        "MCP-CAP-0589",
        "MCP-CAP-0590",
        "MCP-CAP-0591",
        "MCP-CAP-0592",
        "MCP-CAP-0593"
      ]
    },
    {
      "id": "B24.03",
      "lot": "GH",
      "family": "B24",
      "capabilityIds": [
        "MCP-CAP-0594",
        "MCP-CAP-0595",
        "MCP-CAP-0596",
        "MCP-CAP-0597",
        "MCP-CAP-0598",
        "MCP-CAP-0599"
      ]
    },
    {
      "id": "B25.01",
      "lot": "GH",
      "family": "B25",
      "capabilityIds": [
        "MCP-CAP-0600",
        "MCP-CAP-0601",
        "MCP-CAP-0602",
        "MCP-CAP-0603",
        "MCP-CAP-0604",
        "MCP-CAP-0605"
      ]
    },
    {
      "id": "B25.02",
      "lot": "GH",
      "family": "B25",
      "capabilityIds": [
        "MCP-CAP-0606",
        "MCP-CAP-0607",
        "MCP-CAP-0608",
        "MCP-CAP-0609",
        "MCP-CAP-0610",
        "MCP-CAP-0611",
        "MCP-CAP-0612",
        "MCP-CAP-0613"
      ]
    },
    {
      "id": "B25.03",
      "lot": "GH",
      "family": "B25",
      "capabilityIds": [
        "MCP-CAP-0614",
        "MCP-CAP-0615",
        "MCP-CAP-0616",
        "MCP-CAP-0617"
      ]
    },
    {
      "id": "B26.01",
      "lot": "CI",
      "family": "B26",
      "capabilityIds": [
        "MCP-CAP-0618",
        "MCP-CAP-0619",
        "MCP-CAP-0620",
        "MCP-CAP-0621",
        "MCP-CAP-0622",
        "MCP-CAP-0623",
        "MCP-CAP-0624",
        "MCP-CAP-0625",
        "MCP-CAP-0626"
      ]
    },
    {
      "id": "B26.02",
      "lot": "CI",
      "family": "B26",
      "capabilityIds": [
        "MCP-CAP-0627",
        "MCP-CAP-0628",
        "MCP-CAP-0629",
        "MCP-CAP-0630",
        "MCP-CAP-0631",
        "MCP-CAP-0632",
        "MCP-CAP-0633",
        "MCP-CAP-0634",
        "MCP-CAP-0635"
      ]
    },
    {
      "id": "B27.01",
      "lot": "DEPLOY",
      "family": "B27",
      "capabilityIds": [
        "MCP-CAP-0636",
        "MCP-CAP-0637",
        "MCP-CAP-0638",
        "MCP-CAP-0639",
        "MCP-CAP-0640",
        "MCP-CAP-0641",
        "MCP-CAP-0642",
        "MCP-CAP-0643"
      ]
    },
    {
      "id": "B27.02",
      "lot": "DEPLOY",
      "family": "B27",
      "capabilityIds": [
        "MCP-CAP-0644",
        "MCP-CAP-0645",
        "MCP-CAP-0646",
        "MCP-CAP-0647",
        "MCP-CAP-0648",
        "MCP-CAP-0649",
        "MCP-CAP-0650",
        "MCP-CAP-0651"
      ]
    },
    {
      "id": "B27.03",
      "lot": "DEPLOY",
      "family": "B27",
      "capabilityIds": [
        "MCP-CAP-0652",
        "MCP-CAP-0653",
        "MCP-CAP-0654",
        "MCP-CAP-0655",
        "MCP-CAP-0656",
        "MCP-CAP-0657",
        "MCP-CAP-0658",
        "MCP-CAP-0659"
      ]
    },
    {
      "id": "B28.01",
      "lot": "OBS",
      "family": "B28",
      "capabilityIds": [
        "MCP-CAP-0660",
        "MCP-CAP-0661",
        "MCP-CAP-0662",
        "MCP-CAP-0663",
        "MCP-CAP-0664",
        "MCP-CAP-0665",
        "MCP-CAP-0666",
        "MCP-CAP-0667",
        "MCP-CAP-0668"
      ]
    },
    {
      "id": "B28.02",
      "lot": "OBS",
      "family": "B28",
      "capabilityIds": [
        "MCP-CAP-0669",
        "MCP-CAP-0670",
        "MCP-CAP-0671",
        "MCP-CAP-0672",
        "MCP-CAP-0673"
      ]
    },
    {
      "id": "B29.01",
      "lot": "REMED",
      "family": "B29",
      "capabilityIds": [
        "MCP-CAP-0674",
        "MCP-CAP-0675",
        "MCP-CAP-0676",
        "MCP-CAP-0677",
        "MCP-CAP-0678",
        "MCP-CAP-0679"
      ]
    },
    {
      "id": "B29.02",
      "lot": "REMED",
      "family": "B29",
      "capabilityIds": [
        "MCP-CAP-0680",
        "MCP-CAP-0681",
        "MCP-CAP-0682",
        "MCP-CAP-0683",
        "MCP-CAP-0684",
        "MCP-CAP-0685",
        "MCP-CAP-0686",
        "MCP-CAP-0687"
      ]
    },
    {
      "id": "B30.01",
      "lot": "SEC",
      "family": "B30",
      "capabilityIds": [
        "MCP-CAP-0688",
        "MCP-CAP-0689",
        "MCP-CAP-0690",
        "MCP-CAP-0691",
        "MCP-CAP-0692",
        "MCP-CAP-0693",
        "MCP-CAP-0694",
        "MCP-CAP-0695",
        "MCP-CAP-0696"
      ]
    },
    {
      "id": "B30.02",
      "lot": "SEC",
      "family": "B30",
      "capabilityIds": [
        "MCP-CAP-0697",
        "MCP-CAP-0698",
        "MCP-CAP-0699",
        "MCP-CAP-0700",
        "MCP-CAP-0701"
      ]
    },
    {
      "id": "B31.01",
      "lot": "WORKER",
      "family": "B31",
      "capabilityIds": [
        "MCP-CAP-0702",
        "MCP-CAP-0703",
        "MCP-CAP-0704",
        "MCP-CAP-0705",
        "MCP-CAP-0706",
        "MCP-CAP-0707",
        "MCP-CAP-0708",
        "MCP-CAP-0709"
      ]
    },
    {
      "id": "B31.02",
      "lot": "WORKER",
      "family": "B31",
      "capabilityIds": [
        "MCP-CAP-0710",
        "MCP-CAP-0711",
        "MCP-CAP-0712",
        "MCP-CAP-0713",
        "MCP-CAP-0714",
        "MCP-CAP-0715",
        "MCP-CAP-0716",
        "MCP-CAP-0717"
      ]
    },
    {
      "id": "B32.01",
      "lot": "CONT",
      "family": "B32",
      "capabilityIds": [
        "MCP-CAP-0718",
        "MCP-CAP-0719",
        "MCP-CAP-0720",
        "MCP-CAP-0721",
        "MCP-CAP-0722"
      ]
    },
    {
      "id": "B32.02",
      "lot": "CONT",
      "family": "B32",
      "capabilityIds": [
        "MCP-CAP-0723",
        "MCP-CAP-0724",
        "MCP-CAP-0725",
        "MCP-CAP-0726",
        "MCP-CAP-0727",
        "MCP-CAP-0728",
        "MCP-CAP-0729"
      ]
    },
    {
      "id": "B32.03",
      "lot": "CONT",
      "family": "B32",
      "capabilityIds": [
        "MCP-CAP-0730",
        "MCP-CAP-0731",
        "MCP-CAP-0732",
        "MCP-CAP-0733",
        "MCP-CAP-0734",
        "MCP-CAP-0735"
      ]
    },
    {
      "id": "B33.01",
      "lot": "REMED",
      "family": "B33",
      "capabilityIds": [
        "MCP-CAP-0736",
        "MCP-CAP-0737",
        "MCP-CAP-0738",
        "MCP-CAP-0739",
        "MCP-CAP-0740",
        "MCP-CAP-0741"
      ]
    },
    {
      "id": "B33.02",
      "lot": "REMED",
      "family": "B33",
      "capabilityIds": [
        "MCP-CAP-0742",
        "MCP-CAP-0743",
        "MCP-CAP-0744",
        "MCP-CAP-0745",
        "MCP-CAP-0746",
        "MCP-CAP-0747"
      ]
    },
    {
      "id": "B34.01",
      "lot": "COCKPIT",
      "family": "B34",
      "capabilityIds": [
        "MCP-CAP-0748",
        "MCP-CAP-0749",
        "MCP-CAP-0750",
        "MCP-CAP-0751",
        "MCP-CAP-0752",
        "MCP-CAP-0753",
        "MCP-CAP-0754"
      ]
    },
    {
      "id": "B34.02",
      "lot": "COCKPIT",
      "family": "B34",
      "capabilityIds": [
        "MCP-CAP-0755",
        "MCP-CAP-0756",
        "MCP-CAP-0757",
        "MCP-CAP-0758",
        "MCP-CAP-0759",
        "MCP-CAP-0760",
        "MCP-CAP-0761"
      ]
    },
    {
      "id": "C01.01",
      "lot": "GH",
      "family": "C01",
      "capabilityIds": [
        "MCP-CAP-0762",
        "MCP-CAP-0763",
        "MCP-CAP-0764",
        "MCP-CAP-0765",
        "MCP-CAP-0766",
        "MCP-CAP-0767",
        "MCP-CAP-0768",
        "MCP-CAP-0769",
        "MCP-CAP-0770"
      ]
    },
    {
      "id": "C01.02",
      "lot": "GH",
      "family": "C01",
      "capabilityIds": [
        "MCP-CAP-0771",
        "MCP-CAP-0772",
        "MCP-CAP-0773",
        "MCP-CAP-0774"
      ]
    },
    {
      "id": "C01.03",
      "lot": "GH",
      "family": "C01",
      "capabilityIds": [
        "MCP-CAP-0775",
        "MCP-CAP-0776",
        "MCP-CAP-0777",
        "MCP-CAP-0778",
        "MCP-CAP-0779"
      ]
    },
    {
      "id": "C01.04",
      "lot": "GH",
      "family": "C01",
      "capabilityIds": [
        "MCP-CAP-0780",
        "MCP-CAP-0781",
        "MCP-CAP-0782",
        "MCP-CAP-0783",
        "MCP-CAP-0784"
      ]
    },
    {
      "id": "C02.01",
      "lot": "FILE",
      "family": "C02",
      "capabilityIds": [
        "MCP-CAP-0785",
        "MCP-CAP-0786",
        "MCP-CAP-0787",
        "MCP-CAP-0788",
        "MCP-CAP-0789"
      ]
    },
    {
      "id": "C02.02",
      "lot": "FILE",
      "family": "C02",
      "capabilityIds": [
        "MCP-CAP-0790",
        "MCP-CAP-0791",
        "MCP-CAP-0792",
        "MCP-CAP-0793",
        "MCP-CAP-0794",
        "MCP-CAP-0795"
      ]
    },
    {
      "id": "C02.03",
      "lot": "FILE",
      "family": "C02",
      "capabilityIds": [
        "MCP-CAP-0796",
        "MCP-CAP-0797",
        "MCP-CAP-0798",
        "MCP-CAP-0799",
        "MCP-CAP-0800",
        "MCP-CAP-0801",
        "MCP-CAP-0802"
      ]
    },
    {
      "id": "C03.01",
      "lot": "PLESK",
      "family": "C03",
      "capabilityIds": [
        "MCP-CAP-0803",
        "MCP-CAP-0804",
        "MCP-CAP-0805",
        "MCP-CAP-0806",
        "MCP-CAP-0807",
        "MCP-CAP-0808",
        "MCP-CAP-0809"
      ]
    },
    {
      "id": "C03.02",
      "lot": "PLESK",
      "family": "C03",
      "capabilityIds": [
        "MCP-CAP-0810",
        "MCP-CAP-0811",
        "MCP-CAP-0812",
        "MCP-CAP-0813",
        "MCP-CAP-0814",
        "MCP-CAP-0815"
      ]
    },
    {
      "id": "C03.03",
      "lot": "PLESK",
      "family": "C03",
      "capabilityIds": [
        "MCP-CAP-0816",
        "MCP-CAP-0817",
        "MCP-CAP-0818",
        "MCP-CAP-0819",
        "MCP-CAP-0820",
        "MCP-CAP-0821",
        "MCP-CAP-0822"
      ]
    },
    {
      "id": "C03.04",
      "lot": "PLESK",
      "family": "C03",
      "capabilityIds": [
        "MCP-CAP-0823",
        "MCP-CAP-0824",
        "MCP-CAP-0825",
        "MCP-CAP-0826",
        "MCP-CAP-0827"
      ]
    },
    {
      "id": "C04.01",
      "lot": "NET",
      "family": "C04",
      "capabilityIds": [
        "MCP-CAP-0828",
        "MCP-CAP-0829",
        "MCP-CAP-0830",
        "MCP-CAP-0831"
      ]
    },
    {
      "id": "C04.02",
      "lot": "NET",
      "family": "C04",
      "capabilityIds": [
        "MCP-CAP-0832",
        "MCP-CAP-0833",
        "MCP-CAP-0834",
        "MCP-CAP-0835"
      ]
    },
    {
      "id": "C05.01",
      "lot": "WEB",
      "family": "C05",
      "capabilityIds": [
        "MCP-CAP-0836",
        "MCP-CAP-0837",
        "MCP-CAP-0838",
        "MCP-CAP-0839",
        "MCP-CAP-0840"
      ]
    },
    {
      "id": "C05.02",
      "lot": "WEB",
      "family": "C05",
      "capabilityIds": [
        "MCP-CAP-0841",
        "MCP-CAP-0842"
      ]
    },
    {
      "id": "C06.01",
      "lot": "DB",
      "family": "C06",
      "capabilityIds": [
        "MCP-CAP-0843",
        "MCP-CAP-0844",
        "MCP-CAP-0845",
        "MCP-CAP-0846",
        "MCP-CAP-0847",
        "MCP-CAP-0848"
      ]
    },
    {
      "id": "C06.02",
      "lot": "DB",
      "family": "C06",
      "capabilityIds": [
        "MCP-CAP-0849",
        "MCP-CAP-0850",
        "MCP-CAP-0851",
        "MCP-CAP-0852"
      ]
    },
    {
      "id": "C06.03",
      "lot": "DB",
      "family": "C06",
      "capabilityIds": [
        "MCP-CAP-0853",
        "MCP-CAP-0854",
        "MCP-CAP-0855",
        "MCP-CAP-0856",
        "MCP-CAP-0857"
      ]
    },
    {
      "id": "C06.04",
      "lot": "DB",
      "family": "C06",
      "capabilityIds": [
        "MCP-CAP-0858",
        "MCP-CAP-0859",
        "MCP-CAP-0860",
        "MCP-CAP-0861",
        "MCP-CAP-0862",
        "MCP-CAP-0863",
        "MCP-CAP-0864"
      ]
    },
    {
      "id": "C07.01",
      "lot": "SVC",
      "family": "C07",
      "capabilityIds": [
        "MCP-CAP-0865",
        "MCP-CAP-0866",
        "MCP-CAP-0867",
        "MCP-CAP-0868",
        "MCP-CAP-0869"
      ]
    },
    {
      "id": "C07.02",
      "lot": "SVC",
      "family": "C07",
      "capabilityIds": [
        "MCP-CAP-0870",
        "MCP-CAP-0871",
        "MCP-CAP-0872",
        "MCP-CAP-0873",
        "MCP-CAP-0874",
        "MCP-CAP-0875",
        "MCP-CAP-0876",
        "MCP-CAP-0877",
        "MCP-CAP-0878",
        "MCP-CAP-0879"
      ]
    },
    {
      "id": "C08.01",
      "lot": "DOCKER",
      "family": "C08",
      "capabilityIds": [
        "MCP-CAP-0880",
        "MCP-CAP-0881",
        "MCP-CAP-0882",
        "MCP-CAP-0883",
        "MCP-CAP-0884",
        "MCP-CAP-0885",
        "MCP-CAP-0886",
        "MCP-CAP-0887"
      ]
    },
    {
      "id": "C08.02",
      "lot": "DOCKER",
      "family": "C08",
      "capabilityIds": [
        "MCP-CAP-0888",
        "MCP-CAP-0889",
        "MCP-CAP-0890",
        "MCP-CAP-0891",
        "MCP-CAP-0892"
      ]
    },
    {
      "id": "C08.03",
      "lot": "DOCKER",
      "family": "C08",
      "capabilityIds": [
        "MCP-CAP-0893",
        "MCP-CAP-0894",
        "MCP-CAP-0895"
      ]
    },
    {
      "id": "C09.01",
      "lot": "APP",
      "family": "C09",
      "capabilityIds": [
        "MCP-CAP-0896",
        "MCP-CAP-0897",
        "MCP-CAP-0898",
        "MCP-CAP-0899",
        "MCP-CAP-0900"
      ]
    },
    {
      "id": "C09.02",
      "lot": "APP",
      "family": "C09",
      "capabilityIds": [
        "MCP-CAP-0901",
        "MCP-CAP-0902",
        "MCP-CAP-0903",
        "MCP-CAP-0904",
        "MCP-CAP-0905",
        "MCP-CAP-0906"
      ]
    },
    {
      "id": "C09.03",
      "lot": "APP",
      "family": "C09",
      "capabilityIds": [
        "MCP-CAP-0907",
        "MCP-CAP-0908",
        "MCP-CAP-0909",
        "MCP-CAP-0910",
        "MCP-CAP-0911",
        "MCP-CAP-0912",
        "MCP-CAP-0913"
      ]
    },
    {
      "id": "C10.01",
      "lot": "SEC",
      "family": "C10",
      "capabilityIds": [
        "MCP-CAP-0914",
        "MCP-CAP-0915",
        "MCP-CAP-0916",
        "MCP-CAP-0917",
        "MCP-CAP-0918"
      ]
    },
    {
      "id": "C10.02",
      "lot": "SEC",
      "family": "C10",
      "capabilityIds": [
        "MCP-CAP-0919",
        "MCP-CAP-0920",
        "MCP-CAP-0921",
        "MCP-CAP-0922"
      ]
    },
    {
      "id": "C11.01",
      "lot": "NET",
      "family": "C11",
      "capabilityIds": [
        "MCP-CAP-0923",
        "MCP-CAP-0924",
        "MCP-CAP-0925",
        "MCP-CAP-0926",
        "MCP-CAP-0927",
        "MCP-CAP-0928",
        "MCP-CAP-0929"
      ]
    },
    {
      "id": "C11.02",
      "lot": "NET",
      "family": "C11",
      "capabilityIds": [
        "MCP-CAP-0930",
        "MCP-CAP-0931",
        "MCP-CAP-0932",
        "MCP-CAP-0933",
        "MCP-CAP-0934"
      ]
    },
    {
      "id": "C12.01",
      "lot": "AILM",
      "family": "C12",
      "capabilityIds": [
        "MCP-CAP-0935",
        "MCP-CAP-0936",
        "MCP-CAP-0937",
        "MCP-CAP-0938",
        "MCP-CAP-0939",
        "MCP-CAP-0940",
        "MCP-CAP-0941"
      ]
    },
    {
      "id": "C12.02",
      "lot": "AILM",
      "family": "C12",
      "capabilityIds": [
        "MCP-CAP-0942",
        "MCP-CAP-0943",
        "MCP-CAP-0944",
        "MCP-CAP-0945",
        "MCP-CAP-0946",
        "MCP-CAP-0947",
        "MCP-CAP-0948"
      ]
    },
    {
      "id": "C13.01",
      "lot": "FLOW",
      "family": "C13",
      "capabilityIds": [
        "MCP-CAP-0949",
        "MCP-CAP-0950",
        "MCP-CAP-0951",
        "MCP-CAP-0952",
        "MCP-CAP-0953"
      ]
    },
    {
      "id": "C13.02",
      "lot": "FLOW",
      "family": "C13",
      "capabilityIds": [
        "MCP-CAP-0954",
        "MCP-CAP-0955",
        "MCP-CAP-0956",
        "MCP-CAP-0957",
        "MCP-CAP-0958"
      ]
    },
    {
      "id": "C14.01",
      "lot": "REG",
      "family": "C14",
      "capabilityIds": [
        "MCP-CAP-0959",
        "MCP-CAP-0960",
        "MCP-CAP-0961",
        "MCP-CAP-0962",
        "MCP-CAP-0963"
      ]
    },
    {
      "id": "C14.02",
      "lot": "REG",
      "family": "C14",
      "capabilityIds": [
        "MCP-CAP-0964",
        "MCP-CAP-0965",
        "MCP-CAP-0966",
        "MCP-CAP-0967"
      ]
    }
  ],
  "historical": [
    {
      "id": "MCP-NATIVE-0001",
      "name": "amf_registry_native_chunk",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "4759f15e1f4e856e48bdce5e555cda5495f3e34d55a46c723808ef5bd15b500b",
      "currentDigest": "4759f15e1f4e856e48bdce5e555cda5495f3e34d55a46c723808ef5bd15b500b"
    },
    {
      "id": "MCP-NATIVE-0002",
      "name": "amf_registry_native_export",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "9d4eb96ce8e1a52a41d4ef9523da49d820b229e3a12453f24807f415d48dc0ab",
      "currentDigest": "9d4eb96ce8e1a52a41d4ef9523da49d820b229e3a12453f24807f415d48dc0ab"
    },
    {
      "id": "MCP-NATIVE-0003",
      "name": "amf_registry_native_info",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "2b15514da5ab86fa9700a7bf3db6b0d0e0fc24f70f868257c7c5f438f2a30b49",
      "currentDigest": "2b15514da5ab86fa9700a7bf3db6b0d0e0fc24f70f868257c7c5f438f2a30b49"
    },
    {
      "id": "MCP-NATIVE-0004",
      "name": "amf_registry_publish_download",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "edbd7f5c8eea033b92ed06cc93d78866fb9ccaf2e8e56ad2ef1efef2e9d42711",
      "currentDigest": "edbd7f5c8eea033b92ed06cc93d78866fb9ccaf2e8e56ad2ef1efef2e9d42711"
    },
    {
      "id": "MCP-NATIVE-0005",
      "name": "brvm_container_logs_s2",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "a00959af13bfc57e24ce3fb3ac9e9ada1879626086753b15c1625928e414accf",
      "currentDigest": "a00959af13bfc57e24ce3fb3ac9e9ada1879626086753b15c1625928e414accf"
    },
    {
      "id": "MCP-NATIVE-0006",
      "name": "brvm_run_sql_readonly_s2",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "f4ed020b0f7001b23cd7d294536d10dc1b7d58a7db1d048ad908ac60406b67f7",
      "currentDigest": "f4ed020b0f7001b23cd7d294536d10dc1b7d58a7db1d048ad908ac60406b67f7"
    },
    {
      "id": "MCP-NATIVE-0007",
      "name": "check_disk_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "5ecf83b5861f743f436558c334a4c42f9291b7faa42a43c1ab1b30149a142a17",
      "currentDigest": "5ecf83b5861f743f436558c334a4c42f9291b7faa42a43c1ab1b30149a142a17"
    },
    {
      "id": "MCP-NATIVE-0008",
      "name": "check_disk_s2",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "49517344893e35b46dad45d2e7d76747a29d20a279b25fb336efee5f39762abe",
      "currentDigest": "49517344893e35b46dad45d2e7d76747a29d20a279b25fb336efee5f39762abe"
    },
    {
      "id": "MCP-NATIVE-0009",
      "name": "cleanup_cache_preflight_funds_s2",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "a3ee3801065419150991810d65d851ec7c3e318412062285a542f0ea1ab0a77b",
      "currentDigest": "a3ee3801065419150991810d65d851ec7c3e318412062285a542f0ea1ab0a77b"
    },
    {
      "id": "MCP-NATIVE-0010",
      "name": "cleanup_plan_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "0fca0ebee227f7e1376cb659d34ac16d46cf03fa23efbc8212f663b68f0f0552",
      "currentDigest": "0fca0ebee227f7e1376cb659d34ac16d46cf03fa23efbc8212f663b68f0f0552"
    },
    {
      "id": "MCP-NATIVE-0011",
      "name": "cleanup_plan_s2",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "5a128ac23e61a94de43c2f820a40623ce336d69424a63bd016733f2fda073b35",
      "currentDigest": "5a128ac23e61a94de43c2f820a40623ce336d69424a63bd016733f2fda073b35"
    },
    {
      "id": "MCP-NATIVE-0012",
      "name": "cleanup_s2_leaf_preflight",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "483139d06d31c67ff3fdd0ee99ed222b2eb34061b916670c964d3f1a86162f8e",
      "currentDigest": "483139d06d31c67ff3fdd0ee99ed222b2eb34061b916670c964d3f1a86162f8e"
    },
    {
      "id": "MCP-NATIVE-0013",
      "name": "cleanup_s2_leaf_quarantine",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "1311bf9027de21176f0dcdff6858afb70ccc1adfff66d878b84ebab8b7b583ba",
      "currentDigest": "1311bf9027de21176f0dcdff6858afb70ccc1adfff66d878b84ebab8b7b583ba"
    },
    {
      "id": "MCP-NATIVE-0014",
      "name": "curl_domain",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "a4ba7935cb3eec6a7ec2037ed1f4bd62353233ebd89810ea73793af4b70f471b",
      "currentDigest": "a4ba7935cb3eec6a7ec2037ed1f4bd62353233ebd89810ea73793af4b70f471b"
    },
    {
      "id": "MCP-NATIVE-0015",
      "name": "deploy_brvm_s2",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "dda4328451dce572ac5fe3f321b189c71ed285955dd9a95d2406f4d19219794d",
      "currentDigest": "dda4328451dce572ac5fe3f321b189c71ed285955dd9a95d2406f4d19219794d"
    },
    {
      "id": "MCP-NATIVE-0016",
      "name": "deploy_project_s2",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "490639b64460ac76bb3ff35154a2550a26cc84db5c8ec16989a94f44cc04ba6b",
      "currentDigest": "490639b64460ac76bb3ff35154a2550a26cc84db5c8ec16989a94f44cc04ba6b"
    },
    {
      "id": "MCP-NATIVE-0017",
      "name": "deploy_sadiaaf_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "e9c67e7683ec387d054efc4fdf97ee16410b278002bc8dfd4a9de4b927e82856",
      "currentDigest": "e9c67e7683ec387d054efc4fdf97ee16410b278002bc8dfd4a9de4b927e82856"
    },
    {
      "id": "MCP-NATIVE-0018",
      "name": "docker_status_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "e3a071988ebb22e0ac994b507274bf7367d2968a8e8726f56ae1374518eeb915",
      "currentDigest": "e3a071988ebb22e0ac994b507274bf7367d2968a8e8726f56ae1374518eeb915"
    },
    {
      "id": "MCP-NATIVE-0019",
      "name": "docker_status_s2",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "055ff2107c8ddc55d9d4e03a34f0f0aa623735349e59bd45ae2022d1a3eddc92",
      "currentDigest": "055ff2107c8ddc55d9d4e03a34f0f0aa623735349e59bd45ae2022d1a3eddc92"
    },
    {
      "id": "MCP-NATIVE-0020",
      "name": "exec_repo_script_s2",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "72a404645caaa43542c5de649d00ea21f387794f46d028a06279e12a55463456",
      "currentDigest": "72a404645caaa43542c5de649d00ea21f387794f46d028a06279e12a55463456"
    },
    {
      "id": "MCP-NATIVE-0021",
      "name": "get_project_context",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "7d5dfe7d5413664de77683dfea7cc457e9be957afc8ea0e9b965c2d33a2c0f80",
      "currentDigest": "7d5dfe7d5413664de77683dfea7cc457e9be957afc8ea0e9b965c2d33a2c0f80"
    },
    {
      "id": "MCP-NATIVE-0022",
      "name": "get_write_tools_context",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "4e8d5f89b7a0768bf83a46f7e26e4b3729591f650ed318e9d1c4fd5abfcdf355",
      "currentDigest": "4e8d5f89b7a0768bf83a46f7e26e4b3729591f650ed318e9d1c4fd5abfcdf355"
    },
    {
      "id": "MCP-NATIVE-0023",
      "name": "git_pull_project_s2",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "9b66c3cd2835225aced191541302d555b3bcf93691eff5561a9898defe680102",
      "currentDigest": "9b66c3cd2835225aced191541302d555b3bcf93691eff5561a9898defe680102"
    },
    {
      "id": "MCP-NATIVE-0024",
      "name": "git_status_project_s2",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "186bf89bb76d5f86ffa5c0c2acbd2c43d6600793deb231fa60303863a78715d0",
      "currentDigest": "186bf89bb76d5f86ffa5c0c2acbd2c43d6600793deb231fa60303863a78715d0"
    },
    {
      "id": "MCP-CAP-0580",
      "name": "github_account_inventory",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "472170dd3a2088b679a37a1a17b377da673c49f45e8ebec43666622b3b9a8c51",
      "currentDigest": "472170dd3a2088b679a37a1a17b377da673c49f45e8ebec43666622b3b9a8c51"
    },
    {
      "id": "MCP-NATIVE-0025",
      "name": "github_compare_refs",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "5f9bd7c81628fac37fbc164e2aec1a48098bae94cb8d714805a89bea0917872b",
      "currentDigest": "5f9bd7c81628fac37fbc164e2aec1a48098bae94cb8d714805a89bea0917872b"
    },
    {
      "id": "MCP-CAP-0591",
      "name": "github_create_branch",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "14cc16b6a62eece3c8db4513951e5d730d3cd92205da0dad2d74811a022f0bd9",
      "currentDigest": "14cc16b6a62eece3c8db4513951e5d730d3cd92205da0dad2d74811a022f0bd9"
    },
    {
      "id": "MCP-CAP-0592",
      "name": "github_create_commit",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "efd3eaee0754beadc90e7ef67907fc32b9bbebb293c091c425ce107dd3652f7d",
      "currentDigest": "efd3eaee0754beadc90e7ef67907fc32b9bbebb293c091c425ce107dd3652f7d"
    },
    {
      "id": "MCP-CAP-0593",
      "name": "github_create_or_update_file",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "28b39f6f610629d018a47301fd2b301821187c0762ca88d23167c54410f7ad69",
      "currentDigest": "28b39f6f610629d018a47301fd2b301821187c0762ca88d23167c54410f7ad69"
    },
    {
      "id": "MCP-CAP-0606",
      "name": "github_create_pull_request",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "d79bcb45bfd0d644c956cbd43872dacea085df802346a5ab2f9067a96ca0a7a4",
      "currentDigest": "d79bcb45bfd0d644c956cbd43872dacea085df802346a5ab2f9067a96ca0a7a4"
    },
    {
      "id": "MCP-NATIVE-0026",
      "name": "github_durable_accounts_inventory",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "9731b4be79231898f089f454bbfb321cba83feebaa88671c84613d9d649d70d1",
      "currentDigest": "9731b4be79231898f089f454bbfb321cba83feebaa88671c84613d9d649d70d1"
    },
    {
      "id": "MCP-NATIVE-0027",
      "name": "github_durable_accounts_status",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "318ef624bb42b6a0e1a3dda9e65f4034ee8562ba071efa60d150cf884671d9c6",
      "currentDigest": "318ef624bb42b6a0e1a3dda9e65f4034ee8562ba071efa60d150cf884671d9c6"
    },
    {
      "id": "MCP-CAP-0584",
      "name": "github_get_branch_state",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "d037667d5fb4226423dead8d77f8ca2608822f63499e13e058111ccb328a2880",
      "currentDigest": "d037667d5fb4226423dead8d77f8ca2608822f63499e13e058111ccb328a2880"
    },
    {
      "id": "MCP-NATIVE-0028",
      "name": "github_get_commit_checks",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "b00691a419bf5adc92a8fa9933d5ebdbad0a84d13b4dc620ef4bfddce4dd6ffa",
      "currentDigest": "b00691a419bf5adc92a8fa9933d5ebdbad0a84d13b4dc620ef4bfddce4dd6ffa"
    },
    {
      "id": "MCP-CAP-0585",
      "name": "github_get_commit_state",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "534b71960bd1a6e8ac20baa3ae5546ef4edce21dad22b9702d7e0fce41bb0c4c",
      "currentDigest": "534b71960bd1a6e8ac20baa3ae5546ef4edce21dad22b9702d7e0fce41bb0c4c"
    },
    {
      "id": "MCP-NATIVE-0029",
      "name": "github_get_commits",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "66fa9b32a8659109cf14d64ba85ffe26fa6ee75d188296cc7520da68121c1860",
      "currentDigest": "66fa9b32a8659109cf14d64ba85ffe26fa6ee75d188296cc7520da68121c1860"
    },
    {
      "id": "MCP-CAP-0596",
      "name": "github_get_deployments",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "c1eeb443309f76307bbbe656b26bacc6ae76bcb98fc93138312eebe4bbfe5b26",
      "currentDigest": "c1eeb443309f76307bbbe656b26bacc6ae76bcb98fc93138312eebe4bbfe5b26"
    },
    {
      "id": "MCP-CAP-0609",
      "name": "github_get_pull_request_reviews",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "ee33d6da8c198c00e9a2dffa954153082508feb4ce90e6ca71ad498cb78668ee",
      "currentDigest": "ee33d6da8c198c00e9a2dffa954153082508feb4ce90e6ca71ad498cb78668ee"
    },
    {
      "id": "MCP-CAP-0607",
      "name": "github_get_pull_request_state",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "7f6ec30bac4b7b554b2ce0bdae6834bcf75bf3dd93d16cad027c795441d76ace",
      "currentDigest": "7f6ec30bac4b7b554b2ce0bdae6834bcf75bf3dd93d16cad027c795441d76ace"
    },
    {
      "id": "MCP-CAP-0595",
      "name": "github_get_releases",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "ea1edfb5f0bc09b0314d370ee223fd644f25b09c4bb6e3578e36e1363c5bb5b8",
      "currentDigest": "ea1edfb5f0bc09b0314d370ee223fd644f25b09c4bb6e3578e36e1363c5bb5b8"
    },
    {
      "id": "MCP-CAP-0582",
      "name": "github_get_repository_state",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "8cfe824f46c9d6eb9681581990b9acca429fea103ed11af3506b9ad507815236",
      "currentDigest": "8cfe824f46c9d6eb9681581990b9acca429fea103ed11af3506b9ad507815236"
    },
    {
      "id": "MCP-CAP-0588",
      "name": "github_get_required_checks",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "0401d85c3567ebab052333b3cdebfec02ebc4e55b879706cc384346579212353",
      "currentDigest": "0401d85c3567ebab052333b3cdebfec02ebc4e55b879706cc384346579212353"
    },
    {
      "id": "MCP-CAP-0610",
      "name": "github_get_review_threads",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "4e077701ffb63be57811e6d1e4423528a4900bbe10ed443441f74831f50f9fda",
      "currentDigest": "4e077701ffb63be57811e6d1e4423528a4900bbe10ed443441f74831f50f9fda"
    },
    {
      "id": "MCP-CAP-0587",
      "name": "github_get_rulesets",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "839e51a705ba5118f9fb3731f5f93a6445ecc0fbec87cbe2a8cb2c3358c6bd7b",
      "currentDigest": "839e51a705ba5118f9fb3731f5f93a6445ecc0fbec87cbe2a8cb2c3358c6bd7b"
    },
    {
      "id": "MCP-CAP-0586",
      "name": "github_get_tree",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "66dc3c6aa8cfa5392fe2a3baa44e46f0980d470ddde1627d576ec7407e7eef5a",
      "currentDigest": "66dc3c6aa8cfa5392fe2a3baa44e46f0980d470ddde1627d576ec7407e7eef5a"
    },
    {
      "id": "MCP-CAP-0594",
      "name": "github_get_webhooks",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "6fca048b4124bd2f763fea062026da6d8f33c9b987762f7270c1d2ea9f01d0ec",
      "currentDigest": "6fca048b4124bd2f763fea062026da6d8f33c9b987762f7270c1d2ea9f01d0ec"
    },
    {
      "id": "MCP-NATIVE-0030",
      "name": "github_get_workflow_runs",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "fa71a06864d6107b77b60798c9392644519001219fa004e4a9a09bbb44e5fd27",
      "currentDigest": "fa71a06864d6107b77b60798c9392644519001219fa004e4a9a09bbb44e5fd27"
    },
    {
      "id": "MCP-CAP-0608",
      "name": "github_mark_pr_ready",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "c50ea2e2543cb7fb41294a90a6110f903005cf10014ef81be2dca4558c5d8b04",
      "currentDigest": "c50ea2e2543cb7fb41294a90a6110f903005cf10014ef81be2dca4558c5d8b04"
    },
    {
      "id": "MCP-CAP-0616",
      "name": "github_merge_pull_request",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "6bf4b63b7c62143397c0e7aac4ddcd609b9657dc0156ab010a89ac02ac1fe212",
      "currentDigest": "6bf4b63b7c62143397c0e7aac4ddcd609b9657dc0156ab010a89ac02ac1fe212"
    },
    {
      "id": "MCP-CAP-0581",
      "name": "github_org_inventory",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "abe1a1641a631b428597968edc9af5f75dfaf731ea93703a1212343da38e04b7",
      "currentDigest": "abe1a1641a631b428597968edc9af5f75dfaf731ea93703a1212343da38e04b7"
    },
    {
      "id": "MCP-NATIVE-0031",
      "name": "github_pr_authorization_diagnostic",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "3468afd62e7acd4cdefff09fe6f2df2904d82baf87c05b82109a341bbb0eeb91",
      "currentDigest": "3468afd62e7acd4cdefff09fe6f2df2904d82baf87c05b82109a341bbb0eeb91"
    },
    {
      "id": "MCP-NATIVE-0032",
      "name": "github_project_access_preflight",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "5436c353e5a4a256f78f8dfa119c066c61c187a76d04a3cd5782d67aff8d8690",
      "currentDigest": "5436c353e5a4a256f78f8dfa119c066c61c187a76d04a3cd5782d67aff8d8690"
    },
    {
      "id": "MCP-NATIVE-0033",
      "name": "github_project_v2_inventory",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "fcc1c2ce609febaf7603a2a45a811e8af601a3857a93f64555f06e06fc1ec7e2",
      "currentDigest": "fcc1c2ce609febaf7603a2a45a811e8af601a3857a93f64555f06e06fc1ec7e2"
    },
    {
      "id": "MCP-NATIVE-0034",
      "name": "github_project_v2_workflow_catalogue",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "455f8f46736194a00ad614281153aefaff61a30f7c30e01b4b0ad60118de81c4",
      "currentDigest": "455f8f46736194a00ad614281153aefaff61a30f7c30e01b4b0ad60118de81c4"
    },
    {
      "id": "MCP-NATIVE-0035",
      "name": "github_project_v2_workflow_preflight",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "2f053569c88b2696e393a413bad4591d90b92c8e96b13f63402c5f95581b4a07",
      "currentDigest": "2f053569c88b2696e393a413bad4591d90b92c8e96b13f63402c5f95581b4a07"
    },
    {
      "id": "MCP-NATIVE-0036",
      "name": "github_project_v2_workflow_run_readonly",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "7a187ee97738c815248533416ffecdb30ded7a9649d460d7bb138e8352599186",
      "currentDigest": "7a187ee97738c815248533416ffecdb30ded7a9649d460d7bb138e8352599186"
    },
    {
      "id": "MCP-NATIVE-0037",
      "name": "github_registry_v2_dry_run",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "b2d16db1477861e712b3aa9386c4f1d6331f68592273c920fb37e2ba4ac67671",
      "currentDigest": "b2d16db1477861e712b3aa9386c4f1d6331f68592273c920fb37e2ba4ac67671"
    },
    {
      "id": "MCP-CAP-0612",
      "name": "github_reply_review_thread",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "b1d8fdfae09f7fcaa9a723a5dc2d8c93e162b7bc44ee42ef8bd0664517ea9064",
      "currentDigest": "b1d8fdfae09f7fcaa9a723a5dc2d8c93e162b7bc44ee42ef8bd0664517ea9064"
    },
    {
      "id": "MCP-CAP-0613",
      "name": "github_resolve_review_thread",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "2ba7fe37f97330db52be16afe35c1c9ac7cd96f3a036c74ca5d5e956fb8810de",
      "currentDigest": "2ba7fe37f97330db52be16afe35c1c9ac7cd96f3a036c74ca5d5e956fb8810de"
    },
    {
      "id": "MCP-NATIVE-0038",
      "name": "inspect_sadiaaf_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "a956a89c02d023bb5bb4599bb0713818cc4a87f08a71ab66f170f9b0e8b304d8",
      "currentDigest": "a956a89c02d023bb5bb4599bb0713818cc4a87f08a71ab66f170f9b0e8b304d8"
    },
    {
      "id": "MCP-NATIVE-0039",
      "name": "legacy_funds_api_status_s2",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "881c675de81713ca89b43be21b11c0e78b2f92185944af3e82a1c567e60f0080",
      "currentDigest": "881c675de81713ca89b43be21b11c0e78b2f92185944af3e82a1c567e60f0080"
    },
    {
      "id": "MCP-NATIVE-0040",
      "name": "legacy_funds_api_test_s2",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "268736224d9eac6fb2d079bc86eed3cb6dbb176e5a706c0a98d1088f4c27ee2e",
      "currentDigest": "268736224d9eac6fb2d079bc86eed3cb6dbb176e5a706c0a98d1088f4c27ee2e"
    },
    {
      "id": "MCP-NATIVE-0041",
      "name": "legacy_funds_frontend_build_s2",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "d5af6bdf16d25aaf44adc2ce12a649cf56af74d827f3d9684782fa820f92e432",
      "currentDigest": "d5af6bdf16d25aaf44adc2ce12a649cf56af74d827f3d9684782fa820f92e432"
    },
    {
      "id": "MCP-NATIVE-0042",
      "name": "legacy_funds_frontend_status_s2",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "31639fbe89f1c2717bdb591556794a141d75c70b55beb9b4d9dea7cd71f65e03",
      "currentDigest": "31639fbe89f1c2717bdb591556794a141d75c70b55beb9b4d9dea7cd71f65e03"
    },
    {
      "id": "MCP-NATIVE-0043",
      "name": "legacy_vhost_commit_push_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "1aeaa2b63b172793d2a04ef2a444e4fe2cf1a12d78292493922ec8956f93fd2a",
      "currentDigest": "1aeaa2b63b172793d2a04ef2a444e4fe2cf1a12d78292493922ec8956f93fd2a"
    },
    {
      "id": "MCP-NATIVE-0044",
      "name": "legacy_vhost_delete_path_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "f22a485fbd5f673e9a9030028e40dba9aff3c90380edeebad564001c902ad0f0",
      "currentDigest": "f22a485fbd5f673e9a9030028e40dba9aff3c90380edeebad564001c902ad0f0"
    },
    {
      "id": "MCP-NATIVE-0045",
      "name": "legacy_vhost_deploy_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "5a93cabe39fca40a075c35afcda6b9b45e43849c0d0c58292451bf9cd2a96b94",
      "currentDigest": "5a93cabe39fca40a075c35afcda6b9b45e43849c0d0c58292451bf9cd2a96b94"
    },
    {
      "id": "MCP-NATIVE-0046",
      "name": "legacy_vhost_git_init_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "0497bc2c0172f138d615bc7798846529554a2237eecc69a8d98a188c38042957",
      "currentDigest": "0497bc2c0172f138d615bc7798846529554a2237eecc69a8d98a188c38042957"
    },
    {
      "id": "MCP-NATIVE-0047",
      "name": "legacy_vhost_git_status_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "57cde2372523cc1e0b5142a86c3bc9e6b20c505887bcc4b802e7c380559fee93",
      "currentDigest": "57cde2372523cc1e0b5142a86c3bc9e6b20c505887bcc4b802e7c380559fee93"
    },
    {
      "id": "MCP-NATIVE-0048",
      "name": "legacy_vhost_inventory_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "6b049312c51a4e94f8ba23bdb08feb9d8fcbccc9ef97e16c69d7943496ee7de6",
      "currentDigest": "6b049312c51a4e94f8ba23bdb08feb9d8fcbccc9ef97e16c69d7943496ee7de6"
    },
    {
      "id": "MCP-NATIVE-0049",
      "name": "legacy_vhost_purge_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "baf1042ae25817c2494e596366fed63c16e31dafca999ff63a56bb11eb43d9a1",
      "currentDigest": "baf1042ae25817c2494e596366fed63c16e31dafca999ff63a56bb11eb43d9a1"
    },
    {
      "id": "MCP-NATIVE-0050",
      "name": "legacy_vhost_quality_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "471b45090d5e62d70b18a5a532787724bab2e0d754c72de96e3a54318d040646",
      "currentDigest": "471b45090d5e62d70b18a5a532787724bab2e0d754c72de96e3a54318d040646"
    },
    {
      "id": "MCP-NATIVE-0051",
      "name": "legacy_vhost_read_file_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "c3c0d1289a5ca7298bf6d6a09d608acb4986302b95535f90bca17375b0ec3580",
      "currentDigest": "c3c0d1289a5ca7298bf6d6a09d608acb4986302b95535f90bca17375b0ec3580"
    },
    {
      "id": "MCP-NATIVE-0052",
      "name": "legacy_vhost_search_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "5e976febcbe3e7fe1e30ef47f67546ffcbecbf61afe678b5eeb5111bc34c6c09",
      "currentDigest": "5e976febcbe3e7fe1e30ef47f67546ffcbecbf61afe678b5eeb5111bc34c6c09"
    },
    {
      "id": "MCP-NATIVE-0053",
      "name": "legacy_vhost_write_file_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "f4e1cb2bc1241bf5aa6aa86b02e2003a075597c1bf206e2801f8ff2ba1636020",
      "currentDigest": "f4e1cb2bc1241bf5aa6aa86b02e2003a075597c1bf206e2801f8ff2ba1636020"
    },
    {
      "id": "MCP-NATIVE-0054",
      "name": "legacy_vhosts_context_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "bd63cb0a27dd34fd298ca09b6827e10c8d703edfa9ce2c75a23ba32f067b43d5",
      "currentDigest": "bd63cb0a27dd34fd298ca09b6827e10c8d703edfa9ce2c75a23ba32f067b43d5"
    },
    {
      "id": "MCP-NATIVE-0055",
      "name": "list_backups_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "d7b9bdab4696a8013e500f3bbfb09845fc07868a32e2e6d56a933ce1b8df6dc5",
      "currentDigest": "d7b9bdab4696a8013e500f3bbfb09845fc07868a32e2e6d56a933ce1b8df6dc5"
    },
    {
      "id": "MCP-NATIVE-0056",
      "name": "list_backups_s2",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "a32eef6060c9b7ca864c87e39011a156761a653fc0ec7378af30ec58b78f8237",
      "currentDigest": "a32eef6060c9b7ca864c87e39011a156761a653fc0ec7378af30ec58b78f8237"
    },
    {
      "id": "MCP-NATIVE-0057",
      "name": "list_domains_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "f05fb209f451777ee44ff71ecbc0f777e1c3508a213aa3cb649ee11d71163202",
      "currentDigest": "f05fb209f451777ee44ff71ecbc0f777e1c3508a213aa3cb649ee11d71163202"
    },
    {
      "id": "MCP-NATIVE-0058",
      "name": "list_domains_s2",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "2767bdc7c9fd34cb78b0738fe872cb38d2c53ce2a2188d58edbd877b4931c499",
      "currentDigest": "2767bdc7c9fd34cb78b0738fe872cb38d2c53ce2a2188d58edbd877b4931c499"
    },
    {
      "id": "MCP-NATIVE-0059",
      "name": "list_large_files_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "b0ea3f170f980cc8a9790bee515a4110be1c33ed6db060b2f1f282c6df9f850c",
      "currentDigest": "b0ea3f170f980cc8a9790bee515a4110be1c33ed6db060b2f1f282c6df9f850c"
    },
    {
      "id": "MCP-NATIVE-0060",
      "name": "list_large_files_s2",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "7f2e43c789b05518f90e624559abca8930d965ffff74fcd5a8e19cbc06b0f301",
      "currentDigest": "7f2e43c789b05518f90e624559abca8930d965ffff74fcd5a8e19cbc06b0f301"
    },
    {
      "id": "MCP-NATIVE-0061",
      "name": "list_mcp_code_files_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "914d3d602ce1f148e9d79e533c2b1d52b7667ea2ffb1033739fbcbda75ce1322",
      "currentDigest": "914d3d602ce1f148e9d79e533c2b1d52b7667ea2ffb1033739fbcbda75ce1322"
    },
    {
      "id": "MCP-NATIVE-0062",
      "name": "logs_legacy_funds_api_s2",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "28a8e9f1947e268ac5dcc8dd069d309a0696720ae8e0aea6ed06f5129b0a514e",
      "currentDigest": "28a8e9f1947e268ac5dcc8dd069d309a0696720ae8e0aea6ed06f5129b0a514e"
    },
    {
      "id": "MCP-NATIVE-0063",
      "name": "logs_legacy_funds_frontend_s2",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "327fb9911f302f175785cf5babf9f1cf1c690baff1b2daf881b6699a225401e5",
      "currentDigest": "327fb9911f302f175785cf5babf9f1cf1c690baff1b2daf881b6699a225401e5"
    },
    {
      "id": "MCP-NATIVE-0064",
      "name": "mcp_acknowledge_governed_context",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "96e318f8ad42847b9dff14bc42abacc1a06c8c09c606ad9784102f42a1187aba",
      "currentDigest": "96e318f8ad42847b9dff14bc42abacc1a06c8c09c606ad9784102f42a1187aba"
    },
    {
      "id": "MCP-CAP-0196",
      "name": "mcp_acquire_governed_lock",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "4e930712edcdb441f75d5bd6e9cece9131adc8463590ef80e7ce5a2681ee5eab",
      "currentDigest": "4e930712edcdb441f75d5bd6e9cece9131adc8463590ef80e7ce5a2681ee5eab"
    },
    {
      "id": "MCP-NATIVE-0065",
      "name": "mcp_attest_client_tool_surface",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "54ff12b324b109689cdb026e92c1255cea7d99623b017606252b0733a58aa5c3",
      "currentDigest": "54ff12b324b109689cdb026e92c1255cea7d99623b017606252b0733a58aa5c3"
    },
    {
      "id": "MCP-NATIVE-0066",
      "name": "mcp_bridge",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "732cf318f17288c2772b2aea87b5e519d6ca81d646233d5fc39d36431ff4ea78",
      "currentDigest": "732cf318f17288c2772b2aea87b5e519d6ca81d646233d5fc39d36431ff4ea78"
    },
    {
      "id": "MCP-NATIVE-0067",
      "name": "mcp_build_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "2d443639439b36402499cc86adc0f871dcb9e19eebd698e578e0e83d77fd1655",
      "currentDigest": "2d443639439b36402499cc86adc0f871dcb9e19eebd698e578e0e83d77fd1655"
    },
    {
      "id": "MCP-CAP-0206",
      "name": "mcp_claim_next_governed_task",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "6d4cf8eb6d245251cedb95ded1feee87c66d7e9bba2bd5067e85f28b15ccb929",
      "currentDigest": "6d4cf8eb6d245251cedb95ded1feee87c66d7e9bba2bd5067e85f28b15ccb929"
    },
    {
      "id": "MCP-CAP-0193",
      "name": "mcp_close_governed_session",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "725bfcb53dd3d6ca06e5fbbc7648642ce104027d906713dc1fa54be8f70b0e96",
      "currentDigest": "725bfcb53dd3d6ca06e5fbbc7648642ce104027d906713dc1fa54be8f70b0e96"
    },
    {
      "id": "MCP-NATIVE-0068",
      "name": "mcp_container_logs_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "f768b8a2b3f03c4423139883b1367c55b9dc7d067ccc47a93e9bcc9b8ca7e24b",
      "currentDigest": "f768b8a2b3f03c4423139883b1367c55b9dc7d067ccc47a93e9bcc9b8ca7e24b"
    },
    {
      "id": "MCP-CAP-0722",
      "name": "mcp_create_governed_checkpoint",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "2ca1f2adf4b1373cec2da0a78a816daab2f4de5484718dec1176c136c71eed18",
      "currentDigest": "2ca1f2adf4b1373cec2da0a78a816daab2f4de5484718dec1176c136c71eed18"
    },
    {
      "id": "MCP-CAP-0172",
      "name": "mcp_diagnose_missing_capability",
      "origin": "PR511",
      "profile": "S+H",
      "initialDigest": "-",
      "currentDigest": "4706b0b471ed7a2c126502db02b76fa77b968dc84c5ba58f9761e425ef86b577"
    },
    {
      "id": "MCP-CAP-0153",
      "name": "mcp_discover_capabilities",
      "origin": "PR511",
      "profile": "S+H",
      "initialDigest": "-",
      "currentDigest": "5a086228eb558e43e94390788eb5557ce1c891e417002d198eaacd338649b507"
    },
    {
      "id": "MCP-NATIVE-0069",
      "name": "mcp_e2_activate",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "a1508c2b51e045f5da9d1a1f90a69b9ec6c0ca523f6b6c56c4888884bdf13fdd",
      "currentDigest": "a1508c2b51e045f5da9d1a1f90a69b9ec6c0ca523f6b6c56c4888884bdf13fdd"
    },
    {
      "id": "MCP-NATIVE-0070",
      "name": "mcp_e2_list_continuities",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "a30cc34e96b9828764548b14aa8f4d5035eee6f05a1ba29478a13f502b93ea5a",
      "currentDigest": "a30cc34e96b9828764548b14aa8f4d5035eee6f05a1ba29478a13f502b93ea5a"
    },
    {
      "id": "MCP-NATIVE-0071",
      "name": "mcp_e2_reconcile_preflight",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "a48a03d30ca73e6377128df22a29f24033e2c6eec96b2df173d5c5406be048dc",
      "currentDigest": "a48a03d30ca73e6377128df22a29f24033e2c6eec96b2df173d5c5406be048dc"
    },
    {
      "id": "MCP-NATIVE-0072",
      "name": "mcp_e2_recover_continuity",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "649a995aa80144bb97e9cb2e7b46e262ca88ad6f6d20860fa1cba5ee6a293242",
      "currentDigest": "649a995aa80144bb97e9cb2e7b46e262ca88ad6f6d20860fa1cba5ee6a293242"
    },
    {
      "id": "MCP-NATIVE-0073",
      "name": "mcp_e2_select_chantier",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "7d00fde37459086327ae7d7673dcf8af71955dae9fd7f5998b674100048290a8",
      "currentDigest": "7d00fde37459086327ae7d7673dcf8af71955dae9fd7f5998b674100048290a8"
    },
    {
      "id": "MCP-CAP-0165",
      "name": "mcp_get_capability_catalogue",
      "origin": "PR504",
      "profile": "S+H",
      "initialDigest": "-",
      "currentDigest": "9c98aea151437b94bdad4335a9d7a4d98e5b82e6cb4a97b71a3c9212da8bee81"
    },
    {
      "id": "MCP-CAP-0155",
      "name": "mcp_get_capability_contract",
      "origin": "PR504",
      "profile": "S+H",
      "initialDigest": "-",
      "currentDigest": "612874093b99e94756c15211e882c54cec10ea153206fe17c281bd200de1fdba"
    },
    {
      "id": "MCP-CAP-0171",
      "name": "mcp_get_capability_coverage",
      "origin": "PR511",
      "profile": "S+H",
      "initialDigest": "-",
      "currentDigest": "f72479363403f04a27d4942398143b23d4e3ce839ad444a66eced091f3f90934"
    },
    {
      "id": "MCP-CAP-0163",
      "name": "mcp_get_capability_version",
      "origin": "PR511",
      "profile": "S+H",
      "initialDigest": "-",
      "currentDigest": "8763f08c75fb35502a9b483513caca6f1c66a0c6b1b60dd70a82dbf3fa27b5e6"
    },
    {
      "id": "MCP-CAP-0721",
      "name": "mcp_get_current_state_inventory",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "20a9861ac28faa311c2365fff7929ce220fafde8dad8d1ea24abedad912e9275",
      "currentDigest": "20a9861ac28faa311c2365fff7929ce220fafde8dad8d1ea24abedad912e9275"
    },
    {
      "id": "MCP-NATIVE-0074",
      "name": "mcp_get_governed_context",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "01354d532be3d2e2b307b85e247c67c2111aa85b6115279549642d8b372c31f8",
      "currentDigest": "01354d532be3d2e2b307b85e247c67c2111aa85b6115279549642d8b372c31f8"
    },
    {
      "id": "MCP-CAP-0194",
      "name": "mcp_get_governed_session",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "2d08c0003ad4f6cbc7afedf55b02eda03eee514533e66307f48db011f8bed8c6",
      "currentDigest": "2d08c0003ad4f6cbc7afedf55b02eda03eee514533e66307f48db011f8bed8c6"
    },
    {
      "id": "MCP-CAP-0204",
      "name": "mcp_get_governed_task",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "d3c53df7e2b18cefbd69f4d8231a6b6909b5ba022467bb014c75436f9948a73e",
      "currentDigest": "d3c53df7e2b18cefbd69f4d8231a6b6909b5ba022467bb014c75436f9948a73e"
    },
    {
      "id": "MCP-CAP-0719",
      "name": "mcp_get_live_state",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "a6dd9a64fdeb27a57824961717d8267a09f34b1dba70d5170e13bc8665c36edc",
      "currentDigest": "a6dd9a64fdeb27a57824961717d8267a09f34b1dba70d5170e13bc8665c36edc"
    },
    {
      "id": "MCP-CAP-0117",
      "name": "mcp_get_tool_schema",
      "origin": "PR504",
      "profile": "S+H",
      "initialDigest": "-",
      "currentDigest": "c654bd0f434d6ce75cbbe5c3cce5be1bd5cf8e14f765de58e2e344fb330b1ca3"
    },
    {
      "id": "MCP-CAP-0203",
      "name": "mcp_get_work_queue",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "3392d3fcc60e11286fe91446e6365b02d1a13ce717a2aebe3bdfd79a059d2193",
      "currentDigest": "3392d3fcc60e11286fe91446e6365b02d1a13ce717a2aebe3bdfd79a059d2193"
    },
    {
      "id": "MCP-NATIVE-0075",
      "name": "mcp_git_diff_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "a9286aac60036af3a34225812cdb9df35c36d8d53a2b86e5bcb5001baddf0a28",
      "currentDigest": "a9286aac60036af3a34225812cdb9df35c36d8d53a2b86e5bcb5001baddf0a28"
    },
    {
      "id": "MCP-NATIVE-0076",
      "name": "mcp_git_status_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "faadf96a88fa84b7afc09bda1893a7ac7bbfbb1e4f59f1a3e235f1ae3759f3d3",
      "currentDigest": "faadf96a88fa84b7afc09bda1893a7ac7bbfbb1e4f59f1a3e235f1ae3759f3d3"
    },
    {
      "id": "MCP-CAP-0191",
      "name": "mcp_governed_session_heartbeat",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "3986770a7c7916b552103a406af5db7b64459b08c30d6e92e90ccb1dc24d2ec6",
      "currentDigest": "3986770a7c7916b552103a406af5db7b64459b08c30d6e92e90ccb1dc24d2ec6"
    },
    {
      "id": "MCP-NATIVE-0077",
      "name": "mcp_infrastructure_lifecycle",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "b13dc4f851bd5c8f53f1a9a231655dfe7bf66cfa9c1edacd6ad98d2896218980",
      "currentDigest": "b13dc4f851bd5c8f53f1a9a231655dfe7bf66cfa9c1edacd6ad98d2896218980"
    },
    {
      "id": "MCP-CAP-0195",
      "name": "mcp_list_governed_sessions",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "24e8acfcf06e5009cc3320a4ef5340839b8974d58f26afd5d809c356df025453",
      "currentDigest": "24e8acfcf06e5009cc3320a4ef5340839b8974d58f26afd5d809c356df025453"
    },
    {
      "id": "MCP-CAP-0205",
      "name": "mcp_materialize_program_blueprint",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "cc1e54e7c6d24dad04f5a49ab2db3a95a3acd7f1bc45854d4489ffc4e3b8b392",
      "currentDigest": "cc1e54e7c6d24dad04f5a49ab2db3a95a3acd7f1bc45854d4489ffc4e3b8b392"
    },
    {
      "id": "MCP-CAP-0189",
      "name": "mcp_open_governed_session",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "db141f024faf2267a79eb8205e511b5b1c15aa59ce90941001f933f78fc100ba",
      "currentDigest": "db141f024faf2267a79eb8205e511b5b1c15aa59ce90941001f933f78fc100ba"
    },
    {
      "id": "MCP-CAP-0192",
      "name": "mcp_pause_governed_session",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "2d3b0589561e5e28c53ca4f55a67eb9cd4525c202e25ab21f9ef802785eb71fe",
      "currentDigest": "2d3b0589561e5e28c53ca4f55a67eb9cd4525c202e25ab21f9ef802785eb71fe"
    },
    {
      "id": "MCP-NATIVE-0079",
      "name": "mcp_read_governed_request_checkpoint",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "75a684617b597c967e98fcd366c300fdf763a1884a8a41275ca034b0d226d109",
      "currentDigest": "75a684617b597c967e98fcd366c300fdf763a1884a8a41275ca034b0d226d109"
    },
    {
      "id": "MCP-NATIVE-0080",
      "name": "mcp_reconcile_agent_intent",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "4e57c2c4ed61b9f31c4ab473971b9349957e8f6627fc4e85ca06471aea4ca2f3",
      "currentDigest": "4e57c2c4ed61b9f31c4ab473971b9349957e8f6627fc4e85ca06471aea4ca2f3"
    },
    {
      "id": "MCP-NATIVE-0081",
      "name": "mcp_reconcile_governed_context",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "b96722d8a2fa3f9e47ae09c4b71cbb9c282a5c402020322a34b6ef9fd1a108d5",
      "currentDigest": "b96722d8a2fa3f9e47ae09c4b71cbb9c282a5c402020322a34b6ef9fd1a108d5"
    },
    {
      "id": "MCP-CAP-0720",
      "name": "mcp_reconcile_live_state",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "acf015ab4fcc62b805c078154b809f65a728328e1cd9bb38018350921ecc4b54",
      "currentDigest": "acf015ab4fcc62b805c078154b809f65a728328e1cd9bb38018350921ecc4b54"
    },
    {
      "id": "MCP-NATIVE-0082",
      "name": "mcp_reconcile_s1_approved_registry_to_main",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "d19ef8fdf8d010a464d3e19c7d10772a27ffcddd4c1ccc6967bc6e4800dcbd99",
      "currentDigest": "d19ef8fdf8d010a464d3e19c7d10772a27ffcddd4c1ccc6967bc6e4800dcbd99"
    },
    {
      "id": "MCP-NATIVE-0083",
      "name": "mcp_reconcile_s1_to_main",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "59246a88e4d6fc81d09b38f3f2750627f4677c9a4072565b962fdc7ba87caf60",
      "currentDigest": "59246a88e4d6fc81d09b38f3f2750627f4677c9a4072565b962fdc7ba87caf60"
    },
    {
      "id": "MCP-CAP-0718",
      "name": "mcp_rejoin_continuity",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "dd95b286ba0b09155be221e08307b4fe68193dafcc49c1fa4f6d18be4bf276f5",
      "currentDigest": "dd95b286ba0b09155be221e08307b4fe68193dafcc49c1fa4f6d18be4bf276f5"
    },
    {
      "id": "MCP-CAP-0197",
      "name": "mcp_release_governed_lock",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "f2c133b3dbea44fb7c8e5d00a6e44ee8137f812caaaf5d1eef3bdc305317b944",
      "currentDigest": "f2c133b3dbea44fb7c8e5d00a6e44ee8137f812caaaf5d1eef3bdc305317b944"
    },
    {
      "id": "MCP-CAP-0190",
      "name": "mcp_resume_governed_session",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "fc027da949a023b992a0992689ee6eff34d4e9027e332ded82ad89033da980d0",
      "currentDigest": "fc027da949a023b992a0992689ee6eff34d4e9027e332ded82ad89033da980d0"
    },
    {
      "id": "MCP-NATIVE-0084",
      "name": "mcp_resume_grt_repository_creation",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "b1ee78a7a1316777603912a064500d3b3e00938eec8abe64ab0f8db168a38d21",
      "currentDigest": "b1ee78a7a1316777603912a064500d3b3e00938eec8abe64ab0f8db168a38d21"
    },
    {
      "id": "MCP-NATIVE-0085",
      "name": "mcp_runtime_image_attestation_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "6acc514dc0f567cb8accd1a8cef87539889e7f71bbde61db8b6e7b1e096116bb",
      "currentDigest": "6acc514dc0f567cb8accd1a8cef87539889e7f71bbde61db8b6e7b1e096116bb"
    },
    {
      "id": "MCP-CAP-0154",
      "name": "mcp_search_capabilities",
      "origin": "PR511",
      "profile": "S+H",
      "initialDigest": "-",
      "currentDigest": "6ff1a214d7ab0ecbb8631f8da82e984790fad0e510632dfdea2cbe50390639e2"
    },
    {
      "id": "MCP-NATIVE-0086",
      "name": "mcp_start_governed_request_auth",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "05d12caf9db4db46710e4e9a8e0cb9abe7efd66b799691270894ff9ef5d42868",
      "currentDigest": "05d12caf9db4db46710e4e9a8e0cb9abe7efd66b799691270894ff9ef5d42868"
    },
    {
      "id": "MCP-NATIVE-0087",
      "name": "mcp_sync_from_github_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "3cf3d2cd8a693fd457561ec8ee51aea64da358fa31dbca2fa6902c95a24d2c11",
      "currentDigest": "3cf3d2cd8a693fd457561ec8ee51aea64da358fa31dbca2fa6902c95a24d2c11"
    },
    {
      "id": "MCP-CAP-0207",
      "name": "mcp_transition_governed_task",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "97a7d5bff92edb0e197dc1762877c14be729d454794cf38c11ce139f17ba6ba6",
      "currentDigest": "97a7d5bff92edb0e197dc1762877c14be729d454794cf38c11ce139f17ba6ba6"
    },
    {
      "id": "MCP-NATIVE-0088",
      "name": "mcp_typecheck_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "91c14b53d517c0e7461a010971758156f68b61a3df5bdbf3f7185aa1b0cd0ce6",
      "currentDigest": "91c14b53d517c0e7461a010971758156f68b61a3df5bdbf3f7185aa1b0cd0ce6"
    },
    {
      "id": "MCP-CAP-0164",
      "name": "mcp_validate_capability_contract",
      "origin": "PR511",
      "profile": "S+H",
      "initialDigest": "-",
      "currentDigest": "2967c2d74219f273b72deebf45d268dfc8d4e2562ad485d458cb8d6c67bde2ac"
    },
    {
      "id": "MCP-CAP-0167",
      "name": "mcp_validate_tool_schema",
      "origin": "PR511",
      "profile": "S+H",
      "initialDigest": "-",
      "currentDigest": "3fc7d19a75bd5d319d0200a0b2a9d301e64961f3c2aa7ba7addb0f5d0a07b37f"
    },
    {
      "id": "MCP-CAP-0174",
      "name": "mcp_verify_capability_release",
      "origin": "PR511",
      "profile": "S+H",
      "initialDigest": "-",
      "currentDigest": "8fa76a549d5e7a31ee3b6015a423d676deb042239b63ee9b87cd413c688a7de6"
    },
    {
      "id": "MCP-NATIVE-0089",
      "name": "nigeria_bootstrap_s2",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "0a487c9d8b8942a66b101f4c8e88f049b6ab9d10a5bb63705c247c960173f585",
      "currentDigest": "0a487c9d8b8942a66b101f4c8e88f049b6ab9d10a5bb63705c247c960173f585"
    },
    {
      "id": "MCP-NATIVE-0090",
      "name": "nigeria_commit_push_s2",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "aae617d8b4c8ed642f7c4f1c17515191e79a3ccd49eb9764d6d9a5ddbf8d93b1",
      "currentDigest": "aae617d8b4c8ed642f7c4f1c17515191e79a3ccd49eb9764d6d9a5ddbf8d93b1"
    },
    {
      "id": "MCP-NATIVE-0091",
      "name": "nigeria_deploy_s2",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "308b120bed9a036e013b1bc3e92cd097b8eb188b97f9708822d424b33d19e80a",
      "currentDigest": "308b120bed9a036e013b1bc3e92cd097b8eb188b97f9708822d424b33d19e80a"
    },
    {
      "id": "MCP-NATIVE-0092",
      "name": "nigeria_patch_file_s2",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "1aacad20418c8fb4fd8446aa2ea2af077dbe3b2e0af7b5ecba6d01b6a0aa46f2",
      "currentDigest": "1aacad20418c8fb4fd8446aa2ea2af077dbe3b2e0af7b5ecba6d01b6a0aa46f2"
    },
    {
      "id": "MCP-NATIVE-0093",
      "name": "nigeria_project_status_s2",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "fd8a2bcf05e78f9b7039c301f3ce02ab29a8da36bd4233615aa8d0664d4824c5",
      "currentDigest": "fd8a2bcf05e78f9b7039c301f3ce02ab29a8da36bd4233615aa8d0664d4824c5"
    },
    {
      "id": "MCP-NATIVE-0094",
      "name": "patch_mcp_code_file_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "c8f06bcc47898fa800ff14202070681d04bf460ec9202d0ad0fb911feff6adfc",
      "currentDigest": "c8f06bcc47898fa800ff14202070681d04bf460ec9202d0ad0fb911feff6adfc"
    },
    {
      "id": "MCP-NATIVE-0095",
      "name": "ping",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "1896e5f6e4998a517bf8cebc31925d30e2d9adc373bc1f2190501be1c56f8dcc",
      "currentDigest": "1896e5f6e4998a517bf8cebc31925d30e2d9adc373bc1f2190501be1c56f8dcc"
    },
    {
      "id": "MCP-NATIVE-0096",
      "name": "plesk_subdomain_preview_s1s2",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "390178812be843e92000238201d832012c9d9280828d8f5380d23792927a6a70",
      "currentDigest": "390178812be843e92000238201d832012c9d9280828d8f5380d23792927a6a70"
    },
    {
      "id": "MCP-NATIVE-0097",
      "name": "pm2_status_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "81ab1e5ff8adda0d5788ffcf3df34128ed42ade22a18bff31cb7ecff1fbd4b15",
      "currentDigest": "81ab1e5ff8adda0d5788ffcf3df34128ed42ade22a18bff31cb7ecff1fbd4b15"
    },
    {
      "id": "MCP-NATIVE-0098",
      "name": "pm2_status_s2",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "85e5a23078a2843def0af3cf233660de8a203fe4ce63a6cc835b9cf0cb4557f0",
      "currentDigest": "85e5a23078a2843def0af3cf233660de8a203fe4ce63a6cc835b9cf0cb4557f0"
    },
    {
      "id": "MCP-NATIVE-0099",
      "name": "read_mcp_code_file_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "7d847ef4ddd1087c09b9db7f24b9c7b0a5d769ea2a2ff1a18b51ef1f26c3f571",
      "currentDigest": "7d847ef4ddd1087c09b9db7f24b9c7b0a5d769ea2a2ff1a18b51ef1f26c3f571"
    },
    {
      "id": "MCP-NATIVE-0100",
      "name": "restart_legacy_funds_api_s2",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "7e7f5dab290d2ad962f04816133e1f2f3802eb2aabf003d7610960705571ae9f",
      "currentDigest": "7e7f5dab290d2ad962f04816133e1f2f3802eb2aabf003d7610960705571ae9f"
    },
    {
      "id": "MCP-NATIVE-0101",
      "name": "restart_legacy_funds_frontend_s2",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "ac443c8e8f95a801712a49854c0c341fa04718b95116c18b8e04885dbe143c4f",
      "currentDigest": "ac443c8e8f95a801712a49854c0c341fa04718b95116c18b8e04885dbe143c4f"
    },
    {
      "id": "MCP-NATIVE-0102",
      "name": "restart_mcp_bridge_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "09c62c423280cb7f09e6d4f21243cf9d6fc994149f6f82eb5c67314f17e8d623",
      "currentDigest": "09c62c423280cb7f09e6d4f21243cf9d6fc994149f6f82eb5c67314f17e8d623"
    },
    {
      "id": "MCP-NATIVE-0103",
      "name": "rollback_sadiaaf_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "b86853dd83289d2fabf5d605df6ee69feefdacfeb6eee6333ca26f9c4865bc9c",
      "currentDigest": "b86853dd83289d2fabf5d605df6ee69feefdacfeb6eee6333ca26f9c4865bc9c"
    },
    {
      "id": "MCP-NATIVE-0104",
      "name": "run_sql_readonly_s2",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "2a7ef1f0744193cd0e1c0cde7eefaa24d97bcc462af0f37113f33f440dc06217",
      "currentDigest": "2a7ef1f0744193cd0e1c0cde7eefaa24d97bcc462af0f37113f33f440dc06217"
    },
    {
      "id": "MCP-NATIVE-0105",
      "name": "sadiaaf_commit_push_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "5e6f2c9ac81f0e9565d2dd236da57add987e8db0e18fad962b506e37005de869",
      "currentDigest": "5e6f2c9ac81f0e9565d2dd236da57add987e8db0e18fad962b506e37005de869"
    },
    {
      "id": "MCP-NATIVE-0106",
      "name": "sadiaaf_deploy_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "dc957ee7bc6cb23282721531dd7be750972715aba68087e83a6a2406e7d67868",
      "currentDigest": "dc957ee7bc6cb23282721531dd7be750972715aba68087e83a6a2406e7d67868"
    },
    {
      "id": "MCP-NATIVE-0107",
      "name": "sadiaaf_git_diff_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "e10cf66dad8a9636e95a65a4e4c319b61b181c5df33733f22e2de58518553689",
      "currentDigest": "e10cf66dad8a9636e95a65a4e4c319b61b181c5df33733f22e2de58518553689"
    },
    {
      "id": "MCP-NATIVE-0108",
      "name": "sadiaaf_git_status_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "ecef316aa71f6de39e1d16e3ffb1adcbb140453fd46cc8b1f4cbe894b21919ce",
      "currentDigest": "ecef316aa71f6de39e1d16e3ffb1adcbb140453fd46cc8b1f4cbe894b21919ce"
    },
    {
      "id": "MCP-NATIVE-0109",
      "name": "sadiaaf_list_files_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "f933c2736b1419df100b2dde1af93aa49cf85b34d25516d7ffb761deb39a9062",
      "currentDigest": "f933c2736b1419df100b2dde1af93aa49cf85b34d25516d7ffb761deb39a9062"
    },
    {
      "id": "MCP-NATIVE-0110",
      "name": "sadiaaf_patch_file_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "31b4a38b51af72fe4739aaa5cbf340e12f58b35a503c0ef1346cf319fa9f882e",
      "currentDigest": "31b4a38b51af72fe4739aaa5cbf340e12f58b35a503c0ef1346cf319fa9f882e"
    },
    {
      "id": "MCP-NATIVE-0111",
      "name": "sadiaaf_prepare_branch_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "270328570f318e9d2a420068e4f1bba2df2d5265dc6d3906a93c7bfb17acab5a",
      "currentDigest": "270328570f318e9d2a420068e4f1bba2df2d5265dc6d3906a93c7bfb17acab5a"
    },
    {
      "id": "MCP-NATIVE-0112",
      "name": "sadiaaf_projects_context_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "c59f74959eb7618f34b716c7e0e77ee5aa905d2170a51d39ec174d4b52c136d1",
      "currentDigest": "c59f74959eb7618f34b716c7e0e77ee5aa905d2170a51d39ec174d4b52c136d1"
    },
    {
      "id": "MCP-NATIVE-0113",
      "name": "sadiaaf_quality_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "25c65dbd9b9597a6d3be570c09211fd9792b52c366ed36d85d03c7e9eb3dbbbd",
      "currentDigest": "25c65dbd9b9597a6d3be570c09211fd9792b52c366ed36d85d03c7e9eb3dbbbd"
    },
    {
      "id": "MCP-NATIVE-0114",
      "name": "sadiaaf_quarantine_contents_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "119054d3f7b30370a8d03d4f2224527efab12e1376b85120d291d571da9aa0a6",
      "currentDigest": "119054d3f7b30370a8d03d4f2224527efab12e1376b85120d291d571da9aa0a6"
    },
    {
      "id": "MCP-NATIVE-0115",
      "name": "sadiaaf_read_file_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "1159d2ba9665d8405fa6578ce4d7c4b7785a4fb371bf5b4a0af51ba602684024",
      "currentDigest": "1159d2ba9665d8405fa6578ce4d7c4b7785a4fb371bf5b4a0af51ba602684024"
    },
    {
      "id": "MCP-NATIVE-0116",
      "name": "sadiaaf_restore_quarantine_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "1d8275942b4fadd0b49065f960fcc5e23267d2c5028bf5169a30a394458e6714",
      "currentDigest": "1d8275942b4fadd0b49065f960fcc5e23267d2c5028bf5169a30a394458e6714"
    },
    {
      "id": "MCP-NATIVE-0117",
      "name": "sadiaaf_search_code_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "44dc9f781cec03b27dc6cbbb2a4a6ed655b1783b28366ed0f1615134756a4c7b",
      "currentDigest": "44dc9f781cec03b27dc6cbbb2a4a6ed655b1783b28366ed0f1615134756a4c7b"
    },
    {
      "id": "MCP-NATIVE-0118",
      "name": "sadiaaf_status_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "279af99e1da6bcce1d65991b7e3ad27d43587ea7e559c2d0682d92e55da90640",
      "currentDigest": "279af99e1da6bcce1d65991b7e3ad27d43587ea7e559c2d0682d92e55da90640"
    },
    {
      "id": "MCP-NATIVE-0119",
      "name": "scan_mcp_secrets_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "2dcc53d28a51e82cff871c3c1daefdddf95ed1e58e0b7daeb5ae06deeeef8d13",
      "currentDigest": "2dcc53d28a51e82cff871c3c1daefdddf95ed1e58e0b7daeb5ae06deeeef8d13"
    },
    {
      "id": "MCP-NATIVE-0120",
      "name": "search_mcp_code_s1",
      "origin": "INITIAL_161",
      "profile": "S+H",
      "initialDigest": "171fc0a4649c4808a912f2c1b5c84803ebfab4f9e14d73b061ae726a31d3e2ff",
      "currentDigest": "171fc0a4649c4808a912f2c1b5c84803ebfab4f9e14d73b061ae726a31d3e2ff"
    },
    {
      "id": "MCP-NATIVE-0078",
      "name": "mcp_issue_plesk_web_pairing_proof",
      "origin": "INITIAL_161",
      "profile": "H",
      "initialDigest": "NOT_OBSERVED",
      "currentDigest": "SEE_7336054164"
    }
  ],
  "subflows": [
    [
      "SF-01",
      "00"
    ],
    [
      "SF-02",
      "01",
      "02"
    ],
    [
      "SF-03",
      "03",
      "04"
    ],
    [
      "SF-04",
      "05",
      "06"
    ],
    [
      "SF-05",
      "07",
      "08"
    ],
    [
      "SF-06",
      "09"
    ],
    [
      "SF-07",
      "10"
    ],
    [
      "SF-08",
      "maintenance",
      "00"
    ]
  ],
  "transversalFlows": [
    "FT-01 données",
    "FT-02 exécution",
    "FT-03 preuves",
    "FT-04 continuité",
    "FT-05 dépendances",
    "FT-06 gouvernance",
    "FT-07 correction",
    "FT-08 transition"
  ],
  "documentarySections": 25,
  "questionnaireCategories": 7,
  "executionAuthorized": false,
  "automaticTransitionsImplemented": false,
  "authority": "existing GitHub/MCP governance; source index remains authoritative for identities"
};
