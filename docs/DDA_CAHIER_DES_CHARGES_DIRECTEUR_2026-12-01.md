# DARIUS DIGITAL ACADEMY — CAHIER DES CHARGES DIRECTEUR — MASTER PRODUCT & ENGINEERING SPECIFICATION

Période de référence : décembre 2026 – février 2027
Horizon stratégique : 2027–2028
Statut : document directeur à valider et à maintenir
Projet : Darius Digital Academy (DDA)

---

## 1. VISION ET POSITIONNEMENT

Darius Digital Academy doit évoluer vers un écosystème numérique éducatif, technologique et commercial destiné prioritairement au marché africain francophone.

DDA ne doit pas rester une simple plateforme de formation au trading.

Sa vocation est de réunir dans un même environnement :

- L'apprentissage du trading et des marchés financiers.
- Un Terminal pédagogique et analytique multi-marchés.
- Des outils et ressources professionnels.
- L'intelligence artificielle appliquée à l'apprentissage et à la productivité.
- Les solutions numériques pour les entrepreneurs.
- Les automatisations et les services Business.
- Les offres partenaires et les programmes d'affiliation.
- Une communauté d'apprentissage et de progression.

Vision : construire une plateforme capable de créer de la valeur pour les utilisateurs et de financer durablement sa propre évolution.

Objectif stratégique : préparer DDA à une croissance importante, avec un objectif ambitieux pouvant atteindre un million d'utilisateurs à l'horizon 2027–2028. Cet objectif reste une ambition et non une prévision garantie.

## 2. PRINCIPES NON NÉGOCIABLES

1. Préserver l'architecture existante et les fonctionnalités déjà construites.
2. Ne pas recommencer le projet à zéro.
3. Auditer avant toute modification importante.
4. Ne pas introduire une fonctionnalité sans justification produit et technique.
5. Séparer les démonstrations, simulations et fonctionnalités réellement opérationnelles.
6. Sécuriser les paiements, les abonnements et les droits côté serveur.
7. Ne pas commercialiser une fonctionnalité avant sa validation.
8. Privilégier la stabilité, la sécurité et la maintenabilité.
9. Garder le fondateur maître des décisions de fusion et de mise en production.
10. Développer progressivement, sans retarder inutilement la mise en valeur du produit.

## 3. ARCHITECTURE EXISTANTE À PRÉSERVER

Le dépôt GitHub existant constitue la base du chantier.

Architecture de référence à auditer et préserver :

- Frontend existant dans `dist/`.
- Backend for Frontend Node.js dans `bff/`.
- Supabase pour l'authentification et les données.
- Migrations SQL et politiques RLS.
- GitHub Actions pour les contrôles et tests.
- Déploiement existant sur Vercel.
- Intégrations de paiement déjà présentes.
- Composants pédagogiques, registres de cours et moteur de leçons.
- Fondations existantes du Terminal et des ressources Premium.

Toute évolution doit commencer par une analyse des composants réutilisables.

Aucune migration technologique majeure ne doit être décidée sans audit comparatif et justification.

## 4. LES DOMAINES PRODUIT

### 4.1 DDA Academy

Le cœur pédagogique de la plateforme.

Contenu :

- Formation aux marchés financiers.
- Parcours progressifs.
- Cours et leçons.
- Exercices et évaluations.
- Journal de trading.
- Progression et suivi pédagogique.
- DDA Lab.
- Ressources et contenus vidéo.

Les parcours Free et Premium doivent rester cohérents avec les contenus existants.

### 4.2 DDA Terminal

Développer progressivement un Terminal inspiré des standards professionnels de plateformes telles que Vela, sans copier leur interface ou leurs composants propriétaires.

Objectif :

- Expérience multi-marchés.
- Forex.
- Indices synthétiques.
- Matières premières.
- Métaux.
- Indices boursiers.
- Crypto-actifs lorsque les données et droits le permettent.
- Graphiques et outils d'analyse.
- Watchlists.
- Calendrier économique.
- Informations de marché.
- Analyse pédagogique.
- Connexion aux ressources d'apprentissage.

