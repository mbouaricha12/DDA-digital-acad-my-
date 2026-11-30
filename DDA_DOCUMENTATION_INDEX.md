# DDA — Index documentaire central

**Version :** 1.0 — 30 novembre 2026  
**Périmètre :** inventaire récursif de `main` au 30 novembre 2026  
**Dépôt :** `mbouaricha12/DDA-digital-acad-my-`  
**Statut :** index de gouvernance — revue de contenu du snapshot de 110 documents clôturée; exceptions et limites détaillées ci-dessous  
**Règle :** cet index oriente la lecture; il ne remplace ni les sources de code, ni les décisions du fondateur, ni les spécifications spécialisées.

## 1. Pourquoi cet index existe

Le dépôt contient **110 fichiers Markdown** au moment de l'inventaire. Ils ont été produits à des dates, sur des branches et pour des missions différentes. Certains décrivent une cible, d'autres un état observé à une date donnée, une livraison passée, un risque, une procédure ou un handoff.

Un document n'est donc pas automatiquement actuel parce qu'il est long, récent dans son nom, placé à la racine ou rédigé comme une instruction.

## 2. Hiérarchie de résolution des conflits

En cas de divergence, appliquer cet ordre sans effacer l'historique :

1. Décision explicite et datée du fondateur, si elle est toujours en vigueur.
2. Règles de sécurité, conformité, confidentialité et gouvernance multi-agent.
3. État réel du code, des tests et de la configuration de la branche de travail, puis preuve de production si la mission concerne la disponibilité publique.
4. Registres opérationnels courants et audits récents dont le SHA de base et les limites sont explicites.
5. Spécification spécialisée validée pour le domaine concerné.
6. Documents d'orientation et de conception présents sur la branche cible, sans leur donner le pouvoir de remplacer une preuve technique. Le Master Charter et le backlog proposés dans la PR #315 ont été repris dans la présente branche documentaire; ils ne deviennent pas des preuves de l'état courant tant que cette PR n'est pas fusionnée.
7. Blueprint, cahiers des charges et documents de conception antérieurs.
8. Rapports historiques, handoffs anciens, notes de session et documents d'expérimentation.

**Important :** cette hiérarchie est une règle de traitement, pas une certification que chaque document a déjà été validé. Si deux sources du même niveau se contredisent, l'agent doit arrêter la partie concernée, documenter les deux passages et demander une décision. Pour les prix, droits, accès, paiements, sécurité, données et changements de produit, aucune interprétation autonome.

## 3. Statuts de classement

| Statut | Signification | Usage agent |
|---|---|---|
| NORMATIF | Règle ou décision active confirmée | À respecter |
| RÉFÉRENCE SPÉCIALISÉE | Cadrage du domaine toujours pertinent, à confronter au code | À lire pour le domaine |
| ÉTAT DATÉ | Audit/rapport vrai à son SHA et sa date | Contexte; revalider avant action |
| HISTORIQUE | Compte rendu d'une tranche passée ou d'une session | Ne pas prendre comme état courant |
| EXPÉRIMENTAL | Prototype, analyse ou proposition non validée | Ne pas implémenter sans autorisation |
| À VÉRIFIER | Autorité, statut, cohérence ou contenu non encore examiné | Ne pas utiliser comme instruction |
| ARCHIVE / SUPERSEDÉ | Remplacé ou conservé pour traçabilité | Lecture uniquement si nécessaire |

Un document peut être utile dans plusieurs domaines; son statut peut évoluer. L'index doit être mis à jour par PR, jamais par modification silencieuse.

## 4. Documents de navigation et de suivi prioritaires

| Chemin | Classe initiale | Utilité | Limite |
|---|---|---|---|
| `README.md` | ÉTAT DATÉ / point d'entrée | Architecture et état vérifié au 18 novembre | Revalider le SHA et l'état courant |
| `docs/PROJECT_STATUS.md` | ÉTAT DATÉ | Situation opérationnelle et PR à cette date | Ne pas supposer que les PR/branches sont toujours dans le même état |
| `docs/DDA_AUDIT_COMPLET_PRE_LANCEMENT_2026-11-16.md` | ÉTAT DATÉ | Audit complet daté du 18 novembre | Ses tests et constats sont attachés à leur base |
| `docs/DDA_MULTI_AGENT_HANDOFF_2026-11-18.md` | RÉFÉRENCE SPÉCIALISÉE | Isolation des agents, ownership, compte rendu | Revalider les branches et responsabilités ouvertes |
| `docs/DECISION_LOG.md` | NORMATIF pour les décisions explicitement confirmées; sinon à vérifier | Historique des décisions et recommandations | Distinguer une décision du fondateur d'une recommandation |
| `docs/EXECUTION_LOG.md` | ÉTAT DATÉ | Journal d'exécution | Vérifier les dernières entrées et preuves |
| `docs/RISK_REGISTER.md` | RÉFÉRENCE SPÉCIALISÉE | Risques ouverts | Confirmer leur état actuel |
| `DDA_MASTER_BUILD_REGISTER.md` | HISTORIQUE / registre de construction | Mémoire produit volumineuse et traçabilité | Ne pas la charger entière par défaut; notes correctives internes; pas une source runtime |
| `DDA_STRUCTURE_GUARDRAILS.md` | RÉFÉRENCE SPÉCIALISÉE | Invariants structurels et UX | Confirmer les contrats correspondants dans le code |
| `DDA_PRODUCT_MASTER_BLUEPRINT_V2.md` | RÉFÉRENCE DE CONCEPTION DATÉE | Vision et architecture cible | Plusieurs états techniques sont dépassés par les audits de novembre |
| `DDA_MASTER_CHARTER_2027.md` | ORIENTATION STRATÉGIQUE | Vision et principes 2027 | Ne remplace ni les décisions validées ni les preuves techniques |\n| `DDA_EXECUTION_BACKLOG_2026-12_2027-02.md` | BACKLOG PROPOSÉ | Lots et dépendances décembre 2026–février 2027 | Ne déclenche pas automatiquement les travaux |\n| `DDA_MASTER_SPEC_AUDIT_2026-11-10.md` | ÉTAT DATÉ | Audit de spécification et verdict Free/Premium | Ne pas utiliser seul pour l'état courant |
| `DDA_STABILISATION_ADDENDUM_2026-11-11.md` | À VÉRIFIER | Addendum de stabilisation | Vérifier portée et SHA |
| `AGENTS.md` | INSTRUCTIONS AGENT | Règles de travail | Doit rester court et pointer vers cet index et le routage |

## 5. Domaines documentaires

Les regroupements ci-dessous servent au routage; ils ne déclarent pas que tous les documents sont approuvés.

### Produit, vision, architecture et gouvernance
`DDA_MASTER_CHARTER_2027.md`, `DDA_EXECUTION_BACKLOG_2026-12_2027-02.md`, `DDA_Cahier_des_Charges_Produit_OS_V1.md`, `DDA_Instruction_Finale_Agent_Unique_V1.md`, `DDA_PRODUCT_MASTER_BLUEPRINT_V2.md`, `DDA_MASTER_BUILD_REGISTER.md`, `DDA_MASTER_SPEC_AUDIT_2026-11-10.md`, `DDA_LAUNCH_CLARITY_AND_COMMERCIAL_SCOPE.md`, `DDA_STRUCTURE_GUARDRAILS.md`, `DDA_ROUTE_MAP.md`, `DDA_HANDOVER_BRIEF-1.md`, `docs/DDA_TRANCHE0_NETTOYAGE_CONFIANCE_ORIENTATION_2026-11-12.md`, `docs/DDA_REGISTRE_REPRISE_OPERATIONNELLE_2026-11-09.md`, `docs/DDA_MULTI_AGENT_HANDOFF_2026-11-18.md`.

### Academy, curriculum, Learning, Labs et expérience apprenant
`DDA_LAB_PEDAGOGICAL_REBUILD_AUDIT.md`, `DDA_P1_DASHBOARD_METRICS_REPORT.md`, `DDA_INFORMATION_ARCHITECTURE_AUDIT.md`, `DDA_INFORMATION_ARCHITECTURE_TARGET.md`, `DDA_NEXT_PRIORITY_INSTRUCTIONS.md`, `docs/DDA_PILIER_PRODUITS_DIGITAUX_CURRICULUM_2026-11-14.md`, `docs/DDA_TRADING_LAB_SPEC_2026-11-14.md`, `docs/DDA_NEW_USER_M0_FRICTION_AUDIT_2026-11-09.md`, `docs/DDA_LAB_STAGING_VALIDATION_2026-11-13.md`, `docs/DDA_USER_FEEDBACK_EVOLUTION_PLAN_2026-10-17.md`, `docs/PHASE_FORMATEUR_STATISTIQUES_AUDIT_2026-11-10.md`.

### Frontend, UX, landing, performance et SEO
`DDA_ELITE_UX_NAVIGATION_REVIEW_2026-09-28.md`, `DDA_LANDING_FINALIZATION_REPORT.md`, `DDA_LANDING_UX_AUDIT_2026-10-01.md`, `docs/CDCP_OS_ADDENDUM_LANDING_VIDEO_MOTION_DESIGN.md`, `docs/DDA_PHASE2_UX_CORRECTION_SPECS_2026-10-17.md`, `docs/DDA_UX_PASS2_AUDIT.md`, `docs/DDA_UX_TRANSFORMATION_AUDIT_2026-11-10.md`, `docs/DDA_HOME_PERFORMANCE_AUDIT_2026-11-10.md`, `docs/DDA_SEO_AUDIT_2026-11-13.md`, `docs/DDA_SEO_CRAWLER_REMEDIATION_ADDENDUM_2026-11-13.md`, `docs/DDA_GOOGLE_INDEXING_RUNBOOK.md`, `docs/DDA_LANDING_VIDEO_SCRIPT_STORYBOARD_2026-11-13.md`, `docs/DDA_VIDEO_COVERAGE_PLAN_2026-11-13.md`, `docs/DDA_VIDEO_SCRIPTS_V1_2026-10-16.md`.

### Authentification, backend, données, sécurité et infrastructure
`DDA_AUTHENTICATION_RELIABILITY_AUDIT.md`, `DDA_AUTH_REMOTE_DB_RISK_ANALYSIS_2026-09-27.md`, `DDA_BFF_EXTERNAL_DEPLOYMENT_GUIDE_2026-09-28.md`, `DDA_P3_DATA_CONTRACT_OWNERSHIP_2026-09-27.md`, `DDA_P3_IDENTITY_SESSION_API_2026-09-27.md`, `DDA_P3_INFRASTRUCTURE_DECISION_2026-09-27.md`, `DDA_P3_RLS_OWNERSHIP_TESTS_2026-09-28.md`, `DDA_P3_SUPABASE_BOOTSTRAP_2026-09-28.md`, `DDA_SECURITY_PII_HARDENING_2026-09-27.md`, `DDA_RLS_AUTOMATED_AUDIT_2026-09-28.md`, `docs/DDA_SERVER_FOUNDATION_AUDIT_2026-10-15.md`, `docs/DDA_CODE_COVERAGE_BASELINE_2026-11-15.md`, `docs/DDA_ADMIN_OWNER_BOOTSTRAP.md`, `docs/DDA_DASHBOARD_TRANSFER_FIX_2026-11-16.md`.

### Billing, Premium, ressources et partenariats
`DDA_FREE_PREMIUM_ACCESS_STRATEGY.md`, `DDA_P4_CHARIOW_BILLING.md`, `DDA_PREMIUM_TECHNICAL_SPECIFICATION_V1.md`, `DDA_PREMIUM_FINISH_HANDOVER_2026-09-27.md`, `DDA_PREMIUM_P2_HANDOVER_2026-09-27.md`, `docs/DDA_PREMIUM_ACTIVATION_CHECKLIST_2026-10-16.md`, `docs/DDA_PREMIUM_VALUE_AUDIT_2026-10-15.md`, `docs/DDA_DOWNLOADABLE_RESOURCES_2026-11.md`, `docs/DDA_CHARIOW_VS_SASPAY_COMPARISON_2026-11-13.md`, `docs/DDA_SASPAY_INTEGRATION_PREP_2026-11-13.md`, `docs/DDA_FREE_PILOT_CHECKLIST_2026-10-16.md`.

