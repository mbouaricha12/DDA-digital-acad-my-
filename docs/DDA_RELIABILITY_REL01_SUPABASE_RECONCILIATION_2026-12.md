# DDA — REL-01 — Réconciliation Supabase (migrations, RLS, workflows)

**Date :** 5 décembre 2026
**SHA de référence (donné par le mandat) :** `4b47902da8e9690b55b7e879a4698ef3d2abc81d`
**SHA réel vérifié de `origin/main` au démarrage de la mission :** `4b47902da8e9690b55b7e879a4698ef3d2abc81d` (identique — aucun écart)
**Branche de mission :** `audit/rel01-supabase-reconciliation-20261205`, créée depuis `origin/main` à ce SHA
**Nature :** inspection et réconciliation en lecture seule. Aucune migration appliquée, aucune base distante modifiée, aucun secret affiché, aucun merge, aucun déploiement.

**Différence déterminante avec les audits précédents (REL-005, 1er décembre) :** cette session dispose d'un accès Supabase MCP déjà autorisé (lecture) sur le projet de production `eqatvsvwohhjvtridyos`, utilisé exclusivement en lecture (`execute_sql` avec des requêtes `SELECT`/`DO` sans écriture, `list_migrations`, `get_advisors`). Les audits précédents (REL-005) n'avaient aucun accès de ce type et avaient donc classé tout l'état distant `NON VÉRIFIABLE`. Cette mission **lève cette limite pour la première fois** et produit des résultats `CONFIRMÉ` réels, pas déduits de Git.

---

## 1. Périmètre effectivement inspecté

- Gouvernance : `AGENTS.md`, `DDA_AGENT_ROUTING.md`, `DDA_DOCUMENTATION_INDEX.md` (parcours D — BFF/Auth/Supabase/sécurité), `docs/RISK_REGISTER.md`, `docs/PROJECT_STATUS.md`, `docs/DECISION_LOG.md`, `docs/EXECUTION_LOG.md`, `docs/DDA_RELIABILITY_BASELINE_2026-12-01.md`, `bff/README.md`.
- Code : les 14 fichiers de `supabase/migrations/`, `scripts/audit_rls_policies.js`, `scripts/remote_rls_audit.sql`, `tests/test_rls_policy_audit.js`, `tests/test_p3_migration_inventory.js`, `.github/workflows/rls-audit.yml`, `.github/workflows/product-gate.yml`.
- Distant (lecture seule, via MCP Supabase déjà autorisé) : `information_schema.tables`, `information_schema.role_table_grants`, `information_schema.role_routine_grants`, `pg_policies`, `pg_proc`/`pg_namespace`, et l'historique de migrations Supabase (`list_migrations`, qui lit la table `supabase_migrations.schema_migrations`).
- GitHub : logs de workflow réels (`rls-audit.yml` sur le commit `f6299db…`, job id `145690106862`), check-runs des PR #339, #340, #341 (dont le détail de l'app GitHub « Supabase »), tentative d'accès à la protection de branche de `main`.

Non inspecté dans cette passe (hors périmètre explicite ou non pertinent) : BRVM provenance opérationnelle, Chariow, entitlements Premium, contenu pédagogique.

---

## 2. Inventaire des 14 migrations

Le dépôt contient exactement **14** fichiers SQL à ce SHA (`ls supabase/migrations/*.sql | wc -l` → `14`), de `0001` à `0014`. Aucune migration n'est présumée appliquée du seul fait de sa présence dans Git — chaque ligne « État distant » ci-dessous provient d'une requête réelle contre le projet `eqatvsvwohhjvtridyos`, pas d'une déduction.