Le Terminal doit évoluer par étapes :

1. Stabilisation du noyau graphique existant.
2. Architecture des fournisseurs de données.
3. Vérification des droits d'utilisation et de redistribution.
4. Intégration des marchés autorisés.
5. Indicateurs et outils pédagogiques.
6. Historique et espaces personnalisés.
7. Fonctionnalités avancées selon les besoins validés.

Aucune cotation ne doit être présentée comme temps réel si elle ne l'est pas.

Aucune donnée ne doit être redistribuée sans autorisation appropriée.

Aucune exécution réelle de transactions ne doit être ajoutée sans décision et audit spécifiques.

### 4.3 DDA Intelligence et IA

L'IA doit accompagner les utilisateurs dans leur apprentissage et leur travail.

Fonctions futures :

- Assistant pédagogique.
- Explication de concepts.
- Aide à l'analyse et à la compréhension.
- Assistance dans les parcours.
- Outils d'apprentissage personnalisés.
- Automatisation de tâches autorisées.

DDA AI ne doit pas être présenté comme un prédicteur de marché ou une garantie de profit.

Les coûts d'utilisation doivent être contrôlés par des quotas.

### 4.4 DDA Lab et ressources Premium

Préserver les ressources pédagogiques et techniques déjà prévues.

Les indicateurs, robots et fichiers de trading doivent faire l'objet de contrôles de licence, de sécurité et de compatibilité avant leur distribution.

Les ressources ne doivent pas être considérées comme automatiquement intégrées au Terminal.

### 4.5 DDA Business

Développer après validation du socle principal.

Cible :

- Entrepreneurs.
- Commerçants.
- Professionnels.
- Marchands.
- Créateurs et prestataires de services.

Périmètre envisagé :

- Outils numériques.
- Formation professionnelle.
- IA appliquée aux activités.
- Automatisation.
- Productivité.
- Gestion et accompagnement métier.

L'offre Business à 25 000 FCFA par mois sera commercialisée après validation du produit Business et atteinte du seuil stratégique de 500 à 1 000 abonnés sur la plateforme.

## 5. OFFRES ET MONÉTISATION

### 5.1 Free

Une expérience gratuite utile, mais encadrée.

Elle doit permettre :

- La découverte de DDA.
- L'accès aux premiers parcours.
- La compréhension de la valeur de la plateforme.
- La découverte de certains outils et ressources.

### 5.2 Premium

Prix de référence envisagé : 15 000 FCFA par mois.

L'offre doit apporter une expérience avancée :

- Contenus et parcours supplémentaires.
- Outils pédagogiques.
- Ressources Premium.
- Fonctionnalités Terminal éligibles.
- Fonctionnalités IA et outils avancés selon les quotas.
- Accès aux ressources autorisées.

Le périmètre final doit être aligné sur les capacités réellement livrées.

### 5.3 Business

Prix cible : 25 000 FCFA par mois.

Cette offre sera une extension professionnelle de DDA, et non une simple augmentation artificielle du Premium.

Elle sera développée et lancée après validation de DDA Business et du seuil de croissance défini.

## 6. QUOTAS ET GESTION DES DROITS

Créer un système centralisé de gestion des droits et des quotas.

Éléments à gérer :

- Requêtes IA.
- Analyses avancées.
- Simulations.
- Accès aux outils.
- Ressources Premium.
- Historique et fonctionnalités coûteuses.
- Automatisations.
- Limites journalières et mensuelles.

Exigences :

- Vérification côté serveur.
- Droits liés à l'abonnement.
- Gestion des expirations.
- Renouvellement.
- Révocation.
- Historique d'utilisation.
- Protection contre les abus.
- Affichage transparent des limites.

Les quotas doivent être suffisamment généreux pour démontrer la valeur de DDA, tout en protégeant les coûts d'exploitation.

## 7. MULTIPLES SOURCES DE REVENUS

DDA doit devenir une entreprise à plusieurs flux de revenus.

**Flux 1 — Abonnements**