### Terminal, marché, BRVM et fournisseurs de données
`DDA_TERMINAL_FOUNDATION_SCOPE_VALIDATION.md`, `docs/DDA_BRVM_AUDIT_AND_SERVER_MODEL_2026-10-18.md`, `docs/DDA_BRVM_INTEGRATION_ARCHITECTURE_2026-11-13.md`, `docs/DDA_BRVM_PHASE1_AUDIT_2026-10-18.md`, `docs/DDA_BRVM_PHASE1_AUDIT_2026-10-24.md`, `docs/DDA_BRVM_PHASE3_PUBLICATIONS_2026-10-18.md`, `docs/DDA_BRVM_SOURCE_GOVERNANCE_2026-10-18.md`, `docs/DDA_MARKET_DATA_SOURCE_COMPARISON_2026-11-14.md`, `docs/DDA_MT5_FEASIBILITY_REPORT_2026-11-14.md`.

### IA, automatisation, exploitation et release
`docs/DDA_AI_ACTIVATION_PROCEDURE_2026-11-14.md`, `docs/DDA_QUICK_SKILLS_DISCOVERY_2026-11-14.md`, `docs/DDA_PRODUCTION_SMOKE_TEST.md`, `docs/DDA_STAGING_VALIDATION_DOSSIER_2026-11-14.md`, `docs/DDA_LAUNCH_OPERATIONAL_CHECKLIST_2026-11-14.md`, `docs/DDA_READY_FOR_LAUNCH_2026-11-14.md`, `docs/DDA_LAUNCH_FINAL_REPORT_2026-11-05.md`, `docs/DDA_LAUNCH_FINAL_AUDIT_2026-10-15.md`, `docs/DDA_LAUNCH_PREPARATION_REPORT_2026-10-16.md`, `docs/DDA_LAUNCH_STATUS_2026-10-25.md`, `docs/DDA_COMPLETE_AUDIT_2026-10-15.md`, `docs/DDA_GENERAL_PLATFORM_AUDIT_2026-10-27.md`, `docs/DDA_SITE_COMPLETION_AUDIT_2026-10-15.md`, `docs/DDA_MAIN_REMAINING_BUGS_AUDIT_2026-11-16.md`, `docs/DDA_AUDIT_GLOBAL_BASELINE_2026-11-09.md`, `docs/DDA_AUDIT_COMPLET_PRE_LANCEMENT_2026-11-16.md`, `docs/EXECUTION_LOG.md`, `docs/PROJECT_STATUS.md`, `docs/DECISION_LOG.md`, `docs/RISK_REGISTER.md`, `docs/dda-surface-audit-matrix.md`, `reports/DDA_RAPPORT_CONTINUITE_ALIGNEMENT_CAHIER_2026-11-09.md`.

## 6. Documents d'expérimentation et d'appoint

`experiments/CDCP_OS_1_0_ALIGNEMENT.md`, `experiments/M1_1_BUILD_NOTES.md`, `experiments/M1_1_INTEGRATION_STATUS.md`, `plan.md`, `TODO.md`, `RAPPORT_COMPLET_DDA_P3_VIDEO.md`, `bff/README.md`, `docs/DDA_LOT_2A_UX_TICKETS_2026-10-17.md`.

Ces éléments sont à consulter selon la mission. Un fichier de tickets, un brouillon ou un rapport de continuité n'est pas une instruction d'architecture.

## 7. Contradictions et alertes déjà identifiées

- Des documents de septembre décrivent un prototype essentiellement local et un backend futur; les audits de novembre décrivent des fondations BFF/Supabase présentes, avec des intégrations de production qui restent à prouver. Les documents anciens restent valables pour leur contexte historique, pas pour décrire automatiquement l'état actuel.
- Le README et les audits de novembre distinguent code présent et activation réelle; cette distinction est obligatoire pour Premium, Chariow, IA, données de marché et synchronisation.
- `DDA_MASTER_BUILD_REGISTER.md` contient des notes de correction et des récits de tranches successives. Il faut lire la note de statut pertinente, pas traiter toutes ses affirmations comme simultanément vraies.
- Les SHA de référence et les PR citées dans les documents peuvent être anciens. Le SHA de base réel est celui récupéré de GitHub au début de chaque mission.
- Certains documents ont des noms de date différents de la date effective de l'audit; toujours lire le champ « audit réalisé » dans le corps.
- Les propositions de prix, d'offres, de produits et de roadmap ne sont pas des autorisations commerciales.


## 8. Résultats de la revue de contenu — lot 1 (10 documents)

| Document | Statut retenu | Constat à conserver pour les agents |
|---|---|---|
| `README.md` | ÉTAT DATÉ — 18 nov. 2026 | Synthèse de l'architecture observée et des limites produit; revalider le SHA et la production avant toute affirmation actuelle. |
| `docs/DDA_AUDIT_COMPLET_PRE_LANCEMENT_2026-11-16.md` | ÉTAT DATÉ — audit réalisé le 18 nov. | Free : GO conditionnel pour pilote; Premium payant : NO-GO; M1/`advanced_modules` décrit comme gate d'interface non sécurisé côté serveur; Terminal/IA/données live non confirmés. |
| `docs/DDA_LAUNCH_OPERATIONAL_CHECKLIST_2026-11-14.md` | PROCÉDURE OPÉRATIONNELLE DATÉE | Actions humaines non cochées : smoke test avec deux comptes, recette sur appareil physique, vérification du domaine et des secrets BFF, support/rollback. |
| `docs/DDA_PRODUCTION_SMOKE_TEST.md` | PROCÉDURE — NON EXÉCUTÉE selon le document | Script de test réel préparé; ce document n'est pas une preuve d'un smoke test réussi. |
| `docs/DDA_STAGING_VALIDATION_DOSSIER_2026-11-14.md` | ÉTAT DATÉ / PREUVES DE STAGING | Résultats limités au périmètre et à l'environnement décrits; ne prouvent pas automatiquement la production. |
| `docs/DDA_AI_ACTIVATION_PROCEDURE_2026-11-14.md` | PROCÉDURE / PRÉREQUIS | L'activation dépend de configurations et validations externes; l'existence du code IA ne vaut pas service actif. |
| `docs/DDA_PREMIUM_VALUE_AUDIT_2026-10-15.md` | ÉTAT DATÉ — valeur produit locale | Décrit l'aperçu pédagogique Premium et ses validations locales; ne prouve ni paiement réel ni entitlement serveur commercial. |
| `docs/DDA_PREMIUM_ACTIVATION_CHECKLIST_2026-10-16.md` | CHECKLIST DE PRÉPARATION | Préconditions juridiques, marchandes, BFF, Supabase, webhooks et entitlements; aucune activation n'est autorisée par ce document. |
| `docs/DDA_MAIN_REMAINING_BUGS_AUDIT_2026-11-16.md` | ÉTAT DATÉ — commit `fb94027` | Identifie deux anomalies performance P1 (CLS desktop Academy Access et transfert dashboard); résultats attachés au commit audité. |
| `docs/DDA_CODE_COVERAGE_BASELINE_2026-11-15.md` | BASELINE DE MESURE DATÉE | Chiffres rattachés à des branches/commits distincts et à des tests déterministes; ne pas les présenter comme couverture actuelle de `main` sans rerun. |

### Règles de lecture dérivées de ce lot
- Le statut opérationnel le plus récent trouvé dans les sources inspectées est un pilote Free conditionnel; ne pas l'élargir en lancement entièrement validé.
- Premium reste non commercialisable tant que le cycle réel checkout, paiement, webhook signé, droits serveur, expiration/révocation et revue juridique n'a pas été démontré.
- Le gate M1/`advanced_modules` est décrit dans l'audit pré-lancement comme une protection frontend insuffisante; toute vente ou exposition protégée exige une correction et une validation serveur.
- Le smoke test de production est une procédure préparée, pas une preuve d'exécution.
- Les anciens rapports de couverture, performances et tests restent attachés à leur SHA et à leur environnement.

## 9. Protocole de mise à jour

Toute modification de cet index doit :
1. être faite dans une PR documentaire;
2. ajouter le chemin exact et la raison de la classification;
3. citer les sections qui justifient le statut;
4. signaler les conflits non résolus;
5. conserver les documents historiques et leur traçabilité;
6. mettre à jour les parcours agent si la mission change.

**Références consolidées dans cette proposition :** le Master Charter 2027 et le backlog décembre 2026–février 2027 de la PR #315 sont repris ici après harmonisation. Les propositions de journal de travail, journal de décisions racine et checklist release séparée ne sont pas reprises : les registres canoniques existent déjà sous `docs/` et doivent éviter les doublons.

**Limite de cette version :** l'inventaire de chemins est exhaustif pour les 110 fichiers Markdown trouvés sur `main` au 30 novembre 2026. La lecture ciblée des documents de référence a commencé. Le lot 1 ci-dessus documente 10 contenus examinés; la revue des autres contenus et la validation finale de chaque statut restent à effectuer. Les catégories de domaines sont un routage initial, pas une classification finale de tous les fichiers.


## 10. Inventaire exhaustif des chemins Markdown (snapshot main du 30 novembre 2026)

Liste des 110 chemins détectés par l'arbre Git récursif. Cette liste certifie l'existence du chemin au moment du snapshot, pas la lecture ni la classification détaillée du contenu.

