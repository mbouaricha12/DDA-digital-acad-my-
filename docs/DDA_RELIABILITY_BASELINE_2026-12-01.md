# DDA — Baseline Reliability (lecture seule)

**Date :** 1 décembre 2026  
**Branche auditée :** `main`  
**SHA de référence :** `ff5d30b3d595e3525ff5028bbedadc0ab91c0ceb`  
**Branche du présent rapport :** `audit/reliability-baseline-20261201`  
**Nature :** inspection documentaire et source-level ciblée; aucun code applicatif ni environnement distant modifié.

**Réconciliation d’intégration :** la référence historique ci-dessus est conservée pour l’audit initial. Lors de l’actualisation de la PR #323, `origin/main` a été vérifié au SHA `d9ab5356287107e8077588782cc6f6a45e48347c`, qui contient la fusion de REL-003 (PR #324). Aucun état staging ou production n’est déduit de cette présence Git.

## 1. Décisions fondatrices applicables

- DDA Premium : **15 000 FCFA/mois**, décision commerciale confirmée.
- DDA Business : **reporté**; aucune activation ni développement dédié.
- Première priorité technique : **Reliability**, priorité P0 transversale.

Le prix décidé ne constitue pas une preuve de capacité à commercialiser Premium. Le lancement payant reste conditionné aux tests de bout en bout, à la sécurité des droits, à la conformité et à la validation de release.

## 2. Périmètre examiné

Entrées de gouvernance : `AGENTS.md`, `README.md`, `docs/PROJECT_STATUS.md`, `docs/DECISION_LOG.md`, `docs/EXECUTION_LOG.md`, `docs/RISK_REGISTER.md`, `DDA_AGENT_ROUTING.md`, `DDA_DOCUMENTATION_INDEX.md` et `docs/DDA_MULTI_AGENT_HANDOFF_2026-11-18.md`.

Sources techniques ciblées : `bff/src/app.js`, `bff/src/handler.js`, `bff/src/security.js`, `bff/src/session-store.js`, `bff/src/rate-limiter.js`, `bff/src/supabase-auth.js`, `bff/src/chariow.js`, `bff/src/billing-store.js`, migrations Supabase 0001–0013, tests de rate limiting/RLS, workflows E2E, Product Gate, CodeQL, RLS et disponibilité.

Cette revue n'est pas un audit complet ligne par ligne, un test d'intrusion, une validation des paramètres distants ou un smoke test production.

## 3. État observé et preuves positives

| Domaine | Preuve dans le dépôt | Limite |
|---|---|---|
| Frontend / backend | SPA dans `dist/`; BFF Node dans `bff/src/`; entrée serverless partagée via `bff/src/handler.js`. | Présence du code ≠ disponibilité du runtime. |
| Configuration BFF | `validateRuntimeConfig()` exige les variables critiques, une clé AES de 32 octets, des origines HTTPS exactes et des redirections allowlistées. | Les valeurs de production n'ont pas été lues ni vérifiées. |
| Session | Cookie `__Host-dda_session`, token opaque dont seul le hash est stocké, sessions PostgREST, expiration idle/absolue et révocation. | Le comportement réel multi-instance et la dépendance à la base doivent être testés en staging. |
| CSRF / CORS | Origin exact allowlisté, cookie CSRF et en-tête `X-CSRF-Token` pour les mutations. | Pas de test d'attaque externe exécuté dans cette mission. |
| Paiement | `handler.js` branche le webhook Chariow; `chariow.js` vérifie la signature, exige un delivery ID et utilise l'idempotence du BillingStore. | Pas de paiement réel ni de vérification du tableau de bord marchand effectués. |
| Données / RLS | 13 migrations versionnées; RLS activée et privilèges navigateur explicitement révoqués sur plusieurs tables sensibles. Migration 0013 ajoute une politique restrictive pour le bucket de ressources. | L'application réelle de chaque migration sur les projets distants n'est pas prouvée par Git. |
| CI | E2E et CodeQL sont en succès sur le SHA main de référence; le statut Vercel du commit est succès. | Cela ne prouve pas les dépendances runtime, le paiement réel ou la recette sur appareils physiques. |

## 4. Findings Reliability à traiter

