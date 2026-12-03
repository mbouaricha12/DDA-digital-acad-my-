# DDA — Lot 1 Reliability : triage documentaire et baseline initiale (lecture seule)

**Date :** 3 décembre 2026  
**Base Git examinée :** `main` — `ecdd34539784fe11c57e49c8316ec4a0e158e125`  
**Nature :** première passe de triage, lecture seule; ce document n'est pas un audit source-level exhaustif ni une validation staging/production.  
**Autorisation :** alignement documentaire et préparation du Lot 1; aucun changement de code, environnement, secret, droit, migration distante, paiement, merge ou déploiement.

## 1. Résumé exécutif

La base Git est stable au niveau des workflows observés sur le SHA de référence : PR #335 fusionnée, E2E regression, code coverage, CodeQL Advanced et vérification/déploiement statique GitHub Pages terminés avec succès.

Cela ne prouve pas les parcours authentifiés réels, la disponibilité du BFF, l'état distant de Supabase/RLS, un paiement Chariow réel ni la synchronisation multi-appareils. Plusieurs documents opérationnels ont des dates ou des affirmations contradictoires. La première action Reliability doit donc être une réconciliation des preuves, avant toute correction de code.

## 2. Baseline GitHub au SHA de référence

| Contrôle | Observation | Niveau de preuve |
|---|---|---|
| Branche `main` | SHA `ecdd34539784fe11c57e49c8316ec4a0e158e125` | GitHub, vérifié |
| PR #335 | Fusionnée dans `main` | GitHub, vérifié |
| DDA E2E regression | Workflow terminé avec succès sur le SHA | GitHub Actions, vérifié |
| DDA code coverage | Workflow terminé avec succès sur le SHA | GitHub Actions, vérifié |
| CodeQL Advanced | Workflow terminé avec succès sur le SHA | GitHub Actions, vérifié |
| Verify and deploy static site to GitHub Pages | Workflow terminé avec succès sur le SHA | GitHub Actions, vérifié |
| PR #312 | Ouverte, non fusionnée au contrôle | GitHub, vérifié |
| PR #334 | Ouverte, brouillon au contrôle | GitHub, vérifié |

Les succès CI sont des preuves attachées à ce commit. Ils ne sont pas une preuve de runtime externe ni d'un parcours utilisateur authentifié en production.

## 3. Contradictions documentaires à résoudre

### 3.1 BFF et Supabase

Les sources ne racontent pas le même état :

- `bff/README.md` affirme que le BFF n'est pas déployé, qu'aucun secret/projet Supabase/domaine distant n'est configuré par le dépôt et que les migrations ne sont pas appliquées à un projet distant.
- `docs/RISK_REGISTER.md`, dans son entrée R-03 datée du 21 novembre, affirme que les variables Chariow sont configurées en production, que 11 migrations Supabase sont appliquées et que la chaîne checkout → webhook → entitlement est réelle et testée techniquement.
- Le même registre, dans sa réconciliation REL-005 du 1er décembre, indique que 13 migrations existent dans Git mais que leur application distante et les politiques RLS effectives restent NON VÉRIFIABLES.
- `DDA_P4_CHARIOW_BILLING.md` affirme que le BillingStore est branché côté BFF mais que le paiement réel n'est pas activé.
- `docs/DDA_RELIABILITY_BASELINE_2026-12-01.md` précise que les valeurs de production n'ont pas été lues et qu'aucun paiement réel ni contrôle du tableau de bord marchand n'a été effectué.

**Conclusion : NON RÉCONCILIÉ / NON VÉRIFIABLE.** Ne pas conclure que les secrets sont absents ou présents, que les migrations sont appliquées, ni que Chariow est prêt à vendre. Il faut obtenir une preuve datée, en lecture autorisée, des statuts runtime et distants, sans exposer les valeurs secrètes.

### 3.2 Documents de statut généraux

- `docs/PROJECT_STATUS.md` et `README.md` portent un état général daté du 18 novembre et des SHA antérieurs à la base actuelle.
- `docs/DDA_RELIABILITY_BASELINE_2026-12-01.md` est plus récent, mais sa référence Git historique est antérieure au SHA courant; ses constats doivent être réévalués uniquement pour les zones touchées depuis.
- `DDA_MASTER_CHARTER_2027.md` confirme Premium à 15 000 FCFA/mois, le report de DDA Business et la priorité Reliability. Ces décisions sont conservées.

**Action :** ne pas réécrire les audits historiques. Ajouter une note de réconciliation datée et, après vérification, mettre à jour les registres de statut courants.

### 3.3 PR concurrentes