- `DDA_AUTHENTICATION_RELIABILITY_AUDIT.md`
- `DDA_AUTH_REMOTE_DB_RISK_ANALYSIS_2026-09-27.md`
- `DDA_BFF_EXTERNAL_DEPLOYMENT_GUIDE_2026-09-28.md`
- `DDA_Cahier_des_Charges_Produit_OS_V1.md`
- `DDA_ELITE_UX_NAVIGATION_REVIEW_2026-09-28.md`
- `DDA_FREE_PREMIUM_ACCESS_STRATEGY.md`
- `DDA_HANDOVER_BRIEF-1.md`
- `DDA_INFORMATION_ARCHITECTURE_AUDIT.md`
- `DDA_INFORMATION_ARCHITECTURE_TARGET.md`
- `DDA_Instruction_Finale_Agent_Unique_V1.md`
- `DDA_LAB_PEDAGOGICAL_REBUILD_AUDIT.md`
- `DDA_LANDING_FINALIZATION_REPORT.md`
- `DDA_LANDING_UX_AUDIT_2026-10-01.md`
- `DDA_LAUNCH_CLARITY_AND_COMMERCIAL_SCOPE.md`
- `DDA_MASTER_BUILD_REGISTER.md`
- `DDA_MASTER_SPEC_AUDIT_2026-11-10.md`
- `DDA_NEXT_PRIORITY_INSTRUCTIONS.md`
- `DDA_P1_DASHBOARD_METRICS_REPORT.md`
- `DDA_P3_DATA_CONTRACT_OWNERSHIP_2026-09-27.md`
- `DDA_P3_IDENTITY_SESSION_API_2026-09-27.md`
- `DDA_P3_INFRASTRUCTURE_DECISION_2026-09-27.md`
- `DDA_P3_RLS_OWNERSHIP_TESTS_2026-09-28.md`
- `DDA_P3_SUPABASE_BOOTSTRAP_2026-09-28.md`
- `DDA_P4_CHARIOW_BILLING.md`
- `DDA_PLATFORM_COMPLETE_AUDIT_FOR_CLAUDE_2026-10-20.md`
- `DDA_PR121_SECURITY_REMEDIATION_VALIDATION_2026-11-10.md`
- `DDA_PRELAUNCH_AUDIT_2026-10-14.md`
- `DDA_PREMIUM_FINISH_HANDOVER_2026-09-27.md`
- `DDA_PREMIUM_P2_HANDOVER_2026-09-27.md`
- `DDA_PREMIUM_TECHNICAL_SPECIFICATION_V1.md`
- `DDA_PRODUCT_MASTER_BLUEPRINT_V2.md`
- `DDA_RLS_AUTOMATED_AUDIT_2026-09-28.md`
- `DDA_ROUTE_MAP.md`
- `DDA_SECURITY_PII_HARDENING_2026-09-27.md`
- `DDA_SITE_AUDIT_2026-09-27.md`
- `DDA_STABILISATION_ADDENDUM_2026-11-11.md`
- `DDA_STRUCTURE_GUARDRAILS.md`
- `DDA_TERMINAL_FOUNDATION_SCOPE_VALIDATION.md`
- `RAPPORT_COMPLET_DDA_P3_VIDEO.md`
- `README.md`
- `TODO.md`
- `bff/README.md`
- `docs/CDCP_OS_ADDENDUM_LANDING_VIDEO_MOTION_DESIGN.md`
- `docs/DDA_ADMIN_OWNER_BOOTSTRAP.md`
- `docs/DDA_AI_ACTIVATION_PROCEDURE_2026-11-14.md`
- `docs/DDA_AUDIT_COMPLET_PRE_LANCEMENT_2026-11-16.md`
- `docs/DDA_AUDIT_GLOBAL_BASELINE_2026-11-09.md`
- `docs/DDA_BRVM_AUDIT_AND_SERVER_MODEL_2026-10-18.md`
- `docs/DDA_BRVM_INTEGRATION_ARCHITECTURE_2026-11-13.md`
- `docs/DDA_BRVM_PHASE1_AUDIT_2026-10-18.md`
- `docs/DDA_BRVM_PHASE1_AUDIT_2026-10-24.md`
- `docs/DDA_BRVM_PHASE3_PUBLICATIONS_2026-10-18.md`
- `docs/DDA_BRVM_SOURCE_GOVERNANCE_2026-10-18.md`
- `docs/DDA_CHARIOW_VS_SASPAY_COMPARISON_2026-11-13.md`
- `docs/DDA_CODE_COVERAGE_BASELINE_2026-11-15.md`
- `docs/DDA_COMPLETE_AUDIT_2026-10-15.md`
- `docs/DDA_DASHBOARD_TRANSFER_FIX_2026-11-16.md`
- `docs/DDA_DOWNLOADABLE_RESOURCES_2026-11.md`
- `docs/DDA_FREE_PILOT_CHECKLIST_2026-10-16.md`
- `docs/DDA_GENERAL_PLATFORM_AUDIT_2026-10-27.md`
- `docs/DDA_GOOGLE_INDEXING_RUNBOOK.md`
- `docs/DDA_HOME_PERFORMANCE_AUDIT_2026-11-10.md`
- `docs/DDA_LAB_STAGING_VALIDATION_2026-11-13.md`
- `docs/DDA_LANDING_TEST_350USD_REPORT_2026-10-25.md`
- `docs/DDA_LANDING_VIDEO_SCRIPT_STORYBOARD_2026-11-13.md`
- `docs/DDA_LAUNCH_FINAL_AUDIT_2026-10-15.md`
- `docs/DDA_LAUNCH_FINAL_REPORT_2026-11-05.md`
- `docs/DDA_LAUNCH_OPERATIONAL_CHECKLIST_2026-11-14.md`
- `docs/DDA_LAUNCH_PREPARATION_REPORT_2026-10-16.md`
- `docs/DDA_LAUNCH_STATUS_2026-10-25.md`
- `docs/DDA_LOT_2A_UX_TICKETS_2026-10-17.md`
- `docs/DDA_MAIN_REMAINING_BUGS_AUDIT_2026-11-16.md`
- `docs/DDA_MARKET_DATA_SOURCE_COMPARISON_2026-11-14.md`
- `docs/DDA_MT5_FEASIBILITY_REPORT_2026-11-14.md`
- `docs/DDA_MULTI_AGENT_HANDOFF_2026-11-18.md`
- `docs/DDA_NEW_USER_M0_FRICTION_AUDIT_2026-11-09.md`
- `docs/DDA_PHASE2_UX_CORRECTION_SPECS_2026-10-17.md`
- `docs/DDA_PILIER_PRODUITS_DIGITAUX_CURRICULUM_2026-11-14.md`
- `docs/DDA_PREMIUM_ACTIVATION_CHECKLIST_2026-10-16.md`
- `docs/DDA_PREMIUM_VALUE_AUDIT_2026-10-15.md`
- `docs/DDA_PRODUCTION_SMOKE_TEST.md`
- `docs/DDA_QUICK_SKILLS_DISCOVERY_2026-11-14.md`
- `docs/DDA_READY_FOR_LAUNCH_2026-11-14.md`
- `docs/DDA_REGISTRE_REPRISE_OPERATIONNELLE_2026-11-09.md`
- `docs/DDA_SASPAY_INTEGRATION_PREP_2026-11-13.md`
- `docs/DDA_SEO_AUDIT_2026-11-13.md`
- `docs/DDA_SEO_CRAWLER_REMEDIATION_ADDENDUM_2026-11-13.md`
- `docs/DDA_SERVER_FOUNDATION_AUDIT_2026-10-15.md`
- `docs/DDA_SITE_COMPLETION_AUDIT_2026-10-15.md`
- `docs/DDA_STAGING_VALIDATION_DOSSIER_2026-11-14.md`
- `docs/DDA_TRADING_LAB_SPEC_2026-11-14.md`
- `docs/DDA_TRANCHE0_NETTOYAGE_CONFIANCE_ORIENTATION_2026-11-12.md`
- `docs/DDA_USER_FEEDBACK_EVOLUTION_PLAN_2026-10-17.md`
- `docs/DDA_UX_PASS2_AUDIT.md`
- `docs/DDA_UX_TRANSFORMATION_AUDIT_2026-11-10.md`
- `docs/DDA_VIDEO_COVERAGE_PLAN_2026-11-13.md`
- `docs/DDA_VIDEO_SCRIPTS_V1_2026-10-16.md`
- `docs/DECISION_LOG.md`
- `docs/EXECUTION_LOG.md`
- `docs/P3_RECONCILIATION_MATRIX.md`
- `docs/PHASE_FORMATEUR_STATISTIQUES_AUDIT_2026-11-10.md`
- `docs/PRODUCTION_AVAILABILITY_ALERTS.md`
- `docs/PROJECT_STATUS.md`
- `docs/RISK_REGISTER.md`
- `docs/dda-surface-audit-matrix.md`
- `experiments/CDCP_OS_1_0_ALIGNEMENT.md`
- `experiments/M1_1_BUILD_NOTES.md`
- `experiments/M1_1_INTEGRATION_STATUS.md`
- `plan.md`
- `reports/DDA_RAPPORT_CONTINUITE_ALIGNEMENT_CAHIER_2026-11-09.md`


## 11. Documents ajoutés par la proposition documentaire

Les deux documents suivants sont ajoutés sur la branche de cette PR, en plus de l'inventaire historique des 110 chemins de `main` :
- `DDA_MASTER_CHARTER_2027.md` — orientation stratégique, principes et feuille de route; statut non substitutif aux décisions validées.
- `DDA_EXECUTION_BACKLOG_2026-12_2027-02.md` — lots et critères d'acceptation proposés; chaque lot reste soumis à priorisation et autorisation.


## 11. Résultats de la revue de contenu — lot 2 (10 documents)

| Document | Statut retenu | Constat à conserver pour les agents |
|---|---|---|
| `docs/DDA_MULTI_AGENT_HANDOFF_2026-11-18.md` | RÉFÉRENCE DE GOUVERNANCE DATÉE | Impose lecture préalable des registres, SHA/branche/fichiers possédés, branches isolées et interdiction de merge, déploiement, paiement ou activation sans autorisation du propriétaire. Les owners et branches listés sont ceux du 18 nov. : les revalider avant de les réutiliser. |
| `docs/DECISION_LOG.md` | REGISTRE DE DÉCISIONS / RECOMMANDATIONS | D-001 à D-007 distinguent recommandations de décisions commerciales. Le mapping public Free/Premium et les droits restent à confirmer; D-007 documente l'ancienne exposition publique de M1 avant le correctif R-04 du 20 nov. Ne pas lire les entrées isolément de leur date. |
| `docs/EXECUTION_LOG.md` | JOURNAL HISTORIQUE APPEND-ONLY | Contient les opérations et preuves datées, notamment les audits du 18 et 20 nov. Les résultats appartiennent à leurs SHA/environnements. Une entrée passée ne décrit pas automatiquement l'état actuel de main ou de production. |
| `docs/RISK_REGISTER.md` | REGISTRE DE RISQUES — état déclaré au 21 nov. | R-03 affirme que les variables Chariow sont configurées, 11 migrations appliquées et la chaîne checkout→webhook→entitlement testée, mais aucun paiement réel et 0 membership/entitlement en production; test réel supervisé et confirmation du Pulse Chariow restent bloquants avant vente. R-04 est déclaré corrigé le 20 nov.; R-14/R-15 déclarés corrigés le 21 nov. R-02, R-05 à R-13 et R-16 conservent des actions ouvertes ou conditionnelles selon le tableau. Revalider code, CI et environnement avant d'agir. |
| `docs/DDA_BRVM_INTEGRATION_ARCHITECTURE_2026-11-13.md` | RÉFÉRENCE TECHNIQUE DATÉE — BRVM | Décrit le schéma, le store BFF et le contrat frontend comme présents; le registre de publications reste vide et aucun pipeline d'ingestion ni interface de revue humaine n'est disponible selon ce document. Les publications exigent droits de redistribution, fraîcheur et double revue humaine. |
| `docs/DDA_BRVM_SOURCE_GOVERNANCE_2026-10-18.md` | SPÉCIFICATION HISTORIQUE / PARTIELLEMENT DÉPASSÉE | Le corps principal décrit une gouvernance préparatoire non implémentée; son addendum reconnaît ensuite migration et endpoint de lecture, mais précise que la migration n'était pas appliquée, BFF non déployé et aucune écriture/admin disponible à cette date. Pour l'état ultérieur, préférer l'architecture du 13 nov. et vérifier le runtime. |
| `docs/DDA_MARKET_DATA_SOURCE_COMPARISON_2026-11-14.md` | RECHERCHE / RECOMMANDATION NON VALIDÉE | Comparatif de fournisseurs et prix issus de recherches secondaires, non vérifiés de première main. Aucune clé/source n'est déclarée branchée; licence de redistribution, coût et fraîcheur doivent être confirmés. Ne pas traiter les prix cités comme devis ou engagement. |
| `docs/DDA_MT5_FEASIBILITY_REPORT_2026-11-14.md` | ÉTUDE DE FAISABILITÉ / NON ENGAGEANTE | Recherche uniquement, coûts rapportés non confirmés directement par MetaQuotes. Distingue Practice Terminal pédagogique, visualisation de marché et Web Terminal d'un broker; aucun accord d'embed broker n'est acquis. Ne pas présenter DDA comme broker ou comme offrant MT5 intégré. |
| `DDA_TERMINAL_FOUNDATION_SCOPE_VALIDATION.md` | CADRAGE V1 DATÉ — CONFORME SOUS CONDITIONS | Terminal Foundation est défini comme cockpit pédagogique/orchestrateur, non comme terminal de cotations ou d'exécution. Le document est du 25 sept.; ses plans Découverte/Standard/Pro et son architecture locale doivent être confrontés aux décisions et implémentations plus récentes. |
| `DDA_P4_CHARIOW_BILLING.md` | SPÉCIFICATION TECHNIQUE HISTORIQUE — STATUT OBSOLÈTE POUR L'ENVIRONNEMENT | Le statut d'ouverture affirme « paiement réel non activé » et présente la configuration comme future. Il est dépassé par le registre RISK_REGISTER du 21 nov. qui affirme configuration production, migrations et chaîne réelle testée, sans paiement réel. En cas de conflit, utiliser le constat le plus récent comme piste, puis vérifier code/configuration et test réel; ne pas conclure que Premium est commercialisable. |