### REL-001 — Rate limiting non appliqué à deux routes de récupération (P1)

**Preuve source :**
- `bff/src/app.js` appelle `checkAuthRateLimit(rateLimiter, 'password-reset-exchange', ...)` pour `POST /v1/auth/password-reset/exchange`.
- Le même handler appelle `checkAuthRateLimit(rateLimiter, 'password-reset-verify', ...)` pour `POST /v1/auth/password-reset/verify`.
- `bff/src/rate-limiter.js` ne déclare pas ces deux clés dans `RULES`.
- `checkAuthRateLimit()` retourne `true` lorsqu'aucune règle n'existe.
- `tests/test_rate_limiting_contract.js` vérifie explicitement qu'une route inconnue est autorisée, mais ne vérifie pas la couverture de tous les noms de routes réellement appelés par `app.js`.

**Impact :** ces deux endpoints de validation/échange de récupération ne bénéficient pas des limites partagées prévues. Cela affaiblit la défense anti-abus sur des opérations sensibles.

**Action proposée :** créer une mission corrective isolée couvrant l'alignement des identifiants de règles, un test contractuel qui compare les appels réels à `RULES`, et des tests HTTP démontrant le 429 sur les deux routes. Ne pas changer les seuils sans décision technique documentée.

**Mise à jour de la branche d’intégration :** l’alignement des règles et les assertions associées sont présents dans `bff/src/rate-limiter.js` et `tests/test_rate_limiting_contract.js` sur la PR #323. Ce correctif reste proposé tant que la PR n’est pas fusionnée et validée par les checks GitHub.

### REL-002 — Rate limiter en mode fail-open (P1, arbitrage nécessaire)

**Preuve source :** `PostgrestRateLimiter.allow()` retourne `true` si l'appel RPC échoue ou si Postgres/Supabase renvoie une erreur. Le test actuel impose ce comportement.

**Impact :** une indisponibilité du stockage partagé désactive temporairement le rate limiting. Le choix protège la disponibilité des inscriptions/connexions, mais réduit les protections anti-abus pendant la panne.

**Action proposée :** garder le comportement actuel jusqu'à un arbitrage. Étudier une politique différenciée (par exemple fail-closed sur certaines opérations sensibles, fallback local borné ou protection edge) avec mesure du risque de bloquer les apprenants légitimes. Ne pas basculer silencieusement en fail-closed.

### REL-003 — `/healthz` est un liveness check minimal (P1)

**Preuve source :** `bff/src/app.js` retourne simplement `{status:"ok"}` sur `GET /healthz`, sans vérifier Supabase, sessions, BillingStore ou les migrations.

Le script `scripts/check_production_availability.sh` vérifie aussi le site, `/v1/me` (401 attendu), `/v1/premium/preview` (401 attendu) et la forme JSON de `/v1/publications/brvm`. Il ne démontre pas un parcours authentifié, une écriture/lecture de session ni un cycle de paiement.

**Action proposée :** distinguer liveness et readiness; définir une vérification de dépendances sans exposer de secrets, données personnelles ou détails internes. Ajouter une recette authentifiée en staging avec deux comptes contrôlés.

**Mise à jour :** l’implémentation liveness/readiness a été intégrée dans `main` par la PR #324 : `/healthz` reste minimal, `/readyz` est séparé et borné, les timeouts transmettent un `AbortSignal` lorsque les adaptateurs le permettent, et la sonde sessions utilise une requête légère sans comptage exact. La recette staging authentifiée et la validation runtime de production restent non prouvées.

### REL-004 — Documentation BFF contradictoire avec le registre d'exploitation (P1 documentaire)

**Preuve source :**
- `bff/README.md` décrit le BFF comme non déployé et indique que les projets/données distants ne sont pas configurés.
- `docs/RISK_REGISTER.md` (état déclaré au 21 novembre) indique que les secrets Chariow sont configurés en production, que 11 migrations ont été appliquées et que la chaîne checkout/webhook/entitlement a été testée techniquement.
- `README.md` et `docs/PROJECT_STATUS.md` datent du 18 novembre et conservent des limites antérieures.
- L'arbre Git de `main` au SHA audité contient désormais 13 migrations (0001 à 0013).

