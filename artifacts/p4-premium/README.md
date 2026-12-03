# DDA Premium — manifeste des preuves locales

**Date :** 2026-12-03 UTC
**Base vérifiée :** `origin/main` `a6db3df52fd2c09b93067c4f9280471411cd47b6`
**Branche :** `feat/p4-premium-chariow-entitlements-20261201`
**Environnement :** serveur statique local `dist/`, handler BFF `createBff()` local, `MemorySessionStore`, Chromium/Playwright.

> **Portée : simulation locale uniquement.** Ces captures ne prouvent ni transaction Chariow, ni livraison Pulse, ni configuration du compte marchand, ni comportement Supabase distant, ni validation staging ou production. L’authentification fournisseur est simulée; l’état d’entitlement est contrôlé en mémoire. Le scénario Premium confirmé représente uniquement une réponse positive de cette fixture au BFF local. Aucun webhook externe, achat ou secret n’a été utilisé.

## Captures générées par `node tests/test_checkout_return_e2e.js`

- `membership-confirmed-simulation.png` — composant Membership avec statut Premium quand la fixture serveur locale renvoie l’entitlement actif. L’état visuel « confirmé par paiement réel » est le libellé produit sous test; il n’est pas une preuve de paiement réel.
- `checkout-verification-pending-simulation.png` — après le retour navigateur simulé, le statut demeure Free avant le changement de la fixture; l’assertion E2E attend le toast « Vérification de ton paiement en cours… » et l’état Free.
- `checkout-still-processing-simulation.png` — lorsque la fixture ne change jamais, l’interface affiche le message de traitement final et le statut reste Free.
- `paywall-free-simulation.png` — le compte Free simulé voit le paywall et ne reçoit pas le contenu de la leçon Premium.
- `membership-offer-no-checkout.png` — capture mobile de la carte Membership; tarif indicatif de 15 000 FCFA/mois, CTA d’intérêt, aucune action checkout exposée.

Le même test vérifie que le CTA d’intérêt ne déclenche aucun appel à `/v1/billing/checkout`. La configuration checkout absente doit échouer de façon fermée (`503 billing_not_configured`), vérifiée séparément par `tests/test_billing_checkout_contract.js`. La suite Academy complète `node tests/run.js` passe à 141/141; ce résultat ne transforme pas les fixtures locales en tests fournisseur.

## Hors portée et blocages

- Aucun checkout Chariow en mode sandbox n’a été lancé; aucune configuration de staging autorisée n’est fournie dans ce worktree.
- Le plan `DDA_P4_RECURRING_STAGING_TEST_PLAN.md` indique que les événements/identifiants récurrents, la période payée, l’expiration et la sémantique d’annulation/grâce nécessitent encore une confirmation fournisseur et un mapping serveur avant un GO opérationnel.
- Les noms AlphaX RELAY, BC Colour Trend, Boom & Crash Volatility Quality MTF, calendrier économique, Daily News / FreeForexIndic et SMC BOT PRO ne sont pas retrouvés dans le code catalogue ou les fichiers disponibles contrôlés dans cette passe. Le catalogue générique et ses tests de protection ne démontrent donc pas la disponibilité ni les droits de ces six ressources.
- Aucun fichier de ces six ressources n’est présenté comme publié ou licencié; aucune déclaration d’offre active n’est faite.