### Règles de lecture dérivées de ce lot

- Les documents de gouvernance multi-agent du 18 nov. restent utiles comme protocole, mais les noms d'agents, branches, PR et propriétaires de lots doivent être rafraîchis depuis GitHub avant toute reprise.
- Le registre des décisions contient à la fois des recommandations et des constats historiques. Une entrée ne vaut pas approbation commerciale si elle le dit explicitement.
- Les logs et registres sont datés. Toujours comparer leur SHA de base au SHA courant et vérifier les preuves CI/production correspondantes.
- **Chariow :** ne pas répéter le statut « non activé » de l'ancien document P4 comme état courant. Le registre du 21 nov. décrit une chaîne technique production configurée/testée, mais zéro transaction réelle et deux vérifications externes encore exigées; Premium ne doit donc pas être annoncé comme vendu/actif.
- **BRVM et données multi-marchés :** distinguer l'architecture de publication BRVM présente mais vide, la gouvernance source préparatoire et les sources de marché non validées. Aucun affichage de cotation réelle ou publication financière ne peut être inféré de la présence de routes, tables ou adapters.
- **Terminal Foundation / MT5 :** préserver la séparation entre pratique pédagogique synthétique, cotations réelles en lecture seule et terminal d'un broker. Les propositions de partenariat/iframe ne sont pas des accords obtenus.
- Le cadrage Terminal du 25 septembre conserve les anciens labels Découverte/Standard/Pro; les agents doivent vérifier la nomenclature produit décidée ultérieurement avant de toucher aux textes ou permissions.

**Limite du lot 2 :** 10 documents examinés. Les conclusions sont celles des textes récupérés sur la branche de cette PR; elles ne remplacent pas une vérification runtime, une revue juridique ou une décision du fondateur.


## 12. Résultats de la revue de contenu — lot 3 (10 documents)

| Document | Statut retenu | Constat à conserver pour les agents |
|---|---|---|
| `DDA_AUTHENTICATION_RELIABILITY_AUDIT.md` | AUDIT DE FIABILITÉ DATÉ — 7 nov. 2026 | Analyse sur branche/commit `fix/auth-login-error-classification` / `a3928c5`. La cause décrite est la réduction de toutes les erreurs GoTrue à un 401 « mot de passe incorrect », masquant notamment l'e-mail non confirmé et les erreurs fournisseur. Vérifier le correctif réellement présent dans la branche courante et les tests avant de réutiliser ce diagnostic. |
| `DDA_SECURITY_PII_HARDENING_2026-09-27.md` | AUDIT HISTORIQUE — PROTOTYPE LOCAL | Base de septembre : SPA statique, localStorage v4, analytics optionnel, pas de backend. Les protections PII et formulaires décrites sont attachées à ce périmètre et à une PR/CI/publication alors à confirmer; ne pas utiliser ce document pour décrire seul la sécurité du BFF actuel. |
| `DDA_RLS_AUTOMATED_AUDIT_2026-09-28.md` | RÉFÉRENCE DE CONTRÔLE STATIQUE / DISTANT | Décrit le contrôle CI des tables, RLS et privilèges anon, ainsi que la limite importante : la présence syntaxique d'une policy ne prouve pas la qualité de `USING`/`WITH CHECK`. Le contrôle distant dépend du secret `SUPABASE_DB_URL`; sans lui, seul le contrôle statique s'exécute. |
| `DDA_P3_RLS_OWNERSHIP_TESTS_2026-09-28.md` | PREUVE DE TEST DATÉE / PÉRIMÈTRE P3 INITIAL | Tests négatifs entre deux identités sur `dda_profiles` et `dda_sessions`, résultat PASS, mais les tables métier P3.1 n'étaient pas encore créées. Ne pas généraliser ce test à toutes les tables actuelles. |
| `DDA_P3_IDENTITY_SESSION_API_2026-09-27.md` | CONTRAT DE CONCEPTION HISTORIQUE | Décrit la session opaque, cookies, CSRF et ownership serveur comme cible; le document dit explicitement qu'il ne crée aucune route, compte, base ou cookie. Vérifier le code BFF actuel avant de reprendre les détails ou durées. |
| `DDA_P3_DATA_CONTRACT_OWNERSHIP_2026-09-27.md` | CONTRAT D'ARCHITECTURE HISTORIQUE | Énonce les invariants d'ownership (owner_id, timestamps, entitlements et preuves côté serveur) depuis le modèle local v4. La règle de navigateur non fiable reste pertinente, mais le statut « aucun backend activé » est dépassé par les audits ultérieurs. |
| `DDA_P3_INFRASTRUCTURE_DECISION_2026-09-27.md` | RECOMMANDATION D'INFRASTRUCTURE DATÉE | Supabase Auth/Postgres derrière BFF est une recommandation conditionnelle, non une certification juridique ni une preuve d'environnement actuel. Les décisions de région, conservation, suppression, DPA et transfert restent à vérifier avec les documents et configurations récents. |
| `DDA_P3_SUPABASE_BOOTSTRAP_2026-09-28.md` | ÉTAT INITIAL SUPABASE — HISTORIQUE | Décrit le projet P3 initial, deux tables, RLS et migrations, mais indique BFF non déployé et tables métier absentes à cette date. Ne pas confondre cet environnement/projet initial avec la configuration Supabase et les migrations mentionnées dans les registres de novembre. |
| `docs/DDA_SERVER_FOUNDATION_AUDIT_2026-10-15.md` | AUDIT DE FONDATION SERVEUR DATÉ | Décrit BFF, sessions, BillingStore, Chariow et tests sur une tranche donnée; précise qu'aucun paiement réel ni activation commerciale n'était alors simulé. Les limites d'octobre sont dépassées sur certains points par le registre du 21 nov., sans que cela prouve la disponibilité commerciale actuelle. |
| `docs/DDA_ADMIN_OWNER_BOOTSTRAP.md` | PROCÉDURE MANUELLE + EXÉCUTION DÉCLARÉE AU 21 nov. | Le document déclare le rôle `owner` attribué au compte fondateur et le back-office accessible en production; la procédure initiale et certains prérequis de la section historique sont obsolètes. Ne jamais réexécuter l'insertion SQL ou exposer l'opération via le navigateur; vérifier le rôle courant avant toute intervention. |

### Règles de lecture dérivées de ce lot

- Les documents P3 de septembre décrivent une architecture cible ou un bootstrap initial; plusieurs affirmations « backend non activé », « pas de tables métier » et « BFF non déployé » ne décrivent plus l'état de novembre.
- Les invariants de sécurité restent pertinents comme principes (serveur autorité, ownership dérivé de la session, entitlements non contrôlés par le navigateur), mais les détails d'implémentation et de configuration doivent être vérifiés dans le code et les migrations courants.
- Les résultats RLS de septembre ne couvrent que les tables et identités explicitement testées. Exiger les tests négatifs et l'audit adaptés aux nouvelles tables, memberships, entitlements, contenus et données d'administration.
- Les contrôles RLS statiques et distants sont complémentaires. Un audit statique vert ne prouve ni l'état de la base distante ni la justesse métier de chaque policy.
- Le document de bootstrap `owner` comporte des sections historiques en tension avec son statut d'exécution du 21 nov. : ne pas suivre les anciens prérequis qui disent que les secrets ou le rôle n'existent pas sans vérifier l'environnement actuel.
- Les identifiants de projet, noms de comptes, URLs et configurations des rapports historiques sont des données de contexte sensibles/opérationnelles; ne pas les recopier dans de nouveaux prompts ou rapports publics.

**Limite du lot 3 :** 10 documents examinés. Ce lot ne constitue pas un audit de sécurité actuel; il sert à empêcher les agents de prendre des rapports historiques pour une preuve de l'état courant.


## 13. Résultats de la revue de contenu — lot 4 (10 documents)

| Document | Statut retenu | Constat à conserver pour les agents |
|---|---|---|
| `DDA_AUTH_REMOTE_DB_RISK_ANALYSIS_2026-09-27.md` | AUDIT DE RISQUE HISTORIQUE — PROTOTYPE P2 | Décrit un prototype SPA/localStorage sans identité serveur et les risques d'une future migration. Les principes d'autorité serveur, ownership et entitlements restent pertinents; les constats « aucun backend » et « aucun compte serveur » sont dépassés par les audits de novembre. |
| `DDA_BFF_EXTERNAL_DEPLOYMENT_GUIDE_2026-09-28.md` | GUIDE DE DÉPLOIEMENT HISTORIQUE — NE PAS EXÉCUTER À L'AVEUGLE | Cible Render/Railway et un ancien projet Supabase, avec exemples de domaines et variables. Le guide contient des commandes de configuration et déploiement, mais n'est pas une instruction actuelle. Vérifier l'hébergeur, les URLs, les secrets et l'architecture réellement déployée; aucune commande de déploiement sans autorisation du fondateur. |
| `DDA_Cahier_des_Charges_Produit_OS_V1.md` | VISION / CAHIER DES CHARGES NON EXÉCUTABLE | Daté du 29 août, explicitement non construit, non publié, non connecté; le texte d'origine est signalé tronqué par endroits. Autorise cadrage, recherche et prototypage non connecté expressément validé, mais pas développement, publication, paiement, IA, marché ou activation commerciale. Ne pas reconstituer les portions tronquées. |
| `DDA_FREE_PREMIUM_ACCESS_STRATEGY.md` | STRATÉGIE PRODUIT HISTORIQUE — OCTOBRE | Décrit Free autonome, Premium comme vertical slice locale et Access comme piste d'accès sponsorisé; indique explicitement aucun paiement/activation commerciale à cette date. Les statuts techniques et commerciaux ont évolué depuis : utiliser les audits et registres de novembre pour l'état courant, tout en conservant la distinction entre valeur réellement livrée et vision. |
| `DDA_HANDOVER_BRIEF-1.md` | HANDOFF HISTORIQUE — BASELINE À REVALIDER | Reprend une baseline `b0d0af6`, une structure et des fonctions du prototype antérieur, et demande de vérifier un ZIP/hash qui n'est pas une preuve actuelle. Ne pas repartir de cette description ni supposer que les fichiers, routes et statuts sont inchangés; vérifier le commit réel et le code. |
| `DDA_Instruction_Finale_Agent_Unique_V1.md` | INSTRUCTION D'AGENT UNIQUE — SUPERSEDÉE POUR LE MODE MULTI-AGENT | Contient des garde-fous fondateur utiles (pas de publication, de paiement ou d'activation sans accord), mais son modèle « agent unique » et ses permissions de mission ne doivent pas concurrencer `AGENTS.md` et `DDA_AGENT_ROUTING.md`. La gouvernance commune confirmée par le fondateur prévaut; garder ce fichier en archive de contexte, pas comme point d'entrée. |
| `DDA_PREMIUM_TECHNICAL_SPECIFICATION_V1.md` | SPÉCIFICATION TECHNIQUE HISTORIQUE / ROADMAP | Sépare vision, produit et implémentation et décrit un Premium MVP local démonstratif sans transaction réelle sur une base de septembre 2026. Les fonctions, plans et périmètres ne deviennent pas des engagements actuels. Confronter les éléments au code, au registre de risques et aux arbitrages Free/Premium récents; inclure les ressources et outils réellement approuvés dans le plan Premium, sans présumer de leur disponibilité commerciale. |
| `DDA_PRODUCT_MASTER_BLUEPRINT_V2.md` | RÉFÉRENCE DE VISION PRODUIT — SEPTEMBRE | Définit DDA comme Trading & Financial Markets Learning Operating System et distingue construit, partiel/simulé et futur. Utile pour le positionnement, mais ses listes d'absences et d'état reflètent septembre; ne pas les reprendre comme état courant sans actualisation. |
| `DDA_PLATFORM_COMPLETE_AUDIT_FOR_CLAUDE_2026-10-20.md` | AUDIT COMPLET DATÉ — 20 OCTOBRE | Rapport technique basé sur une branche et des commits spécifiques, avec 58 E2E passés dans son contexte et des limites de configuration/production alors ouvertes. Ses conclusions et nombres de tests ne prouvent pas le statut de main ou de production au 30 novembre; vérifier les SHA et rapports ultérieurs. |
| `DDA_PR121_SECURITY_REMEDIATION_VALIDATION_2026-11-10.md` | PREUVE DE REMÉDIATION SUR PR #121 — DATÉE | Déclare trois findings HIGH corrigés et tests ciblés/E2E passés sur la branche de travail, mais distingue clairement la revue/fusion de la PR des opérations staging et production restantes. Ne pas interpréter le verdict « GO pour revue et fusion » comme une preuve de déploiement actuel; vérifier le statut final de la PR, les commits et les risques plus récents. |