**Impact :** les agents peuvent prendre des décisions différentes sur l'état du runtime et le statut des intégrations.

**Action proposée :** créer une source d'état opérationnel canonique, datée et rattachée à un SHA, avec colonnes distinctes CODE / CI / STAGING / PRODUCTION / VALIDATION HUMAINE. Vérifier les migrations 0012 et 0013 dans le projet distant avant de les marquer appliquées. Ne pas exposer ou demander de secrets dans les prompts.

### REL-005 — Écart entre migrations versionnées et état distant non résolu (P1)

**Preuve source :** le dépôt contient 13 fichiers de migration. Le registre du 21 novembre affirme que 11 migrations étaient appliquées à cette date. Aucune preuve lue dans cette mission ne confirme l'application des migrations 0012 et 0013 depuis lors.

**Action proposée :** vérification en lecture seule de la table d'historique des migrations sur le projet Supabase autorisé, puis audit RLS distant. Aucune migration ne doit être appliquée dans le cadre de cette vérification.

#### Résultat REL-005 — audit en lecture seule au 1er décembre 2026

L'audit a été exécuté depuis la branche `audit/supabase-remote-state-20261201` au SHA `4c0dbab6a503c5cc0d017f9832e54a48a318ce1d`, correspondant à `origin/main`. Le dépôt contient exactement 13 fichiers SQL, de `0001` à `0013`. Aucun accès Supabase autorisé n'était disponible dans cette session : aucun CLI Supabase, token, URL de projet ou `DATABASE_URL` n'était configuré. Aucune requête distante n'a donc été exécutée et aucun état distant n'est simulé.

**Légende :** `CONFIRMÉ` signifie confirmé par le contenu versionné; `NON VÉRIFIABLE` signifie qu'aucune preuve de la présence distante n'est disponible; `ÉCART IDENTIFIÉ` n'est utilisé que lorsqu'une divergence est démontrée; `ACTION REQUISE` désigne la preuve manquante à obtenir, pas une modification à appliquer.

| Migration | Présente dans Git | Appliquée sur Supabase | Résultat |
|---|---|---|---|
| `0001_identity_sessions.sql` | Oui | Non vérifiable | CONFIRMÉE dans Git; état distant NON VÉRIFIABLE |
| `0002_business_entities.sql` | Oui | Non vérifiable | CONFIRMÉE dans Git; état distant NON VÉRIFIABLE |
| `0003_rls_and_privileges.sql` | Oui | Non vérifiable | CONFIRMÉE dans Git; état distant NON VÉRIFIABLE |
| `0004_chariow_billing.sql` | Oui | Non vérifiable | CONFIRMÉE dans Git; état distant NON VÉRIFIABLE |
| `0005_brvm_publications.sql` | Oui | Non vérifiable | CONFIRMÉE dans Git; état distant NON VÉRIFIABLE |
| `0006_select_own_grants.sql` | Oui | Non vérifiable | CONFIRMÉE dans Git; état distant NON VÉRIFIABLE |
| `0007_admin_roles.sql` | Oui | Non vérifiable | CONFIRMÉE dans Git; état distant NON VÉRIFIABLE |
| `0008_rate_limiting.sql` | Oui | Non vérifiable | CONFIRMÉE dans Git; état distant NON VÉRIFIABLE |
| `0009_instructor_roles_access_audit.sql` | Oui | Non vérifiable | CONFIRMÉE dans Git; état distant NON VÉRIFIABLE |
| `0010_community_posts.sql` | Oui | Non vérifiable | CONFIRMÉE dans Git; état distant NON VÉRIFIABLE |
| `0011_entitlements.sql` | Oui | Non vérifiable | CONFIRMÉE dans Git; état distant NON VÉRIFIABLE |
| `0012_resources.sql` | Oui | Non vérifiable | CONFIRMÉE dans Git; état distant NON VÉRIFIABLE |
| `0013_resources_storage_policy.sql` | Oui | Non vérifiable | CONFIRMÉE dans Git; état distant NON VÉRIFIABLE |

**Matrice RLS des tables sensibles :** la colonne Git décrit uniquement les déclarations versionnées; elle ne constitue pas une observation du projet Supabase.