- PR #335 est fusionnée; son garde-fou Back-office est déjà dans `main`.
- PR #334 est ouverte en brouillon et porte un objectif proche de sécurisation du Back-office. Son diff doit être comparé à #335 avant toute action; ne pas fusionner ni cherry-pick sans revue.
- PR #312 est ouverte et porte consentement/analytics. Son statut de checks et la configuration effective des balises GA4/GTM restent à examiner séparément.

Aucune branche de ces PR n'a été modifiée dans cette passe.

## 4. Cartographie initiale des domaines Reliability

| Domaine | Ce qui est établi | Ce qui reste à prouver |
|---|---|---|
| Git / CI | SHA et quatre workflows verts vérifiés | Aucun déploiement runtime implicite |
| Frontend | SPA dans `dist/`; pages publiques déjà répertoriées | Version exacte servie par le domaine et parcours réels à confirmer |
| Auth / sessions | Code BFF et tests versionnés présents | BFF réellement connecté, compte pilote, récupération e-mail et isolation multi-compte |
| Academy Free | Curriculum et moteur d'apprentissage présents | Parcours de production, persistance réelle et limites locales/serveur |
| Supabase / RLS | Migrations versionnées 0001–0013 et politiques dans Git | Historique distant, politiques effectives et cohérence de schéma |
| Billing / Premium | Adaptateur Chariow et BillingStore dans le dépôt | Configuration runtime, Pulse enregistré, transaction réelle supervisée, remboursement et révocation |
| Analytics | PR #312 ouverte; documents de consentement présents dans la branche | Balises du compte GTM/GA4, événements reçus et preuve de consentement |
| Terminal / Market | Périmètre Foundation documenté et pilote graphique | Intégration dans le produit, données autorisées et état réel des sources |
| DDA Intelligence | Routes et adaptateurs présents dans le dépôt | Fournisseur configuré, coûts, quotas et parcours opérationnel |

## 5. Registre de risques initial issu de cette passe

| ID proposé | Niveau | Risque | Preuve / limite | Action suivante |
|---|---|---|---|---|
| L1-01 | P0 commercial | Déclarer Premium vendable sans cycle réel vérifié | P4 et baseline contredisent certaines assertions R-03 | Réconcilier BFF, Chariow, Supabase et compte marchand en lecture autorisée; aucun paiement sans accord |
| L1-02 | P0 sécurité | Déduire l'état des droits de l'UI ou d'un test isolé | Le modèle documentaire exige l'autorité serveur | Vérifier handlers, entitlements et parcours authentifié ciblé |
| L1-03 | P0 données | Déclarer RLS/migrations conformes à partir des fichiers Git | 13 migrations présentes; état distant NON VÉRIFIABLE | Obtenir preuve distante read-only ou maintenir NON VÉRIFIABLE |
| L1-04 | P1 opérationnel | Agents pilotés par des statuts périmés | README/PROJECT_STATUS datés du 18 novembre | Réconcilier les registres courants sans réécrire l'historique |
| L1-05 | P1 analytics | Mesure externe supposée active | PR #312 ouverte; compte GTM/GA4 non vérifié | Revue PR puis vérification compte par propriétaire |
| L1-06 | P1 coordination | Duplication de correctifs Back-office | #334 ouverte, #335 fusionnée | Comparer les diffs avant décision |

## 6. Prochaine séquence de travail du Lot 1

1. Comparer précisément PR #334 avec le commit #335 et vérifier si la PR contient encore des changements non couverts.
2. Examiner les checks et le diff de PR #312; distinguer code de consentement et configuration du compte Google.
3. Réconcilier les statuts BFF/Supabase/Chariow à partir des preuves autorisées disponibles; ne jamais demander ni afficher de secret.
4. Inspecter les parcours auth/Free et les contrats BFF dans le code courant, avec tests existants et couverture ciblée.
5. Vérifier l'inventaire migrations/RLS dans Git; garder l'état distant NON VÉRIFIABLE sans accès autorisé.
6. Produire un rapport source-level final avec fichier, fonction, test, résultat, date/SHA, risque et action recommandée.

## 7. Critères de sortie du Lot 1

- Chaque assertion est reliée à un fichier, un workflow, un PR, un test ou une preuve runtime.
- Les statuts CODE / CI / PREVIEW / STAGING / PRODUCTION sont séparés.
- Les contradictions sont signalées, pas résolues par supposition.
- Les risques sont classés avec owner, mitigation et critère de clôture.
- Les tâches correctives sont proposées séparément, chacune sur une branche dédiée et après autorisation.
- Aucun merge, déploiement, paiement, migration distante, changement de secret ou de permission.

**Statut :** triage documentaire initial effectué; audit source-level et vérifications runtime autorisées restent à poursuivre.


