# MASTER PRODUCT & ENGINEERING ROADMAP

Plan directeur de consolidation et d'évolution — 3 mois

Période : 1er décembre 2026 – 28 février 2027

Autorité produit : Richard Darius, CEO
Dépôt : mbouaricha12/DDA-digital-acad-my-
Produit : DDA — Trading & Financial Markets Learning Operating System
Statut : Document directeur proposé pour validation.

---

## PARTIE I — VISION FONDATRICE

### 1. Notre ambition

Darius Digital Academy doit évoluer vers un écosystème numérique international permettant à chacun de développer ses compétences, de pratiquer, de travailler et de progresser.

DDA ne doit pas être un simple site de formation, un catalogue de vidéos, une plateforme de signaux ou une boutique de produits numériques.

DDA doit réunir plusieurs univers complémentaires sous une seule identité et une expérience immersive cohérente.

**Les six domaines stratégiques**

1. DDA Academy : formations, apprentissage, parcours, évaluations et certifications internes.
2. DDA Terminal : environnement professionnel d'analyse et de pratique des marchés.
3. DDA Lab : exercices, simulations, expérimentation et apprentissage pratique.
4. DDA Intelligence : intelligence artificielle pédagogique et assistance.
5. DDA Digital Ecosystem : produits numériques, outils, ressources et services.
6. DDA Business : entrepreneuriat, commerce, e-commerce, marketing et automatisation.

La vision à long terme est de permettre à un étudiant, un trader, un commerçant, un entrepreneur ou un professionnel de trouver sur DDA un parcours adapté à son objectif.

**Positionnement fondateur**

Learn Markets. Build Skills. Prove Progress.

DDA doit permettre à chaque utilisateur de passer d'un point A à un point B, puis à un point C, avec une progression compréhensible, mesurable et durable.

### 2. Principes non négociables

- Préserver l'architecture et les acquis validés.
- Ne pas développer des fonctionnalités sans problème utilisateur clairement identifié.
- Ne jamais présenter une fonctionnalité simulée comme opérationnelle.
- Séparer les données réelles, les données synthétiques et les exercices pédagogiques.
- Construire des modules indépendants, documentés et réutilisables.
- Réduire les interventions manuelles grâce à l'automatisation.
- Garantir la sécurité, la confidentialité et la propriété des données.
- Concevoir pour les appareils modestes, le mobile et les connexions lentes.
- Préparer une architecture internationale sans prétendre être conforme à toutes les réglementations dès le départ.
- Éviter la dépendance permanente à la présence du fondateur.

---

## PARTIE II — ARCHITECTURE DE RÉFÉRENCE

### 3. Architecture existante à préserver

L'architecture ne doit pas être reconstruite.

| Composant | Responsabilité |
|---|---|
| GitHub | Source de vérité du code |
| Frontend existant dans `dist/` | Interface DDA actuelle |
| Node.js BFF | Logique serveur et API |
| Supabase | Authentification, données et permissions serveur |
| Vercel | Hébergement et déploiement selon configuration validée |
| Chariow | Adaptateur de paiement existant, non activé commercialement |
| Lightweight Charts | Fondation graphique du Terminal |
| GitHub Actions | Tests, contrôles et intégration continue |

Toute modification d'infrastructure doit être justifiée par un problème mesuré et accompagnée d'une procédure de migration et de retour arrière.

### 4. Architecture cible modulaire

Les domaines doivent communiquer au moyen de contrats stables :

- Identity & Access.
- Learning Engine.
- Content Management.
- Assessment Engine.
- Practice Engine.
- Market Data Adapter.
- Terminal Engine.
- AI Gateway.
- Billing & Entitlements.
- Automation Layer.
- Analytics & Audit.

Les règles de paiement, d'autorisation et de sécurité doivent rester côté serveur.

Aucun module ne doit posséder une deuxième version concurrente du système d'authentification, des abonnements ou de la progression.

### 5. Gouvernance du code

Chaque fonctionnalité doit disposer de :

- un propriétaire ;
- une responsabilité clairement définie ;
- une source de vérité ;
- un contrat de données ;
- des permissions ;
- des états de chargement, d'erreur et d'indisponibilité ;
- des tests ;
- une documentation ;
- une procédure de rollback.

Toute nouvelle brique doit être conçue pour pouvoir être remplacée sans reconstruire toute la plateforme.

