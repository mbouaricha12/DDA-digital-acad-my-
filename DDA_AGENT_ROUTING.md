# DDA — Routage documentaire des agents

**Version :** 1.0 — 30 novembre 2026  
**Companion :** `DDA_DOCUMENTATION_INDEX.md`  
**Règle absolue :** un agent ne lit pas les 110 documents. Il lit le socle commun puis uniquement le parcours correspondant à sa mission.

## 1. Démarrage obligatoire — tous les agents

Ordre de lecture :
1. `AGENTS.md` (si présent dans la branche de travail; sinon ce document et les règles de mission).
2. `README.md`.
3. `docs/PROJECT_STATUS.md`.
4. `docs/DECISION_LOG.md`, `docs/EXECUTION_LOG.md`, `docs/RISK_REGISTER.md`.
5. `docs/DDA_MULTI_AGENT_HANDOFF_2026-11-18.md`.
6. `DDA_DOCUMENTATION_INDEX.md` puis la section mission ci-dessous.
7. Lire les documents spécifiques indiqués, puis vérifier le code et les tests.

Ne pas charger intégralement `DDA_MASTER_BUILD_REGISTER.md` par défaut (environ 150 Ko). Utiliser une recherche ciblée dans ce registre si nécessaire et lire le passage complet autour du résultat.

Avant toute modification, l'agent annonce : mission, SHA réel de base, branche isolée, ownership des fichiers, documents consultés, code inspecté, risques, tests et critères d'acceptation.

## 2. Parcours par mission

### A. Chef de projet / architecte / intégrateur
**Lire :** `docs/PROJECT_STATUS.md`, `docs/DECISION_LOG.md`, `docs/EXECUTION_LOG.md`, `docs/RISK_REGISTER.md`, `DDA_MASTER_SPEC_AUDIT_2026-11-10.md`, `DDA_STRUCTURE_GUARDRAILS.md`, `docs/DDA_MULTI_AGENT_HANDOFF_2026-11-18.md`. **Consulter la charte et le backlog 2027 uniquement s’ils existent sur la branche cible** (`DDA_MASTER_CHARTER_2027.md`, `DDA_EXECUTION_BACKLOG_2026-12_2027-02.md`); s’ils ne sont présents que dans une PR ouverte, les traiter comme propositions non fusionnées, jamais comme prérequis exécutables sur `main`.  
**Consulter si besoin :** `DDA_PRODUCT_MASTER_BLUEPRINT_V2.md`, `DDA_MASTER_BUILD_REGISTER.md`, `DDA_LAUNCH_CLARITY_AND_COMMERCIAL_SCOPE.md`, rapports spécialisés des lots actifs.  
**Sortie :** plan séquencé, dépendances, conflits, owners, critères d'acceptation et état de reprise.  
**Interdit :** trancher une décision produit/commerciale non approuvée.

### B. Frontend / UX / landing / navigation
**Lire :** `DDA_STRUCTURE_GUARDRAILS.md`, `DDA_ROUTE_MAP.md`, `DDA_INFORMATION_ARCHITECTURE_TARGET.md`, `DDA_INFORMATION_ARCHITECTURE_AUDIT.md`, `docs/DDA_UX_TRANSFORMATION_AUDIT_2026-11-10.md`, `docs/DDA_PHASE2_UX_CORRECTION_SPECS_2026-10-17.md`.  
**Consulter :** audits landing, performance, SEO, tickets UX et motion design selon la surface touchée.  
**Inspecter :** fichiers HTML/JS/CSS de la surface et contrats de navigation/permissions.  
**Interdit :** changer routes, permissions, contenus commerciaux ou architecture backend sous prétexte d'une correction visuelle.

