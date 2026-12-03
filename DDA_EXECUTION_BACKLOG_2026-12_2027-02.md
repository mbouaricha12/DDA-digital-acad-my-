# DDA — Backlog d'exécution consolidé (décembre 2026 à février 2027)

**Document de travail aligné sur le Master Product & Engineering Roadmap validé par le fondateur.**  
**Période :** 1 décembre 2026 – 28 février 2027.  
**Base de préparation :** `main` au commit `ecdd34539784fe11c57e49c8316ec4a0e158e125` (3 décembre 2026).  
**Règle :** ce backlog organise l'exécution; il ne vaut pas autorisation de fusion, déploiement, migration distante, paiement, modification de secrets ou de droits en production.

## Décisions fondatrices à préserver

- Premium : **15 000 FCFA/mois**, prix décidé; commercialisation seulement après validation du paiement, des droits serveur et de la release.
- DDA Business : **reporté**; aucun chantier de lancement dédié sans nouvelle décision.
- Priorité immédiate : **Reliability**, puis Terminal Foundation et automatisation contrôlée.
- DDA Intelligence reste pédagogique et productif : aucune prédiction, aucun signal, aucune recommandation personnalisée d'achat/vente.
- Données de marché : aucune simulation ne doit être présentée comme donnée réelle ou temps réel; licences et droits de redistribution à prouver.
- Le fondateur conserve l'approbation des changements sensibles, des merges sur `main` et des déploiements.

## Lot 0 — Gouvernance et continuité agent (P0)

- [ ] Maintenir le Master Charter, ce backlog, les décisions, les risques et la checklist de release cohérents.
- [ ] Lire les instructions communes et le routage agent avant toute mission.
- [ ] Tenir `docs/EXECUTION_LOG.md` en append-only.
- [ ] Pour chaque mission : SHA de base, branche dédiée, fichiers autorisés, risques, tests et critères d'acceptation.
- [ ] Vérifier qu'aucun agent ne fusionne ou ne déploie sans autorisation explicite.
- [ ] Évaluer les outils agents sur une tâche bornée et réversible; comparer les coûts et résultats sans migration imposée.

**Acceptation :** reprise possible depuis les journaux; aucun historique effacé; branche/PR et preuves traçables; autorisations respectées.

## Lot 1 — Reliability & état réel (P0, premier lot d'exécution)

### 1A. Baseline et risques
- [ ] Capturer la baseline reproductible de `main` : SHA, workflows CI, tests réellement exécutés, build et contrôles disponibles.
- [ ] Distinguer tests locaux, CI, preview, staging et production.
- [ ] Établir une matrice des parcours critiques : identité/session, Academy Free, progression, BFF, Supabase/RLS, billing/webhooks et entitlements Premium.
- [ ] Classer les risques selon impact utilisateur, sécurité, intégrité des données, détection et récupération.
- [ ] Pour chaque risque critique, documenter preuve, propriétaire, mitigation, test et rollback.

### 1B. Revue des PR et du déploiement
- [ ] Examiner PR #312 (consentement/analytics) : statut, checks, changements, validations GA4/GTM restantes.
- [ ] Examiner PR #334 et son chevauchement fonctionnel avec la PR #335 déjà fusionnée; ne pas réintroduire un correctif déjà livré.
- [ ] Cartographier les environnements frontend, BFF et Supabase; établir la source de déploiement de référence sans modifier les configurations.
- [ ] Vérifier les domaines, health checks et l'URL BFF sans lire ni exposer les secrets.
- [ ] Documenter les éléments distants non vérifiables faute d'accès autorisé.

### 1C. Identité, Academy Free et données
- [ ] Vérifier les parcours inscription, connexion, session, déconnexion et récupération à partir de preuves actuelles.
- [ ] Vérifier l'isolation de deux comptes et les permissions serveur.
- [ ] Classer la progression : locale, synchronisée serveur, non vérifiée.
- [ ] Vérifier le parcours Free, les états vides/erreurs/offline et les limites affichées.
- [ ] Examiner migrations Supabase et politiques RLS dans le dépôt; ne pas appliquer de migration ni prétendre que l'état distant est conforme sans preuve.

**Acceptation du Lot 1 :** rapport daté et reproductible; matrice CONSTRUIT / PARTIEL / SIMULÉ / ABSENT / FUTUR / NON VÉRIFIABLE; preuves liées aux fichiers/tests/URLs; risques classés; aucune action de production.

## Lot 2 — Paiements, abonnements et entitlements (P0, après la baseline)

- [ ] Tracer le parcours Chariow du frontend au BFF, Pulse signé, BillingStore, Supabase et entitlements.
- [ ] Distinguer adaptateur présent, configuration absente, staging testé et production active.
- [ ] Vérifier les tests signature HMAC, idempotence, événements dupliqués/hors ordre, échec, expiration et révocation.
- [ ] Confirmer auprès de Chariow les événements réellement disponibles pour les abonnements récurrents avant de promettre un renouvellement mensuel automatique.
- [ ] Comparer SaSPay à Chariow sur API, sandbox, webhooks, Mobile Money, frais, règlements, remboursements, pays éligibles et support.
- [ ] Soumettre le choix fournisseur au fondateur; aucun remplacement automatique.
- [ ] Définir les critères d'acceptation d'un parcours Premium réel et le rapprochement des transactions.

