# Darius Digital Academy — Master Charter 2027

**Statut :** document directeur de préparation; les décisions confirmées du fondateur prévalent sur les propositions  
**Période d'exécution initiale :** 1 décembre 2026 – 28 février 2027  
**Horizon économique et produit :** 2027–2028  
**Dépôt de référence :** `mbouaricha12/DDA-digital-acad-my-`

## 1. Vision

DDA est un écosystème numérique éducatif, technologique et commercial pour le marché africain francophone. Il ne doit pas se limiter à une bibliothèque de cours de trading.

Ses domaines de valeur sont :
1. DDA Academy : apprentissage structuré des marchés financiers.
2. DDA Terminal : expérience d'analyse multi-marchés, pédagogique et progressivement enrichie.
3. DDA Lab : exercices, simulations, ressources et outils validés.
4. DDA Intelligence : assistance IA pédagogique et productive, sans promesse de prédiction de marché.
5. DDA Partners : affiliation brokers et offres partenaires transparentes.
6. DDA Business : formation, outils, automatisation et services numériques pour professionnels.
7. DDA Community : progression, entraide et expérience membre.

Ambition à long terme : construire une plateforme scalable pouvant viser un million d'utilisateurs à l'horizon 2027–2028. Cette ambition n'est ni une prévision ni une garantie.

## 2. Principes directeurs

- Préserver le code, les routes, les données et les fonctionnalités existantes.
- Auditer le code et les dépendances avant toute refonte.
- Faire évoluer l'architecture par incréments réversibles.
- Ne jamais présenter une simulation comme un service réel.
- Séparer les droits d'accès côté serveur de l'affichage frontend.
- Confirmer les paiements par des événements serveur authentifiés et idempotents.
- Protéger les secrets, les données personnelles et les comptes utilisateurs.
- Respecter les licences des données de marché, indicateurs, robots, vidéos et contenus tiers.
- Toute fonctionnalité payante doit être testée de bout en bout avant commercialisation.
- Le fondateur valide les changements sensibles, les fusions sur main et les déploiements.

## 3. Architecture à préserver et à auditer

L'état initial observé dans le dépôt comprend notamment :
- frontend existant dans `dist/` ;
- backend Node/BFF dans `bff/` ;
- Supabase et migrations SQL ;
- workflows GitHub Actions ;
- configuration de déploiement existante ;
- registres pédagogiques, composants de leçons, tests et documentation ;
- code de facturation Chariow déjà présent ;
- fondations et documents de cadrage du Terminal.

Cette liste est une carte initiale, pas une preuve de disponibilité en production. Chaque composant doit être vérifié dans le code, les tests et l'environnement réel.

Aucune migration de framework, de base de données ou d'hébergement n'est autorisée par défaut.

## 4. Produits et offres

### 4.1 Academy — Free
Une porte d'entrée utile : parcours d'introduction, leçons sélectionnées, progression de base et découverte de la méthode DDA. Les limites doivent être explicites et ne pas rendre l'expérience artificiellement inutilisable.

### 4.2 Academy — Premium
**Prix décidé par le fondateur : 15 000 FCFA/mois.** Cette décision commerciale est confirmée. L'activation publique reste conditionnée à la fiabilité du parcours, aux tests de paiement, à la sécurité des droits serveur, aux conditions commerciales et à la validation de release. Le prix décidé ne constitue pas une preuve que l'offre est déjà techniquement commercialisable. Périmètre : parcours avancés, contenus Premium, Labs et ressources autorisées, outils avancés et quotas adaptés. Ne promettre que ce qui est réellement livré.

### 4.3 DDA Business
**Décision du fondateur : DDA Business est reporté à une phase ultérieure.** Il reste dans la vision à long terme, mais n'est pas une priorité d'exécution ni une offre à commercialiser maintenant. Le prix de 25 000 FCFA/mois et le seuil de 500 à 1 000 abonnés restent des propositions non confirmées; ils ne doivent pas être utilisés comme décisions ni déclencher de développement dédié.

### 4.4 Règles Free / Premium / Business
Les noms, prix, droits et quotas doivent provenir d'une configuration contrôlée et d'un modèle serveur. Les anciens documents peuvent contenir des noms d'offres historiques : ne pas les écraser silencieusement. Toute harmonisation commerciale nécessite une décision documentée.