---

## PARTIE III — LES CHANTIERS PRIORITAIRES

### 6. DDA Academy — consolider le cœur pédagogique

**Objectif**

Faire de l'Academy un système complet d'apprentissage, et non une succession de pages et de vidéos.

**Travaux à réaliser**

1. Inventorier tous les modules et toutes les leçons.
2. Vérifier chaque contenu réellement authored.
3. Identifier les leçons incomplètes et les modules sans contenu.
4. Vérifier les prérequis, déverrouillages et évaluations.
5. Vérifier les exercices, quiz et feedback.
6. Compléter les résumés et prochaines actions.
7. Vérifier les liens vidéo réels.
8. Établir un registre unique des vidéos.
9. Contrôler le parcours mobile et desktop.
10. Vérifier que la progression correspond à des actions réelles.

**Gestion des vidéos**

Conserver le système existant `VIDEO_REGISTRY` et `LESSON_REGISTRY`.

Pour chaque vidéo :

- vérifier le lien réel ;
- confirmer qu'elle correspond à la leçon ;
- vérifier les droits d'utilisation ;
- contrôler son accessibilité ;
- rattacher la vidéo à la bonne leçon ;
- tester le lecteur.

Higgsfield pourra servir à produire des vidéos pédagogiques et des contenus originaux, mais ne remplacera pas le travail pédagogique de validation.

Une vidéo ne doit jamais être inventée ou affichée comme publiée avant sa production et sa vérification.

**Résultat attendu**

Un apprenant doit pouvoir suivre un parcours sans se perdre, comprendre ce qu'il apprend, pratiquer, recevoir un feedback et savoir exactement quoi faire ensuite.

---

### 7. DDA Terminal — chantier de différenciation majeur

**Objectif**

Créer un terminal professionnel intégré à DDA, inspiré des workflows de LuxAlgo / Vela, sans copier son logiciel ni reconstruire le pilote existant.

**A. DDA Charts**

- Graphiques en chandeliers.
- Plusieurs unités de temps.
- Watchlist.
- Multi-chart.
- Zoom et déplacement.
- Crosshair.
- Fibonacci.
- Tendances.
- Supports et résistances.
- EMA, SMA, RSI et MACD.
- Zones SMC.
- Sauvegarde des configurations.

Réutiliser le pilote Lightweight Charts 5.3.0 et son ChartHost après audit du contrat existant.

**B. Marchés**

Prévoir une architecture indépendante par fournisseur :

| Marché | Source cible |
|---|---|
| Forex | FXCM ou fournisseur autorisé |
| Gold | Fournisseur autorisé |
| Indices synthétiques | Deriv |
| Crypto | Exchanges autorisés |
| Actions et indices | Fournisseurs boursiers licenciés |

Le Market Data Adapter doit normaliser les ticks, OHLC, timestamps, symboles et timeframes.

Aucune donnée réelle ne doit être affichée sans autorisation commerciale et technique.

**C. DDA Intelligence**

L'assistant doit pouvoir :

- expliquer une structure graphique ;
- expliquer un indicateur ;
- aider à construire une analyse ;
- commenter une hypothèse fournie par le trader ;
- expliquer une invalidation ;
- analyser un journal ;
- proposer des exercices adaptés aux difficultés observées.

Il reste un copilote pédagogique, jamais un générateur de signaux garantis ou un exécutant de trades.

**D. Strategy Lab**

- Replay historique.
- Exercices graphiques.
- Backtesting pédagogique.
- Comparaison de stratégies.
- Explication des résultats.
- Gestion des scénarios.

**E. Simulator**

- Capital virtuel.
- Entrées et sorties simulées.
- Stop Loss et Take Profit.
- Taille de position.
- Calcul du risque.
- Historique des opérations.
- Statistiques pédagogiques.

Aucun accès aux comptes réels de trading dans la première version.

**F. Trading Journal**

Relier l'analyse, l'hypothèse, le plan, le résultat et la review.

Le journal doit devenir une véritable source de progression.

**Ordre de construction**

1. Chart Core.
2. Données autorisées.
3. Indicateurs et outils graphiques.
4. Replay et simulateur.
5. Journal enrichi.
6. DDA Intelligence.

Ne pas construire les six modules simultanément.

---

### 8. Paiements et modèle commercial

