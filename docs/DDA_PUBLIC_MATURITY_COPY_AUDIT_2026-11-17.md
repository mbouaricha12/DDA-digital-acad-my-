## Checklist de pré-lancement commercial et technique
### Obligatoire avant ouverture publique
- [x] Le checkout serveur exige une session authentifiée et un jeton CSRF valide.
- [x] Le produit Premium doit être allowlisté côté serveur avant tout appel Chariow.
- [x] Une erreur fournisseur ou réseau est remontée comme échec ; aucune URL de paiement fictive n’est générée.
- [x] Le webhook Chariow vérifie la signature HMAC sur le corps brut.
- [x] Le webhook exige un identifiant de livraison et applique l’idempotence.
- [x] Les transitions de membership sont appliquées côté serveur ; le navigateur ne peut pas attribuer un entitlement.
- [x] Les événements d’expiration et de révocation retirent l’accès Premium.
- [x] Les contenus Premium secrets ne sont pas embarqués dans les bundles publics.
- [ ] Vérification réelle en environnement de production avec clés et produit Chariow validés.
- [ ] Test réel de bout en bout avec un paiement contrôlé et confirmation webhook.
- [ ] Validation finale de l’identité juridique, du prix et des conditions de vente.

### Secondaire : peut rester hors lancement
- DDA AI lorsque son service sécurisé n’est pas disponible.
- Flux de marché temps réel et publications BRVM non vérifiées.
- Communauté, Business, Experts et autres espaces sans parcours opérationnel confirmé.
- Vidéos non publiées ou non validées pour les droits, sous-titres et lecture mobile.

### À développer après lancement
- Synchronisation multi-appareils complète.
- Portefeuille virtuel et assistant IA avancé avec backend, citations et limites de coûts.
- Market Intelligence temps réel après gouvernance des sources et des droits.

## Résultats de validation
Les contrats suivants passent après les corrections :
- `tests/test_billing_checkout_contract.js` : 6/6 contrôles.
- `tests/test_p4_chariow_billing.js` : checkout, mapping et fiabilité webhook validés.
- `tests/test_billing_store.js` : transitions et retry-after-failure validés.
- `tests/test_chariow_monetization_analytics.js` : événements observables validés.
- `tests/test_free_premium_access_contract.js` : PASS.
- `tests/test_premium_content_not_public.js` : 5/5 contrôles anti-fuite.
- `tests/test_brvm_publications_contract.js` : PASS.
- `tests/test_public_seo_metadata_contract.js` : 15 pages PASS.
- `tests/test_accessibility_contract.js` : PASS.
- Scénarios BRVM responsive 360/390 px : PASS après stabilisation des badges de provenance.

## Conclusion opérationnelle
L’intégration serveur de paiement existe et ses contrôles de sécurité sont couverts par des tests déterministes. En revanche, la disponibilité commerciale réelle n’est pas prouvée dans cet environnement : aucune clé de production, validation de produit, transaction réelle ou confirmation webhook de production n’a été exécutée. Le CTA public reste donc une demande d’intérêt tant que cette validation n’est pas autorisée et terminée. Cette décision évite de simuler une vente et ne désactive pas l’intégration Chariow côté serveur.