### Règles de lecture dérivées de ce lot

- Les documents de septembre qui décrivent un prototype local restent utiles pour comprendre l'origine de l'architecture, pas pour décrire le système actuel.
- Les guides contenant des commandes d'hébergement ou de configuration sont des procédures historiques. Ne pas exécuter une commande, changer un secret, une URL, un fournisseur ou un environnement sans vérifier la configuration actuelle et obtenir l'autorisation requise.
- Le cahier des charges OS V1 et les blueprints décrivent une ambition produit, pas des fonctionnalités promises. Les portions signalées tronquées restent inconnues et ne doivent pas être complétées par déduction.
- L'instruction d'agent unique est remplacée pour le travail collectif par `AGENTS.md` et `DDA_AGENT_ROUTING.md`, conformément à la décision du fondateur de rendre la gouvernance commune obligatoire pour tous les agents.
- Les audits d'octobre/novembre sont des preuves attachées à leurs branches, commits et environnements. Les conclusions de sécurité doivent être rapprochées du registre de risques courant et des contrôles CI actuels.
- Free/Premium : une stratégie ou spécification d'octobre n'autorise ni prix, ni vente, ni changement de permissions. Toute activation reste conditionnée à une décision produit du fondateur et à des preuves techniques récentes.

**Limite du lot 4 :** 10 documents examinés. La revue cumulative est maintenant de 40 documents sur les 110 chemins du snapshot initial; 70 restent à examiner. Les deux nouveaux documents de gouvernance de cette PR ne font pas partie du dénominateur de 110.


## 14. Résultats de la revue de contenu — lot 5 (10 documents)

| Document | Statut retenu | Constat à conserver pour les agents |
|---|---|---|
| `DDA_ROUTE_MAP.md` | CARTE DE ROUTES HISTORIQUE — SEPTEMBRE | Décrit les routes, permissions et comportements SPA d'une tranche de septembre. Utile comme historique/navigation; les vues, permissions et contenus doivent être vérifiés dans le registre de routes et le code actuels. Les états « local » et les mappings de plans de ce document sont datés. |
| `DDA_SITE_AUDIT_2026-09-27.md` | AUDIT HISTORIQUE DU PROTOTYPE | Constate un prototype statique non connecté en septembre. Ses affirmations d'absence de backend, paiement, IA ou données réelles ne décrivent plus nécessairement les couches codées/déployées en novembre. |
| `DDA_STABILISATION_ADDENDUM_2026-11-11.md` | ADDENDUM DE STABILISATION — STATUT DE BRANCHE HISTORIQUE | Décrit des correctifs de séparation de profils, session BFF, DDA AI et vidéo sur une branche locale non commit/push à la date du rapport. Ne pas les considérer comme livrés sur main sans vérifier les commits et tests ultérieurs. |
| `DDA_STRUCTURE_GUARDRAILS.md` | GARDE-FOUS STRUCTURELS — À CONFRONTER AUX RÈGLES COURANTES | Définit la séparation landing/access/app, états honnêtes, permission registry et contrats de structure. Les principes restent utiles; ses affirmations « prototype local sans backend/IA/paiement » sont historiques et doivent être actualisées selon le runtime de novembre. `AGENTS.md` reste le point d'entrée de gouvernance commun. |
| `DDA_TERMINAL_FOUNDATION_SCOPE_VALIDATION.md` | CADRAGE TERMINAL V1 — HISTORIQUE | Décrit le Terminal comme cockpit pédagogique, sans cotation réelle ni exécution, et propose des capacités fondées sur le Learning Engine. Le statut de cadrage et les décisions demandées de septembre ne valent pas validation d'une nouvelle implémentation. (Déjà classé au lot 2; ce lot confirme sa référence dans la navigation historique.) |
| `RAPPORT_COMPLET_DDA_P3_VIDEO.md` | RAPPORT D'EXÉCUTION HISTORIQUE — OCTOBRE | Décrit une branche `chore/p3-reconciliation`, 54 E2E et des livraisons vidéo spécifiques à son SHA. Les résultats sont attachés à cette branche et à octobre; ne pas utiliser ses nombres de tests ni son statut de main comme preuve actuelle. |
| `TODO.md` | BACKLOG / CHECKLIST NON VALIDÉE | Liste des tâches ouvertes et critères d'inventaire Free/Premium, vidéos, UX et livraison. Une case cochée ou non cochée doit être confrontée aux commits et preuves; ce fichier ne constitue pas à lui seul un mandat d'exécution ni une source d'état. |
| `bff/README.md` | README TECHNIQUE BFF — CONTREDIT PAR LES RAPPORTS PLUS RÉCENTS | Le document affirme « non déployé », migrations non appliquées et absence de projet distant, alors que `docs/RISK_REGISTER.md` au 21 nov. rapporte 11 migrations appliquées et configuration BFF/Chariow en production. Considérer le README BFF comme obsolète sur ces points; actualisation nécessaire après vérification des fichiers et environnements. Ses invariants de sécurité (secrets serveur, cookies sécurisés, CSRF, CORS, ownership) restent à préserver. |
| `docs/CDCP_OS_ADDENDUM_LANDING_VIDEO_MOTION_DESIGN.md` | EXIGENCE PRODUIT / ISSUE #240 — À VÉRIFIER | Demande une vidéo de présentation et motion design comme livrable de lancement et précise les contraintes de vérité produit, accessibilité et performance. Le statut « à réaliser » est daté; vérifier l'issue #240, les assets et la landing actuelle avant de planifier ou annoncer que le livrable manque. |
| `docs/DDA_AUDIT_GLOBAL_BASELINE_2026-11-09.md` | AUDIT BASELINE DATÉ — 9 NOVEMBRE | Établit Academy Free local comme périmètre le plus avancé et décrit plusieurs couches comme non configurées à cette date. Ses constats sur BFF, Chariow, Premium et IA ont été partiellement dépassés par les audits du 21 nov.; conserver le SHA de base `e86854e` et revalider chaque domaine sur le runtime actuel. |

### Règles de lecture dérivées de ce lot

- **BFF README vs Risk Register :** le README BFF est obsolète sur les affirmations de non-déploiement et de migrations non appliquées selon le registre du 21 nov. Ne pas simplement choisir un document sans preuve : vérifier l'hébergement, les migrations et les routes de production avant toute modification.
- Les cartes de routes et garde-fous de septembre sont des repères historiques, pas des autorisations de modifier le routing ou les permissions.
- Un addendum local/non poussé n'est pas une livraison. Pour chaque correctif annoncé, exiger commit, PR, CI et état de production si pertinent.
- Les checklists et TODO ne remplacent pas une décision de priorisation; distinguer les cases à faire, les livraisons réelles et les demandes encore à arbitrer.
- La vidéo et le motion design doivent être évalués à partir des assets et de l'issue actuelle, sans déduire qu'ils sont absents ou livrés depuis le seul addendum.

**Limite du lot 5 :** 10 documents examinés. La revue cumulative est maintenant de 50 documents sur les 110 chemins du snapshot initial; 60 restent à examiner. Les documents déjà classés dans un lot antérieur ne sont pas comptés une seconde fois.


## 15. Résultats de la revue de contenu — lot 6 (10 documents)

| Document | Statut retenu | Constat à conserver pour les agents |
|---|---|---|
| `docs/DDA_BRVM_AUDIT_AND_SERVER_MODEL_2026-10-18.md` | AUDIT / MODÈLE SERVEUR SUR PR #116 NON FUSIONNÉ À LA DATE | Le registre BRVM et son filtre étaient côté navigateur, donc pas une autorité serveur; les tables, rôles et endpoint proposés ne doivent pas être supposés livrés par ce rapport. Pour l'état ultérieur, utiliser l'architecture BRVM du 13 nov. et vérifier migrations, BFF et déploiement. |
| `docs/DDA_BRVM_PHASE1_AUDIT_2026-10-18.md` | AUDIT PÉDAGOGIQUE / ROADMAP DATÉE | Conserve la route Market Intelligence et le contenu pédagogique, mais décrit cours, instruments, publications, watchlist, portefeuille et assistant comme absents ou différés. Les données sont synthétiques; ne pas reprendre les absences comme état courant sans comparer le travail d'octobre/novembre. |
| `docs/DDA_BRVM_PHASE1_AUDIT_2026-10-24.md` | RAPPORT DE LIVRAISON ÉDITORIALE BRVM | Décrit le remplacement d'un calendrier fictif par des liens institutionnels, des informations de provenance et des limites explicites; aucun flux automatisé ni cotation réelle. Vérifier les URLs et la page actuelle avant d'annoncer leur état. |
| `docs/DDA_BRVM_PHASE3_PUBLICATIONS_2026-10-18.md` | LIVRAISON DOCUMENTAIRE / REGISTRE VIDE | Décrit la section Publications BRVM et ses contrats de fail-closed, avec registre vide et ingestion différée faute de source/droits. Son statut est complété par l'architecture du 13 nov.; aucune publication réelle ne peut être inférée. |
| `docs/DDA_CHARIOW_VS_SASPAY_COMPARISON_2026-11-13.md` | COMPARATIF PRÉPARATOIRE — PAS DE MIGRATION AUTORISÉE | Chariow est indiqué comme intégration existante dans le code; SaSPay demeure non vérifié sur documentation, webhook, frais, couverture et abonnements. Le document précise qu'aucune migration n'est effectuée. Chariow reste la voie actuelle tant qu'une décision explicite ne change pas le fournisseur. |
| `docs/DDA_CODE_COVERAGE_BASELINE_2026-11-15.md` | BASELINE DE COUVERTURE DATÉE / BRANCHE SPÉCIFIQUE | Les taux sont des mesures attachées aux branches et SHA indiqués et aux drivers déterministes. Ils ne sont pas la couverture de main ou de production au 30 nov.; relancer la commande sur le commit visé avant toute comparaison. |
| `docs/DDA_COMPLETE_AUDIT_2026-10-15.md` | AUDIT COMPLET FREE / VIDÉOS / PREMIUM — OCTOBRE | Inventorie le curriculum et la verticale Premium locale à cette date; indique absence de fichiers/URLs vidéo et de paiement réel. Les statuts ont pu évoluer; les ressources Premium et les vidéos doivent être vérifiées dans les assets et le code courant. |
| `docs/DDA_DASHBOARD_TRANSFER_FIX_2026-11-16.md` | RAPPORT DE PERFORMANCE SUR BRANCHE — 16 NOV. | Décrit réduction du transfert Dashboard via WebP et lazy loading, avec mesure locale et contrat dédié. Résultat attaché à la branche/base citée; confirmer que la correction est dans main et mesurer à nouveau sur le commit courant et en production. |
| `docs/DDA_DOWNLOADABLE_RESOURCES_2026-11.md` | INVENTAIRE DE RESSOURCES / GÉNÉRATION REPRODUCTIBLE | Identifie deux PDF et un XLSX générés par `scripts/generate_resources.py`, ainsi que leurs contrats. Vérifier présence, contenu, taille et téléchargement effectif avant de les annoncer; le document recommande une revue éditoriale et un test d'impression. |
| `docs/DDA_FREE_PILOT_CHECKLIST_2026-10-16.md` | PROTOCOLE DE PILOTE — NON EXÉCUTÉ PAR DÉFAUT | Décrit un test avec 5–8 apprenants, 30–45 minutes, collecte minimale et interdiction de demander argent, accès broker ou secrets. La checklist n'est pas une preuve qu'un pilote a eu lieu; actualiser l'URL, les canaux et les limites de progression avant invitation. |

