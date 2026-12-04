# DDA — Backlog d'exécution initial (décembre 2026 à février 2027)

Ce backlog organise les chantiers. Décisions confirmées du fondateur : Premium à 15 000 FCFA/mois; DDA Business reporté; priorité technique initiale = Reliability. Les priorités détaillées seront affinées après audit source-level. Une ligne « à auditer » ne signifie pas que le composant est absent.

## Lot 0 — Gouvernance et continuité agent (P0)
- [ ] Ajouter et faire relire le Master Charter.
- [ ] Installer les instructions communes dans AGENTS.md.
- [ ] Maintenir le `docs/EXECUTION_LOG.md`, Decision Log et Release Checklist.
- [ ] Évaluer Codex Cloud sur une tâche bornée et réversible.
- [ ] Comparer une alternative sur exactement la même tâche.
- [ ] Définir les coûts, limites, durée utile et règles de reprise.
- [ ] Vérifier que l'agent ne peut pas fusionner ou déployer sans autorisation.

**Acceptation :** l'agent comprend les instructions, produit une branche/PR, exécute les tests demandés, consigne ses résultats et reprend à partir du `docs/EXECUTION_LOG.md`.

## Lot 1A — Reliability : baseline et priorisation des risques (P0, priorité fondatrice)
- [ ] Établir une baseline reproductible de la stabilité de main : CI, tests, build, disponibilité et erreurs observables.
- [ ] Identifier les parcours critiques et leurs modes de défaillance : authentification, Academy Free, BFF, Supabase/RLS, billing/webhooks et droits Premium.
- [ ] Prioriser les risques selon impact utilisateur, sécurité, intégrité des données et possibilité de récupération.
- [ ] Définir des critères de fiabilité mesurables et une procédure de rollback pour chaque correctif critique.

**Acceptation :** baseline datée et reproductible, risques classés, critères de fiabilité mesurables et plan de correction validé avant modification.

## Lot 1B — Cartographie technique vérifiable (P0)
- [ ] Inventorier les routes et parcours frontend.
- [ ] Cartographier les modules et dépendances de dist/.
- [ ] Cartographier les routes, middlewares et services BFF.
- [ ] Examiner toutes les migrations Supabase et politiques RLS.
- [ ] Examiner les workflows GitHub Actions et leurs déclencheurs.
- [ ] Identifier les tests réellement présents et reproductibles.
- [ ] Vérifier configuration de déploiement et domaines sans toucher aux secrets.
- [ ] Classer chaque fonctionnalité CONSTRUIT / PARTIEL / SIMULÉ / ABSENT / FUTUR.
- [ ] Produire une matrice de preuves : fichier, fonction, test, résultat, risque.

**Acceptation :** rapport reproductible, aucun ancien résultat de test présenté comme preuve actuelle, blocages et dépendances documentés.

## Lot 2 — Identité, sécurité et parcours Free (P0)
- [ ] Vérifier inscription, connexion, session, déconnexion et récupération.
- [ ] Tester deux comptes indépendants et la séparation des données.
- [ ] Vérifier CSRF, cookies, validation, rate limits et journaux.
- [ ] Tester les parcours Academy Free sur mobile et desktop.
- [ ] Vérifier progression et persistance réelles.
- [ ] Corriger les défauts bloquants identifiés par preuve.

**Acceptation :** parcours Free utilisable, sessions isolées, contrôles de sécurité documentés, tests reproductibles.

## Lot 3 — Paiements, abonnements et entitlements (P0)
- [ ] Tracer l'intégration Chariow de bout en bout.
- [ ] Tester signature, idempotence, événements dupliqués et hors ordre.
- [ ] Tester paiement confirmé, échec, remboursement et expiration.
- [ ] Vérifier que le serveur est l'autorité des droits.
- [ ] Vérifier rapprochement et journal d'événements.
- [ ] Étudier SaSPay : API, sandbox, webhooks, Mobile Money, frais, règlement et remboursements.
- [ ] Définir l'adaptateur fournisseur et les critères de sélection.

