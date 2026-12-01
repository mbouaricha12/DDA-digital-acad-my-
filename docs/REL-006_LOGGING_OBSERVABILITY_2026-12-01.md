# REL-006.1 — Vérification de la journalisation du rate limiter

**Date :** 1 décembre 2026  
**Branche de référence :** `main`  
**Nature :** inspection du code versionné uniquement; aucun accès runtime ni environnement externe.  
**Décision REL-002 applicable :** Option A confirmée par le fondateur — conserver provisoirement le fail-open.

## 1. Question de vérification

L'événement `rate_limit_store_failed` est-il réellement collecté, consultable et exploitable pour détecter une panne du compteur partagé?

## 2. Preuves dans le code

### Émission

Dans `bff/src/rate-limiter.js`, le bloc `catch` appelle :

```js
this.logger('rate_limit_store_failed', { bucketKey, error: error.message });
return true;
```

Le retour `true` conserve le comportement fail-open décidé. Le champ `bucketKey` est construit dans `checkAuthRateLimit()` avec les identifiants de route et les valeurs IP ou email lorsque disponibles.

### Destination actuelle du logger

Dans `bff/src/handler.js`, le logger injecté dans le rate limiter est :

```js
const logger = (event, fields) => console.info(JSON.stringify({ event, ...fields }));
```

**Conclusion vérifiable :** le code sérialise l'événement en JSON et l'écrit sur stdout via `console.info`. Il ne montre pas, à lui seul, une intégration directe vers un collecteur externe, une base de logs ou un service d'alerting.

### Ce qui n'est pas démontré

La revue du dépôt n'a pas trouvé de configuration ou de code identifiable pour Sentry, Axiom, Datadog, OpenTelemetry ou un log drain dédié. Cela ne prouve pas qu'aucune collecte plateforme n'existe : les paramètres du compte Vercel, les destinations de logs, les durées de rétention et les alertes n'ont pas été consultés.

**Statut collecte/consultation/rétention/alerting : NON VÉRIFIÉ côté plateforme.** Ne pas déclarer les logs surveillés avant une vérification autorisée du projet d'hébergement.

## 3. Finding de confidentialité — données personnelles dans le log

Le champ `bucketKey` peut contenir une IP brute ou une adresse email, car les clés sont formées comme `<route>:ip:<ip>` ou `<route>:email:<email>`. L'événement transmet actuellement cette valeur au logger.

Le champ `error.message` est également transmis sans classification préalable. Sa teneur dépend de l'erreur capturée; elle n'est pas bornée ni normalisée dans ce bloc.

**Risque :** les logs peuvent contenir des identifiants personnels ou des détails d'erreur qui ne sont pas nécessaires pour diagnostiquer une indisponibilité du compteur.

**Recommandation :** dans une PR applicative distincte, remplacer ces champs par des données minimales et non identifiantes :
- `event` stable : `rate_limit_store_failed`;
- `route` issue d'une liste autorisée;
- `failure_class` bornée (network, timeout, http_5xx, invalid_response, unknown);
- durée de l'appel si mesurée;
- aucun IP, email, bucketKey, token, corps de requête, URL sensible ou message d'erreur brut.

Ne pas ajouter de hachage simple d'email/IP comme pseudo-anonymisation sans analyse dédiée : ces valeurs peuvent rester ré-identifiables.

## 4. Décision et politique conservées

- Option A reste en vigueur : le store en panne n'interrompt pas globalement l'authentification.
- Un refus explicite du quota par le store continue de bloquer la requête.
- Aucun changement de comportement, de seuil ou de route n'est réalisé dans cette mission documentaire.
- Le risque de dégradation anti-abus pendant la panne reste ouvert.

## 5. Suite proposée

### REL-006.2 — Durcissement des champs de log
Préparer un changement applicatif isolé qui retire les identifiants personnels et classe les erreurs, avec tests vérifiant l'absence d'IP/email/message brut dans les événements.

### REL-006.3 — Tests déterministes hors production
Tester réseau indisponible, timeout, HTTP 5xx, JSON invalide, refus explicite, rétablissement et concurrence. Vérifier simultanément le maintien du fail-open et le blocage sur dépassement explicite.

### REL-006.4 — Vérification plateforme en lecture seule
Avec accès autorisé au projet d'hébergement, vérifier l'existence et l'accessibilité des runtime logs, la rétention effective, les filtres et les possibilités d'alerte. Aucun changement de paramètres n'est inclus.

## 6. Garde-fous

Cette mission est une revue documentaire du code Git :
- aucun test de charge ou appel de diagnostic à la production;
- aucun déploiement, changement de secret, variable, configuration, fournisseur ou infrastructure;
- aucune modification du comportement fail-open;
- aucune consultation de données personnelles de logs réels;
- toute correction applicative future passe par une PR distincte, tests et revue avant toute livraison.

**Conclusion REL-006.1 :** émission JSON vers stdout confirmée dans le code; collecte et surveillance côté plateforme non prouvées; présence d'IP/email dans le champ `bucketKey` confirmée comme risque à corriger avant d'élargir la collecte.
