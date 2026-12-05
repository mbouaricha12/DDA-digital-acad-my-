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

## 2026-12-01 — REL-005 — Vérification distante Supabase en lecture seule

- **Base auditée :** branche `audit/supabase-remote-state-20261201`, `origin/main` au SHA `4c0dbab6a503c5cc0d017f9832e54a48a318ce1d`.
- **Migrations versionnées :** 13 fichiers présents, exactement `0001` à `0013`.
- **État Supabase :** NON VÉRIFIABLE dans cette session; aucun CLI Supabase, token, URL de projet ou `DATABASE_URL` autorisé n'était disponible. Aucune requête distante n'a été exécutée.
- **RLS :** politiques et privilèges sensibles inventoriés dans les migrations Git; leur présence effective sur Supabase reste NON VÉRIFIABLE.
- **Sécurité d'exécution :** aucune commande `supabase db push`, `supabase migration up`, SQL de modification, migration corrective, changement de politique, secret, configuration ou déploiement n'a été effectué.
- **Action requise :** obtenir un accès de lecture autorisé à l'historique des migrations et aux catalogues RLS, puis rattacher les observations à un SHA sans appliquer de migration.

## 2026-12-01 — REL-004 — Réconciliation documentaire post-fusion

- **PR #323 :** métadonnées GitHub vérifiées; PR fusionnée dans `main` le 1er décembre 2026 à 02:44:27 UTC.
- **SHA de merge / base de la PR #326 :** `4c0dbab6a503c5cc0d017f9832e54a48a318ce1d`.
- **REL-001 :** le correctif de règles `password-reset-exchange` et `password-reset-verify`, ainsi que les assertions de contrat associées, sont intégrés dans `main` par la PR #323. Les mentions antérieures « PR #323 ouverte/non fusionnée » et « correctif encore proposé » sont conservées comme historique; cette entrée les supersède pour le statut post-fusion.
- **Limites :** présence dans `main` confirmée; aucun statut de déploiement ou de validation runtime production n'est affirmé ici. Les checks de la tête de PR ne sont pas assimilés à une preuve de production.
- **REL-002 :** comportement fail-open inchangé; arbitrage distinct requis.
- **REL-005 :** 13 migrations versionnées confirmées; état distant Supabase et présence effective des politiques RLS toujours NON VÉRIFIABLES faute d'accès de lecture autorisé.
- **PR #326 :** la réconciliation est ajoutée sur la branche `audit/supabase-remote-state-20261201`; la PR reste ouverte, en brouillon et non fusionnée à cette vérification.
- **Actions non effectuées :** aucun accès Supabase distant, aucune migration/commande SQL de modification, aucun changement RLS, secret, configuration, paiement, déploiement ou merge.
- **Portée REL-004 :** cette passe corrige les statuts documentaires post-fusion. Elle ne prétend pas résoudre toutes les contradictions opérationnelles de la documentation BFF; celles-ci restent à vérifier séparément.

## 2026-12-04 — Correction et validation locale de la PR #312 (consentement analytics)

- **Périmètre :** branche `feat/dda-gtm-consent-20261128`, head de départ `e5803f58f0f3ca300d3f26a5a2aba069ea6e9aaf`; `origin/main` actualisé au SHA `ecdd34539784fe11c57e49c8316ec4a0e158e125`. Les changements de `main` ont été intégrés dans la branche dédiée; les conflits HTML ont été résolus en conservant les évolutions de `main` et les ajouts consentement de la PR.
- **Causes des checks rouges sur le head précédent :** copies des pages confidentialité/cookies désynchronisées du registre partagé; le test PostHog installait un faux `window.posthog` avant l'interception du script; le test CTA reposait sur des temporisations fixes malgré un changement de visibilité asynchrone.
- **Corrections :** synchronisation des contenus juridiques dans les pages, le registre et la modale; stub PostHog déplacé dans le script intercepté; assertions CTA attendant l'état `visible`; contrat public renforcé contre les formulations analytiques obsolètes.
- **Validation locale :** syntaxe de `dist/*.js` PASS; 125 fichiers `tests/test_*.js` exécutés sous `set -e` PASS; registre des routes PASS; smoke test `tests/smoke_app_boot.js` PASS; régression Playwright `tests/run.js` : 141 passés, 0 échec. `git diff --check origin/main` est propre. Le `git diff --check` brut, comparé au head précédent, signale des espaces de fin dans des documents hérités de `main`; ces lignes hors périmètre ne sont pas modifiées.
- **CI GitHub :** les échecs initiaux appartiennent aux runs `46560780562`, `46560780585` et `46560780586` du head précédent; ils ne sont pas considérés comme une validation du nouveau code. Les workflows devront être recalculés sur le nouveau head après publication.
- **Actions non effectuées :** aucun merge dans `main`, aucun déploiement GitHub Pages/production, aucun changement de secret, de configuration GTM, de compte ou de propriété analytics.