| Table/objet sensible | RLS/politiques déclarées dans Git | Présence distante | Résultat |
|---|---|---|---|
| `dda_profiles`, `dda_sessions` | RLS; lecture propriétaire; profil modifiable uniquement sur `display_name`; privilèges navigateur restreints | Non vérifiable | CONFIRMÉ dans Git; NON VÉRIFIABLE distant |
| `memberships`, `onboarding`, `lesson_progress`, `terminal_state` | RLS; lecture propriétaire authentifiée; écritures navigateur révoquées | Non vérifiable | CONFIRMÉ dans Git; NON VÉRIFIABLE distant |
| `journal_entries`, `journal_plans`, `premium_progress`, `preferences` | RLS; lecture propriétaire authentifiée; écritures navigateur révoquées | Non vérifiable | CONFIRMÉ dans Git; NON VÉRIFIABLE distant |
| `audit_events` | RLS; lecture navigateur refusée; accès serveur prévu | Non vérifiable | CONFIRMÉ dans Git; NON VÉRIFIABLE distant |
| `dda_billing_deliveries`, `dda_billing_memberships` | RLS; livraisons sans accès navigateur; lecture membre explicitement déclarée | Non vérifiable | CONFIRMÉ dans Git; NON VÉRIFIABLE distant |
| `dda_brvm_sources`, `dda_brvm_documents`, `dda_brvm_audit_events` | RLS; accès anon/authenticated refusé; privilèges directs révoqués | Non vérifiable | CONFIRMÉ dans Git; NON VÉRIFIABLE distant |
| `dda_brvm_publications` | Projection publique versionnée; accès direct anon/authenticated révoqué; lecture service-role | Non vérifiable | CONFIRMÉ dans Git; NON VÉRIFIABLE distant |
| `dda_admin_roles` | RLS; deny-all navigateur; attribution hors bande documentée | Non vérifiable | CONFIRMÉ dans Git; NON VÉRIFIABLE distant |
| `dda_rate_limit_counters` | RLS; accès navigateur refusé; fonction de comptage réservée au service-role | Non vérifiable | CONFIRMÉ dans Git; NON VÉRIFIABLE distant |
| `dda_community_posts`, `dda_entitlements`, `dda_resources` | RLS; accès anon/authenticated refusé; accès via BFF/service-role | Non vérifiable | CONFIRMÉ dans Git; NON VÉRIFIABLE distant |
| `storage.objects` — bucket `dda-resources` | Politique restrictive versionnée refusant l'accès navigateur au bucket | Non vérifiable | CONFIRMÉ dans Git; NON VÉRIFIABLE distant |

**Classement et action :** aucun écart distant n'est démontré. L'application de `0001` à `0013` et l'état réel des politiques RLS sont `NON VÉRIFIABLES`. `ACTION REQUISE` : fournir ou activer un accès de lecture autorisé permettant d'interroger l'historique des migrations et les catalogues RLS, puis rattacher les résultats à un nouveau SHA; ne pas appliquer de migration dans cette étape.

## 5. PR concurrentes et isolation

PR ouvertes observées pendant la revue :
- **#314** : `dist/app.js` et test identité distante.
- **#313** : parcours landing/Free, `tests/run.js`, tests auth reliability et signup.
- **#312** : consentement, analytics et nombreuses pages `dist/`.
- **#299** : dashboard/academy, `dist/app.js` et ressources visuelles.
- **#271** : styles et assets landing.

**Règle de travail :** ne pas créer de tâche agent qui modifie les fichiers de ces PR sans coordination. La mission REL-001 peut être isolée sur `bff/src/app.js`, `bff/src/rate-limiter.js` et `tests/test_rate_limiting_contract.js`, après vérification fraîche des branches et de leurs fichiers.

## 6. Ordre d'exécution proposé

1. **REL-001 — fermer le contournement de rate limiting** avec tests de couverture des règles.
2. **REL-003 — définir la frontière liveness/readiness** et améliorer la surveillance sans exposer d'informations sensibles.
3. **REL-005 — vérifier les migrations distantes** en lecture seule, puis mettre à jour l'état documentaire.
4. **REL-002 — arbitrer la politique fail-open/fail-closed** avec données de risque et comportement de secours.
5. **REL-004 — réconcilier les documents** après preuves runtime et validation humaine.
6. Exécuter smoke tests staging avec deux comptes contrôlés; production seulement sur autorisation explicite.