| # | Fichier | Objet technique | Tables / fonctions / rôles concernés | Dépendances | Tests/preuves Git | État Git | État distant |
|---|---|---|---|---|---|---|---|
| 0001 | `0001_identity_sessions.sql` | Identité et sessions opaques | `dda_profiles`, `dda_sessions`, fonction `dda_touch_updated_at()` (SECURITY INVOKER) | `auth.users` (Supabase) | `tests/test_rls_policy_audit.js`, `tests/test_p3_identity_session_api.js` | Présent | **CONFIRMÉ** — table + RLS + policy présentes |
| 0002 | `0002_business_entities.sql` | Entités métier serveur | `memberships`, `onboarding`, `lesson_progress`, `terminal_state`, `journal_entries`, `journal_plans`, `premium_progress`, `preferences`, `audit_events` | 0001 (`dda_touch_updated_at`) | `tests/test_p3_data_contract.js` | Présent | **CONFIRMÉ** — toutes les tables existent |
| 0003 | `0003_rls_and_privileges.sql` | RLS + privilèges minimaux + audit append-only | RLS sur les 9 tables de 0002 + policies `*_select_own_explicit`, `audit_events_select_none_explicit` | 0002 | `tests/test_rls_policy_audit.js` | Présent | **CONFIRMÉ** — RLS activée, policies présentes (vérifié ligne par ligne, §4) |
| 0004 | `0004_chariow_billing.sql` | Idempotence webhook + memberships payants | `dda_billing_deliveries`, `dda_billing_memberships` | `auth.users` | `tests/test_entitlements_store_contract.js` (indirect) | Présent | **CONFIRMÉ** |
| 0005 | `0005_brvm_publications.sql` | Provenance/publication BRVM, machine à états, audit | `dda_brvm_sources`, `dda_brvm_documents`, `dda_brvm_audit_events`, vue `dda_brvm_publications`, fonction `dda_brvm_audit_transition()` (SECURITY DEFINER) | — | — | Présent | **CONFIRMÉ** — table, vue et fonction présentes, `SECURITY DEFINER` confirmé |
| 0006 | `0006_select_own_grants.sql` | Correctif : GRANT manquants derrière les policies « select own » de 0003/0004 | `memberships`, `onboarding`, `lesson_progress`, `terminal_state`, `journal_entries`, `journal_plans`, `premium_progress`, `preferences`, `dda_billing_memberships` | 0003, 0004 | — | Présent | **CONFIRMÉ** — `GRANT SELECT ... TO authenticated` effectivement présent sur les 9 tables (vérifié, §4) |
| 0007 | `0007_admin_roles.sql` | Plan de contrôle owner/admin | `dda_admin_roles` | `auth.users` | `tests/test_admin_routes_contract.js` | Présent | **CONFIRMÉ** — 1 ligne `owner` réelle observée |
| 0008 | `0008_rate_limiting.sql` | Rate limiting partagé | `dda_rate_limit_counters`, fonction `dda_rate_limit_hit()` (SECURITY DEFINER) | — | `tests/test_rate_limiting_contract.js` | Présent | **CONFIRMÉ** |
| 0009 | `0009_instructor_roles_access_audit.sql` | Rôles futurs + audit append-only renforcé | `dda_admin_roles` (contrainte élargie), `audit_events` (colonne `metadata`), fonction `dda_audit_events_append_only()` (SECURITY DEFINER) | 0007, 0003 | — | Présent | **CONFIRMÉ** — trigger et fonction présents |
| 0010 | `0010_community_posts.sql` | Fil communauté | `dda_community_posts` | `auth.users` | — | Présent | **CONFIRMÉ** |
| 0011 | `0011_entitlements.sql` | Entitlements attribués manuellement (admin) | `dda_entitlements` | `auth.users`, `dda_admin_roles` (logique applicative) | `tests/test_entitlements_store_contract.js` | Présent | **CONFIRMÉ** |
| 0012 | `0012_resources.sql` | Catalogue ressources Premium (métadonnées) | `dda_resources` | — | — | Présent | **CONFIRMÉ** |
| 0013 | `0013_resources_storage_policy.sql` | Défense en profondeur bucket Storage | `storage.objects` (policy restrictive sur bucket `dda-resources`) | 0012, `bff/src/resources-storage.js` | — | Présent | **CONFIRMÉ dans Git** — présence effective de la policy sur `storage.objects` **NON VÉRIFIÉE dans cette passe** (hors du périmètre `public.*` interrogé ; voir §13) |
| 0014 | `0014_rate_limit_function_lockdown.sql` | Ferme la fuite PUBLIC EXECUTE sur `dda_rate_limit_hit` | Fonction `dda_rate_limit_hit()` | 0008 | `tests/test_p3_migration_inventory.js` | Présent | **CONFIRMÉ** — voir analyse dédiée ci-dessous |

### Point d'attention demandé — cohérence 0008 ↔ 0014

- **0008** crée `dda_rate_limit_hit(p_key text, p_window_seconds integer, p_limit integer)` en `SECURITY DEFINER`, puis exécute `revoke all on function ... from anon, authenticated` et `grant execute ... to service_role`. Ce `REVOKE` explicite ne touche jamais le pseudo-rôle `PUBLIC`, auquel PostgreSQL accorde `EXECUTE` par défaut à la création de toute fonction — et `anon`/`authenticated` héritent de `PUBLIC` par appartenance, indépendamment du `REVOKE` nominal.
- **0014** corrige précisément cela : `revoke execute on function public.dda_rate_limit_hit(text, integer, integer) from public;` puis réaffirme `grant execute ... to service_role`.
- **Vérification distante réelle (requête `information_schema.role_routine_grants`) :** seuls `postgres` (propriétaire implicite) et `service_role` ont `EXECUTE` sur `dda_rate_limit_hit` en production. **Aucune ligne pour `PUBLIC`, `anon` ou `authenticated`.** La fonction est confirmée `SECURITY DEFINER`, propriétaire `postgres`. **0014 est donc appliquée et son effet est vérifié en production, pas seulement dans Git.**
- **Historique de migrations Supabase (`list_migrations`) :** la ligne `20261205121037 / 0014_rate_limit_function_lockdown` est présente — c'est l'horodatage de l'application directe faite dans une session précédente de ce projet (`apply_migration`), différent du format `0001`…`0013` (ces 13 premières ont été appliquées via une autre méthode, probablement un replay initial horodaté différemment). Le format diffère mais l'entrée existe bien : la migration 0014 est inscrite dans l'historique officiel du projet.

**Conclusion §2 : les 14 migrations sont CONFIRMÉES appliquées en production**, via l'historique de migrations Supabase lui-même (`list_migrations`), corroboré par la présence réelle de chaque table/fonction/vue attendue dans `information_schema`/`pg_proc`. Ce n'est plus une déduction Git — c'est une observation directe du projet `eqatvsvwohhjvtridyos`.

