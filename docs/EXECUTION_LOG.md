# DDA — EXECUTION_LOG

Journal append-only. Les heures sont UTC lorsque disponibles. Ne pas réécrire les entrées historiques; ajouter une nouvelle entrée à chaque passe.

## 2026-11-18 — Audit pré-lancement et consolidation

- **Base vérifiée :** `origin/main` SHA `01165ab9c893249e69cd09fc627d7bb93b6ddc72`; domaine officiel `dariusdigitalacademy.com`.
- **Régression corrigée en branche de travail :** progression d’une leçon jamais commencée initialisée à 0 %, test dédié ajouté. Non publiée, aucune affirmation de correction en production.
- **Documentation :** README actualisé; rapport complet, protocole de handoff et quatre registres opérationnels créés.
- **Tests locaux après le correctif :** 118 fichiers de tests Node/smoke, 0 échec; Playwright `tests/run.js`, 128 passés, 0 échec.
- **CI sur le SHA de production :** workflow Pages/deploy, DDA E2E, code coverage, CodeQL Advanced et availability monitor en succès.
- **Web public :** 12 URLs du sitemap en HTTP 200 sans redirection; 5 pages futures en 200 avec `noindex, follow`, hors sitemap; Academy reste non indexable.
- **Responsive/preuves :** captures homepage 360/390/768/1366/1440/1920/2560 px; `/launch/` et `/academy.html` à 390 px. Archive: `/home/ubuntu/dda-prelaunch-evidence/DDA-live-audit-evidence-2026-11-18.zip`.
- **Lighthouse mobile (un run homepage) :** score 0,71; LCP 4,4 s; CLS 0; TBT 340 ms; Speed Index 5,3 s; INP non mesuré.
- **Sécurité :** PR #245 fusionnée (identité apprenant); PR #121 fermée sans merge. Rate limit, sessions inactives, transitions de billing monotones et tests présents dans la base auditée; aucune validation de staging réelle.
- **PR concurrentes préservées :** #299 et #271 encore ouvertes au contrôle; leurs branches non modifiées.
- **Actions interdites/non effectuées :** aucun merge, paiement, activation de clé, déploiement de branche ou changement de permissions.

## Prochaine étape

Faire relire PR #300 et obtenir l’autorisation du propriétaire. Après tout merge autorisé, consigner le SHA réellement déployé, le résultat du monitor, les parcours testés et les captures actualisées.

## 2026-11-18 — Constat complémentaire : gate serveur M1

- `canUnlock()` exige une confirmation BFF pour `premium_track`, mais `advanced_modules` retombe sur `DDA.can()` côté client.
- `m1-1-lesson.js`, `m1-2-lesson.js` et `m1-3-lesson.js` répondent anonymement en HTTP 200 depuis le domaine officiel (tailles observées : 10 720, 11 411 et 13 261 octets).
- Le libellé de `/launch/` reste exact (M1 hors Free), mais le gate technique est contournable et ne constitue pas une autorisation serveur.
- Aucun code, contenu pédagogique ou droit M1 modifié ici. À traiter dans une PR sécurité séparée avant toute offre M1/avancée; critères : bundles absents de `dist/`, BFF refuse sans droit, autorise seulement avec entitlement serveur actif.

## 2026-11-18 — Commit et CI de la PR #300