### Règles de lecture dérivées de ce lot

- Pour BRVM, distinguer quatre états : pédagogie et liens institutionnels; structure d'affichage; modèle serveur préparatoire; publication réelle autorisée. Aucun des rapports d'octobre ne prouve une cotation ou une publication redistribuable.
- SaSPay reste une étude comparative, pas un fournisseur sélectionné. Ne pas changer de prestataire ou créer une intégration concurrente sans décision du fondateur.
- Les baselines de couverture et de performance sont attachées à un SHA et à un environnement; elles doivent être reproduites pour servir de preuve actuelle.
- Les ressources téléchargeables ne sont commercialement ou pédagogiquement prêtes qu'après vérification des fichiers réellement livrés et de leurs contenus.
- La checklist Free est un protocole de recherche utilisateur. Lancer un pilote réel demande une confirmation des participants, de l'URL, du consentement et des données collectées.

**Limite du lot 6 :** 10 documents examinés. La revue cumulative est maintenant de 60 documents sur les 110 chemins du snapshot initial; 50 restent à examiner. Les documents déjà classés dans un lot antérieur ne sont pas recomptés.


## 16. Résultats de la revue de contenu — lot 7 (10 documents)

| Document | Statut retenu | Constat à conserver pour les agents |
|---|---|---|
| `docs/DDA_GENERAL_PLATFORM_AUDIT_2026-10-27.md` | AUDIT PRODUCTION DATÉ — 27 OCTOBRE | Rapporte HTTPS, routes et tests sur `main` commit `6ed8fcb`, mais signale HTTPS enforcement désactivé et des actions avant commercialisation. Les états DNS/Pages/certificat et le nombre de tests sont historiques; recontrôler le domaine et les en-têtes aujourd'hui. |
| `docs/DDA_GOOGLE_INDEXING_RUNBOOK.md` | PROCÉDURE EXTERNE — COMPTE PROPRIÉTAIRE REQUIS | Décrit robots/sitemap/canonical et les actions Search Console/TXT DNS. Les étapes de vérification et demande d'indexation doivent être faites dans les comptes Google/Cloudflare du propriétaire; aucune action ne peut être déclarée faite sur la base du guide. Vérifier Search Console et DNS actuels avant exécution. |
| `docs/DDA_HOME_PERFORMANCE_AUDIT_2026-11-10.md` | AUDIT PERFORMANCE DATÉ — PRODUCTION/LOCAL | Mesures et optimisations CSS/preload sur une version précise; le document demande lui-même une mesure finale après déploiement. Rejouer les mesures sur le SHA actuel et distinguer Chromium local, Lighthouse simulé et données terrain. |
| `docs/DDA_LAB_STAGING_VALIDATION_2026-11-13.md` | VALIDATION TECHNIQUE STAGING — RECETTE HUMAINE DISTINCTE | Décrit LAB1–LAB3 Free et le contenu LAB4/Capstone servi côté BFF sous entitlement; signale que staging et recette humaine ne sont pas une activation commerciale ou un déploiement production. Vérifier environnement et tests actuels avant d'utiliser cette preuve. |
| `docs/DDA_LANDING_TEST_350USD_REPORT_2026-10-25.md` | RAPPORT DE TEST ACQUISITION — AUCUNE PUBLICITÉ LANCÉE | Décrit une landing de test, instrumentation et changements analytiques; précise qu'aucune publicité n'a été lancée et qu'aucun prix/paiement n'a été modifié. Ne pas confondre budget nominal 350 USD avec dépense réalisée ni activer une campagne depuis ce rapport. |
| `docs/DDA_LANDING_VIDEO_SCRIPT_STORYBOARD_2026-11-13.md` | SCRIPT / STORYBOARD — VIDÉO NON PRODUITE | Prépare une vidéo de 52 secondes avec narration et plans issus d'écrans existants; affirme explicitement qu'aucune vidéo n'est produite ou montée par ce document. Vérifier l'existence d'un asset final, sous-titres, droits et issue #240 avant toute annonce. |
| `docs/DDA_LAUNCH_FINAL_AUDIT_2026-10-15.md` | AUDIT DE LANCEMENT DATÉ — PILOTE FREE / PREMIUM NON PAYANT | Déclare pilote Free contrôlé et démo Premium locale, pas commercialisation Premium; le déploiement et tests sont liés à une branche et un commit d'octobre. Les conclusions doivent être actualisées avec audits de novembre et preuves runtime. |
| `docs/DDA_LAUNCH_FINAL_REPORT_2026-11-05.md` | RAPPORT DE LIVRAISON / PR #196 | Rapporte une branche prête techniquement mais fusion bloquée par approbation, et réserve le lancement commercial à la confirmation BFF, Supabase, paiements et secrets en production. Vérifier l'état final de PR #196 et les preuves plus récentes; ne pas reprendre son statut « prêt à fusionner » comme état actuel. |
| `docs/DDA_LAUNCH_PREPARATION_REPORT_2026-10-16.md` | RAPPORT DE PRÉPARATION — PILOTE ET VIDÉOS NON EXÉCUTÉS | Décrit la préparation de la checklist Free, huit scripts et checklist Premium, sans paiement activé. Les scripts ne sont pas des vidéos; la checklist ne prouve pas un pilote exécuté. |
| `docs/DDA_LAUNCH_STATUS_2026-10-25.md` | POINT DE SITUATION DATÉ — 25 OCTOBRE | Décrit les PR #125–#128 et leurs corrections sur `main` `420c820`, mais reste antérieur aux changements de novembre. Ses preuves et statuts ne doivent pas remplacer les audits/risques du 21 nov. et les CI courantes. |

### Règles de lecture dérivées de ce lot

- Les audits de production sont des photographies datées; le domaine peut évoluer indépendamment du dépôt. Refaire DNS, HTTPS, headers, Search Console et smoke tests avant de déclarer le lancement validé.
- Les scripts, storyboards et checklists de lancement ne prouvent pas la production d'une vidéo, l'exécution d'un pilote ou le lancement d'une campagne.
- Ne jamais dépenser le budget de test acquisition sur la seule base d'un rapport. Toute campagne et tout paiement publicitaire exigent l'approbation du fondateur.
- Distinguer systématiquement staging, test local, code fusionné et production accessible.
- Les rapports d'octobre et début novembre doivent être rapprochés du registre de risques daté du 21 novembre et des contrôles CI les plus récents.

**Limite du lot 7 :** 10 documents examinés. La revue cumulative est maintenant de 70 documents sur les 110 chemins du snapshot initial; 40 restent à examiner.


## 17. Résultats de la revue de contenu — lot 8 (10 documents)

| Document | Statut retenu | Constat à conserver pour les agents |
|---|---|---|
| `docs/DDA_LOT_2A_UX_TICKETS_2026-10-17.md` | BACKLOG UX PRÊT À DÉCOUPER — NON EXÉCUTOIRE | Tickets de clarification Access, onboarding, M0.1, Progression et aperçu Premium. Les estimations sont des points de complexité, pas des délais; vérifier les changements déjà livrés avant de recréer des tickets. Aucun paiement/entitlement/sync n'est autorisé par ce lot. |
| `docs/DDA_MAIN_REMAINING_BUGS_AUDIT_2026-11-16.md` | AUDIT P1 DATÉ — 16 NOVEMBRE | Sur `fb94027`, rapporte 128 E2E passés, CLS desktop Access 0,1806 et transfert Dashboard 1 592 766 octets. Les mesures et findings sont attachés à ce SHA; le transfert a un rapport de correction dédié, le CLS doit être revalidé sur main actuel et en production. |
| `docs/DDA_MULTI_AGENT_HANDOFF_2026-11-18.md` | PROTOCOLE MULTI-AGENT DATÉ — RÉFÉRENCE DE TRANSITION | Définit lecture préalable, isolation branches/worktrees, ownership, interdictions et preuves. Les owners/branches/SHA sont historiques; `AGENTS.md` et `DDA_AGENT_ROUTING.md` sont désormais les règles communes obligatoires confirmées par le fondateur, ce handoff sert de référence complémentaire. |
| `docs/DDA_NEW_USER_M0_FRICTION_AUDIT_2026-11-09.md` | AUDIT UX/E2E DATÉ — PARCOURS NOUVEL UTILISATEUR | Rejoue landing → inscription → onboarding → M0.3 sur commit `e86854e`, avec résultats E2E ciblés et constats mobile. Les conclusions UX restent des observations datées; revalider le parcours sur le SHA actuel et appareils réels. |
| `docs/DDA_PHASE2_UX_CORRECTION_SPECS_2026-10-17.md` | SPÉCIFICATION UX — NON EXÉCUTOIRE EN SOI | Formalise une mission par page, statuts honnêtes, prochaine action et mobile-first; exclut explicitement paiement, Premium serveur, sync, live data et vidéo non produite. Les corrections peuvent être partiellement livrées ailleurs; vérifier avant de les replanifier. |
| `docs/DDA_PILIER_PRODUITS_DIGITAUX_CURRICULUM_2026-11-14.md` | CURRICULUM PROPOSÉ — AUCUNE INTÉGRATION CODE | Propose 4 modules et 17 leçons, 5 Free et 12 Premium, avec garde-fous anti-promesse de revenus. Le document dit explicitement qu'aucune intégration n'a été faite. Le gating y est présenté comme validé dans son contexte; ne pas modifier les permissions existantes sans décision produit et tests dédiés. |
| `docs/DDA_PREMIUM_ACTIVATION_CHECKLIST_2026-10-16.md` | CHECKLIST D'ACTIVATION TECHNIQUE / COMMERCIALE — PRÉPARATION | Exige décisions du propriétaire sur offre, prix, identité légale, CGV, confidentialité, Chariow, produit et webhooks; une case exige une preuve environnementale. Les états d'octobre sont datés; utiliser RISK_REGISTER 21 nov. pour le contexte technique plus récent, mais les validations juridiques/commerciales restent des décisions du fondateur. |
| `docs/DDA_PREMIUM_VALUE_AUDIT_2026-10-15.md` | AUDIT DE VALEUR — APERÇU LOCAL | Décrit six portes de valeur Premium P2, trois livrables et des capacités locales, sans droit serveur ni paiement. Les contenus, outils et indicateurs doivent être vérifiés dans le registre et les assets actuels; ne pas assimiler cet aperçu à une offre active. |
| `docs/DDA_PRODUCTION_SMOKE_TEST.md` | PROCÉDURE DE TEST PRODUCTION — NON EXÉCUTÉE | Indique explicitement que le smoke test avec deux comptes réels n'a pas été exécuté; les comptes sont fournis manuellement et les contrôles Premium/admin sont SKIP si comptes absents, jamais PASS. Ne pas lancer contre production ni manipuler de credentials sans accord du fondateur et environnement sécurisé. |
| `docs/DDA_QUICK_SKILLS_DISCOVERY_2026-11-14.md` | RAPPORT DE FONCTIONNALITÉ LIVRÉE — QUICK SKILLS | Décrit quatre Quick Skills reliées à M0.1, M0.2, MBRVM.1 et LAB1; durée estimative pédagogique, pas de statistiques de réussite. Vérifier code, registre de leçons et contrat actuel avant de modifier les destinations. |