## 2026-12-04 — Résultats CI GitHub post-publication de la PR #312

- **Head contrôlé :** `41df966ce5fe819d3ce27c1b152f45dc8a383575`, branche `feat/dda-gtm-consent-20261128`; PR #312 toujours ouverte vers `main`.
- **Résultats :** 12 checks réussis, 2 ignorés, 0 échec, 0 en attente. DDA Product Gate, les deux exécutions E2E, CodeQL, couverture, vérification Pages et contrôles de registre ont réussi.
- **Portée Pages :** le job de vérification et de création d’artefact de preview a réussi; le job `deploy` a été ignoré car l’événement est une pull request. Supabase Preview a également été ignoré. Il n’y a donc eu aucune publication du site.
- **État final :** branche de PR mise à jour et contrôlée; aucun merge dans `main` ni déploiement production effectué.

## 2026-12-04 — Réconciliation CTA de la PR #325 avec main

- **État initial vérifié :** PR #325 ouverte sur `feat/quick-skills-discovery`, head `0d97f9d308cea91f41943c1379b18a9893b0756e`; elle était en conflit avec `main`. PR #312 est ensuite apparue fusionnée par le commit `828ebf23c9bba78a835c2d781ea904958380f632`, devenu la base actuelle.
- **Intégration isolée :** worktree `dda-pr325-sync`; merge non destructif de `origin/main` dans une branche locale de résolution basée sur le head de #325; aucun autre worktree ou branche distante touché pendant l’édition.
- **Résolution CTA :** conservation du scan `readableContent` paresseux, du seuil profond mobile `scrollY > 1300`, du chemin immédiat de retour à position sûre et du regroupement scroll/resize par `requestAnimationFrame`. L’écoute `scrollend` demande une synchronisation via le même rAF; aucun `setInterval` de 16 ms n’est conservé.
- **Garde de non-régression :** le contrat `tests/test_landing_reference_finish_contract.js` vérifie le scan différé, le coalescing par rAF, la synchronisation scrollend et l’absence de polling 16 ms.
- **Validation locale sur le code réconcilié :** syntaxe `dist/*.js` PASS; 125 fichiers `tests/test_*.js` PASS; contrôle de registre de routes PASS; smoke test PASS; Playwright `tests/run.js` : 141 passés, 0 échec; `git diff --check` PASS.
- **Limites :** au moment de cette entrée, le commit/push de la branche distante #325 et les checks GitHub du nouveau head restent à effectuer. Aucun merge dans `main` ni déploiement n’a été effectué.

## 2026-12-04 — Résultats post-push de la réconciliation #325

- **Branche/head publié :** `feat/quick-skills-discovery`, commit `058706e0df1825da47064b5d37e7290e55094d7c`, contenant le merge de `main` `828ebf23c9bba78a835c2d781ea904958380f632` et la résolution CTA.
- **Validation distante :** le Product Gate a réussi après relance; E2E, vérification Pages, couverture, CodeQL et audit RLS statique ont également réussi. Un doublon E2E a été annulé tandis qu’une exécution E2E a réussi. Preview Supabase et job de déploiement Pages ignorés conformément au contexte PR.
- **État de la PR :** #325 reste ouverte et est `MERGEABLE` avec `main`; GitHub renvoie toutefois `mergeStateStatus=BLOCKED`. Aucune fusion ni publication n’a été effectuée.
- **Avertissement non bloquant :** GitHub a signalé la dépréciation de Node.js 20 pour certaines actions, exécutées sous Node.js 24 sur runner. Ce point d’entretien CI est distinct du correctif CTA.

## 2026-12-05 — PR #339, #340, #341 : sécurité identité, correctif de rotation de session et cas limite

