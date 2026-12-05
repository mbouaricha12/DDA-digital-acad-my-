# DDA — PROJECT_STATUS

**Dernière mise à jour :** 5 décembre 2026
**Dépôt :** `mbouaricha12/DDA-digital-acad-my-`
**Domaine public :** `https://dariusdigitalacademy.com` ; BFF : `https://api.dariusdigitalacademy.com`
**Branche de référence :** `origin/main` — `90181938742b860abb95e97c1703466d6795e5e7`
**Branche de travail actuelle :** `fix/rel01-followup-corrections-20261205` (non fusionnée)

> Cette version remplace entièrement celle du 18 novembre 2026, devenue obsolète sur l'essentiel de ses constats (le pilote Free conditionnel a été dépassé par une mise en production réelle). L'historique du 18 novembre reste consultable via `git log -p -- docs/PROJECT_STATUS.md` ; rien n'est supprimé, seul le contenu courant de ce fichier est remplacé, conformément à sa nature de snapshot d'état (contrairement à `EXECUTION_LOG.md`/`RISK_REGISTER.md`, qui sont append-only).

## État global

**Production réelle, pas un pilote.** Le frontend public (`dist/`) et le BFF Node (`bff/src/`) tournent tous deux en production sur Vercel. Le projet Supabase de production (`eqatvsvwohhjvtridyos`) est actif : 16 utilisateurs réels (5 email/password, 13 via Google OAuth — avec recoupement, certains comptes ayant les deux identités liées), 71 sessions actives, 0 erreur runtime constatée sur 7 jours (vérifié le 2026-12-05, voir `docs/DDA_RELIABILITY_REL01_SUPABASE_RECONCILIATION_2026-12.md`). Les 15 migrations versionnées (`0001`–`0015`) sont confirmées appliquées à ce projet via son propre historique de migrations, pas par déduction Git.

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

## Risques ouverts (voir `docs/RISK_REGISTER.md` pour le détail et les niveaux P0/P1/P2)

- **R-02 :** parcours compte/pilote — aucun smoke test supervisé en staging/production avec compte contrôlé exécuté à ce jour.
- **R-03 :** readiness commerciale Premium — architecture de paiement vérifiée réelle, mais aucun paiement réel testé.
- **R-06 :** en-têtes de sécurité HTTP sur les réponses statiques — à revérifier sur l'hébergement actuel (Vercel), l'état décrit datait d'une architecture GitHub Pages antérieure.
- **R-07 :** rate limiter en mémoire par instance — conditionnel au nombre réel d'instances Vercel, non confirmé.
- **R-09 :** aucun test iOS/Safari physique effectué.
- **R-11 :** DDA AI / données de marché restent en état de démonstration, non activées commercialement.
- **REL-01-A/B :** le check CI « RLS audit » peut être vert sans que l'audit distant ait tourné (secret absent) ; l'app GitHub « Supabase Preview » est liée à un projet Supabase différent du projet de production réel — décision du fondateur requise, aucune action technique prise sans autorisation.
- **REL-01-D :** `dda_touch_updated_at()` restait exécutable par `PUBLIC`/`anon`/`authenticated` — migration 0015 proposée pour fermer cet écart de cohérence (aucune exploitation identifiée).

## Points de contrôle avant toute nouvelle déclaration « livré »

1. Relire `docs/EXECUTION_LOG.md`, `docs/DECISION_LOG.md`, `docs/RISK_REGISTER.md` et le rapport REL-01 avant tout changement touchant Supabase/BFF/identité.
2. Vérifier le SHA réel de `origin/main` et les PR ouvertes avant de démarrer une mission.
3. Une mission = une branche dédiée, un ownership de fichiers explicite ; ne jamais partager un checkout entre missions concurrentes.
4. Aucun merge, déploiement, paiement réel, migration appliquée ou changement de secret/permission sans autorisation explicite du fondateur.
5. Toute déclaration de « livré » exige CI verte, merge par le fondateur, et — pour une affirmation de production — une vérification distante réelle (pas une inférence Git), comme pratiqué dans REL-01.

## Prochaine action proposée

Exécuter un smoke test supervisé de paiement réel (R-03) avec un compte contrôlé par le fondateur, puis traiter R-02/R-07/R-09 dans des missions isolées, une fois les corrections REL-01 (cette branche) validées et fusionnées.