**Objectif**

Permettre à DDA de commercialiser réellement ses offres sans fragilité dans les accès Premium.

**Décision à instruire**

Comparer Chariow et SaSPay.

Le dépôt contient déjà :

- `bff/src/chariow.js` ;
- `bff/src/billing-store.js` ;
- le contrat P4 ;
- les tables de livraisons et memberships ;
- le mécanisme de signature HMAC ;
- l'idempotence des webhooks.

SaSPay est à étudier sérieusement selon la préférence du fondateur.

**Comparaison obligatoire**

- Documentation API.
- Checkout.
- Mobile Money en Côte d'Ivoire.
- Wave et Orange Money si effectivement supportés.
- Cartes bancaires.
- Frais.
- Devises.
- Webhooks signés.
- Idempotence.
- Remboursements.
- Expiration des abonnements.
- Renouvellements.
- Révocation des droits.
- Qualité du support.
- Conditions commerciales.

Ne pas remplacer Chariow avant d'avoir les preuves techniques et commerciales de SaSPay.

**Architecture de paiement cible**

DDA Commerce → Payment Provider Adapter → Fournisseur → Webhook vérifié → Billing Store → Supabase Membership → Server Entitlements.

Le moteur commercial doit rester indépendant du prestataire de paiement.

**Critères de sortie**

- Paiement de test confirmé.
- Webhook vérifié.
- Déduplication.
- Gestion d'un paiement échoué.
- Gestion d'un remboursement.
- Expiration et révocation.
- Accès Premium côté serveur.
- Test avec plusieurs comptes.
- Réconciliation des transactions.

Aucune vente Premium ne doit être annoncée comme active avant ces validations.

---

### 9. Authentification et persistance

La plateforme doit progresser vers une véritable expérience multi-appareils.

À terminer :

- inscription et connexion serveur ;
- récupération de compte ;
- sessions sécurisées ;
- synchronisation de la progression ;
- synchronisation du Journal ;
- memberships et droits serveur ;
- déconnexion ;
- suppression et export des données ;
- tests d'isolation entre utilisateurs.

Le localStorage ne doit jamais servir de preuve de paiement ou d'autorisation Premium.

---

### 10. DDA Intelligence et intelligence artificielle

Construire une passerelle IA commune permettant de sélectionner et remplacer les fournisseurs.

Fonctions :

- assistant pédagogique ;
- explication des cours ;
- aide à la compréhension des marchés ;
- analyse pédagogique du Journal ;
- accompagnement dans les exercices ;
- assistance aux futurs domaines Business et Automation.

Prévoir :

- contrôle des coûts ;
- quotas par utilisateur ;
- journalisation minimisée ;
- protection des données ;
- limitation des requêtes ;
- suivi des erreurs ;
- évaluation de la qualité des réponses.

DDA AI ne doit pas dépendre définitivement d'un seul modèle.

---

### 11. n8n — automatisation des opérations

**Objectif**

Réduire les tâches répétitives et éviter que le fonctionnement de DDA repose sur des interventions manuelles permanentes.

**Automatisations candidates**

*Développement*

- Notification des échecs CI.
- Résumé des Pull Requests.
- Détection de régressions.
- Création de tâches de suivi.
- Notifications de déploiement.

*Academy*

- Contrôle des nouveaux liens vidéo.
- Vérification des ressources.
- Notifications de contenu à compléter.
- Suivi des demandes d'assistance.

*Commerce*

- Notifications de paiements confirmés.
- Détection des webhooks échoués.
- Alertes de réconciliation.
- Notifications d'expiration.

*Gestion*

- Rapports opérationnels périodiques.
- Alertes de disponibilité.
- Surveillance des intégrations.
- Synthèses des incidents.

**Règles**

n8n orchestre les opérations ; il ne devient pas la source de vérité des paiements, des memberships ou des droits.

Les workflows critiques doivent être idempotents, supervisés, documentés et capables de reprendre après erreur.

Les secrets restent dans les gestionnaires de secrets.

---

### 12. Higgsfield — création et production visuelle

Higgsfield doit être utilisé comme outil de production créative, pas comme dépendance du fonctionnement de l'application.

Applications :

- animations immersives originales DDA ;
- introductions vidéo de cours ;
- illustrations pédagogiques ;
- vidéos explicatives ;
- contenus institutionnels ;
- motion design de certaines expériences ;
- vidéos de présentation des domaines.

