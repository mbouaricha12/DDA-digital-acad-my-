# DDA — Checklist de release

## Avant toute PR
- [ ] Branche créée depuis une base à jour.
- [ ] Objectif et périmètre décrits.
- [ ] Documents de référence lus.
- [ ] Risques et dépendances identifiés.
- [ ] Aucun secret ou donnée personnelle ajouté.

## Qualité
- [ ] Tests ciblés exécutés.
- [ ] Tests de régression pertinents exécutés.
- [ ] Lint / typecheck / build exécutés si applicables.
- [ ] Résultats consignés exactement.
- [ ] Diff relu, aucun changement hors périmètre.
- [ ] Accessibilité et mobile vérifiés si UI modifiée.

## Sécurité et données
- [ ] Authentification et autorisation vérifiées.
- [ ] Droits Premium / quotas contrôlés côté serveur si concernés.
- [ ] Validation d'entrée et gestion des erreurs.
- [ ] RLS et migrations vérifiées si base touchée.
- [ ] Secrets absents du code et des logs.
- [ ] Licences et provenance des données vérifiées.

## Paiements / affiliation (si concernés)
- [ ] Webhooks authentifiés et idempotents.
- [ ] Événements dupliqués et hors ordre testés.
- [ ] Remboursements, expiration et révocation testés.
- [ ] Aucun accès Premium sur simple retour navigateur.
- [ ] Commissions et divulgations clairement définies.
- [ ] Sandbox utilisée ; aucun paiement réel non autorisé.

## Livraison
- [ ] Plan de retour arrière documenté.
- [ ] Documentation et Build Register mis à jour.
- [ ] `docs/EXECUTION_LOG.md` mis à jour.
- [ ] PR décrit tests, risques et migrations.
- [ ] Validation du fondateur obtenue avant merge.
- [ ] Validation du fondateur obtenue avant déploiement.