- **Base vérifiée :** `origin/main` SHA `f6299db5d8840e2e1f62a383c8fa5daf56b00e50` (fusion PR #339), puis `0264f5d5e77521e4e96be440114553b7212c502e` (fusion PR #340), puis `4b47902da8e9690b55b7e879a4698ef3d2abc81d` (fusion PR #341). Les trois PR ont été fusionnées par le fondateur, jamais par l'agent.
- **PR #339 :** en-têtes de sécurité HTTP ajoutés au BFF, règles de rate limiting manquantes ajoutées (`password-reset-exchange`, `password-reset-verify`), et migration `0014_rate_limit_function_lockdown.sql` créée et **appliquée en production** (projet Supabase `eqatvsvwohhjvtridyos`) pour fermer une fuite réelle de privilège PostgreSQL (`GRANT EXECUTE` implicite à `PUBLIC` sur `dda_rate_limit_hit`, héritée par `anon`/`authenticated`). Conflit de fusion réel avec `main` (prix Premium, fichiers de ressources) résolu selon la décision explicite du fondateur (« garder ce qui est sur main »).
- **PR #340 :** audit du système d'identité (lecture seule, aucune modification) suivi d'un correctif P2 autorisé explicitement par le fondateur — révocation de toutes les sessions et rotation de la session du navigateur confirmant après `POST /v1/auth/password-reset/confirm`, avec scénario E2E réel (A/B, deux navigateurs) prouvant la révocation et la rotation.
- **PR #341 :** cas limite complémentaire identifié et corrigé — le déchiffrement du refresh token intervenait avant `sessions.revokeAll()`, pouvant laisser les anciennes sessions actives si ce déchiffrement échouait. Déplacé à l'intérieur du même bloc `try`, après la révocation. Nouveau scénario E2E prouvant la régression sur l'ancien code puis sa résolution.
- **Vérification production (Google OAuth et mots de passe) :** effectuée dans cette même session via l'accès Supabase MCP déjà autorisé — 13 identités Google réelles, 16 utilisateurs confirmés, 0 jeton de récupération bloqué, 0 erreur runtime sur 7 jours. Seul point resté ouvert : protection « leaked password » toujours désactivée (nécessite un plan Supabase supérieur).
- **Actions non effectuées :** aucun merge par l'agent, aucun déploiement par l'agent, aucun secret lu ou modifié, aucune migration autre que 0014 appliquée.

## 2026-12-05 — REL-01 — Réconciliation Supabase (migrations, RLS, workflows)

- **Base vérifiée :** `origin/main` SHA `4b47902da8e9690b55b7e879a4698ef3d2abc81d`, identique au SHA donné par le mandat.
- **Branche de mission :** `audit/rel01-supabase-reconciliation-20261205`, créée depuis ce SHA. Aucune modification de `main`.
- **Rapport produit :** `docs/DDA_RELIABILITY_REL01_SUPABASE_RECONCILIATION_2026-12.md` — inventaire complet des 14 migrations, matrice RLS, analyse des privilèges, analyse des workflows CI/Supabase Preview.
- **Avancée déterminante par rapport à REL-005 (1er décembre) :** cette session disposait d'un accès Supabase MCP déjà autorisé en lecture sur le projet de production `eqatvsvwohhjvtridyos`. Toutes les questions classées « NON VÉRIFIABLE » par REL-005 ont pu être vérifiées réellement : **les 14 migrations sont confirmées appliquées** (historique Supabase lui-même, `list_migrations`), **l'audit RLS distant réel a été exécuté et a réussi** (`REMOTE_RLS_AUDIT_PASS`, 0 table sans RLS, 0 table sans policy, 0 GRANT `anon`), et **le verrouillage de privilège de la migration 0014 est confirmé actif en production** (`EXECUTE` sur `dda_rate_limit_hit` limité à `postgres`/`service_role`, aucune ligne `PUBLIC`/`anon`/`authenticated`).
- **Mécanisme du check CI « Supabase Preview » clarifié avec preuve réelle :** ce n'est pas un workflow du dépôt mais l'app GitHub tierce « Supabase », dont la fonctionnalité « preview branch per PR » est désactivée au niveau du projet et qui, de plus, pointe vers un projet Supabase différent (`vcvrjogdhdakrwmemoxl`) du projet de production réel (`eqatvsvwohhjvtridyos`) — confirmé par le `details_url` du check-run réel.
- **Mécanisme du check CI `rls-audit.yml` clarifié avec preuve réelle :** le secret `SUPABASE_DB_URL` est vide (confirmé par le log du job réel, PR #339) ; le step distant affiche un message de skip et sort en code 0, mais le check-run global rapporte `success` sans distinguer « audit distant exécuté et réussi » de « audit distant jamais exécuté ».
- **Finding P2 nouveau :** `dda_touch_updated_at()` reste exécutable par `PUBLIC`/`anon`/`authenticated` en production (contrairement aux autres fonctions serveur), sans chemin d'exploitation identifié (fonction `SECURITY INVOKER`, dépend de `NEW`/`OLD` inutilisables hors contexte trigger).
- **Non vérifié dans cette passe :** policy RLS sur `storage.objects` (bucket `dda-resources`, migration 0013) — requête non exécutée, hors du périmètre `public.*` initialement interrogé. Protection de branche `main` — accès refusé (`403`) avec les identifiants de cette session.
- **Actions non effectuées :** aucune migration appliquée, aucune base distante modifiée, aucun secret lu/modifié/affiché, aucun droit de production changé, Supabase Preview non activée, aucun merge, aucun déploiement.

## 2026-12-05 — Corrections de suivi REL-01 (autorisées explicitement par le fondateur)

- **Base vérifiée :** `origin/main` SHA `90181938742b860abb95e97c1703466d6795e5e7` (fusion PR #342). Branche de mission : `fix/rel01-followup-corrections-20261205`.
- **Autorisation :** le fondateur a explicitement demandé de poursuivre et corriger les anomalies identifiées par le rapport REL-01, après en avoir pris connaissance.
- **`.github/workflows/rls-audit.yml` scindé en deux jobs** : `rls-audit-static` (toujours exécuté) et `rls-audit-remote` (`if: secrets.SUPABASE_DB_URL != ''`). Le job distant apparaît désormais comme un check-run GitHub distinct, affichant nativement `skipped` quand le secret est absent — au lieu d'un `success` unique masquant les deux audits (REL-01-A).
- **Migration `0015_touch_updated_at_lockdown.sql` créée et appliquée en production** (projet Supabase `eqatvsvwohhjvtridyos`, via `mcp__Supabase__apply_migration`) : ferme l'écart de cohérence REL-01-D (`dda_touch_updated_at()` restait exécutable par `PUBLIC`/`anon`/`authenticated`). Vérifié après application : `EXECUTE` limité à `postgres`/`service_role` ; un `UPDATE` de test sur `public.preferences` confirme qu'aucune régression n'affecte les triggers `updated_at` des 8 tables qui en dépendent.
- **`bff/README.md` et `docs/PROJECT_STATUS.md` réécrits** pour refléter l'état réel de production (REL-01-C) : BFF déployé, projet Supabase actif avec 15 migrations appliquées, utilisateurs réels. Aucune entrée historique d'`EXECUTION_LOG.md`/`RISK_REGISTER.md` n'a été modifiée — seuls ces deux documents de type « snapshot d'état courant » ont été réécrits, conformément à leur nature.
- **`tests/test_p3_migration_inventory.js`** mis à jour pour inclure `0015` dans la liste attendue (même schéma que pour `0014`).
- **Non traité dans cette passe, documenté comme nécessitant une décision du fondateur ou hors de portée technique (REL-01-B, REL-01-F, R-06)** : reconfiguration/désactivation de l'app GitHub « Supabase » (liée au mauvais projet `vcvrjogdhdakrwmemoxl`) — nécessite une action dans le tableau de bord Supabase/GitHub, pas dans ce dépôt ; lecture de la protection de branche `main` (toujours `403` avec les identifiants de cette session) ; en-têtes de sécurité statiques (R-06, nécessite une investigation DNS/CDN/hosting séparée).
- **Tests exécutés avant commit :** suite complète `tests/test_*.js` sous `set -e` (0 échec), `npm --prefix bff test` (PASS), `tests/run.js` (141 passés, 0 échec), `verify_route_register_consistency.js` (PASS), `git diff --check` (propre).
- **Actions non effectuées :** aucun merge, aucun déploiement, aucun secret lu/modifié, aucun droit de production changé en dehors du verrouillage de privilège ci-dessus, Supabase Preview non activée.
