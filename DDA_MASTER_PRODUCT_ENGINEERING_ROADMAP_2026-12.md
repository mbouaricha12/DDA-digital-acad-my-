# DDA — Master Product & Engineering Roadmap
## Version consolidée validée par le fondateur — 3 décembre 2026

**Période d'exécution initiale :** décembre 2026 – février 2027  
**Horizon produit :** 2027–2028  
**Dépôt :** `mbouaricha12/DDA-digital-acad-my-`  
**Base de référence au démarrage :** `main` — `ecdd34539784fe11c57e49c8316ec4a0e158e125`

## 1. Mandat

DDA est un écosystème éducatif, technologique et commercial destiné au marché africain francophone. Sa promesse produit reste : **Learn Markets. Build Skills. Prove Progress.**

La plateforme s'articule autour de :
1. DDA Academy — apprentissage structuré.
2. DDA Terminal — cockpit pédagogique et expérience d'analyse progressivement enrichie.
3. DDA Lab — exercices, simulations et ressources validées.
4. DDA Intelligence — assistance pédagogique et productive.
5. DDA Partners — affiliation et offres partenaires transparentes.
6. DDA Community — progression et entraide, selon les capacités réellement disponibles.
7. DDA Business — domaine futur, explicitement reporté.

Ce roadmap consolide les cahiers des charges et décisions existants. Il ne remplace pas les documents produit détaillés, les contrats techniques ni les historiques.

## 2. Décisions commerciales et garde-fous

- Premium : **15 000 FCFA/mois**, décision commerciale confirmée par le fondateur. La vente reste bloquée jusqu'à validation du parcours de paiement, des droits serveur, des conditions et de la release.
- DDA Business : reporté. Aucune exécution dédiée sans nouvelle décision.
- DDA Intelligence : éducative et productive uniquement; aucun signal, prédiction, recommandation de trade personnalisée ou promesse de rendement.
- Les simulations, séries synthétiques et aperçus ne doivent jamais être présentés comme cotations ou données réelles.
- Les données de marché nécessitent des preuves de licence, d'affichage et de redistribution commerciale.
- Les commissions d'affiliation doivent être divulguées; elles ne doivent pas influencer le classement pédagogique des partenaires.
- Les droits, abonnements, quotas et paiements ont une autorité serveur. Le navigateur et n8n ne sont jamais la source de vérité.
- Préserver le code, routes, données, migrations et architecture. Pas de migration de framework, base ou hébergement par défaut.

## 3. État de départ — faits vérifiés et limites

Au 3 décembre 2026, le commit `ecdd34539784fe11c57e49c8316ec4a0e158e125` est sur `main`. La PR #335 est fusionnée; les workflows GitHub E2E regression, code coverage, CodeQL et déploiement statique GitHub Pages ont terminé avec succès sur ce SHA.

Les éléments suivants ne sont pas à re-déclarer « à construire » sans vérification ciblée :
- le socle Academy Free et ses parcours pédagogiques ;
- les garde-fous Back-office livrés par #335 ;
- l'adaptateur Chariow et BillingStore côté BFF ;
- les fondations du Terminal et le pilote graphique isolé.

Limites à conserver :
- la PR #312 (consentement GTM/analytics) est encore ouverte à la vérification de départ; sa configuration GA4/GTM réelle doit être confirmée ;
- la PR #334 a un périmètre voisin de #335 : comparer son diff avant toute action et ne pas réintroduire des changements déjà livrés ;
- le code BillingStore/Chariow ne prouve pas un paiement de production actif ;
- le BFF, sa connexion Supabase et les secrets d'environnement doivent être vérifiés dans l'environnement réel sans exposition de secrets ;
- la progression locale ne doit pas être confondue avec une sauvegarde/synchronisation serveur ;
- le pilote Lightweight Charts avec données synthétiques n'est pas un Terminal connecté ;
- les checks CI ne constituent pas une preuve d'authentification Google réelle, de staging ou de production.

Les états de chaque capacité doivent être étiquetés : **CONSTRUIT / PARTIEL / SIMULÉ / ABSENT / FUTUR / NON VÉRIFIABLE**.

## 4. Architecture produit cible

### 4.1 Academy
Maintenir un parcours Free autonome, cohérent, mobile-friendly et honnête sur la conservation locale. La progression doit rester cohérente avec le Learning Engine et ses preuves pédagogiques. Premium ne doit être activé que par entitlement serveur confirmé.

### 4.2 Terminal Foundation
Le Terminal Foundation V1 est une couche d'orchestration pédagogique, pas un fournisseur de cotations. Il doit prioriser :
1. Reprendre l'apprentissage ;
2. Prochaine action et raison pédagogique ;
3. Progression / compétences fondées sur des preuves ;
4. Activité récente ;
5. Journal & Plan et ressources réellement disponibles ;
6. Aperçus différés explicitement étiquetés.

Le Terminal ne porte pas le calcul des droits, une source parallèle du curriculum, une décision de certification ou une base métier séparée. `DDALearning.nextActionable()` reste la source de la prochaine action; le moteur d'entitlements reste l'autorité des permissions.

### 4.3 Chart Core et Terminal connecté
Séparer trois niveaux :
- Terminal Foundation : cockpit et boucle pédagogique ;
- Chart Core : moteur graphique et composants ;
- Terminal connecté : données de marché réelles sous licence.

Le pilote Lightweight Charts doit être inspecté et intégré par incréments réversibles. En l'absence de droits et de source vérifiés, conserver des données synthétiques clairement signalées. Aucun ordre réel, connexion broker ou signal en V1 Foundation.

### 4.4 Lab
Conserver les règles existantes : LAB1–LAB3 Free; LAB4 et capstone Premium selon configuration et contenu réellement disponibles. Les missions restent pédagogiques, pas une promesse de résultat financier.