- Premium.
- Business.
- Futures offres spécialisées.

**Flux 2 — Affiliation brokers**

Partenaires à étudier et à contractualiser :

- Deriv.
- HFM.
- XM.
- Weltrade.
- Autres brokers pertinents.

Prévoir un espace DDA Partners :

- Présentation des partenaires.
- Conditions et avantages.
- Liens affiliés.
- Suivi des conversions.
- Commissions.
- Rapports de performance.

Les conditions, restrictions géographiques, risques et modalités de rémunération doivent être clairement communiqués.

**Flux 3 — Promotions et partenariats**

- Campagnes promotionnelles.
- Offres négociées.
- Sponsoring.
- Promotions de logiciels.
- Services professionnels.
- Partenariats éducatifs.

**Flux 4 — Produits complémentaires**

- Ressources spécialisées.
- Outils autorisés.
- Formations supplémentaires.
- Produits numériques.
- Services d'experts.

**Flux 5 — Services Business**

- Automatisation.
- Solutions IA.
- Services professionnels.
- Accompagnement numérique.
- Prestations spécialisées.

## 8. STRATÉGIE DE RÉINVESTISSEMENT

Les premiers revenus ne doivent pas être considérés immédiatement comme des bénéfices personnels disponibles.

Les premières cohortes de 100, 200 puis 500 utilisateurs payants doivent contribuer à financer l'amélioration de DDA.

Priorités de réinvestissement :

1. Infrastructure et hébergement.
2. Sécurité et sauvegardes.
3. Outils de développement et agents IA.
4. Données de marché et licences.
5. Automatisation.
6. Production pédagogique et créative.
7. Développement de nouvelles fonctionnalités.
8. Support et amélioration de l'expérience utilisateur.

À partir de 1 000 utilisateurs, mesurer la maturité économique de l'entreprise et sa capacité à dégager un bénéfice net durable.

Les décisions de réinvestissement doivent reposer sur les revenus réellement encaissés et les coûts constatés.

## 9. PAIEMENTS ET FACTURATION

Conserver une architecture de paiement indépendante du fournisseur.

Étudier sérieusement SaSPay :

- Documentation API.
- Signature des webhooks.
- Couverture Mobile Money.
- Opérateurs disponibles.
- Frais.
- Délais de règlement.
- Remboursements.
- Sandbox.
- Support et conformité.

Ne pas remplacer l'intégration Chariow existante avant d'avoir validé techniquement et commercialement l'alternative.

Prévoir une architecture capable de gérer plusieurs fournisseurs sans réécrire le système d'abonnements.

Les paiements doivent être confirmés côté serveur.

## 10. AGENT DE DÉVELOPPEMENT LONGUE DURÉE

**Objectif**

Mettre en place un agent principal capable de prendre en charge des tâches techniques importantes sur le dépôt DDA, avec une continuité de travail et une reprise fiable.

**Candidat principal**

Codex Cloud.

**Alternatives à comparer**

- DeepSeek Harness.
- Devin.
- Autres agents pertinents selon les tests et les coûts.

**Conditions d'évaluation**

Chaque solution sera testée sur une tâche réelle du dépôt DDA.

Évaluer :

- Capacité à comprendre l'architecture existante.
- Qualité du code.
- Autonomie.
- Durée et continuité des tâches.
- Gestion des erreurs.
- Exécution des tests.
- Travail avec GitHub.
- Gestion des branches et commits.
- Coût et limites d'utilisation.
- Facilité de reprise.

Aucun outil ne sera retenu sur la seule base de démonstrations commerciales.

**Organisation de continuité**

Créer et maintenir :

- `AGENTS.md`
- `DDA_WORK_LOG.md`
- `DDA_MASTER_BUILD_REGISTER.md`
- `DDA_DECISION_LOG.md`
- `DDA_RELEASE_CHECKLIST.md`

Chaque tâche doit :

1. Définir un objectif.
2. Identifier les fichiers concernés.
3. Énoncer les contraintes.
4. Définir les tests.
5. Enregistrer les résultats.
6. Produire des commits réguliers.
7. Documenter les éléments restant à faire.
8. Permettre une reprise sans reconstituer tout le contexte.