## 5. Quotas et droits

Concevoir un service central de droits et de quotas côté serveur :
- plan et statut d'abonnement ;
- dates de début, échéance et renouvellement ;
- droits par fonctionnalité ;
- limites journalières/mensuelles ;
- consommation et journal d'utilisation ;
- comportement en cas de dépassement ;
- révocation après expiration, remboursement ou contestation ;
- gestion des essais, accès promotionnels, bourses et accès sponsorisés si approuvés.

Les quotas prioritaires concernent les fonctions à coût variable : IA, analyses, génération, données, simulations et automatisations. Les limites exactes seront déterminées après mesure des coûts. Le frontend ne constitue jamais l'autorité de sécurité.

## 6. DDA Terminal

Développer progressivement une expérience inspirée des standards professionnels de terminaux multi-marchés, sans copier de propriété intellectuelle ni d'interface propriétaire.

Marchés à étudier selon disponibilité, qualité et droits : Forex, indices synthétiques, matières premières, métaux, indices boursiers et crypto-actifs.

Étapes :
1. inventorier et tester le graphique et les composants existants ;
2. définir un contrat de données et un adaptateur par fournisseur ;
3. vérifier la latence, la couverture, les licences et les droits de redistribution ;
4. intégrer les marchés autorisés ;
5. ajouter watchlists, calendrier, indicateurs et vues pédagogiques ;
6. personnaliser l'expérience selon les droits ;
7. évaluer les fonctionnalités avancées sur la base de retours et de coûts réels.

Toute donnée doit afficher sa source, son statut et son éventuel délai. Pas d'affirmation « temps réel » sans preuve. Pas de redistribution commerciale sans droits. Pas d'exécution d'ordres réels dans le périmètre initial.

## 7. Revenus et partenariats

Construire plusieurs flux distincts :
1. abonnements Academy ;
2. affiliation brokers (notamment Deriv, HFM, XM, Weltrade, sous réserve d'accords et d'éligibilité) ;
3. campagnes promotionnelles et sponsoring ;
4. ressources, outils et formations spécialisés ;
5. abonnement DDA Business ;
6. services IA, automatisation et prestations numériques ;
7. partenariats éducatifs et professionnels.

Créer progressivement DDA Partners : fiches partenaires, conditions, divulgation de la rémunération, restrictions géographiques, liens suivis, attribution, conversions, commissions attendues et commissions effectivement encaissées.

Les offres brokers doivent présenter les risques et conditions de manière équilibrée. Aucune recommandation ne doit être déterminée uniquement par la commission d'affiliation.

## 8. Politique de réinvestissement et rentabilité

Les revenus des premières cohortes (100, 200, 500 utilisateurs payants) doivent d'abord contribuer à financer la fiabilité et la croissance : hébergement, sécurité, données et licences, outils de développement, IA, automatisation, production pédagogique, support et amélioration produit.

À partir de 1 000 utilisateurs, mesurer plus sérieusement la capacité à dégager un bénéfice durable. Le nombre total d'inscrits ne suffit pas : suivre les abonnés payants, le revenu net encaissé, le churn, les coûts variables, les charges fixes, les commissions, les taxes et le réinvestissement.

Tableau de bord économique minimal :
- revenu brut et net par flux ;
- abonnés payants et revenu moyen ;
- conversion Free → Premium ;
- renouvellement et résiliation ;
- commissions d'affiliation encaissées ;
- coûts d'infrastructure, IA, données et outils ;
- marge contributive et bénéfice net ;
- montant réinvesti.

Ne jamais confondre chiffre d'affaires, commissions en attente, trésorerie et bénéfice net.

## 9. Paiements

Conserver une couche d'abstraction fournisseur. Chariow possède déjà une intégration dans le dépôt : elle doit être auditée et testée, pas supprimée par défaut.

Étudier SaSPay avant toute décision :
- documentation API et sandbox ;
- signature et sécurité des webhooks ;
- couverture pays et opérateurs Mobile Money ;
- frais, règlement, délais et réserves ;
- remboursements, litiges et rapprochement ;
- support, conformité et conditions contractuelles.

Ne pas déclarer SaSPay intégré ni remplacer Chariow avant preuve par tests. Le système d'abonnement doit rester indépendant du fournisseur et gérer idempotence, événements hors ordre, remboursement, expiration et rapprochement.