### Règles de lecture dérivées de ce lot

- Les protocoles de test en production ne sont pas des instructions d'exécution automatique. Les credentials réels ne doivent jamais être transmis dans le chat, les issues ou les fichiers versionnés.
- Le curriculum Produits Digitaux est une proposition éditoriale, pas un pilier déjà intégré à l'Academy. Ne pas exposer ses 17 leçons comme disponibles.
- Les checklists Premium mêlent informations qui nécessitent une décision fondateur (prix, identité légale, offre) et des preuves techniques. Les agents doivent séparer ces deux catégories.
- Le handoff du 18 novembre ne doit pas concurrencer les règles communes de cette PR; les détails de coordination de mission sont à rafraîchir.
- Les métriques de performance et tests E2E ne sont valables que pour leur commit et leur environnement.

**Limite du lot 8 :** 10 documents examinés. La revue cumulative est maintenant de 80 documents sur les 110 chemins du snapshot initial; 30 restent à examiner.


## 18. Résultats de la revue de contenu — lot 9 (10 documents)

| Document | Statut retenu | Constat à conserver pour les agents |
|---|---|---|
| `docs/DDA_READY_FOR_LAUNCH_2026-11-14.md` | AUDIT OPÉRATIONNEL DATÉ — 14 NOVEMBRE | Affirme avoir vérifié site/BFF/Supabase et variables Vercel à cette date, mais Premium payant restait BLOCKED faute de configuration Chariow et décisions humaines. Ses détails de secrets/variables peuvent être dépassés par le registre du 21 nov.; revalider l'état directement dans les environnements autorisés. Ne pas divulguer les valeurs ou noms d'identifiants sensibles. |
| `docs/DDA_REGISTRE_REPRISE_OPERATIONNELLE_2026-11-09.md` | REGISTRE DE REPRISE DATÉ — NOVEMBRE | Séquence Free → services connectés et règles de branches propres; son SHA/PR et l'état des branches sont historiques. Les règles de sécurité et la séparation des lots restent pertinentes, mais le statut des tâches doit être repris depuis le registre courant et GitHub. |
| `docs/DDA_SASPAY_INTEGRATION_PREP_2026-11-13.md` | PRÉPARATION FOURNISSEUR — AUCUNE INTÉGRATION | Chariow reste la solution active dans le document; SaSPay n'est qu'une liste de questions à confirmer (API, sandbox, paiements, webhooks, frais, récurrence). Ne pas coder ou basculer vers SaSPay sans diligence et décision explicite du fondateur. |
| `docs/DDA_SEO_AUDIT_2026-11-13.md` | AUDIT SEO SUR BRANCHE — FUSION À VÉRIFIER | Décrit une tranche SEO prête pour revue/PR, avec pages publiques, metadata, canonical, sitemap et pages futures. Vérifier PR #256, addendum crawler et le code actuel; ne pas conclure que toutes les pages futures doivent rester indexables sans arbitrage. |
| `docs/DDA_SEO_CRAWLER_REMEDIATION_ADDENDUM_2026-11-13.md` | ADDENDUM SEO DATÉ — DÉCISION INDEXATION ENCORE OUVERTE | Rapporte correctifs de langue, JSON-LD et aliases, mais indique que pages `live/business/experts/community/ai` restent dans sitemap et que le choix indexable/noindex reste ouvert. Décision éditoriale à prendre par le fondateur avant changement de visibilité. |
| `docs/DDA_SERVER_FOUNDATION_AUDIT_2026-10-15.md` | AUDIT DE FONDATION SERVEUR — OCTOBRE | Décrit BFF/BillingStore et les tests, mais dit que les secrets et le paiement réel n'étaient pas activés. Déjà classé au lot 3; confirmer que les états d'octobre ont été dépassés par les rapports de novembre. |
| `docs/DDA_SITE_COMPLETION_AUDIT_2026-10-15.md` | AUDIT DE COMPLÉTUDE SITE — OCTOBRE | Rapporte 54 tests, contrôle des vues et corrections de support/vidéo/Journal. Les PR/branches et nombres de tests sont datés; utile comme historique de livraison, pas comme preuve actuelle de chaque écran ou asset. |
| `docs/DDA_STAGING_VALIDATION_DOSSIER_2026-11-14.md` | DOSSIER STAGING DATÉ — PAS DE SMOKE TEST PROD | Rapporte 128 tests et validations staging au 14 nov., tout en distinguant recette humaine et smoke test production. Plusieurs constats ont été complétés par les audits du 18/21 nov.; vérifier les environnements actuels et ne pas confondre staging et production. |
| `docs/DDA_TRADING_LAB_SPEC_2026-11-14.md` | SPÉCIFICATION DE NOUVEL ESPACE — NON IMPLÉMENTÉE | Distingue explicitement le DDA Lab existant (formation à l'IA) d'un futur Trading Lab avec graphique et simulateur d'ordres virtuels. Aucun code n'est livré par cette spécification; ne pas modifier `dda-lab.js`/LAB_REGISTRY pour l'implémenter et ne pas commencer sans validation de périmètre/priorité. |
| `docs/DDA_TRANCHE0_NETTOYAGE_CONFIANCE_ORIENTATION_2026-11-12.md` | RAPPORT DE CORRECTION LOCALE / À REVALIDER | Décrit les libellés Membership qui distinguent Free, Premium local et Access, sans paiement ni entitlement serveur. Confirmer que le commit a été fusionné et que les textes sont toujours présents avant de déclarer la correction en production. |

### Règles de lecture dérivées de ce lot

- **Divergence importante Chariow (14 vs 21 novembre) :** le rapport du 14 décrit l'absence de variables Chariow en production; le registre du 21 déclare leur présence et une chaîne technique configurée/testée, mais zéro paiement réel. Le constat du 21 est plus récent, mais il reste à vérifier sur le runtime et ne rend pas Premium commercialisable à lui seul.
- **SEO :** le maintien de pages futures indexables est une décision ouverte. Les agents SEO ne doivent pas la trancher en silence ni confondre présence dans le sitemap avec disponibilité produit.
- **Trading Lab :** le futur simulateur de trading est distinct du Lab pédagogique IA existant. Toute implémentation doit préserver les routes, registres et contenus LAB actuels, et attendre un mandat spécifique.
- Les rapports de staging, de complétude et de stabilisation ne remplacent pas le smoke test production avec deux comptes réels.
- Les états de branches et de PR contenus dans les rapports doivent être rafraîchis via GitHub avant de reprendre une mission.

**Limite du lot 9 :** 10 documents examinés. La revue cumulative est maintenant de 90 documents sur les 110 chemins du snapshot initial; 20 restent à examiner.


## 19. Résultats de la revue de contenu — lot 10 (8 nouveaux documents + 2 registres revérifiés)

| Document | Statut retenu | Constat à conserver pour les agents |
|---|---|---|
| `docs/DDA_USER_FEEDBACK_EVOLUTION_PLAN_2026-10-17.md` | PLAN DE RECHERCHE UTILISATEUR — HYPOTHÈSES, PAS DE DONNÉES RÉELLES | Propose un pilote de 5–8 apprenants et des questions d'observation; le document précise qu'aucun feedback réel n'est inventé. Les irritants sont des hypothèses à tester, pas des verbatims ou des résultats d'étude. |
| `docs/DDA_UX_PASS2_AUDIT.md` | AUDIT UX / CORRECTIONS DÉCLARÉES — BASE À REVALIDER | Rapporte des corrections Market Intelligence, Fil de maîtrise et Practice Terminal. Vérifier présence dans le code courant et tests avant de considérer le travail livré sur production; les limites de densité mobile restent une piste, pas un mandat automatique. |
| `docs/DDA_UX_TRANSFORMATION_AUDIT_2026-11-10.md` | AUDIT UX TRANSVERSAL DATÉ — 10 NOVEMBRE | Décrit une base exploitable et des frictions éditoriales/hiérarchiques; ses mesures et constats sont attachés aux écrans, routes et commit observés. Refaire une passe visuelle sur le build courant avant de créer des tickets ou modifier des surfaces. |
| `docs/DDA_VIDEO_COVERAGE_PLAN_2026-11-13.md` | INVENTAIRE VIDÉO DATÉ — 2/9 LEÇONS COUVERTES À CETTE DATE | Déclare deux vidéos réelles liées à M0.2/M0.3 et six autres dans Ressources; les autres leçons n'ont pas de vidéo liée. Vérifier `VIDEO_REGISTRY`, URLs, droits et lecture avant d'annoncer la couverture actuelle; ne jamais inventer d'ID. |
| `docs/DDA_VIDEO_SCRIPTS_V1_2026-10-16.md` | SCRIPTS DE PRODUCTION — AUCUNE VIDÉO PRODUITE PAR LE DOCUMENT | Fournit narration et structure de scripts pédagogiques, avec garde-fous anti-signaux et anti-promesses. Un script n'est ni un asset vidéo ni une preuve de publication; conserver la séquence guidée tant que fichier, sous-titres et hébergement ne sont pas vérifiés. |
| `docs/P3_RECONCILIATION_MATRIX.md` | MATRICE D'ARCHITECTURE HISTORIQUE — SEPTEMBRE | Décrit le modèle P3 et les migrations 0001–0007 comme séquence de conception/reconciliation, et dit explicitement qu'aucune connexion/migration distante n'est autorisée par ce document. Les statuts « API pending » et « migration non autorisée » sont dépassés ou à requalifier selon les rapports du 21 nov. et l'état Supabase actuel; préserver les principes ownership/RLS. |
| `docs/PHASE_FORMATEUR_STATISTIQUES_AUDIT_2026-11-10.md` | AUDIT DE FONDATION — RÔLES FORMATEUR ET ANALYTICS NON ACTIFS | Les rôles Instructor/Expert, workflow auteur/revue/publication, cohortes et agrégations pédagogiques ne sont pas démontrés. Ne pas afficher de tableau de bord formateur, score global ou statistiques de cohorte comme capacités actives; tout développement nécessite une décision de périmètre, un modèle de rôles et une revue de confidentialité. |
| `docs/PRODUCTION_AVAILABILITY_ALERTS.md` | PROCÉDURE DE MONITORING / ALERTING — CONFIGURATION À VÉRIFIER | Décrit un workflow qui contrôle le site/BFF toutes les 15 minutes et envoie une alerte via Resend si les secrets requis sont configurés. Ne pas recopier de secrets ni supposer que l'alerte est opérationnelle sans vérifier le workflow, les secrets présents et un test contrôlé. |

### Registres canoniques revérifiés (déjà classés au lot 2)

- `docs/DECISION_LOG.md` : D-001 à D-007 contiennent des recommandations et des décisions datées; D-003 bloque l'annonce d'un Premium actif, D-005 exige des preuves de livraison, D-007 est un constat historique M1 dépassé par la correction R-04 du registre de risques. Ne pas traiter chaque ligne comme une décision commerciale actuelle.
- `docs/EXECUTION_LOG.md` : journal append-only contenant des preuves et des états de branche/PR attachés à leurs dates et SHA. Ajouter une nouvelle entrée plutôt que réécrire l'historique; comparer les preuves au commit courant.

### Règles de lecture dérivées de ce lot

- Les retours utilisateurs potentiels ne sont pas des données de recherche. Toute décision UX fondée sur l'usage doit attendre des observations réelles et anonymisées.
- Les vidéos doivent être gérées avec un inventaire séparant script, fichier produit, URL publiée, vidéo liée à une leçon et vidéo disponible dans Ressources.
- Les documents P3 historiques doivent être lus avec les rapports de novembre; ne pas appliquer leurs anciennes affirmations d'API « pending » sans vérifier la base et le BFF actuels.
- Les rôles formateur/expert et statistiques de cohorte restent un chantier futur; ne pas déduire leur existence de pages publiques ou de concepts dans les cahiers des charges.
- Le monitoring et les alertes sont des fonctions de disponibilité opérationnelle, pas une preuve que les secrets Resend ou les destinataires sont configurés correctement.

**Limite du lot 10 :** 8 nouveaux documents classés et 2 registres canoniques revérifiés. Certains documents cités dans les lots précédents ont été relus pour confirmer les dépendances; ils ne sont pas recomptés.


## 20. Résultats de la revue de contenu — lot 11 (8 nouveaux documents + 2 recoupements)

| Document | Statut retenu | Constat à conserver pour les agents |
|---|---|---|
| `DDA_MASTER_BUILD_REGISTER.md` | REGISTRE MAÎTRE HISTORIQUE VOLUMINEUX — CONSULTATION CIBLÉE OBLIGATOIRE | Fichier d'environ 150 Ko, repris depuis le prototype V10 et mis à jour par tranches jusqu'à octobre. Il contient un historique d'intégration et des états successifs, pas un statut unique et immuable. Ne jamais le charger intégralement par défaut; rechercher la section et les dates pertinentes, puis confronter au code, à `docs/EXECUTION_LOG.md`, `docs/RISK_REGISTER.md` et au SHA courant. La lecture effectuée ici est un échantillonnage du début, pas une revue ligne par ligne du registre complet. |
| `docs/dda-surface-audit-matrix.md` | MATRICE UX / SURFACES DATÉE — OCTOBRE | Répertorie missions, redondances, priorités et invariants à préserver sur les vues. Sert de grille de contrôle, mais ses priorités et constats de branche `chore/p3-reconciliation` sont datés; vérifier les surfaces et contrats actuels avant de créer des tickets. |
| `experiments/CDCP_OS_1_0_ALIGNEMENT.md` | ANALYSE D'ALIGNEMENT HISTORIQUE — CAHIER PARTIELLEMENT TRONQUÉ | Classe le cahier OS comme conforme sous conditions et signale des portions tronquées ainsi que des décisions directionnelles non résolues. Les affirmations d'un prototype 100 % local datent de septembre; ne pas reconstituer les sections tronquées ni appliquer les anciens statuts de runtime. |
| `experiments/M1_1_BUILD_NOTES.md` | NOTES DE CONSTRUCTION EXPÉRIMENTALE — M1.1 INTÉGRÉE DEPUIS | Décrit la construction isolée de M1.1 et les critères pédagogiques. La section « integration gate » et le plan d'intégration sont historiques; `experiments/M1_1_INTEGRATION_STATUS.md` confirme que M1.1/M1.2 ont ensuite été intégrées et que l'ancien mécanisme bridge a été supprimé. |
| `experiments/M1_1_INTEGRATION_STATUS.md` | NOTE DE STATUT EXPÉRIMENTALE — EXPLICITEMENT SUPERSEDÉE | Indique que M1.1/M1.2 ont été fusionnées puis restructurées en vues dédiées, avec tests runtime; l'ancien mécanisme bridge est conservé uniquement pour historique. Le code courant et les tests restent la preuve finale; ne pas réintroduire `location.reload` ou l'ancien bridge. |
| `plan.md` | PLAN D'EXÉCUTION FREE → PREMIUM — BASE PROTOTYPE HISTORIQUE | Décrit une architecture statique/localStorage et un backend non configuré, état dépassé par les audits de novembre. Ses principes de progression par inventaire, honnêteté des statuts et absence de paiement sans autorisation restent utiles; son plan et sa description technique doivent être considérés comme historiques. |
| `reports/DDA_RAPPORT_CONTINUITE_ALIGNEMENT_CAHIER_2026-11-09.md` | RAPPORT DE PILOTAGE DATÉ — 9 NOVEMBRE | Reprend vision six piliers, faits produit et priorités Free, mais ses états BFF/Premium/IA/Terminal sont datés et certains ont évolué au 21 nov. La North Star est explicitement candidate, non KPI contractuel. Confronter ses recommandations au registre de risques et aux décisions récentes. |
| `DDA_PRELAUNCH_AUDIT_2026-10-14.md` | AUDIT PRÉ-LANCEMENT SUR PR #101 — BRANCHE CANDIDATE | Déclare la branche candidate techniquement validée mais production en retard sur main de l'époque; les tests, Pages et URLs sont liés à octobre. Vérifier l'état final de PR #101 et les déploiements ultérieurs avant de reprendre une action. |
| `DDA_PREMIUM_FINISH_HANDOVER_2026-09-27.md` | HANDOFF VISUEL HISTORIQUE — LANDING | Décrit une passe de finition visuelle, ses animations, responsive et tests sur branche de septembre. Les composants et comportements doivent être confirmés dans les fichiers actuels; ce handoff n'autorise pas une refonte ni ne décrit les capacités Premium actuelles. |
| `DDA_PLATFORM_COMPLETE_AUDIT_FOR_CLAUDE_2026-10-20.md` | RECROISEMENT — AUDIT D'OCTOBRE DÉJÀ CLASSÉ AU LOT 4 | Même rapport d'audit du 20 octobre, déjà classé au lot 4. Ses 58 tests et limites Chariow/Supabase sont historiques; aucun nouveau document n'est compté ici. |

### Règles de lecture dérivées de ce lot

- Le Master Build Register est un journal de build massif, pas un contrat prioritaire pour chaque agent. Utiliser des recherches ciblées, jamais un chargement complet par défaut.
- Les fichiers sous `experiments/` gardent la trace de prototypes et gates historiques. Vérifier leur propre statut « merged/superseded » et ne pas réintroduire des mécanismes abandonnés.
- Les plans et audits de septembre/octobre doivent être rapprochés des rapports de novembre; un statut technique ancien ne peut pas l'emporter sur une preuve actuelle.
- Les matrices UX donnent une grille de lecture, non une autorisation de modifier routes, permissions ou contenu.
- Les cahiers des charges tronqués restent incomplets; ne jamais inventer les parties manquantes.

**Limite du lot 11 :** 8 nouveaux documents classés et 2 recoupements. Le Master Build Register a été examiné par échantillonnage, pas intégralement; sa consultation ciblée reste obligatoire pour toute mission qui en dépend.


## 21. Clôture de la revue du snapshot initial — 110 documents

### `DDA_MASTER_BUILD_REGISTER.md` — revue intégrale des 409 lignes

Le registre a été relu par sections, y compris l'inventaire initial, les fondations produit/données, la vision long terme, les garde-fous de reprise et les tranches successives de septembre/octobre 2026.

**Classement : REGISTRE HISTORIQUE DE BUILD, À CONSULTER PAR RECHERCHE CIBLÉE — PAS SOURCE D'ÉTAT COURANT AUTONOME.**

Constats majeurs :
- Le document démarre sur une baseline prototype V10/Private Alpha et une matrice d'écrans dont plusieurs statuts sont maintenant obsolètes (inscription simulée, connexion absente, backend futur, admin absent, paiement non activé).
- Les sections ultérieures ajoutent progressivement des livraisons réelles : Terminal practice et persistance locale, privacy/PII, M0/M1, Premium P2 local, conception et bootstrap Supabase, BFF, Terminal, Chariow BillingStore, harmonisation UX, publication Elite/Aurora, landing et métriques.
- Le registre corrige parfois explicitement ses propres affirmations antérieures. Exemple : l'état « prérequis non résolus » est ensuite déclaré historique après Navigation Integrity V1; l'état visuel Elite/Aurora passe de PR ouverte à publication vérifiée; le P3 Supabase bootstrap est déclaré appliqué tandis que le BFF reste alors non déployé.
- Les statuts de septembre/octobre concernant l'absence de BFF, d'admin, d'authentification distante, de paiement ou de données BRVM ne décrivent plus seuls l'état au 30 novembre. Les audits et registres de novembre sont plus récents et doivent être recoupés au code et à la configuration actuelle.
- Premium P2 est décrit comme une vertical slice locale; Chariow comme socle technique préparé dans les sections historiques du registre. Le registre ne prouve pas un paiement réel ni un cycle commercial actuel.
- Le document contient des comptes de tests successifs (34, 49, 52, 53, 54, etc.) attachés à des tranches différentes. Ils ne doivent jamais être additionnés ni cités comme un décompte courant.
- La matrice initiale indique le back-office/CMS, l'Affiliate Revenue Engine, Subscription Engine, Referral/Ambassador Engine, DDA AI, Trading Lab et plusieurs briques long terme comme futurs ou partiels; les ajouts ultérieurs et audits de novembre modifient certains états. Toujours privilégier une vérification récente.
- La vision long terme précise que les couches AI, Decision Replay, Trading Lab/Backtesting et Trader DNA/Skill Graph ne sont pas activées dans cette baseline. La distinction entre DDA Lab IA existant et futur Trading Lab doit être maintenue.
- Les garde-fous du registre interdisent de considérer paiement réel, renouvellement automatique, broker réel, lien affilié, commission, publicité payante, données live, IA autonome et lancement public comme activés sur la seule base du document.
- Les tranches et sections ont des dates, branches et états de livraison différents; certaines lignes « prêt », « construit », « validé localement », « PR ouverte » ou « non déployé » sont des photographies historiques, parfois suivies d'un addendum de publication.

**Règle d'utilisation :** ne pas injecter ce registre de 150 Ko dans le contexte de tous les agents. L'agent consulte uniquement la tranche utile via recherche exacte, lit le contexte complet, relève date/branche/SHA/statut, puis compare aux sources courantes : code, tests, `docs/EXECUTION_LOG.md`, `docs/RISK_REGISTER.md` et GitHub. En cas de contradiction, garder les deux passages et escalader au fondateur.

### Bilan de la revue documentaire

- Snapshot de référence : **110 fichiers Markdown** sur `main` au 30 novembre 2026.
- Les chemins des 110 documents ont été identifiés et leur contenu examiné/classé par lots; les recoupements entre rapports sont signalés et ne valent pas preuves nouvelles.
- Le Master Build Register est classé après revue intégrale des 409 lignes; sa consultation future reste ciblée.
- Les deux fichiers de gouvernance créés dans cette PR (`AGENTS.md`, `DDA_AGENT_ROUTING.md`) sont hors du snapshot initial; l'index lui-même est un troisième fichier nouveau.
- Les fichiers stratégiques `DDA_MASTER_CHARTER_2027.md` et `DDA_EXECUTION_BACKLOG_2026-12_2027-02.md` ne font pas partie du snapshot 110 et ne sont pas inclus dans cette PR.
- La classification est une synthèse documentaire, pas une validation runtime, une revue juridique, une approbation commerciale ou une preuve de production.
- La gouvernance commune obligatoire pour tous les agents est confirmée par le fondateur. `AGENTS.md` et `DDA_AGENT_ROUTING.md` constituent les points d'entrée communs; les instructions d'agent unique et handoffs historiques ne peuvent pas les remplacer.

**État de clôture :** revue documentaire du snapshot initial terminée. Toute modification future de l'index doit suivre une PR et préciser le nouveau SHA, les documents ajoutés/modifiés et les classifications revues.