L'agent ne peut pas fusionner sur `main` ni déployer en production sans validation explicite du fondateur.

## 11. AUTOMATISATION AVEC N8N

n8n sera utilisé comme couche d'orchestration externe.

Usages :

- Notifications.
- Suivi des abonnements.
- Workflows administratifs.
- Synchronisation de services.
- Automatisation de tâches pédagogiques.
- Rapports périodiques.
- Workflows internes.
- Assistance aux opérations.

Les systèmes essentiels de DDA doivent rester autonomes.

n8n ne doit pas devenir la source de vérité des paiements, des droits, des abonnements ou des données critiques.

Prévoir journalisation, reprise après erreur et gestion des accès.

## 12. PRODUCTION CRÉATIVE AVEC HIGGSFIELD

Higgsfield sera utilisé pour produire :

- Vidéos de présentation.
- Démonstrations de fonctionnalités.
- Contenus pédagogiques.
- Publicités.
- Présentations des offres.
- Ressources audiovisuelles.

Les contenus finalisés seront optimisés, stockés et intégrés dans DDA.

Higgsfield ne doit pas être une dépendance obligatoire du fonctionnement de la plateforme.

## 13. FEUILLE DE ROUTE

**Décembre 2026 — Stabilisation**

- Audit complet du code.
- Vérification des tests.
- Authentification et sécurité.
- Paiements et webhooks.
- Abonnements et droits serveur.
- Quotas.
- Configuration de Codex Cloud.
- Documentation et continuité des agents.

**Janvier 2027 — Développement des intégrations**

- Évolution du Terminal.
- Architecture des fournisseurs de données.
- Étude et tests SaSPay.
- Espace partenaires.
- Automatisations prioritaires.
- Amélioration des fonctionnalités pédagogiques.
- Tests d'intégration.

**Février 2027 — Consolidation**

- Vérification complète des parcours.
- Sécurité et performance.
- Contrôle des coûts.
- Rapports de revenus.
- Validation des quotas.
- Préparation de DDA Business.
- Stabilisation et documentation de livraison.

Les priorités peuvent être réordonnées selon les résultats de l'audit, mais aucune modification ne doit supprimer les fonctionnalités existantes sans décision explicite.

## 14. INDICATEURS DE PILOTAGE

Suivre :

- Utilisateurs inscrits.
- Utilisateurs actifs.
- Abonnés payants.
- Conversion Free vers Premium.
- Renouvellements.
- Résiliations.
- Revenu moyen par abonné.
- Revenus affiliés encaissés.
- Coût par utilisateur.
- Coût des outils IA.
- Marge contributive.
- Bénéfice net.
- Montant réinvesti.
- Disponibilité et stabilité technique.
- Taux d'erreurs.
- Satisfaction utilisateur.

## 15. GOUVERNANCE ET VALIDATION

Le fondateur reste responsable :

- Des choix stratégiques.
- Des décisions commerciales.
- Des validations de paiement.
- Des arbitrages de fonctionnalités.
- Des fusions sensibles.
- Des mises en production.

Les agents peuvent analyser, proposer, développer, tester et préparer des pull requests.

Toute fonctionnalité doit être classée :

- Construite.
- Partielle.
- Simulée.
- Absente.
- Future.

Aucune fonctionnalité simulée ne doit être présentée comme opérationnelle.

## 16. RÈGLE FINALE

DDA doit devenir une entreprise technologique rentable, durable et évolutive.

Chaque fonctionnalité doit servir au moins un objectif :

- Améliorer l'expérience utilisateur.
- Renforcer la valeur pédagogique.
- Créer une nouvelle source de revenus.
- Réduire les coûts.
- Améliorer la sécurité.
- Automatiser les opérations.
- Préparer la croissance.

Notre priorité n'est pas de construire le plus grand nombre de fonctionnalités. Notre priorité est de construire un système solide, utile, monétisable et capable de financer sa propre évolution.