## 10. Agent de développement longue durée

Candidat principal à évaluer : **Codex Cloud**. Alternatives à comparer sur une tâche identique : DeepSeek Harness, Devin ou autre agent adapté.

Aucun fournisseur ne garantit une exécution illimitée ou ininterrompue pendant plusieurs jours. La continuité doit être obtenue par le dépôt :
- instructions versionnées (`AGENTS.md`) ;
- journal de travail ;
- registre des tâches et décisions ;
- commits réguliers ;
- tests automatiques ;
- reprise à partir du dernier état sauvegardé ;
- branches isolées et pull requests.

Évaluer les agents sur compréhension de l'architecture, qualité, autonomie, durée utile, reprise, exécution des tests, sécurité, coût total et intégration GitHub.

L'agent peut analyser, coder et ouvrir des PR. Il ne peut pas fusionner sur `main`, modifier les secrets, lancer des dépenses externes ou déployer en production sans autorisation explicite.

## 11. Automatisation et création

### n8n
Couche d'orchestration externe pour notifications, rapports, opérations internes, synchronisations et workflows autorisés. La source de vérité des abonnements, paiements, droits et données métier reste dans les services applicatifs et la base de données.

### Higgsfield
Outil de production créative pour vidéos, démonstrations, publicités et supports pédagogiques. Les rendus validés sont optimisés et hébergés dans les systèmes de contenu DDA. Higgsfield n'est pas une dépendance d'exécution de la plateforme.

## 12. Feuille de route initiale

### Décembre 2026 — Fiabiliser et préparer (priorité technique confirmée : Reliability)
- traiter la fiabilité comme priorité transversale P0 : stabilité des parcours existants, authentification/sessions, sécurité BFF et Supabase/RLS, intégrité des données, gestion d'erreurs, observabilité, CI/tests et reproductibilité des releases ;
- audit source-level du frontend, BFF, migrations, sécurité, workflows et tests ;
- cartographie des fonctionnalités réellement opérationnelles ;
- validation des parcours Free et de l'authentification ;
- audit des paiements, webhooks et droits serveur ;
- définition des quotas et du modèle économique des fonctionnalités coûteuses ;
- évaluation Codex Cloud sur une branche dédiée ;
- mise en place de la continuité agent et du registre d'exécution.

### Janvier 2027 — Intégrer avec preuves
- développer les lots prioritaires validés par l'audit ;
- consolider le noyau du Terminal et les contrats de données ;
- due diligence et sandbox SaSPay ;
- préparer DDA Partners et le tracking d'affiliation ;
- automatisations n8n non critiques ;
- améliorer les ressources et parcours pédagogiques.

### Février 2027 — Consolider et mesurer
- tests end-to-end, sécurité et performance ;
- rapprochement paiements / abonnements ;
- mesure des coûts et quotas ;
- validation des parcours et de la transparence commerciale ;
- stabilisation du Terminal selon les licences et données réellement disponibles ;
- préparer DDA Business sans lancement prématuré ;
- bilan de livraison et plan du trimestre suivant.

Le calendrier est un cadre de pilotage. La sécurité et les dépendances réelles priment sur une date arbitraire.

## 13. Gouvernance

Chaque élément du Build Register doit avoir un statut vérifiable : CONSTRUIT, PARTIEL, SIMULÉ, ABSENT ou FUTUR. Un statut CONSTRUIT doit être appuyé par code et test ; un statut opérationnel doit aussi être vérifié dans l'environnement cible.

Toute décision structurante est enregistrée dans le registre canonique `docs/DECISION_LOG.md`. Toute tâche possède un propriétaire, une priorité, des dépendances, des critères d'acceptation et une preuve de validation.

## 14. Critères de réussite

- Aucun recul des fonctionnalités existantes non intentionnel.
- Tests reproductibles et CI comprise.
- Authentification, paiements et droits vérifiés côté serveur.
- Quotas applicables et testés.
- Sources et droits des données Terminal documentés.
- Revenus et coûts mesurables par flux.
- Parcours Free/Premium honnêtes et cohérents.
- Agent capable de reprendre son travail à partir de l'état versionné.
- DDA Business lancé uniquement lorsque son périmètre et son économie sont validés.

**Règle finale : construire un système utile, fiable, monétisable, maintenable et capable de financer progressivement sa propre évolution.**