---

## 3. Matrice RLS (déclaré dans Git vs observé en production)

Légende : **CONFIRMÉ** = vérifié par une requête réelle contre `eqatvsvwohhjvtridyos` dans cette session. **NON VÉRIFIABLE** = aucun accès disponible. **NON VÉRIFIÉ (hors périmètre)** = accès disponible mais requête non exécutée dans cette passe.

| Table | RLS activée (code) | Policies déclarées (Git) | Privilèges (Git) | Tests | État distant (observé maintenant) |
|---|---|---|---|---|---|
| `dda_profiles` | Oui (0001) | `select_own`, `update_own` → authenticated | `GRANT SELECT`, `GRANT UPDATE (display_name)` → authenticated | `test_rls_policy_audit.js` | **CONFIRMÉ** : RLS on, 2 policies (SELECT, UPDATE), 1 grant SELECT à authenticated |
| `dda_sessions` | Oui (0001) | `select_own` → authenticated | Aucun GRANT navigateur (lecture BFF via service_role uniquement) | idem | **CONFIRMÉ** : RLS on, 1 policy SELECT, aucun GRANT table à anon/authenticated (hors la policy elle-même) |
| `memberships` | Oui (0003) | `select_own_explicit` | `GRANT SELECT` ajouté par 0006 | idem | **CONFIRMÉ** : RLS on, 1 policy, GRANT SELECT present |
| `onboarding`, `lesson_progress`, `terminal_state`, `journal_entries`, `journal_plans`, `premium_progress`, `preferences` | Oui (0003) | `*_select_own_explicit` | `GRANT SELECT` (0006) | idem | **CONFIRMÉ** pour les 7 tables, identique au schéma ci-dessus |
| `audit_events` | Oui (0003, renforcé 0009) | `select_none_explicit` (using false) | Aucun GRANT à anon/authenticated/public (0009) | idem | **CONFIRMÉ** : RLS on, 1 policy SELECT `using(false)`, aucun GRANT direct, trigger append-only présent |
| `dda_billing_deliveries` | Oui (0004) | `no_browser_access` (ALL, false/false) | Aucun | — | **CONFIRMÉ** |
| `dda_billing_memberships` | Oui (0004) | `select_own` | `GRANT SELECT` (0006) | — | **CONFIRMÉ** |
| `dda_brvm_sources`, `dda_brvm_documents`, `dda_brvm_audit_events` | Oui (0005) | `no_browser_access` (ALL, false/false) à anon+authenticated | `REVOKE ALL` explicite listé pour public/anon/authenticated/**service_role** (lecture via vue uniquement) | — | **CONFIRMÉ** |
| `dda_brvm_publications` (vue) | N/A (vue) | — | `REVOKE ALL FROM public/anon/authenticated`, `GRANT SELECT TO service_role` | — | **CONFIRMÉ** — vue présente dans `information_schema.tables` |
| `dda_admin_roles` | Oui (0007) | `deny_all` (SELECT using false) | Aucun GRANT à anon/authenticated | `test_admin_routes_contract.js` | **CONFIRMÉ** : 1 policy SELECT `using(false)`, aucun GRANT table |
| `dda_rate_limit_counters` | Oui (0008) | `no_browser_access` (ALL, false/false) **déclarée `to authenticated` seulement dans le fichier 0008 — `anon` n'est pas nommé dans la clause `for all to authenticated`, mais `revoke all ... from anon, authenticated` couvre les deux** | Aucun | `test_rate_limiting_contract.js` | **CONFIRMÉ** |
| `dda_community_posts` | Oui (0010) | `no_browser_access` (ALL, false/false) | Aucun | — | **CONFIRMÉ** |
| `dda_entitlements` | Oui (0011) | `no_browser_access` (ALL, false/false) | Aucun | `test_entitlements_store_contract.js` | **CONFIRMÉ** |
| `dda_resources` | Oui (0012) | `no_browser_access` (ALL, false/false) | Aucun | — | **CONFIRMÉ** |
| `storage.objects` (bucket `dda-resources`) | RLS native Supabase Storage | Policy RESTRICTIVE deny anon/authenticated sur ce bucket (0013) | — | — | **NON VÉRIFIÉ dans cette passe** (requête non exécutée sur `storage.objects`, hors du périmètre `public.*` audité — voir §13) |

**Vérification transversale réelle, non table par table :** la requête `remote_rls_audit.sql` complète (celle exécutée par le workflow CI lorsqu'un `SUPABASE_DB_URL` est configuré) a été exécutée directement contre `eqatvsvwohhjvtridyos` dans cette session :
- Aucune table `public.*` sans RLS activée.
- Aucune table `public.*` sans au moins une policy.
- Aucun GRANT direct (`SELECT/INSERT/UPDATE/DELETE/TRUNCATE/REFERENCES/TRIGGER`) à `anon` sur une table `public.*`.
- Résultat : **`REMOTE_RLS_AUDIT_PASS`** — réel, pas simulé.

**Risques identifiés dans ce périmètre :**
- **Accès anonyme :** aucun accès anonyme direct confirmé sur aucune table `public.*`. **Pas de risque identifié.**
- **Accès authentifié :** limité strictement à `SELECT` sur les 9 tables « propriétaire », jamais `INSERT/UPDATE/DELETE` directs (cohérent avec l'architecture « le BFF écrit via service_role, le navigateur ne fait jamais de mutation directe »). **Pas de risque identifié.**
- **Isolation entre utilisateurs :** chaque policy `select_own`/`select_own_explicit` utilise `user_id = (select auth.uid())` ou `owner_id = (select auth.uid())` — confirmé littéralement dans le code source des 14 migrations, cohérent avec les tables observées en production. **Pas de risque identifié dans ce périmètre.**
- **Privilèges excessifs :** voir §4 ci-dessous (un cas trouvé, non critique).
- **Fonctions SECURITY DEFINER :** `dda_rate_limit_hit`, `dda_brvm_audit_transition`, `dda_audit_events_append_only` sont `SECURITY DEFINER` — les trois ont un `set search_path` figé dans leur définition Git (`set search_path = public` ou `pg_catalog, public`), ce qui est la pratique correcte pour éviter une attaque par détournement de `search_path`. **Pas de risque identifié.**
- **Fonctions RPC accessibles indirectement par PUBLIC :** voir §4 — un cas trouvé (`dda_touch_updated_at`), jugé non exploitable.
- **Accès du `service_role` :** `service_role` a `EXECUTE` sur `dda_rate_limit_hit` (attendu) ; les tables BRVM révoquent explicitement même `service_role` au niveau `REVOKE ALL ... FROM ... service_role` dans 0005 — mais le BFF accède à ces données via la **vue** `dda_brvm_publications`, à laquelle `service_role` a bien un `GRANT SELECT` explicite. Cohérent, pas un risque.

---

## 4. Analyse des privilèges PostgreSQL (résultat distant réel)

Requêtes exécutées contre `eqatvsvwohhjvtridyos` (lecture seule) :

```sql
select table_name, privilege_type from information_schema.role_table_grants
where table_schema='public' and grantee='PUBLIC';
-- → 0 ligne. Aucun GRANT PUBLIC sur aucune table.

select table_name, privilege_type from information_schema.role_table_grants
where table_schema='public' and grantee='anon';
-- → 0 ligne. Aucun GRANT anon sur aucune table.

select table_name, grantee, string_agg(privilege_type, ',')
from information_schema.role_table_grants
where table_schema='public' and grantee='authenticated' group by table_name, grantee;
-- → exactement les 10 tables attendues (dda_billing_memberships, dda_profiles,
--    journal_entries, journal_plans, lesson_progress, memberships, onboarding,
--    preferences, premium_progress, terminal_state), toutes en SELECT seul.
```

**Résultat : conforme exactement à Git, aucun GRANT trouvé en production qui ne soit pas dans les migrations versionnées, aucune table manquant un GRANT attendu.**

### Finding P2 — `dda_touch_updated_at()` reste exécutable par PUBLIC/anon/authenticated

```sql
select routine_name, grantee, privilege_type from information_schema.role_routine_grants
where routine_schema='public' and grantee in ('PUBLIC','anon','authenticated');
-- → dda_touch_updated_at | PUBLIC | EXECUTE
-- → dda_touch_updated_at | anon | EXECUTE
-- → dda_touch_updated_at | authenticated | EXECUTE
```

`dda_touch_updated_at()` (migration 0001) est le trigger générique `updated_at` utilisé par 0002 sur 8 tables. Elle est déclarée `security invoker` (confirmé : `prosecdef = false` en production) et son corps ne fait que `new.updated_at = now(); return new;`. **Analyse de risque :** contrairement à `dda_rate_limit_hit` (SECURITY DEFINER, effets de bord contrôlables par un attaquant), cette fonction :
1. N'est pas `SECURITY DEFINER` — elle s'exécute avec les privilèges de l'appelant, jamais ceux du propriétaire.
2. Référence les variables `NEW`/`OLD` du contexte trigger — un appel direct `SELECT public.dda_touch_updated_at()` hors contexte trigger échoue à l'exécution (ces variables n'existent pas hors trigger).

**Conclusion : ce n'est pas une faille de sécurité équivalente à celle fermée par 0014** — aucun chemin d'escalade de privilège ou d'effet de bord exploitable n'a été identifié. C'est néanmoins une incohérence de posture : le principe « revoke PUBLIC explicitement sur toute fonction serveur » appliqué à `dda_rate_limit_hit`, `dda_brvm_audit_transition` (`revoke execute ... from public, anon, authenticated, service_role`) et `dda_audit_events_append_only` (idem) n'a jamais été étendu à `dda_touch_updated_at`. **Classé P2 — cohérence/défense en profondeur, pas une vulnérabilité active.**

---

## 5. Analyse des workflows GitHub Actions dépendant de Supabase

**Un seul workflow versionné référence Supabase :** `.github/workflows/rls-audit.yml`. `product-gate.yml` ne contient aucune référence à Supabase (confirmé par `grep`) — il teste le BFF exclusivement via des adaptateurs en mémoire/faux, jamais contre un projet Supabase réel.

### 5.1 — `rls-audit.yml` : mécanisme exact du skip distant

```yaml
- name: Run remote RLS audit
  env:
    SUPABASE_DB_URL: ${{ secrets.SUPABASE_DB_URL }}
  run: |
    if [ -z "$SUPABASE_DB_URL" ]; then
      echo "Remote RLS audit skipped: configure the SUPABASE_DB_URL GitHub secret to enable it."
      exit 0
    fi
    psql "$SUPABASE_DB_URL" --set=ON_ERROR_STOP=1 --file=scripts/remote_rls_audit.sql
```

**Preuve réelle (logs du job `145690106862`, exécuté sur le commit `f6299db…`, PR #339) :**
```
env:
  SUPABASE_DB_URL: 
Remote RLS audit skipped: configure the SUPABASE_DB_URL GitHub secret to enable it.
```
Le secret `SUPABASE_DB_URL` est bien vide dans l'environnement CI de ce dépôt — confirmé par la ligne de log elle-même (`SUPABASE_DB_URL: ` suivi de rien), pas supposé.

**Réponse aux 5 questions du mandat :**

1. **Pourquoi `SUPABASE_DB_URL` était vide ?** Parce que ce secret GitHub n'a jamais été configuré dans les paramètres du dépôt. Rien dans le code ne le calcule ou ne le dérive — c'est une variable d'environnement CI à provisionner manuellement, qui ne l'a simplement pas été.
2. **Le workflow distingue-t-il correctement audit statique et audit distant ?** **Oui, dans le code.** Le step « Run static RLS audit » (`test_rls_policy_audit.js` + `audit_rls_policies.js`) et le step « Run remote RLS audit » sont deux steps GitHub Actions séparés, avec des noms de step distincts visibles dans les logs. **Non, au niveau du check-run GitHub.** Les deux steps appartiennent au même unique job, nommé « Static and optional remote RLS audit » — son `conclusion` global (`success`/`failure`) ne distingue pas lequel des deux audits a réellement produit ce résultat.
3. **Un contrôle peut-il donner un résultat vert alors que le contrôle distant n'a pas été exécuté ?** **Oui, démontré.** Le job `145690106862` a pour `conclusion: success` alors que son unique preuve réelle est l'audit statique ; le `psql` distant n'a jamais tourné (`exit 0` avant d'atteindre la ligne `psql`). Rien dans l'API GitHub Checks ne distingue ce cas d'un cas où l'audit distant aurait réellement tourné et réussi — il faut ouvrir le texte du log pour le savoir.
4. **Cette désactivation est-elle volontaire ou une configuration incomplète ?** Le commentaire du `run:` (« Remote RLS audit skipped: configure the SUPABASE_DB_URL GitHub secret to enable it ») indique une fonctionnalité **conçue comme optionnelle** (« optional » apparaît dans le nom même du job), pas un crash. C'est donc une **désactivation par configuration incomplète assumée dès la conception** — le code a toujours prévu ce cas, mais personne n'a ensuite provisionné le secret. Le fait qu'il reste vide à ce jour, 5 jours après le dernier test de ce flux, suggère que ce n'est pas (encore) traité comme une priorité opérationnelle active.
5. **Pourquoi `Supabase Preview` est ignoré ?** Ce n'est **pas** ce workflow — c'est un check distinct, posté par l'**app GitHub « Supabase »** (une intégration tierce, pas un fichier `.github/workflows/*.yml` de ce dépôt). Preuve réelle, lue directement sur le check-run du commit `ff6faa2…` (PR #341) :
   ```json
   {
     "app": "Supabase",
     "conclusion": "skipped",
     "details_url": "https://supabase.com/dashboard/project/vcvrjogdhdakrwmemoxl/settings/integrations",
     "output": "Creating a new preview branch per PR is disabled. You can re-enable it in Project Integrations Settings."
   }
   ```
   Deux faits distincts et cumulatifs :
   - **La fonctionnalité « Preview branch per PR » de l'app GitHub Supabase est désactivée au niveau du projet** — c'est un réglage explicite (« disabled »), pas une erreur de configuration manquante.
   - **`details_url` pointe vers le projet `vcvrjogdhdakrwmemoxl`** — qui **n'est pas** le projet de production réel de DDA (`eqatvsvwohhjvtridyos`, confirmé par `mcp__Supabase__list_projects` : c'est le seul projet listé sous ce compte). L'app GitHub Supabase installée sur ce dépôt est donc liée à un projet Supabase différent, obsolète ou de test, sans rapport avec l'environnement réellement utilisé en production. **Même si « Preview branch per PR » était réactivée, elle testerait le mauvais projet.**

### 5.2 — Statuts PASS/FAIL/SKIPPED/NOT CONFIGURED/NOT VERIFIABLE proposés

| Contrôle | Statut actuel observé | Statut correct selon la taxonomie demandée |
|---|---|---|
| Audit RLS statique (`test_rls_policy_audit.js` + `audit_rls_policies.js`) | `success` | **PASS** — s'exécute réellement et vérifie le contenu Git |
| Audit RLS distant (`psql` + `remote_rls_audit.sql`) | Rapporté comme `success` au niveau du job, aucune trace séparée au niveau check-run | **NOT CONFIGURED** — le secret `SUPABASE_DB_URL` n'existe pas ; le step ne s'exécute jamais réellement |
| Supabase Preview (app GitHub) | `skipped` | **SKIPPED** — c'est déjà correctement étiqueté `skipped` par GitHub, mais pour une raison qui mélange deux causes (désactivé + mauvais projet) jamais explicitées côté dépôt DDA |
| `product-gate` | `success` | **PASS** — aucune dépendance Supabase, résultat fiable tel que rapporté |

**Recommandation concrète (à valider par le fondateur avant implémentation, hors périmètre de cette mission en lecture seule) :** scinder `rls-audit.yml` en deux jobs GitHub Actions distincts — « RLS static audit » et « RLS remote audit » — afin que le second apparaisse comme son propre check-run avec son propre statut, et que ce statut utilise explicitement `NOT CONFIGURED` au lieu de `success` lorsque `SUPABASE_DB_URL` est absent (par exemple, un `::warning::` suivi d'une conclusion de job différenciée, ou un step qui écrit un résumé explicite dans `$GITHUB_STEP_SUMMARY`). **Aucun changement de ce type n'a été appliqué dans cette mission — proposition seulement.**

---

## 6. État de la vérification distante (synthèse)

| Élément | État avant cette mission (REL-005, 1er décembre) | État après cette mission (5 décembre) |
|---|---|---|
| Nombre de migrations appliquées | NON VÉRIFIABLE (13 dans Git, aucun accès) | **CONFIRMÉ : 14/14 appliquées**, via `list_migrations` (historique officiel Supabase) |
| RLS activée sur chaque table `public.*` | NON VÉRIFIABLE | **CONFIRMÉ** (requête `remote_rls_audit.sql` réelle → `REMOTE_RLS_AUDIT_PASS`) |
| Policies présentes sur chaque table | NON VÉRIFIABLE | **CONFIRMÉ**, table par table (§3) |
| Aucun GRANT `anon` direct | NON VÉRIFIABLE | **CONFIRMÉ** (0 ligne) |
| Verrouillage `dda_rate_limit_hit` (0014) | N/A (0014 n'existait pas encore) | **CONFIRMÉ** : `EXECUTE` limité à `postgres`/`service_role` |
| Policy restrictive `storage.objects` (0013) | NON VÉRIFIABLE | **NON VÉRIFIÉ DANS CETTE PASSE** (requête non exécutée — périmètre `public.*` uniquement interrogé) |
| Protection de branche `main` (checks requis) | Non évoqué | **NON VÉRIFIABLE** — `gh api .../branches/main/protection` renvoie `403 Resource not accessible by integration` avec les identifiants actuels |

---

## 7. Contradictions documentaires identifiées

| Document | Affirmation | Contredit par | Nature |
|---|---|---|---|
| `bff/README.md` (non daté dans le fichier, antérieur à la mise en production) | « Non déployé : aucun secret, aucun projet Supabase, aucun domaine ou endpoint distant n'est configuré par ce dépôt. » / « Elles ne sont pas encore appliquées à un projet Supabase distant. » | Observation directe de cette mission : projet `eqatvsvwohhjvtridyos` actif, 14 migrations appliquées, 16 utilisateurs réels, domaine `api.dariusdigitalacademy.com` configuré. | **Obsolète, à corriger** — c'est la contradiction déjà signalée par REL-004 (baseline du 1er décembre), toujours non résolue à ce jour. |
| `docs/PROJECT_STATUS.md` (18 novembre) | « Pré-lancement / pilote Free conditionnel » ; branche de référence `01165ab9…` | SHA réel actuel `4b47902…`, 341 PR fusionnées depuis, utilisateurs réels authentifiés (Google OAuth confirmé en production dans une mission précédente de cette même session) | **Obsolète** — document figé au 18 novembre, jamais mis à jour depuis malgré ~40 PR supplémentaires. |
| `docs/RISK_REGISTER.md` (état daté du 21 novembre, puis notes du 1er décembre) | R-05 « disponibilité réelle de Supabase/BFF et migrations non validée » reste listé « Ouvert » dans la note du 1er décembre | Cette mission confirme directement le contraire pour la partie migrations/RLS : **CONFIRMÉ**, plus seulement « non vérifiable ». | **Partiellement obsolète** — à mettre à jour (fait en §9 ci-dessous, de façon append-only). |
| `docs/DDA_RELIABILITY_BASELINE_2026-12-01.md` | REL-005 : « L'application de 0001 à 0013 et l'état réel des politiques RLS sont NON VÉRIFIABLES » | Résolu par cette mission pour 0001–0014. | **Historique, à compléter** — le document reste correct pour sa date ; cette mission ajoute la suite logique. |

Aucun document historique n'a été supprimé, déplacé ou réécrit. Les corrections sont apportées dans `EXECUTION_LOG.md` (append-only) et `RISK_REGISTER.md` (nouvelle note datée, sans réécrire les entrées passées), conformément à la règle anti-confusion n°7 de `DDA_AGENT_ROUTING.md`.

---

## 8. Risques classés P0/P1/P2

| ID proposé | Niveau | Risque | Preuve |
|---|---|---|---|
| REL-01-A | **P1** | Le check-run GitHub « Static and optional remote RLS audit » rapporte `success` même quand l'audit RLS distant réel n'a jamais tourné (secret absent). Un lecteur de CI qui ne lit pas le texte du log peut croire que l'état distant a été revérifié à chaque commit, alors que ce n'est jamais le cas depuis la création du workflow. | Logs réels du job `145690106862` (§5.1) |
| REL-01-B | **P1** | L'app GitHub « Supabase » est liée à un projet (`vcvrjogdhdakrwmemoxl`) différent du projet de production réel (`eqatvsvwohhjvtridyos`) — même réactivée, la fonctionnalité Preview ne testerait pas l'environnement qui compte. | `details_url` du check-run réel + `list_projects` ne listant qu'`eqatvsvwohhjvtridyos` |
| REL-01-C | **P1 documentaire** | `bff/README.md` affirme encore que le BFF n'est pas déployé et qu'aucun projet Supabase n'est configuré, alors que la production tourne réellement depuis plusieurs semaines. Risque de décision erronée par un futur agent ou collaborateur qui ferait confiance à ce fichier. | §7, observation directe de cette session |
| REL-01-D | **P2** | `dda_touch_updated_at()` reste exécutable par `PUBLIC`/`anon`/`authenticated`, par incohérence avec la politique de verrouillage appliquée aux autres fonctions serveur — sans chemin d'exploitation identifié. | §4, requête réelle |
| REL-01-E | **P2** | La policy restrictive sur `storage.objects` (migration 0013) n'a pas été revérifiée en production dans cette passe (portée de la requête limitée à `public.*`). | §6 |
| REL-01-F | **P2** | La protection de branche de `main` (checks requis, y compris si `rls-audit`/`product-gate`/Supabase Preview sont effectivement bloquants) n'a pas pu être lue (`403` avec les identifiants actuels) — impossible de confirmer si un check `skipped`/`NOT CONFIGURED` peut aujourd'hui laisser fusionner une PR qui aurait dû être bloquée. | §5.2, §13 |

Aucun risque **P0** nouveau n'a été identifié dans ce périmètre : le périmètre critique (RLS, privilèges anon, verrouillage 0014) est confirmé sain en production.

---

## 9. Corrections recommandées (proposition — aucune n'a été appliquée dans cette mission)

1. **(P1, REL-01-A)** Scinder `rls-audit.yml` en deux jobs séparés et faire rapporter explicitement `NOT CONFIGURED` (pas `success`) au job distant lorsque `SUPABASE_DB_URL` est absent — par exemple via `$GITHUB_STEP_SUMMARY` et/ou un badge de statut séparé, ou en configurant réellement le secret si le fondateur souhaite que ce contrôle tourne à chaque push.
2. **(P1, REL-01-B)** Décision du fondateur requise : soit relier l'app GitHub Supabase au projet réel `eqatvsvwohhjvtridyos` et réactiver « Preview branch per PR » en connaissance de cause (coût/impact à évaluer), soit désinstaller/ignorer explicitement ce check pour éviter toute confusion future. **Aucune action technique proposée ici ne doit être exécutée sans autorisation explicite — le mandat interdit d'activer Supabase Preview sans autorisation.**
3. **(P1 documentaire, REL-01-C)** Réécrire `bff/README.md` (section « Statut ») pour refléter l'état réel : BFF déployé sur Vercel (`api.dariusdigitalacademy.com`), projet Supabase `eqatvsvwohhjvtridyos` actif avec 14 migrations appliquées. Proposé comme mission documentaire séparée, non exécutée ici (hors périmètre « ne pas modifier le comportement du BFF », mais `README.md` lui-même peut être corrigé par une mission dédiée).
4. **(P2, REL-01-D)** Ajouter `revoke execute on function public.dda_touch_updated_at() from public;` dans une future migration, par cohérence avec le reste du schéma — non urgent, aucune exploitation identifiée.
5. **(P2, REL-01-E)** Vérifier dans une prochaine mission, avec une requête ciblée sur `storage.objects`/`storage.buckets`, que la policy restrictive de la migration 0013 est bien présente et que le bucket `dda-resources` est bien `public:false`.
6. **(P2, REL-01-F)** Obtenir (ou faire obtenir par le fondateur) un jeton avec la portée `repo` complète pour lire `branches/main/protection`, afin de documenter précisément quels checks sont réellement requis pour fusionner sur `main`.

---

## 10. Tests réellement exécutés et résultats exacts

```
$ ls supabase/migrations/*.sql | wc -l
14

$ node tests/test_rls_policy_audit.js
RLS policy audit contract: PASS

$ node scripts/audit_rls_policies.js
RLS static audit: 21 public table declaration(s) inspected
RLS static audit: PASS

$ node tests/test_p3_migration_inventory.js
RESULT: P3 migration inventory and reconciliation matrix contract passed
```

Requêtes SQL réelles exécutées en lecture seule contre `eqatvsvwohhjvtridyos` (détails et résultats exacts aux §2–4 ci-dessus) :
- Audit RLS distant complet (`remote_rls_audit.sql`, exécuté tel quel) → `REMOTE_RLS_AUDIT_PASS`.
- `list_migrations` → 14 migrations listées, `0001`–`0013` + `20261205121037_0014_rate_limit_function_lockdown`.
- Inventaire des tables `public.*` → 21 tables + 1 vue, correspondance exacte avec les 14 migrations.
- Grants `PUBLIC`/`anon`/`authenticated` sur tables et fonctions → résultats exacts cités §4.
- `pg_proc`/`prosecdef` sur les 4 fonctions serveur → résultats exacts cités §4.

Commande GitHub réelle :
```
$ gh api repos/mbouaricha12/DDA-digital-acad-my-/commits/ff6faa2e.../check-runs \
  --jq '.check_runs[] | select(.name=="Supabase Preview")'
{"app":"Supabase","conclusion":"skipped", ...}

$ gh api repos/mbouaricha12/DDA-digital-acad-my-/actions/jobs/145690106862/logs
(contenu cité exactement au §5.1)

$ gh api repos/mbouaricha12/DDA-digital-acad-my-/branches/main/protection
{"message":"Resource not accessible by integration","status":"403"}
```

---

## 11. Éléments non vérifiables dans cette mission

- Protection de branche de `main` (checks réellement requis pour merge) — `403` avec les identifiants GitHub actuels de cette session.
- Policy RLS sur `storage.objects` pour le bucket `dda-resources` (migration 0013) — requête non exécutée dans cette passe (hors périmètre `public.*` initialement ciblé).
- L'origine exacte de l'horodatage `20261205121037` par rapport aux entrées `0001`–`0013` dans `supabase_migrations.schema_migrations` — l'historique confirme la présence des 14, mais la mécanique exacte par laquelle les 13 premières ont été enregistrées (CLI `supabase db push`, SQL Editor, ou autre) n'a pas été investiguée ; non nécessaire pour conclure qu'elles sont appliquées, mais non expliquée.
- Comportement runtime réel du BFF en cas d'indisponibilité Supabase (non testé dans cette mission, hors périmètre REL-01).

---

## 12. Plan de correction proposé pour la mission suivante

1. Mission documentaire isolée : réécrire `bff/README.md` (section Statut) avec l'état réel confirmé par REL-01, sans toucher au code BFF.
2. Mission CI isolée : proposer un diff de `rls-audit.yml` séparant static/remote en deux check-runs distincts avec statuts explicites — à soumettre en PR, jamais fusionné sans revue.
3. Décision fondateur à solliciter explicitement : que faire de l'app GitHub Supabase liée au mauvais projet (`vcvrjogdhdakrwmemoxl`) — reconfigurer, ou retirer l'intégration.
4. Mission de vérification ciblée sur `storage.objects` pour clore REL-01-E.
5. Obtenir un accès GitHub avec la portée nécessaire pour lire la protection de branche, puis documenter les checks réellement requis.

---

## 13. Limites et actions non effectuées

- Aucune migration appliquée, modifiée ou supprimée dans cette mission.
- Aucune base Supabase distante modifiée — toutes les requêtes exécutées étaient des `SELECT`/`DO` en lecture pure (le bloc `remote_rls_audit.sql` est encapsulé dans `BEGIN`/`COMMIT` mais ne contient aucune instruction d'écriture).
- Aucun secret GitHub lu, modifié ou affiché (la valeur de `SUPABASE_DB_URL` n'a jamais été demandée ni visible — seule son absence, visible dans un log public du dépôt, a été constatée).
- Aucun droit de production modifié, aucune donnée supprimée, aucun comportement BFF modifié, aucune règle de rate limiting modifiée, aucun entitlement Premium modifié, aucun paiement activé.
- Supabase Preview **non activée** — aucune tentative de le faire.
- Aucun merge, aucun déploiement.

---

## 14. Addendum (2026-12-05) — Corrections appliquées après autorisation explicite du fondateur

Ce rapport ci-dessus a été produit en lecture seule, comme prévu par le mandat REL-01. À l'issue de sa remise, le fondateur a explicitement demandé de corriger les anomalies identifiées. Les actions suivantes ont été exécutées dans une mission distincte (branche `fix/rel01-followup-corrections-20261205`, PR dédiée) :

| Finding | Action | Preuve |
|---|---|---|
| REL-01-D (P2) | Migration `0015_touch_updated_at_lockdown.sql` créée **et appliquée en production** (`eqatvsvwohhjvtridyos`). | `EXECUTE` sur `dda_touch_updated_at()` vérifié limité à `postgres`/`service_role` après application ; `UPDATE` de test sur `public.preferences` confirmant l'absence de régression sur les 8 tables dépendantes. |
| REL-01-A (P1) | `.github/workflows/rls-audit.yml` scindé en deux jobs (`rls-audit-static`, `rls-audit-remote` avec `if: secrets.SUPABASE_DB_URL != ''`). | Le job distant s'affichera désormais `skipped` (statut natif GitHub), jamais `success`, quand le secret est absent. |
| REL-01-C (P1 documentaire) | `bff/README.md` et `docs/PROJECT_STATUS.md` réécrits pour refléter l'état réel de production. | Diff de la PR de suivi. |
| REL-01-B, REL-01-F | **Non corrigés** — hors de portée technique de ce dépôt (app GitHub Supabase à reconfigurer côté tableau de bord ; accès insuffisant pour lire la protection de branche). | Documentés comme décisions/actions requises du fondateur. |
| R-06 | **Non traité** — nécessite une investigation DNS/CDN/hosting séparée, non entreprise dans cette passe pour éviter une action non vérifiée sur la configuration de production. | — |

Aucune autre migration, aucun autre changement de configuration de production, aucun merge, aucun déploiement n'a été effectué au-delà de ce qui est listé ci-dessus.
