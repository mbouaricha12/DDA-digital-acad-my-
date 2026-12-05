# DDA — PROJECT_STATUS

**Dernière mise à jour :** 5 décembre 2026
**Dépôt :** `mbouaricha12/DDA-digital-acad-my-`
**Domaine public :** `https://dariusdigitalacademy.com` ; BFF : `https://api.dariusdigitalacademy.com`
**Branche de référence :** `origin/main` — `0c838ac318feff24a2371dbfdbd57bb9f73ca4ba` (fusion de la PR #344)
**Branche de travail actuelle :** `docs/rel01-doc2-post-pr344-20261205` (réconciliation documentaire uniquement, non fusionnée)

> Cette version remplace entièrement celle du 18 novembre 2026, devenue obsolète sur l'essentiel de ses constats (le pilote Free conditionnel a été dépassé par une mise en production réelle). L'historique du 18 novembre reste consultable via `git log -p -- docs/PROJECT_STATUS.md` ; rien n'est supprimé, seul le contenu courant de ce fichier est remplacé, conformément à sa nature de snapshot d'état (contrairement à `EXECUTION_LOG.md`/`RISK_REGISTER.md`, qui sont append-only).

## État global

**Production réelle, pas un pilote.** Le frontend public (`dist/`) et le BFF Node (`bff/src/`) tournent tous deux en production sur Vercel. Le projet Supabase de production (`eqatvsvwohhjvtridyos`) est actif : 16 utilisateurs réels (5 email/password, 13 via Google OAuth — avec recoupement, certains comptes ayant les deux identités liées), 71 sessions actives, 0 erreur runtime constatée sur 7 jours (vérifié le 2026-12-05, voir `docs/DDA_RELIABILITY_REL01_SUPABASE_RECONCILIATION_2026-12.md`). Les 15 migrations versionnées (`0001`–`0015`) sont confirmées appliquées à ce projet via son propre historique de migrations, pas par déduction Git — y compris **0015** (`dda_touch_updated_at()` : `EXECUTE` retiré à `PUBLIC`/`anon`/`authenticated`), appliquée directement en production le 2026-12-05 et revérifiée après coup (`EXECUTE` limité à `postgres`/`service_role` ; un `UPDATE` de test sur `public.preferences` confirme l'absence de régression sur les 8 tables qui partagent ce trigger). **PR #343 fusionnée** (REL-01 et ses corrections de suivi sont désormais dans `main`). **PR #344 fusionnée** (réconciliation de ce document avec l'état réel post-PR #343).

**Ce qui n'est toujours pas prouvé :** un paiement Premium réel (`dda_billing_memberships` reste à verifier à 0 ligne de transaction réelle à cette date — aucun test de paiement supervisé n'a encore été exécuté) ; la disponibilité réelle en multi-instance du rate limiter en mémoire (R-07) ; un test terrain iOS/Safari physique (R-09).

## Décisions fondatrices confirmées (voir `docs/DECISION_LOG.md`)

- **F-001 :** DDA Premium à **15 000 FCFA/mois** — confirmé commercialement. L'ouverture publique reste conditionnée à un test de paiement réel supervisé.
- **F-002 :** **DDA Business reporté** — pas de développement ni de commercialisation dédiés actuellement.
- **F-003 :** Priorité technique transversale : **Reliability (fiabilité)**, avant d'accélérer sur de nouvelles fonctionnalités.

## Sécurité identité — travaux récents (session du 2026-12-05)

- Audit complet du système d'identité (lecture seule) : architecture jugée globalement solide (sessions opaques, PKCE, CSRF double-submit, RLS, séparation stricte rôle de contrôle/entitlement).
- Correctif P2 fusionné (PR #340) : révocation de toutes les sessions et rotation de la session du navigateur confirmant après réinitialisation de mot de passe.
- Correctif complémentaire fusionné (PR #341) : cas limite où un échec de déchiffrement du refresh token pouvait laisser les anciennes sessions actives.
- Vérification production Google OAuth/mots de passe : opérationnelle et utilisée réellement (13 identités Google réelles). Seul point ouvert : protection « leaked password » Supabase désactivée (nécessite un plan supérieur).
- REL-01 (PR #342, fusionnée) : réconciliation migrations/RLS avec vérification distante réelle — voir `docs/DDA_RELIABILITY_REL01_SUPABASE_RECONCILIATION_2026-12.md`.
- Corrections de suivi REL-01 (PR #343, fusionnée) : migration 0015 appliquée et vérifiée en production, workflow `rls-audit.yml` scindé en deux check-runs distincts, `bff/README.md` et ce document réécrits sur l'état réel.
- Synchronisation documentaire REL-01-DOC-2 (PR #344, fusionnée) : ce document réaligné sur le SHA réel post-PR #343, statut de REL-01-F précisé (voir ci-dessous).

## Risques ouverts (voir `docs/RISK_REGISTER.md` pour le détail et les niveaux P0/P1/P2)

- **R-02 :** parcours compte/pilote — aucun smoke test supervisé en staging/production avec compte contrôlé exécuté à ce jour.
- **R-03 :** readiness commerciale Premium — architecture de paiement vérifiée réelle, mais aucun paiement réel testé.
- **R-06 :** en-têtes de sécurité HTTP sur les réponses statiques — à revérifier sur l'hébergement actuel (Vercel), l'état décrit datait d'une architecture GitHub Pages antérieure.
- **R-07 :** rate limiter en mémoire par instance — conditionnel au nombre réel d'instances Vercel, non confirmé.
- **R-09 :** aucun test iOS/Safari physique effectué.
- **R-11 :** DDA AI / données de marché restent en état de démonstration, non activées commercialement.
- **REL-01-A — atténué (PR #343) :** `rls-audit.yml` scindé en deux check-runs (`rls-audit-static`/`rls-audit-remote`) ; le job distant affiche désormais `skipped` nativement quand `SUPABASE_DB_URL` est absent, au lieu d'un `success` unique ambigu.
- **REL-01-B — reste ouvert :** l'app GitHub « Supabase Preview » est liée à un projet Supabase différent (`vcvrjogdhdakrwmemoxl`) du projet de production réel (`eqatvsvwohhjvtridyos`) — décision/action du fondateur requise dans un tableau de bord externe, aucune action technique possible depuis ce dépôt.
- **REL-01-C — fermé (PR #343) :** `bff/README.md` et ce document réécrits sur l'état réel de production.
- **REL-01-D — fermé (PR #343) :** migration `0015_touch_updated_at_lockdown.sql` appliquée en production et revérifiée ; `dda_touch_updated_at()` n'est plus exécutable par `PUBLIC`/`anon`/`authenticated`.
- **REL-01-F — partiellement clarifié (2026-12-05) :** la branche `main` est **confirmée protégée** (`protected: true`, via `GET /repos/.../branches/main`). Trois contrôles de statut requis sont visibles : `Full browser regression`, `Analyze`, `product-gate`. Le détail complet de la configuration de protection (`GET /repos/.../branches/main/protection`) reste inaccessible (`403 Resource not accessible by integration`) avec les identifiants disponibles dans ces sessions — notamment le nombre d'approbations requises, l'autorisation de contournement par un admin, ou d'éventuels contrôles requis supplémentaires non listés par l'endpoint partiel. La protection n'est donc ni absente, ni entièrement confirmée dans son détail : elle est confirmée active, avec une liste partielle de contrôles requis.

## Points de contrôle avant toute nouvelle déclaration « livré »

1. Relire `docs/EXECUTION_LOG.md`, `docs/DECISION_LOG.md`, `docs/RISK_REGISTER.md` et le rapport REL-01 avant tout changement touchant Supabase/BFF/identité.
2. Vérifier le SHA réel de `origin/main` et les PR ouvertes avant de démarrer une mission.
3. Une mission = une branche dédiée, un ownership de fichiers explicite ; ne jamais partager un checkout entre missions concurrentes.
4. Aucun merge, déploiement, paiement réel, migration appliquée ou changement de secret/permission sans autorisation explicite du fondateur.
5. Toute déclaration de « livré » exige CI verte, merge par le fondateur, et — pour une affirmation de production — une vérification distante réelle (pas une inférence Git), comme pratiqué dans REL-01.

## Prochaine action proposée

Un test de paiement Premium réel supervisé (R-03) est en cours d'instruction avec le fondateur à cette date ; aucun paiement réel n'a encore abouti et aucune nouvelle preuve de paiement ne doit être déduite de ce document. Traiter ensuite R-02/R-07/R-09/R-06 dans des missions isolées (REL-02 et suivantes), chacune avec son propre périmètre et sa propre validation.