La branche `audit/dda-launch-readiness-20261118` a été poussée au commit `ce86574262355165c93458c93558eee016e9168c`; PR [#300](https://github.com/mbouaricha12/DDA-digital-acad-my-/pull/300) ouverte vers `main`, non fusionnée. Les checks finaux rapportent 9 réussis, 2 ignorés, 0 échec et 0 attente. La vérification GitHub Pages et la preview Vercel ont réussi; le job Pages de déploiement ne s’exécute pas sur `pull_request`. Aucune publication de cette branche en production; le SHA de production audité reste le parent `01165ab9c893249e69cd09fc627d7bb93b6ddc72`.

## 2026-11-18 — Clôture documentaire après CI

Après la clôture des checks, le statut final de PR #300 (9 réussis, 2 ignorés, aucun échec/en attente) et la distinction preview/production ont été reportés dans le rapport et les registres. Le corps de la PR a été corrigé puis actualisé avec les mêmes faits. Ce suivi est documentaire uniquement; aucune permission, contenu pédagogique ou configuration de déploiement n’a été changé.

## 2026-11-20 — Reprise officielle : inspection, flake CI et correctif R-04

- **Inspection du dépôt** : `origin/main` avait absorbé 27 commits de plus que la branche de travail (`claude/dda-baseline-inspection-2huthf`) pendant l'intervalle — PR #281 à #300 incluses. Fusion propre de `origin/main` dans la branche (`git stash` → `git reset --hard origin/<branche>` → `git stash pop`), zéro conflit, le travail Entitlements en cours préservé intégralement.
- **CI** : le dernier merge sur `main` (PR #300, commit `a592606`) avait un test Playwright en échec (« CTA should be visible once a safe interval follows the hero »), ce qui avait fait sauter le job `deploy` de la pipeline GitHub Pages — le site n'avait donc pas été republié depuis ce merge. Diagnostic confirmé comme un flake (suite locale complète : 128 passés/0 échec sur le même code) puis vérifié par une relance CI réelle sur GitHub, elle aussi 128/0 — `deploy` s'est exécuté avec succès à la seconde tentative. Aucune régression produit.
- **Lot Entitlements** : travail back-office (couche d'attribution admin additive) terminé, testé (store, routes HTTP, migration, audit RLS) et poussé sur la branche — un bug a été trouvé et corrigé dans son propre test (`response.body.errors` au lieu de `response.body.field_errors`).
- **R-04 fermé** : le contenu réel de M1.1/M1.2/M1.3 était embarqué en clair dans `dist/m1-1/2/3-lesson.js`, lisible par quiconque sans authentification ni droit — exactement la faille déjà corrigée pour P2.2/LAB4/LABCAP (Lot 2). Même correctif appliqué : contenu déplacé vers `bff/src/m1-content.js`, servi uniquement par `GET /v1/m1/content/:lessonId` derrière un nouveau contrôle serveur `hasAdvancedModulesAccess()`; les fichiers `dist/m1-*-lesson.js` sont désormais de simples loaders qui récupèrent le contenu depuis le BFF authentifié. Garde anti-fuite ajoutée (`tests/test_m1_content_not_public.js`, 6 vérifications, y compris des requêtes HTTP réelles anonyme/sans-droit/avec-droit). Correctif additionnel découvert au passage : une entitlement attribuée manuellement (`dda_entitlements`) ne débloquait en réalité rien, faute d'adhésion Chariow active en parallèle — `hasActivePremium()`/`hasEntitlement()` honorent maintenant les deux sources indépendamment.
- **Suite de tests** : suite Node complète + `tests/run.js` (Playwright) + `tests/smoke_app_boot.js` (mis à jour pour le nouveau pipeline M1 : fetch asynchrone injecté directement, sans dépendre d'un vrai BFF dans ce bac à sable) tous verts après le correctif.
- **Non traité dans cette tranche** : l'architecture Paramètres (présentée, jamais codée, sur instruction explicite) et le mapping commercial définitif d'`advanced_modules` (Free vs offre payante), qui reste une décision produit distincte.


## 2026-12-01 — Préparation d'intégration des PR #315, #319, #320 et #322

- **Branche de préparation :** `integration/reliability-governance-20261201`, créée depuis `main` SHA `ff5d30b3d595e3525ff5028bbedadc0ab91c0ceb`.
- **Périmètre :** composition isolée des contributions documentaires #315, #319, #322 et du correctif BFF/tests #320. Aucun changement sur `main`.
- **Gouvernance :** décisions fondatrices conservées comme confirmées : Premium 15 000 FCFA/mois; Business reporté; Reliability P0. Les propositions commerciales historiques restent non confirmées.
- **Charte et pilotage :** ajout proposés de `DDA_MASTER_CHARTER_2027.md`, `DDA_EXECUTION_BACKLOG_2026-12_2027-02.md`, `DDA_RELEASE_CHECKLIST.md` et mise à jour du `docs/DECISION_LOG.md` depuis #315.
- **Reliability :** ajout de `docs/DDA_RELIABILITY_BASELINE_2026-12-01.md` depuis #319. Les constats REL-001 à REL-005 restent attachés à la baseline et à ses limites.
- **Correctif REL-001 :** ajout des règles explicites `password-reset-exchange` et `password-reset-verify` ainsi que des assertions de contrat dans #320. La politique fail-open/fail-closed n'est pas modifiée.
- **Routage et risques :** réconciliation de `DDA_AGENT_ROUTING.md` et ajout de la note de statut dans `docs/RISK_REGISTER.md` depuis #322.
- **Journal append-only :** les entrées historiques de `main` sont conservées; les contributions de préparation sont consignées ici sans remplacer les anciens passages.
- **Validation :** les checks CI consultés sur les têtes des quatre PR étaient terminés sans échec; Supabase Preview était ignoré, et le job deploy de #320 était ignoré comme attendu. Ces résultats ne prouvent ni staging ni production.
- **Actions non effectuées :** aucun merge de PR, aucun changement de `main`, aucun déploiement, paiement réel, migration distante, changement de secret ou permission.
- **Prochaine étape :** contrôler le diff composé, vérifier les références croisées et la cohérence des journaux, puis exécuter les checks de la branche d’intégration. Toute fusion reste soumise à l’approbation finale du fondateur.

## 2026-12-01 — Actualisation de la PR #323 après fusion de REL-003

- **Base vérifiée :** `origin/main` SHA `d9ab5356287107e8077588782cc6f6a45e48347c`, correspondant à la fusion de la PR #324.
- **Branche actualisée :** `integration/reliability-governance-20261201`; merge non destructif de `origin/main`, sans conflit et sans réécriture des historiques des PR sources.
- **REL-003 :** `/healthz` reste un liveness check minimal; `/readyz`, le timeout borné avec annulation lorsque supportée et la sonde sessions légère sont désormais cohérents avec le code présent dans `main`.
- **Périmètre préservé :** charte, backlog, décisions fondatrices, routage, baseline, registre des risques et correctif REL-001 restent présents; aucun paiement, secret, déploiement, migration distante ou configuration de production n’a été modifié.
- **Validation :** les tests de la branche actualisée restent à exécuter dans une passe indépendante; aucun ancien résultat n’est réutilisé comme preuve.

## 2026-12-01 — Validation indépendante de la PR #323 actualisée

- **Base de validation :** branche `integration/reliability-governance-20261201` après merge de `origin/main` au SHA `d9ab5356287107e8077588782cc6f6a45e48347c`; commit local de validation avant livraison : `36e4d31397b308069cd9b634677e15129f9e9f8a`.
- **Tests ciblés :** rate limiting, BFF readiness et BFF implementation — PASS.
- **Smoke Academy :** 24 contrôles — PASS.
- **Contrats Node :** 124 fichiers `tests/test_*.js` — PASS, 0 échec.
- **Régression navigateur :** `node tests/run.js` — 141 passés, 0 échec.
- **Product Gate local équivalent :** syntaxe, contrats Node, smoke jsdom, régression Playwright et `git diff --check` — PASS.
- **CodeQL :** contrôle GitHub attendu après le push de cette mise à jour; aucune conclusion n’est tirée avant le résultat du workflow.

## 2026-12-01 — Finalisation documentaire de la PR #323

- **Base `main` :** `d9ab5356287107e8077588782cc6f6a45e48347c`.
- **Head final :** `e4fbe854c32cc582691339bd5d1272830ae54b9c`.
- **Tests locaux :** 124 groupes Node, 24 contrôles Smoke Academy et 141 tests Playwright — zéro échec.
- **Workflows GitHub :** les cinq workflows déclenchés sur le head final sont terminés avec succès.
- **État PR :** la PR #323 est ouverte, en brouillon et non fusionnée.


## 2026-12-01 — Étape 4 Premium : cohérence commerciale et E2E local

- **Branche de travail :** `feat/p4-premium-chariow-entitlements-20261201`, base vérifiée `main` SHA `4c0dbab6a503c5cc0d017f9832e54a48a318ce1d`; aucun merge ni déploiement.
- **Correction produit :** les surfaces actuelles Landing, Membership et FAQ affichent désormais le prix confirmé **15 000 FCFA/mois**; les contrats refusent explicitement l’ancien montant 12 000 FCFA. Les références historiques ne sont pas réécrites.
- **Checkout / webhook :** `node tests/test_checkout_return_e2e.js` — **4 passés, 0 échec** après ajout des captures : webhook déjà reçu, webhook reçu après retour, webhook absent dans la fenêtre de polling, et paywall Free sans contenu Premium monté.
- **Captures locales :** `artifacts/p4-premium/membership-confirmed.png`, `checkout-verification-pending.png`, `checkout-still-processing.png`, `paywall-free.png`. Elles proviennent d’un BFF/membership en mémoire et d’un navigateur Chromium local; aucun paiement Chariow réel n’a été effectué.
- **Contrats ciblés :** checkout fail-closed 6/6; contenu Premium anti-fuite 5/5; protection catalogue/ressources 24/24; Chariow billing, store, analytics, Free/Premium/Access et UX prix — PASS.
- **Régression complète :** `node tests/run.js` — **141 passés, 0 échec**.
- **Catalogue Premium :** aucune des six ressources demandées n’est déclarée comme publiée dans le catalogue local sans preuve serveur/fichier; aucune n’a été présentée comme active. Le BFF conserve la vérification serveur et le refus honnête si le fichier manque.
- **Installation locale :** Playwright et Chromium installés dans le sandbox uniquement; aucun secret, migration distante, configuration Chariow/Supabase ou production modifié.


## 2026-12-01 — Finition visuelle ciblée Free/Premium — preview locale

Base et périmètre : branche `feat/p4-premium-chariow-entitlements-20261201`, base `36b7d63f344956d27f56cf5d6be1af0b36ec2492`. Seules `dist/index.html`, `dist/alpha-polish.css` et le bundle réellement chargé `dist/alpha-polish.min.css` ont été touchés dans la zone `#landing-free`.

La carte Premium est désormais dominante avec halo et ruban « Le plus complet », ses avantages sont organisés en tuiles, le CTA est doré, le statut Free est explicite et une synthèse en trois repères est placée sous les cartes. Aucun CTA, route, événement analytics ou entitlement n’a été renommé.

L’affichage vérifié est exactement `15 000 FCFA/mois`. Premium reste présenté comme un aperçu et la note `Aucun paiement ni abonnement n’est activé sur cette landing.` reste visible. Les captures avant/après aux largeurs 390, 430 et 1366 px sont conservées dans `artifacts/premium-visual-20261201/`, avec des captures ciblées `free-premium-*.png`.

Les contrôles ciblés donnent un overflow horizontal de `0 px` aux trois largeurs. Le CTA Premium conserve `data-analytics="landing_cta_premium"` et `data-funnel-position="premium"`; le CTA mobile conserve `landing_cta_mobile_sticky`. Cette preuve est locale Chromium uniquement : aucun merge, déploiement, paiement réel, modification Chariow, secret, migration distante ou changement d’entitlement n’a été effectué dans cette tranche.
