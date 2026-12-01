# REL-002 — Arbitrage fail-open / fail-closed du rate limiter

**Date :** 1 décembre 2026  
**Statut :** proposition technique — décision du fondateur requise  
**Base Git examinée :** `main` — `4c0dbab6a503c5cc0d017f9832e54a48a318ce1d`  
**Périmètre :** BFF authentication rate limiter; analyse source et tests versionnés uniquement.

## 1. Décision à prendre

Lorsque l'appel RPC partagé `dda_rate_limit_hit` échoue (réseau, timeout, erreur HTTP ou erreur Postgres), le BFF doit-il autoriser la requête (`fail-open`) ou la refuser (`fail-closed`) ?

Cette décision concerne une panne du stockage du compteur. Elle ne signifie pas nécessairement que Supabase Auth, les sessions ou l'ensemble de Supabase sont indisponibles.

## 2. État technique confirmé dans le dépôt

- `bff/src/rate-limiter.js` : `PostgrestRateLimiter.allow()` appelle `POST /rest/v1/rpc/dda_rate_limit_hit`.
- Toute exception, réponse non-2xx ou erreur de lecture JSON tombe dans le `catch`, journalise `rate_limit_store_failed`, puis retourne `true` : le comportement est fail-open.
- Les règles couvrent register, verify-email, login, password reset, et les étapes OAuth Google.
- Les compteurs sont séparés par IP et identifiant email lorsque disponible. Le code explique explicitement le risque de blocage de plusieurs apprenants partageant une IP (réseaux mobiles/CGNAT, campus et VPN).
- `bff/src/handler.js` construit le `PostgrestRateLimiter` avec `SUPABASE_URL` et `SUPABASE_SERVICE_ROLE_KEY`, puis le transmet à `createBff`.
- Le commentaire de `bff/api/index.js` indique un modèle Vercel serverless avec réutilisation possible du handler pendant les invocations chaudes; le stockage local par processus ne serait donc pas une protection distribuée fiable.
- `tests/test_rate_limiting_contract.js` impose actuellement le fail-open sur panne réseau et réponse HTTP 500, et vérifie qu'un refus du store donne bien un blocage. Il teste également le comportement lorsque le limiter est absent et lorsqu'une clé de règle est inconnue.

## 3. Options

### Option A — Fail-open global (comportement actuel)

**Avantages**
- Préserve la disponibilité des parcours d'inscription, connexion et récupération quand seul le compteur partagé est indisponible.
- Évite de bloquer massivement des apprenants légitimes, notamment ceux qui partagent une IP publique.
- Ne dépend pas d'un stockage de secours qui n'est pas actuellement démontré dans le dépôt.

**Risques**
- Pendant la panne du compteur, les limites applicatives DDA ne sont plus appliquées.
- Une attaque distribuée ou une automatisation peut profiter de la fenêtre de dégradation, sous réserve des protections propres au fournisseur Auth et des autres couches réseau.

### Option B — Fail-closed global

**Avantages**
- Le BFF n'autorise aucune opération couverte sans compteur partagé opérationnel.
- Réduit le risque d'abus pendant la panne du mécanisme de limitation.

**Risques**
- Une panne limitée au RPC du compteur bloque également les apprenants légitimes sur les parcours d'authentification.
- Peut provoquer un incident de disponibilité plus large que la panne initiale.
- Risque particulièrement sensible pour une audience utilisant des réseaux mobiles et des IP partagées.

### Option C — Politique différenciée par opération avec secours robuste

**Principe**
- Classer les routes selon l'impact de l'abus et le coût du blocage légitime.
- Définir un comportement de dégradation explicite pour chaque classe.
- Fournir une protection de secours réellement distribuée (edge ou store partagé secondaire), avec quotas et observabilité.
- Ne pas assimiler un `Map` en mémoire par instance serverless à un remplacement équivalent du compteur Postgres.

**Avantages**
- Peut équilibrer disponibilité et sécurité par opération.
- Permet une stratégie de reprise contrôlée et testable.

**Risques / prérequis**
- Demande une conception, une infrastructure et des tests supplémentaires.
- Les seuils, les catégories de routes et les réponses de secours doivent être documentés et validés.
- Aucune couche de secours distribuée n'est prouvée dans la base examinée.

## 4. Recommandation technique

**Recommandation provisoire : conserver le fail-open actuel à court terme; ne pas basculer globalement en fail-closed sans solution de secours validée.**

Motifs :
1. Le code confirme un risque réel de blocage de tous les apprenants si le compteur est indisponible.
2. Le produit dessert une audience où le partage d'IP est explicitement pris en compte par la conception actuelle.
3. Le déploiement est serverless; un compteur local par instance ne fournit pas une protection de secours cohérente.
4. Aucun taux d'échec du RPC, aucune durée d'incident, aucune télémétrie d'abus pendant panne et aucune protection edge de remplacement n'ont été fournis dans cette revue.

**Condition avant montée en charge commerciale :** définir et tester une stratégie de secours distribuée, mesurer les erreurs du RPC et vérifier les limites natives du fournisseur Auth et les protections réseau effectivement activées. Envisager ensuite une politique différenciée route par route, plutôt qu'un basculement global.

Cette recommandation n'affirme pas que les limites natives Supabase Auth ou une protection edge sont configurées : leur état n'a pas été vérifié dans cette mission.

## 5. Mesures de validation avant tout changement

- Instrumenter les échecs du store par classe d'erreur (sans email, IP, token, secret ou donnée personnelle dans les logs).
- Mesurer fréquence, durée et taux d'échec du RPC.
- Vérifier les limites Auth côté fournisseur et les protections edge réellement actives.
- Définir les classes de routes et les critères de fail-open/fail-closed.
- Tester panne réseau, timeout, HTTP 5xx, réponse invalide, rétablissement et concurrence.
- Tester l'impact sur des apprenants partageant la même IP.
- Tester la protection sur plusieurs instances serverless.
- Documenter la décision approuvée et les conditions de retour arrière.

## 6. Hors périmètre

- Aucun changement de `bff/src/rate-limiter.js`, `bff/src/app.js` ou des tests.
- Aucun changement de seuil.
- Aucun ajout de Redis, Upstash, edge middleware ou autre service.
- Aucun changement de secret, configuration, migration, politique RLS, paiement, déploiement ou production.
- Aucun arbitrage automatique à la place du fondateur.

## 7. Validation attendue

Le fondateur doit confirmer l'une des orientations suivantes :

- **A — Maintenir fail-open** comme politique provisoire, avec instrumentation et revue avant montée en charge.
- **B — Fail-closed global**, uniquement après acceptation explicite du risque de disponibilité.
- **C — Politique différenciée**, avec conception et preuve d'une protection de secours distribuée avant activation.

**État actuel :** aucune décision n'est encore enregistrée. Le comportement fail-open existant reste inchangé.
