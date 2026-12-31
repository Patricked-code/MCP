# WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 — DECISIONS

> WT-PROJECT-MCP-001 · [#529](https://github.com/Patricked-code/MCP/issues/529) · Réconciliation du 30/12/2026 · [Orientation](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__DOCUMENT_AUTHORITIES.md) · [État de reprise](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__SUIVI.md)

## 2026-12-30 · Décisions de mise en œuvre

- Conserver #529 et ses 14 documents. La recherche d’un même travail doit conduire au même ID et à la même preuve. Le cockpit lit la table existante avec un chemin fixe sur main. Un changement de cohorte nécessite un changement explicite de contrat et de tests.
- Préserver l’autorité de SUIVI pour l’action courante et accepter le tiret long constaté dans [CP-077](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8165500266) pour le checkpoint OSINT. Les travaux lus sont documentaires. Les autres périmètres conservent leurs filtres.
- Traiter le changement d’une source comme signal à examiner, sans incorporer du code de PR ni promouvoir un brouillon. Réutiliser la publication planifiée et isoler la surveillance.
- La validation de [TC-35](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7943182459) et [CP-046](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7943622677) reste historique. La nouvelle extension et le cockpit requièrent leur propre recette.

## D03 — 30/12/2026

Rattacher PCCPP et UNIMAP par le marqueur d’alias existant plutôt que par de nouveaux dossiers. Un dossier par identifiant aurait dupliqué les 14 autorités et laissé croire à des chantiers admis. Le type et l’autorité accompagnent la réponse Rejoin. Si UNIMAP reçoit une admission propre, retirer son alias et créer alors son sous-chantier. Décidé, spécifié, implémenté, déployé, recetté et certifié restent des états distincts.

## Historique conservé avant la réconciliation du 30 décembre

> Project UID documentaire : WT-PROJECT-MCP-001. Continuité : WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01. État au 19/12/2026.

## D01 — 17/12/2026

Architecture du framework de connaissance : graphe structuré (entités, relations, mesh), indexation JSON, découverte interactive (`query.mjs`), certification par lots (LOT-00 à LOT-18). Branche permanente `mcp/state/current` distincte de `main`.

## D02 — 19/12/2026

Résolution de la lacune de continuité : création de la structure documentaire canonique sur `main` pour rendre l'identifiant résolvable par `mcp_rejoin_continuity`, sans fabrication de Project Binding ni attribution de tâche runtime.