## 7. Actions non effectuées et limites

- Aucun code applicatif modifié.
- Aucun secret, compte, identifiant utilisateur ou donnée de paiement lu ou exposé.
- Aucun accès Supabase/Chariow distant, aucune migration appliquée.
- Aucun paiement réel, merge, déploiement, changement de permission ou modification de configuration production.
- Les résultats CI et Vercel cités sont ceux attachés au SHA `ff5d30b3d595e3525ff5028bbedadc0ab91c0ceb`; ils ne remplacent pas une validation runtime.

## 8. Mission agent prête à être créée

**Mission :** corriger et tester l'application effective du rate limiting sur tous les endpoints auth sensibles.

**Ownership exclusif :**
- `bff/src/app.js`
- `bff/src/rate-limiter.js`
- `tests/test_rate_limiting_contract.js`

**Critères d'acceptation :**
- chaque nom de règle utilisé par `checkAuthRateLimit` dans les routes réelles existe dans `RULES`, ou est explicitement déclaré non limité avec justification;
- les endpoints `password-reset/exchange` et `password-reset/verify` ont une limite effective testée par requêtes HTTP;
- les tests couvrent les règles inconnues et la détection des clés manquantes sans accepter silencieusement une route sensible non configurée;
- les seuils existants sont préservés, sauf justification et approbation explicites;
- aucun changement de configuration distante, de secret, de paiement, de droits commerciaux ou de déploiement;
- CI ciblée et régression complète exécutées; diff relu et journal mis à jour.

**Dépendances :** ne pas modifier le comportement fail-open (REL-002) dans la même PR; décision séparée requise.

## 9. Réconciliation d’intégration — PR #323 après REL-003

- `origin/main` vérifié au SHA `d9ab5356287107e8077588782cc6f6a45e48347c`.
- REL-003 est présent dans `main` via la fusion de la PR #324 (`d9ab5356287107e8077588782cc6f6a45e48347c`), sans duplication dans la branche d’intégration.
- La branche `integration/reliability-governance-20261201` a intégré ce `main` par un merge non destructif, sans conflit et sans réécriture des historiques des PR sources.
- Les propositions commerciales, le prix Premium, le report de DDA Business et les limites de validation distante restent inchangés.

## 10. Réconciliation post-fusion — PR #323 et REL-001 (1er décembre 2026)

**Référence Git vérifiée :** la PR #323 est fusionnée dans `main` au commit `4c0dbab6a503c5cc0d017f9832e54a48a318ce1d` (fusion le 1er décembre 2026 à 02:44:27 UTC).

- **REL-001 — statut Git :** les règles `password-reset-exchange` et `password-reset-verify`, ainsi que les assertions de contrat ajoutées pour vérifier la couverture des routes, sont intégrées dans `main` via la PR #323. Les mentions précédentes de ce rapport indiquant que le correctif restait proposé dans la PR #323 sont historiques et sont supersédées par cette note.
- **Limite :** cette confirmation porte sur l'intégration dans le dépôt. Elle ne prouve pas le déploiement effectif, la configuration runtime ni le comportement en production.
- **REL-002 :** le comportement fail-open n'a pas été modifié par REL-001 et reste un arbitrage indépendant.
- **R-07 :** le risque de rate limiter en mémoire par instance demeure distinct et nécessite la confirmation du nombre réel d'instances et de l'architecture de déploiement.
- **REL-005 :** l'inventaire de 13 migrations et la matrice RLS décrivent le contenu versionné. Leur application effective sur Supabase et la présence distante des politiques restent **NON VÉRIFIABLES** en l'absence d'accès de lecture autorisé.
- **État des PR :** la PR #326 porte la présente réconciliation documentaire et reste ouverte/non fusionnée au moment de cette mise à jour.

Cette note ne modifie aucun constat historique, aucune décision produit et aucun code applicatif. Elle ne constitue ni une validation staging/production, ni une autorisation de migration ou de déploiement.