### 4.5 Intelligence
Commencer par les capacités pédagogiques bornées. Définir coût, quotas, protection des données, disponibilité BFF et repli explicite avant d'élargir. Aucun comportement de prédiction de marché.

### 4.6 Partners / Broker Hub
Construire un parcours d'information et de comparaison transparent. Vérifier contrats, éligibilité territoriale, conditions, disclosure, suivi et attribution avant tout lien affilié actif. Distinguer clic, conversion attribuée, commission validée et commission encaissée.

### 4.7 Community et Business
La communauté native nécessite un périmètre, une modération et une capacité opérationnelle validés. DDA Business reste reporté.

## 5. Feuille de route temporelle

### Décembre 2026 — Core Reliability
**Objectif : savoir exactement ce qui fonctionne et fiabiliser les parcours essentiels.**
- Gouvernance agents, journaux append-only et registres cohérents.
- Baseline CI/tests/build et distinction CI/preview/staging/production.
- Revue ciblée des PR #312 et #334 en tenant compte de #335 déjà fusionnée.
- Cartographie identité, sessions, Academy Free, BFF, Supabase/RLS, billing et entitlements.
- Matrice de preuves, risques, mitigations et procédures de rollback.
- Inventaire initial des vidéos/contenus et des programmes partenaires, sans activer de campagne.

**Sortie attendue :** rapport Reliability daté, risques classés, état réel par capacité et dépendances externes clairement listées.

### Janvier 2027 — Product Foundation
**Objectif : améliorer la continuité pédagogique et préparer les capacités différenciantes.**
- Consolider Academy Free et le statut réel de la progression.
- Finaliser l'inventaire éditorial et les contenus à fournir par le fondateur.
- Définir le parcours Premium de bout en bout et tester le billing en staging si les accès sont disponibles.
- Cadrer le Terminal Foundation et le Chart Core; intégrer uniquement les éléments prouvés et compatibles.
- Définir contrat de données, sources, statuts, droits et coûts.
- Préparer fiches partenaires et divulgations, sans activation non validée.

**Sortie attendue :** Academy cohérente, contenu priorisé, Terminal Foundation cadré et parcours de paiement testable en environnement contrôlé.

### Février 2027 — Controlled Automation & Release Quality
**Objectif : rendre les opérations mesurables et préparer une release sûre.**
- Quotas serveur calibrés à partir de coûts observés.
- Affiliation avec suivi testable et commissions clairement distinguées.
- Première automatisation n8n non critique, idempotente si nécessaire.
- Pipeline de production et optimisation des médias.
- Tests de non-régression, accessibilité, responsive, sécurité et release checklist.
- Préparation d'une release candidate; aucune activation commerciale si une dépendance P0 est encore ouverte.

**Sortie attendue :** Release Candidate documentée, limites affichées, contrôles et critères de go/no-go vérifiables.

## 6. Indicateurs

La North Star candidate est la boucle pédagogique réellement complétée :
**apprendre → pratiquer/évaluer → feedback → preuve → prochaine action.**

Mesures à instrumenter avec consentement et minimisation des données :
- leçons terminées et exercices tentés/réussis ;
- feedback reçu et retour sur une session ultérieure ;
- progression synchronisée avec succès, si le service serveur existe ;
- paiements confirmés, remboursements et memberships réconciliés ;
- coûts IA/données par utilisateur actif ;
- clics partenaires, conversions attribuées et commissions encaissées.

Aucune cible chiffrée n'est fixée avant baseline fiable. Temps passé, dépôts broker et volume de trading ne sont pas des mesures de réussite pédagogique.

## 7. Gouvernance et autorisations

- Une mission = un objectif testable, un périmètre limité, un owner, une branche dédiée et des critères d'acceptation.
- Les agents lisent `AGENTS.md`, le routage et les registres requis avant de travailler.
- Toute modification est inspectée dans un diff et accompagnée de tests adaptés.
- Les journaux sont append-only; ne pas réécrire les décisions historiques.
- Pas de secrets dans Git, logs, fixtures ou conversation.
- Aucun paiement réel, campagne, migration distante, changement de secret, droit ou configuration de production sans autorisation.
- **Aucun merge sur `main` et aucun déploiement sans autorisation explicite du fondateur.**

## 8. Ordre de priorité

1. Reliability et état réel ;
2. Identité, Academy Free et persistance ;
3. Paiement et entitlements ;
4. Contenus et UX ;
5. Terminal Foundation / Chart Core ;
6. DDA Partners ;
7. Quotas et économie unitaire ;
8. Automatisation et médias ;
9. DDA Business après réouverture formelle.

Le détail exécutable et les critères de clôture sont dans `DDA_EXECUTION_BACKLOG_2026-12_2027-02.md`. Le Master Charter reste l'autorité pour la vision et les décisions fondatrices.

## 9. Première mission autorisée

**Lot 1 — Reliability & état réel, en lecture seule.**

La première passe doit :
1. vérifier le SHA de base et les PR concurrentes ;
2. examiner les workflows et preuves de tests sur le SHA de référence ;
3. cartographier les parcours identité/Free/BFF/Supabase/billing/entitlements ;
4. établir ce qui est vérifiable à distance et ce qui ne l'est pas ;
5. produire un registre de risques et un rapport sourcé.

Périmètre interdit : modification de code, migration, secrets, paramètres de production, merge, déploiement, paiement ou modification de droits. Les corrections éventuelles feront l'objet de missions distinctes après présentation des preuves et autorisation.

---
**Statut de ce document :** version consolidée validée par le fondateur; publication dans `main` soumise à revue et approbation distinctes.