**Acceptation :** aucun Premium accordé sur une simple redirection navigateur ; états de paiement et droits cohérents côté serveur. Aucun fournisseur ne remplace l'autre sans décision validée.

## Lot 4 — Quotas et économie unitaire (P1)
- [ ] Inventorier les fonctionnalités à coût variable.
- [ ] Mesurer le coût par requête IA, analyse, donnée et automatisation.
- [ ] Définir quotas Free et Premium par fonctionnalité.
- [ ] Concevoir compteur, fenêtre de consommation, dépassement et reset.
- [ ] Ajouter protections contre abus et appels concurrents.
- [ ] Préparer le suivi des coûts et de la marge contributive.

**Acceptation :** quotas appliqués côté serveur, transparents, testés et calibrés sur des coûts observés.

## Lot 5 — DDA Terminal et données (P1)
- [ ] Inventorier le chart pilot et les composants existants.
- [ ] Définir contrat instrument / timeframe / OHLC / source / timestamp / statut.
- [ ] Identifier fournisseurs et marchés disponibles.
- [ ] Obtenir preuves de droits d'affichage et de redistribution commerciale.
- [ ] Définir adaptateurs et gestion des indisponibilités.
- [ ] Marquer clairement données simulées, différées et temps réel.
- [ ] Prioriser un premier marché selon qualité, droits et coût.

**Acceptation :** un premier parcours de marché fonctionne avec source et statut visibles, sans affirmation non vérifiée de temps réel ni redistribution non autorisée.

## Lot 6 — DDA Partners et affiliation (P1/P2)
- [ ] Inventorier les programmes existants et leurs conditions.
- [ ] Vérifier l'éligibilité géographique et les contrats.
- [ ] Définir divulgation des commissions et avertissements de risque.
- [ ] Concevoir les fiches partenaires et liens suivis.
- [ ] Définir attribution, conversion, commission attendue et encaissée.
- [ ] Préparer reporting sans exposer les données personnelles.

**Acceptation :** parcours transparent, suivi testable, commissions non confondues avec revenus encaissés.

## Lot 7 — n8n et Higgsfield (P2)
- [ ] Lister les workflows à faible risque.
- [ ] Garder paiement, entitlements et état métier hors de n8n.
- [ ] Définir secrets, journalisation, reprise et alertes.
- [ ] Choisir une première automatisation mesurable.
- [ ] Définir le pipeline de production Higgsfield vers stockage média optimisé.

**Acceptation :** workflow non critique documenté, idempotent si nécessaire, avec gestion d'échec ; assets créatifs stockés sans dépendance runtime à Higgsfield.

## Lot 8 — DDA Business (reporté par décision du fondateur)
**Statut : FUTUR / EN ATTENTE.** Aucun lancement, campagne, développement dédié ou engagement de prix à ce stade. Reprendre uniquement après une nouvelle décision explicite du fondateur et validation de la capacité opérationnelle.
- [ ] Recherche besoins utilisateurs professionnels.
- [ ] Définir le périmètre de valeur distinct du Premium.
- [ ] Chiffrer coûts de support, outils et prestations.
- [ ] Tester l'offre et les opérations avant commercialisation.
- [ ] Réévaluer le prix et les conditions uniquement lors de la réouverture formelle du chantier.
- [ ] Préparer migration des droits et quotas si nouvelle formule.

**Acceptation :** offre différenciée, livrable, supportable et économiquement viable.

## Ordre de livraison proposé
1. Lot 0 : gouvernance et continuité agent.
2. Lots 1A et 1B : baseline Reliability et cartographie technique source-level.
3. Lot 2 : identité, sécurité et parcours Free.
4. Lot 3.
5. Lot 4.
6. Lot 5.
7. Lot 6.
8. Lot 7.
9. Lot 8 après validation de son déclencheur.

Aucune tâche n'est considérée comme terminée sans preuve de code, test ou validation opérationnelle correspondant à son niveau.
