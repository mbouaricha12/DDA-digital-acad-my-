# DDA Academy BFF

BFF Node.js minimal pour la frontière `app.example.dda.academy` → `api.example.dda.academy/v1`.

## Statut

**Mise à jour 2026-12-05 (REL-01, vérification distante réelle) :** ce BFF est **déployé en production** sur Vercel (`api.dariusdigitalacademy.com`), relié à un projet Supabase réel (`eqatvsvwohhjvtridyos`, 14 migrations confirmées appliquées via l'historique de migrations Supabase lui-même). Les sections ci-dessous décrivaient encore un état « non déployé/non configuré » antérieur au lancement réel — corrigées ici pour refléter l'état observé directement, sans réécrire l'historique du projet. Voir `docs/DDA_RELIABILITY_REL01_SUPABASE_RECONCILIATION_2026-12.md` pour le détail des preuves (migrations, RLS, privilèges).

- **Implémenté :** registration, email verification, login (email/password + Google OAuth), password recovery request/exchange/confirm (PKCE), CSRF cookie, `/me`, profile patch, session listing/revocation/logout-all, export JSON `/v1/account/export`, suppression confirmée `/v1/account`, checkout Premium (Chariow), webhook Pulse, back-office admin (rôles, entitlements, ressources), publications BRVM, communauté, assistant IA, cotations marché.
- **Adaptateur :** Supabase Auth côté serveur et tables `dda_sessions`/business via PostgREST, toutes avec RLS activée et confirmée (REL-01).
- **Pont frontend :** `dist/bff-client.js` couvre l'inscription, la vérification e-mail, la connexion (dont Google OAuth), la récupération de mot de passe, la restauration de session via `/v1/me` et la synchronisation du nom via `PATCH /v1/me` lorsque `window.DDA_BFF_BASE_URL` est renseigné.
- **Sécurité :** cookies `__Host-`, session opaque hashée, rotation de session sur réinitialisation de mot de passe, tokens Supabase chiffrés côté serveur, CSRF double-submit, CORS exact, Origin check, réponse anti-énumération, ownership dérivé de la session, PKCE sur les flux recovery/signup/OAuth.
- **Déployé :** `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` et les autres variables listées plus bas sont configurées en production sur Vercel ; aucune valeur n'est jamais affichée ou committée dans ce dépôt.
- **Schéma :** 15 migrations versionnées dans `supabase/migrations/0001-0015` (source de référence) sont **appliquées** au projet Supabase de production ; `bff/supabase/schema.sql` en reste une copie lisible historique.
- **Points encore ouverts (voir `docs/RISK_REGISTER.md`) :** rate limiter en mémoire par instance (R-07, conditionnel à l'architecture d'exécution réelle), protection « leaked password » Supabase désactivée (nécessite un plan supérieur), protection de branche GitHub non lisible avec les identifiants actuels pour confirmer les checks requis.

## Lancer en environnement configuré

Le serveur refuse de démarrer si l’une des variables suivantes manque :

```text
SUPABASE_URL
SUPABASE_PUBLISHABLE_KEY
SUPABASE_SERVICE_ROLE_KEY
SESSION_ENCRYPTION_KEY   # 32 octets encodés base64url
ALLOWED_ORIGINS          # ex. https://app.example.dda.academy
EMAIL_REDIRECT_TO        # URL de retour inscription, sur une origine allowlistée
PASSWORD_RECOVERY_REDIRECT_TO # URL recovery (type=recovery), optionnelle; dérivée automatiquement
BFF_COOKIE_SECURE=true
PORT=8744
READINESS_CACHE_MS=5000        # durée de cache de /readyz, sans sonde par requête
READINESS_TIMEOUT_MS=1000      # délai maximal de chaque sonde de dépendance
```

Le fichier `bff/supabase/schema.sql` doit être relu et appliqué manuellement dans un projet Supabase validé. La `SERVICE_ROLE_KEY` ne doit jamais être livrée au navigateur, au dépôt ou aux logs.

Le health check `/healthz` est le contrôle de **liveness** : il répond `200` sans créer de cookie lorsque le processus répond. Le contrôle **readiness** séparé `/readyz` sonde les dépendances Auth Supabase et le store de sessions, répond `200` avec `status: "ready"` si les deux sont disponibles, sinon `503` avec `status: "not_ready"`. Les résultats sont mis en cache pendant `READINESS_CACHE_MS`; chaque sonde est bornée par `READINESS_TIMEOUT_MS`. Les détails d'erreur, secrets, URLs, identifiants et messages fournisseur ne sont jamais renvoyés.

Au démarrage, le serveur valide les variables obligatoires, une clé de chiffrement base64url de 32 octets, des origines exactes HTTPS (localhost HTTP uniquement pour le développement) et un redirect e-mail dont l'origine est allowlistée. Les cookies `__Host-` restent toujours `Secure`.

## Intégration frontend progressive

Le prototype reste local par défaut. Pour activer uniquement le pont session/profil sur une surface déployée, définir avant le chargement de `bff-client.js` :

```html
<script>window.DDA_BFF_BASE_URL = 'https://api.example.dda.academy';</script>
```

Le client frontend utilise `credentials: include`, demande le cookie CSRF via `/v1/security/csrf` avant toute mutation et appelle `/v1/me` pour restaurer la session. Le parcours Access expose alors **Créer un compte**, **Se connecter**, le traitement automatique de `token_hash`/`token` de vérification et **Mot de passe oublié ?**. Les réponses d’inscription et de récupération restent génériques afin de ne pas révéler l’existence d’une adresse.

En l’absence d’URL, ou en cas d’absence de session distante, `localStorage` et le parcours P2 restent inchangés. Le navigateur ne reçoit jamais `SUPABASE_SERVICE_ROLE_KEY`. Le serveur BFF doit autoriser exactement l’origine frontend dans `ALLOWED_ORIGINS` et utiliser `BFF_COOKIE_SECURE=true` en production.

## Tests

Depuis la racine :

```bash
node tests/test_bff_implementation.js
node tests/test_bff_frontend_integration.js
node tests/test_bff_readiness.js
```

Le test utilise des adaptateurs mémoire/faux et n’appelle aucun service distant.