Prévoir une chaîne de production :

Brief → Génération → Revue humaine → Validation → Optimisation → Publication dans le registre de contenu.

Les vidéos finales doivent être stockées dans une infrastructure adaptée et ne doivent pas être générées à la volée dans le parcours utilisateur.

---

### 13. DDA Business et écosystème numérique

Le domaine Business est stratégique, mais ne doit pas détourner les ressources de la consolidation de l'Academy.

Cadrer progressivement :

- formations en intelligence artificielle ;
- automatisations ;
- commerce et e-commerce ;
- outils pour entrepreneurs ;
- ressources numériques ;
- parcours professionnels ;
- futurs services pour entreprises.

La marketplace, le back-office expert et les fonctionnalités multi-vendeurs restent conditionnés à une décision et à une architecture commerciale dédiées.

---

## PARTIE IV — PLAN DES TROIS MOIS

### 14. Décembre 2026 — CONSOLIDATION

Thème : rendre le noyau fiable.

**Semaine 1**

- Audit de code et inventaire réel.
- Résolution des blocages CI.
- Stabilisation de la PR #312.
- Vérification de la production et de la source de déploiement.
- Vérification du système d'identité.

**Semaine 2**

- Audit des modules et leçons.
- Registre des contenus.
- Vérification des vidéos.
- Correction des parcours et navigations.
- Contrôle mobile et accessibilité.

**Semaine 3**

- Audit du BFF et des migrations Supabase.
- Vérification des droits serveur.
- Vérification des entitlements.
- Analyse des erreurs de synchronisation.
- Finalisation de la stratégie de paiement.

**Semaine 4**

- Décision documentée Chariow / SaSPay.
- Préparation du paiement de test.
- Finalisation du plan GA4/GTM.
- Mise à jour du Master Build Register.
- Tests complets de non-régression.

**Livrable de décembre** : DDA Core Stabilization.

Aucun grand chantier Terminal ne doit commencer avant de comprendre les dépendances et les risques du noyau.

### 15. Janvier 2027 — INTÉGRATION ET DIFFÉRENCIATION

Thème : construire les premières briques à forte valeur.

**Semaine 1**

- Finaliser les vidéos et les contenus prioritaires.
- Consolider les leçons authored.
- Finaliser la synchronisation des données utilisateur.

**Semaine 2**

- Finaliser le Chart Core.
- Réutiliser Lightweight Charts.
- Stabiliser le ChartHost.
- Ajouter les outils graphiques essentiels.

**Semaine 3**

- Construire le Market Data Adapter.
- Intégrer uniquement les sources dont les droits sont confirmés.
- Préparer les premières watchlists.
- Tester la qualité des données.

**Semaine 4**

- Première expérience DDA Terminal intégrée.
- Premiers outils de simulation.
- Liaison Terminal → Journal.
- Début de l'intégration pédagogique de DDA Intelligence.

**Livrable de janvier** : DDA Terminal Foundation.

### 16. Février 2027 — AUTOMATISATION ET QUALITÉ

Thème : réduire les interventions humaines et fiabiliser l'expérience.

**Semaine 1**

- Automatisations n8n prioritaires.
- Alertes CI et incidents.
- Surveillance des intégrations.

**Semaine 2**

- Finalisation du simulateur.
- Amélioration du Journal.
- Intégration pédagogique de l'IA.

**Semaine 3**

- Finition UI/UX.
- Motion Design ciblé.
- Optimisation mobile.
- Production des vidéos manquantes.

**Semaine 4**

- Tests complets.
- Audit de sécurité.
- Test des droits Free/Premium.
- Test des paiements.
- Vérification de la persistance.
- Documentation d'exploitation.
- Préparation du pilote élargi.

**Livrable de février** : DDA Consolidated Release Candidate.

---

## PARTIE V — AGENTS DE DÉVELOPPEMENT ET RESSOURCES

### 17. Stratégie d'agent IA

Le développement ne doit plus dépendre exclusivement d'un abonnement conversationnel soumis à une pause longue.

Comparer et tester :

- DeepSeek Harness ;
- Claude Code ;
- Codex ;
- modèles API alternatifs.

L'agent doit être capable de :

