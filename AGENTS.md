# DDA — Instructions pour les agents

## Entrée obligatoire
Avant toute mission :
1. Lire `README.md` et `docs/PROJECT_STATUS.md`.
2. Lire `docs/DECISION_LOG.md`, `docs/EXECUTION_LOG.md`, `docs/RISK_REGISTER.md` et `docs/DDA_MULTI_AGENT_HANDOFF_2026-11-18.md`.
3. Lire `DDA_DOCUMENTATION_INDEX.md` pour comprendre l'autorité et le statut des sources.
4. Suivre uniquement le parcours de mission pertinent dans `DDA_AGENT_ROUTING.md`.
5. Vérifier le SHA réel de `main`, la branche et les PR concurrentes avant de modifier quoi que ce soit.

## Ne pas faire
- Ne pas lire les 110 documents Markdown en bloc. L'index et le routage évitent cette surcharge.
- Ne pas traiter un audit daté, un cahier des charges, une branche ou une PR non fusionnée comme l'état courant.
- Ne pas supposer qu'un code présent est actif en production.
- Ne pas résoudre silencieusement des contradictions entre documents.
- Ne pas supprimer, déplacer, fusionner ou réécrire les documents historiques sans autorisation.
- Ne pas changer prix, droits, paiements, données, sécurité, secrets ou production sans autorisation explicite du fondateur.
- Ne pas fusionner sur `main` ni déployer sans approbation explicite.

## Méthode
Une mission = un objectif testable, une branche isolée, un périmètre de fichiers explicite, des critères d'acceptation et des tests. Avant de coder, annoncer les documents lus, le SHA de base, les fichiers possédés, les risques et le plan de validation.

En cas de conflit documentaire, citer les chemins et passages concernés, décrire l'impact et demander une décision. Le fondateur reste l'autorité finale sur les arbitrages produit et commerciaux.

## Continuité
Mettre à jour `docs/EXECUTION_LOG.md` et les registres concernés à chaque étape importante. Ne créer un journal séparé qu'après décision explicite et vérification de son emplacement canonique. À chaque pause, enregistrer le commit, l'état des tests, les blocages et la prochaine action exacte.