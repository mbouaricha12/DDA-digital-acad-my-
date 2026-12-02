# DDA Academy BFF

BFF Node.js minimal pour la frontière `app.example.dda.academy` → `api.example.dda.academy/v1`.

## Statut

- **Implémenté :** registration, email verification, login, password recovery request, CSRF cookie, `/me`, profile patch, session listing, logout, logout-all, session revocation, export JSON `/v1/account/export` et suppression confirmée `/v1/account`.
- **Adaptateur :** Supabase Auth côté serveur et table `dda_sessions` via PostgREST.
- **Pont frontend :** `dist/bff-client.js` couvre l’inscription, la vérification e-mail, la connexion, la récupération de mot de passe, la restauration de session via `/v1/me` et la synchronisation du nom via `PATCH /v1/me` lorsque `window.DDA_BFF_BASE_URL` est renseigné.
- **Sécurité :** cookies `__Host-`, session opaque hashée, tokens Supabase chiffrés côté serveur, CSRF double-submit, CORS exact, Origin check, réponse anti-énumération, ownership dérivé de la session.
- **Non déployé :** aucun secret, aucun projet Supabase, aucun domaine ou endpoint distant n’est configuré par ce dépôt.
- **Schéma :** les tables métier (`lesson_progress`, `journal_entries`, `journal_plans`, `preferences`, aucune ne porte de préfixe `dda_`) sont définies dans `supabase/migrations/0001-0007` (source de référence versionnée) ; `bff/supabase/schema.sql` en est la copie lisible. Elles ne sont pas encore appliquées à un projet Supabase distant.
- **À compléter avant production :** profils/entitlements métier Postgres, migration distante, rate limiting distribué, observabilité redacted, tests de restauration et revue DPA/région.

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