### C. Academy / Learning Engine / curriculum / Labs
**Lire :** `DDA_PRODUCT_MASTER_BLUEPRINT_V2.md`, `DDA_MASTER_BUILD_REGISTER.md` (sections ciblées), `DDA_LAB_PEDAGOGICAL_REBUILD_AUDIT.md`, `docs/DDA_PILIER_PRODUITS_DIGITAUX_CURRICULUM_2026-11-14.md`, `docs/DDA_TRADING_LAB_SPEC_2026-11-14.md`, `docs/DDA_NEW_USER_M0_FRICTION_AUDIT_2026-11-09.md`.  
**Inspecter :** curriculum réel, registre de leçons, renderer, moteur Learning, tests de contrats et E2E.  
**Interdit :** inventer leçons, compétences, XP, résultats ou statut Premium; ne pas modifier le mapping de droits sans décision.

### D. BFF / Auth / Supabase / sécurité
**Lire :** `DDA_AUTHENTICATION_RELIABILITY_AUDIT.md`, `DDA_SECURITY_PII_HARDENING_2026-09-27.md`, `DDA_P3_DATA_CONTRACT_OWNERSHIP_2026-09-27.md`, `DDA_P3_IDENTITY_SESSION_API_2026-09-27.md`, `DDA_P3_RLS_OWNERSHIP_TESTS_2026-09-28.md`, `DDA_P3_INFRASTRUCTURE_DECISION_2026-09-27.md`, `docs/DDA_SERVER_FOUNDATION_AUDIT_2026-10-15.md`, `docs/DDA_ADMIN_OWNER_BOOTSTRAP.md`.  
**Consulter :** `DDA_AUTH_REMOTE_DB_RISK_ANALYSIS_2026-09-27.md`, `DDA_BFF_EXTERNAL_DEPLOYMENT_GUIDE_2026-09-28.md`, rapport de couverture et audit courant.  
**Inspecter :** `bff/src/`, migrations Supabase, RLS, tests BFF et configuration de déploiement (sans lire/afficher les secrets).  
**Interdit :** appliquer des migrations, changer les secrets, les rôles ou la production sans autorisation explicite.

### E. Billing / Chariow / Premium / entitlements
**Lire :** `DDA_FREE_PREMIUM_ACCESS_STRATEGY.md`, `DDA_P4_CHARIOW_BILLING.md`, `DDA_PREMIUM_TECHNICAL_SPECIFICATION_V1.md`, `docs/DDA_PREMIUM_ACTIVATION_CHECKLIST_2026-10-16.md`, `docs/DDA_PREMIUM_VALUE_AUDIT_2026-10-15.md`, `docs/DDA_CHARIOW_VS_SASPAY_COMPARISON_2026-11-13.md`.  
**Consulter :** `docs/DDA_SASPAY_INTEGRATION_PREP_2026-11-13.md`, ressources téléchargeables et audit pré-lancement.  
**Inspecter :** routes BFF billing, catalogue produits, webhooks, migrations, entitlements, tests d'idempotence et révocation.  
**Interdit :** activer un produit, paiement, abonnement, remboursement, prix ou changement de fournisseur sans décision et environnement autorisé.

### F. Terminal / Market Data / BRVM / MT5
**Lire :** `DDA_TERMINAL_FOUNDATION_SCOPE_VALIDATION.md`, `docs/DDA_MARKET_DATA_SOURCE_COMPARISON_2026-11-14.md`, `docs/DDA_MT5_FEASIBILITY_REPORT_2026-11-14.md`, `docs/DDA_BRVM_INTEGRATION_ARCHITECTURE_2026-11-13.md`, `docs/DDA_BRVM_SOURCE_GOVERNANCE_2026-10-18.md`.  
**Consulter :** audits BRVM Phase 1/3, modèle serveur, publications et rapports d'audit Terminal.  
**Inspecter :** adaptateurs, provenance, timestamp, fraîcheur, disponibilité fournisseur, droits de redistribution, contrats et tests.  
**Interdit :** afficher des données synthétiques comme live, contourner les licences ou activer l'exécution d'ordres.

### G. DDA AI / IA pédagogique
**Lire :** `docs/DDA_AI_ACTIVATION_PROCEDURE_2026-11-14.md`, `DDA_SECURITY_PII_HARDENING_2026-09-27.md`, `docs/PROJECT_STATUS.md`, `docs/DECISION_LOG.md`.  
**Consulter :** contrats BFF, politique de quotas, coûts, confidentialité, audit pré-lancement.  
**Inspecter :** adapter IA, prompt système, rate-limit, configuration fournisseur et tests.  
**Interdit :** prédictions, signaux, recommandations de trades personnalisées, promesses de rendement, clé fournisseur côté client.

