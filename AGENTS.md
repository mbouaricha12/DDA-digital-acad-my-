# Instructions pour les agents de développement DDA

## Mission
Contribuer au dépôt existant de Darius Digital Academy sans casser les fonctionnalités, les contrats, les routes ou les données déjà en place.

## Avant de coder
1. Lire ce fichier, `DDA_MASTER_CHARTER_2027.md`, `DDA_MASTER_BUILD_REGISTER.md`, `DDA_DECISION_LOG.md` et `DDA_WORK_LOG.md`.
2. Lire les documents spécifiques au domaine touché.
3. Vérifier la branche, le commit de base et l'état du dépôt.
4. Cartographier les fichiers et dépendances concernés.
5. Formuler un plan court et les risques avant une modification structurelle.
6. Ne jamais supposer qu'un ancien rapport de tests décrit l'état actuel.

## Règles d'architecture
- Préserver l'architecture existante (frontend `dist/`, BFF Node, Supabase, migrations et workflows) sauf décision validée.
- Réutiliser les composants et services existants avant d'en créer de nouveaux.
- Ne pas renommer ou supprimer une route, un schéma, une table ou une API sans analyse d'impact et migration compatible.
- Ne pas déplacer la logique critique de paiement, d'abonnement ou d'entitlement vers le frontend ou n8n.
- Ne jamais ajouter une dépendance externe sans justifier maintenance, sécurité, coût et alternative.
- Pas de données de marché présentées comme temps réel sans source et preuve.
- Pas de redistribution de données ou de ressources tierces sans droits vérifiés.
- DDA AI est un assistant pédagogique/productif, pas un prédicteur ni une promesse de rendement.

## Sécurité
- Ne jamais lire, copier, imprimer ou committer des secrets.
- Ne pas modifier les paramètres de production, les secrets CI ou les domaines sans autorisation.
- Valider côté serveur les droits, quotas, paiements et accès Premium.
- Vérifier authentification, autorisation, CSRF, validation d'entrée, journalisation et RLS selon le périmètre.
- Éviter les données personnelles dans les logs et fixtures.
- Ne pas effectuer de paiement réel, de campagne, d'envoi massif ou d'action externe payante.

## Méthode de travail
1. Une tâche = un objectif testable et un périmètre limité.
2. Créer une branche dédiée depuis une base à jour.
3. Faire des changements minimaux et cohérents.
4. Ajouter ou mettre à jour les tests.
5. Exécuter les contrôles pertinents et rapporter exactement les commandes et résultats.
6. Inspecter le diff, les fichiers générés et les effets de bord.
7. Mettre à jour les documents de suivi.
8. Commiter avec un message explicite.
9. Ouvrir une PR décrivant le risque, les tests, les migrations et le plan de retour arrière.

## Continuité longue durée
- Mettre à jour `DDA_WORK_LOG.md` à chaque étape significative.
- Avant une pause ou une limite de contexte, enregistrer : objectif, état, commit, fichiers modifiés, tests, blocages et prochaine action exacte.
- À la reprise, relire le journal et vérifier le commit et la branche réels avant de continuer.
- Ne jamais prétendre qu'un travail est terminé si le test correspondant n'a pas été exécuté.
- Préférer plusieurs commits petits et récupérables à une longue modification non sauvegardée.

## Autorisations
- Les agents peuvent inspecter, développer, tester et préparer des branches/PR.
- Pas de merge sur `main` sans accord explicite du fondateur.
- Pas de déploiement de production sans accord explicite.
- Pas de modification destructive de données, migrations appliquées, secrets ou paramètres de paiement sans validation spécifique.
- En cas de doute sur un comportement commercial ou produit, documenter la question plutôt que l'inventer.

## Format de compte rendu
- Objectif et périmètre.
- Base SHA et branche.
- Fichiers modifiés.
- Décisions prises.
- Commandes et résultats des tests.
- Risques / limites.
- Commit SHA et lien PR.
- Prochaine action précise.
