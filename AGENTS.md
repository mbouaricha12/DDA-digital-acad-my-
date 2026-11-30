# DDA — Instructions communes pour les agents

## Point d'entrée obligatoire
1. Lire ce fichier, `README.md` et `docs/PROJECT_STATUS.md`.
2. Lire `docs/DECISION_LOG.md`, `docs/EXECUTION_LOG.md`, `docs/RISK_REGISTER.md` et `docs/DDA_MULTI_AGENT_HANDOFF_2026-11-18.md`.
3. Lire `DDA_DOCUMENTATION_INDEX.md`, puis suivre uniquement le parcours pertinent de `DDA_AGENT_ROUTING.md`.
4. Vérifier le SHA réel de la branche cible, la branche de travail, les PR concurrentes et les fichiers réellement présents.
5. Ne pas charger les 110 documents Markdown en bloc ni le `DDA_MASTER_BUILD_REGISTER.md` entier; rechercher les passages nécessaires.

## Mission et méthode
- Une mission = un objectif testable, un périmètre limité, des critères d'acceptation, une branche dédiée et un ownership explicite des fichiers.
- Avant de coder, annoncer le SHA de base, les documents lus, les fichiers concernés, les risques, le plan et les tests.
- Préserver l'architecture existante (frontend `dist/`, BFF Node, Supabase, migrations et workflows) sauf décision validée.
- Réutiliser les composants et services existants avant d'en créer de nouveaux.
- Ne pas renommer/supprimer routes, schémas, tables ou APIs sans analyse d'impact et migration compatible.
- Ne pas déplacer la logique critique de paiement, abonnement ou entitlement vers le frontend ou n8n.
- Justifier toute dépendance externe par sa maintenance, sa sécurité, son coût et ses alternatives.
- Ajouter/adapter les tests, exécuter les contrôles pertinents, inspecter le diff et rapporter exactement les commandes et résultats.
- Ne jamais présenter un ancien test, une preview ou du code présent comme preuve de fonctionnement en production.

## Sécurité et intégrité produit
- Ne jamais lire, copier, afficher ou committer des secrets.
- Ne pas modifier les paramètres de production, secrets CI, domaines ou configuration de déploiement sans autorisation.
- Valider côté serveur identité, autorisations, quotas, paiements et accès Premium; vérifier CSRF, validation d'entrée, journaux et RLS selon le périmètre.
- Éviter les données personnelles dans les logs et fixtures.
- Ne pas effectuer de paiement réel, campagne, envoi massif ou action externe payante.
- Ne jamais présenter des données de marché comme temps réel sans source et preuve; respecter les licences et droits de redistribution.
- DDA AI reste pédagogique et productif : pas de prédictions, signaux, recommandations de trades personnalisées ni promesses de rendement.

## Conflits et autorisations
- Ne pas traiter un audit daté, un cahier des charges, une branche ou une PR non fusionnée comme l'état courant.
- Ne pas résoudre silencieusement les contradictions documentaires. Citer les chemins, dates/SHA et passages, évaluer l'impact, puis demander une décision.
- Le fondateur reste l'autorité finale pour les arbitrages produit et commerciaux.
- Aucun merge sur `main`, déploiement de production, dépense, migration appliquée, action destructive sur les données, changement de prix/droits/paiements ou activation de compte marchand sans approbation explicite.
- Ne pas supprimer, déplacer, fusionner ou réécrire les documents historiques pour « nettoyer » le dépôt sans autorisation.

## Continuité et compte rendu
- Mettre à jour `docs/EXECUTION_LOG.md` et les registres concernés à chaque étape importante; conserver les journaux append-only.
- À chaque pause, enregistrer objectif, état, commit, fichiers, tests, blocages et prochaine action exacte.
- À la livraison, rapporter : objectif/périmètre, SHA/branche, documents et code inspectés, fichiers modifiés, tests exacts, risques, décisions requises, commit/PR et actions externes non effectuées.