### H. QA / tests / release / déploiement
**Lire :** `docs/PROJECT_STATUS.md`, `docs/DDA_AUDIT_COMPLET_PRE_LANCEMENT_2026-11-16.md`, `docs/DDA_PRODUCTION_SMOKE_TEST.md`, `docs/DDA_STAGING_VALIDATION_DOSSIER_2026-11-14.md`, `docs/DDA_LAUNCH_OPERATIONAL_CHECKLIST_2026-11-14.md`, `docs/DDA_PRODUCTION_SMOKE_TEST.md`, `docs/RISK_REGISTER.md`.  
**Consulter :** baseline de couverture, audit de surface, rapports de lancement et workflows CI.  
**Inspecter :** tests actuels du commit, workflows GitHub Actions, statut de déploiement, URL officielle et captures.  
**Interdit :** déclarer livré sur la base d'une preview, d'un test ancien ou du seul code présent; aucun déploiement sans approbation.

### I. SEO / acquisition / contenu / vidéo
**Lire :** `docs/DDA_SEO_AUDIT_2026-11-13.md`, `docs/DDA_SEO_CRAWLER_REMEDIATION_ADDENDUM_2026-11-13.md`, `docs/DDA_GOOGLE_INDEXING_RUNBOOK.md`, `DDA_LAUNCH_CLARITY_AND_COMMERCIAL_SCOPE.md`.  
**Consulter :** scripts/storyboards vidéo, couverture, audits landing, motion design, règles légales.  
**Inspecter :** routes indexables, sitemap, robots, canonical, analytics et assets réels.  
**Interdit :** publier une promesse produit ou un tarif non confirmé; campagne payante sans autorisation.

## 3. Règles anti-confusion

- Ne jamais utiliser un document historique comme preuve d'état courant.
- Ne jamais extrapoler depuis le nom du fichier ou son préfixe.
- Ne pas lire les 110 documents par défaut; suivre le parcours de mission.
- En cas de divergence, conserver les deux références et leurs dates/SHA, puis escalader.
- Vérifier le code, les tests et la production séparément.
- Un document de conception n'est pas une autorisation de construire; un audit n'est pas une décision commerciale.
- Ne pas supprimer, déplacer, fusionner ou réécrire un document historique pour « nettoyer » le dépôt sans approbation.
- Une mission = une branche dédiée et un ownership clair; ne pas partager le même checkout entre agents.
- Mettre à jour `docs/EXECUTION_LOG.md` et les registres concernés à chaque livraison.

## 4. Format minimal de compte rendu

1. Mission et périmètre exact.
2. SHA réel de base + branche.
3. Documents lus (chemins précis) et sources de code inspectées.
4. Fichiers possédés/modifiés.
5. Constats séparant code, tests, staging et production.
6. Commandes et résultats exacts.
7. Risques, inconnues et décisions requises du fondateur.
8. Commit/PR et prochaine action.
9. Confirmation des actions externes non effectuées (paiement, dépense, merge, déploiement).

## 5. Mise à jour du routage

Ajouter une référence à un document uniquement après avoir confirmé son existence sur la branche cible et lu son contenu pertinent. Toute modification de ce routage doit être relue par l'intégrateur et proposée dans une PR documentaire.


## Références proposées dans cette PR

`DDA_MASTER_CHARTER_2027.md` et `DDA_EXECUTION_BACKLOG_2026-12_2027-02.md` sont inclus dans cette proposition documentaire. Le journal de décisions et le journal d'exécution canoniques restent `docs/DECISION_LOG.md` et `docs/EXECUTION_LOG.md`; ne pas créer de doublons racine. La checklist de lancement canonique reste `docs/DDA_LAUNCH_OPERATIONAL_CHECKLIST_2026-11-14.md`, à compléter avec des preuves actuelles lors de chaque release.