- travailler directement sur le dépôt ;
- comprendre l'architecture avant modification ;
- utiliser le terminal ;
- exécuter les tests ;
- corriger les erreurs ;
- gérer les branches ;
- produire des commits atomiques ;
- ouvrir des Pull Requests ;
- reprendre le travail à partir d'un état documenté.

**Règle de continuité**

Chaque tâche importante doit conserver un état de reprise :

- objectif ;
- fichiers inspectés ;
- fichiers modifiés ;
- décisions prises ;
- tests effectués ;
- erreurs restantes ;
- prochaine action.

L'agent ne doit pas produire de longs rapports à chaque étape.

Il doit travailler avec des checkpoints courts et des résultats vérifiables.

Les quotas et coûts des modèles doivent être mesurés sur des tâches réelles avant le choix définitif du fournisseur.

### 18. Gouvernance multi-agent

Un agent principal pilote l'architecture et la cohérence.

Des agents spécialisés peuvent intervenir sur :

- frontend et UX ;
- backend et sécurité ;
- tests ;
- données de marché ;
- pédagogie ;
- automatisations ;
- production créative.

Les agents spécialisés ne peuvent pas modifier les contrats de sécurité ou les règles commerciales sans validation.

Un seul propriétaire de la source de vérité par domaine.

---

## PARTIE VI — MESURE ET CRITÈRES DE RÉUSSITE

### 19. North Star

Mesurer le nombre d'apprenants actifs réalisant une boucle pédagogique vérifiable :

Apprendre → Pratiquer → Recevoir un feedback → Progresser → Revenir.

Ne pas confondre le nombre de connexions avec la valeur réellement créée.

### 20. Indicateurs opérationnels

| Domaine | Indicateur |
|---|---|
| Academy | Leçons réellement terminées |
| Learning | Progression vérifiable |
| Vidéos | Liens vérifiés et disponibles |
| Auth | Connexions et synchronisation réussies |
| Paiements | Transactions réconciliées |
| Premium | Droits serveur corrects |
| Terminal | Disponibilité et qualité des graphiques |
| IA | Qualité, latence et coût par utilisateur |
| n8n | Workflows réussis et incidents |
| Technique | CI, erreurs et régressions |
| Mobile | Taux de réussite des parcours |

Ne pas inventer de KPI ou de résultats avant de disposer des données réelles.

### 21. Conditions de validation finale

DDA ne sera considéré comme consolidé que si :

1. Les parcours principaux sont utilisables.
2. Les utilisateurs conservent leurs données de manière fiable.
3. Les droits sont contrôlés côté serveur.
4. Le paiement est confirmé et réconcilié.
5. Les contenus sont vérifiés.
6. Les fonctionnalités simulées sont clairement identifiées.
7. Le Terminal fonctionne avec des sources autorisées.
8. L'IA respecte ses limites pédagogiques.
9. Les automatisations disposent de contrôles et de reprise.
10. La documentation permet à une autre équipe de maintenir le système.

---

## PARTIE VII — CE QUE NOUS NE FERONS PAS

Durant ces trois mois :

- Pas de reconstruction totale.
- Pas de migration d'hébergement sans justification.
- Pas de remplacement précipité de Chariow.
- Pas de données de marché commerciales sans licence.
- Pas de trading réel intégré prématurément.
- Pas de création artificielle de centaines de fonctionnalités.
- Pas de marketplace complète avant stabilisation du noyau.
- Pas de communauté complexe sans modération.
- Pas d'IA prédictive présentée comme fiable.
- Pas de multiplication des pages vides.
- Pas de refactoring massif sans tests.
- Pas de fusion ou déploiement sans validation requise.

## CONCLUSION

DDA doit devenir un système qui fonctionne parce que son architecture est cohérente, ses règles sont claires, ses données sont fiables et ses processus sont automatisés.

Notre objectif n'est pas de construire le plus grand nombre de fonctionnalités en trois mois.

Notre objectif est de construire un noyau professionnel, durable et extensible, capable de servir plusieurs millions d'utilisateurs à terme sans que chaque évolution exige de recommencer le travail.

Décembre : stabiliser.
Janvier : intégrer et différencier.
Février : automatiser et fiabiliser.

La croissance et le marketing viendront ensuite amplifier un produit dont la valeur est réellement démontrable.

Darius Digital Academy — Built from Afrique