## 8. Inspection source-level ciblée — code de `main`

Cette lecture statique complète le triage documentaire. Les fichiers ci-dessous ont été relus sur le SHA courant; aucun test n'a été exécuté dans un runtime local pendant cette passe.

### 8.1 Authentification et rate limiting

- `bff/src/app.js` appelle `checkAuthRateLimit` pour neuf routes : Google OAuth start/exchange, register, verify-email, password-reset exchange/verify/request/confirm et login.
- `bff/src/rate-limiter.js` déclare les neuf clés correspondantes dans `RULES`; le défaut historique REL-001 des deux routes password-reset exchange/verify apparaît donc couvert dans le code de `main`.
- Le rate limiter partagé utilise le RPC PostgREST `dda_rate_limit_hit`. Son comportement est explicitement **fail-open** en cas d'erreur de stockage; la fonction `checkAuthRateLimit` autorise également si aucun limiter n'est injecté ou si une clé de règle manque.
- Ce comportement correspond à un arbitrage connu REL-002; ne pas le modifier dans cette mission. La couverture par tests HTTP et le comportement réel du RPC Supabase restent à vérifier.

### 8.2 Wiring BFF / Supabase

- `bff/src/handler.js` construit les adaptateurs Supabase Auth, SessionStore, BillingStore, EntitlementsStore et RateLimiter avec les variables d'environnement du processus.
- Le démarrage appelle `validateRuntimeConfig` et refuse de continuer si la configuration est invalide.
- Le handler construit également une readiness probe basée sur l'auth provider et le store de sessions; le code seul ne prouve pas que le service distant est joignable.
- Les configurations de production ne sont pas inspectées par cette lecture de dépôt.

### 8.3 Chariow / Billing

- `bff/src/handler.js` expose `POST /webhooks/chariow`; il refuse avec 503 si le Pulse secret n'est pas configuré dans le processus.
- `bff/src/chariow.js` vérifie une signature HMAC-SHA256, limite la taille du corps, exige un événement pris en charge, un produit allowlisté, une référence externe et un UUID DDA dans les métadonnées.
- Les événements reconnus dans le code sont `successful.sale`, `abandoned.sale`, `failed.sale`, `license.activated`, `license.expired` et `license.revoked`. Aucun événement explicite de renouvellement récurrent n'est présent dans cette liste.
- `bff/src/billing-store.js` applique les transitions membership et contrôle l'ordre/acceptation des transitions.
- Ces éléments prouvent un câblage et des protections dans le code; ils ne prouvent ni les variables runtime, ni l'URL Pulse configurée dans le compte Chariow, ni un paiement réel.

### 8.4 Données de marché

- `bff/src/market-data.js` possède un registre d'instruments et des adaptateurs Twelve Data / CoinGecko.
- Sans clé fournisseur, le statut retourné est `not_configured`; une erreur fournisseur produit `unavailable`. Le module ne remplace pas une cotation manquante par une valeur inventée.
- La configuration et les droits commerciaux des fournisseurs ne sont pas vérifiés par la présence de cet adaptateur.

### 8.5 Fichiers source et preuves à poursuivre

| Domaine | Fichiers vérifiés | Vérification suivante |
|---|---|---|
| Auth / routes | `bff/src/app.js`, `bff/src/supabase-auth.js` | tests HTTP ciblés, compte pilote autorisé |
| Rate limiting | `bff/src/rate-limiter.js` | test contractuel de toutes les clés + RPC staging |
| Composition runtime | `bff/src/handler.js` | readiness sur endpoint autorisé, sans secret |
| Session | `bff/src/security.js`, `bff/src/session-store.js` | isolation, rotation/révocation, persistance distante |
| Billing | `bff/src/chariow.js`, `bff/src/billing-store.js` | tests staging webhook et confirmation dashboard |
| Marché | `bff/src/market-data.js` | statut runtime et droits de données |

**Résultat de cette inspection :** le code contient les principales fondations d'authentification, de rate limiting, de billing et d'adaptation de données. Le principal blocage Reliability est désormais la preuve d'exécution réelle et la réconciliation des documents/configurations, pas l'absence démontrée de ces modules.

## 9. Prochaine action de la mission

- Exécuter ou faire exécuter les tests ciblés depuis un environnement de développement contrôlé, en rapportant les commandes et sorties exactes.
- Vérifier les checks de PR #312 et comparer le diff #334 à #335.
- Demander au propriétaire une preuve read-only du statut BFF/Supabase/Chariow si les accès connectés ne permettent pas cette vérification.
- Ne pas déclencher de test de paiement réel sans autorisation séparée.