**Acceptation :** aucun accès Premium sur simple retour navigateur; seuls les événements serveur authentifiés et persistés modifient les droits; remboursement/expiration/révocation traités; tests staging prouvés avant activation.

## Lot 3 — DDA Academy, contenu et UX (P1, en parallèle seulement si sans risque)

- [ ] Maintenir le parcours Free autonome et cohérent.
- [ ] Établir l'inventaire des leçons, vidéos, embeds, assets et contenus manquants.
- [ ] Préparer un VIDEO_REGISTRY : module, leçon, objectif pédagogique, URL/source, statut d'intégration, droits, qualité mobile, solution de repli.
- [ ] Identifier précisément les vidéos et contenus à fournir par le fondateur; ne pas inventer les assets.
- [ ] Conserver une CTA principale claire et les états honnêtes des fonctions futures.
- [ ] Préserver la distinction progression locale / progression synchronisée.
- [ ] Ne pas reconstruire les surfaces déjà validées sans défaut démontré.

**Acceptation :** inventaire éditorial exploitable, gaps précis, UX cohérente sur mobile, aucune promesse non livrée.

## Lot 4 — Terminal Foundation & données (P1, après validation du périmètre)

- [ ] Inventorier le pilote Lightweight Charts et son état de branche; vérifier les fichiers réellement présents avant intégration.
- [ ] Séparer Terminal Foundation (cockpit pédagogique), Chart Core (moteur graphique) et Terminal connecté (marchés autorisés).
- [ ] V1 Foundation : reprendre l'apprentissage, prochaine action, progression, activité récente, Journal & Plan, ressources et états honnêtes.
- [ ] Conserver `DDALearning.nextActionable()` comme source de la prochaine action et le moteur d'entitlements comme autorité des droits.
- [ ] Définir le contrat instrument/timeframe/OHLC/source/timestamp/statut et les états d'indisponibilité.
- [ ] Vérifier fournisseurs, marchés, latence, coûts et droits d'affichage/redistribution avant toute donnée réelle.
- [ ] Maintenir les scénarios synthétiques clairement étiquetés; aucune exécution d'ordre, aucun signal et aucune connexion broker en V1 Foundation.

**Acceptation :** périmètre V1 documenté, parcours utile et cohérent avec le Learning Engine, états de données explicites; aucune revendication live non prouvée.

## Lot 5 — DDA Partners / affiliation (P1)

- [ ] Inventorier les programmes et contrats existants, dont Deriv, HFM, XM et Weltrade, sans présumer de leur disponibilité en Côte d'Ivoire.
- [ ] Vérifier éligibilité territoriale, conditions, conformité et droits d'usage des marques.
- [ ] Définir les divulgations de commissions et avertissements de risque.
- [ ] Concevoir des fiches pédagogiques neutres et liens suivis initiés par l'utilisateur.
- [ ] Séparer clics, leads, conversions attribuées, commissions validées et commissions encaissées.
- [ ] Prévoir reporting respectueux des données personnelles; ne jamais classer un partenaire selon sa commission.

**Acceptation :** aucun lien affilié actif sans validation des conditions, divulgation visible et mesure testable; aucune incitation au dépôt.

## Lot 6 — Quotas et économie unitaire (P1)

- [ ] Inventorier les fonctionnalités à coût variable : IA, analyses, génération, données et automatisations.
- [ ] Mesurer les coûts observés avant de fixer les quotas.
- [ ] Définir les compteurs, fenêtres, dépassements, resets et protections côté serveur.
- [ ] Suivre coût par utilisateur actif et marge contributive.

**Acceptation :** quotas serveur transparents, testés et calibrés sur des coûts observés.

## Lot 7 — Automatisation et médias (P2)

- [ ] Identifier une automatisation n8n non critique et mesurable.
- [ ] Garder paiements, entitlements et états métier hors de n8n.
- [ ] Définir secrets, journalisation, reprise, idempotence et alertes.
- [ ] Définir le pipeline Higgsfield vers stockage média optimisé; aucun asset critique ne dépend du service de génération à l'exécution.

**Acceptation :** workflow documenté, réversible, avec gestion d'échec et bénéfice mesuré.

## Lot 8 — DDA Business (reporté)

**Statut : FUTUR / EN ATTENTE.** Aucun lancement, campagne, développement dédié ou engagement de prix avant une nouvelle décision explicite du fondateur.

## Séquencement décembre 2026 – février 2027

1. **Décembre :** Lot 0 puis Lot 1 Reliability; démarrer l'inventaire éditorial et la revue affiliation sans modifier le produit.
2. **Janvier :** Lot 2 paiement en staging si dépendances disponibles; Lot 3 contenus/UX; cadrage et incréments bornés du Lot 4.
3. **Février :** Lot 5 affiliation contrôlée, Lot 6 quotas, Lot 7 automatisation et préparation de release selon les preuves obtenues.

Le calendrier est une séquence cible, pas une promesse de livraison si des dépendances externes restent bloquées.

## Règles de clôture

- Une tâche n'est terminée qu'avec preuve de code, test ou validation opérationnelle correspondant à son niveau.
- Une PR ouverte n'est pas une fonctionnalité livrée.
- Une preview n'est pas la production.
- Une configuration présente dans le dépôt n'est pas une configuration active.
- Aucun merge sur `main`, déploiement, migration distante, paiement réel, changement de secret ou modification de droits sans approbation explicite du fondateur.
