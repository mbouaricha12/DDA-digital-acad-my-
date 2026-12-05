# DDA P4 — Plan de test de la facturation mensuelle récurrente en staging

**Statut :** plan préparatoire — aucune transaction, modification d’abonnement ou activation n’est effectuée par ce document.

## 1. But et décision préalable

Valider, dans un environnement de staging isolé, le cycle complet d’un abonnement Premium DDA affiché à **15 000 FCFA par mois** : souscription initiale, renouvellement, échec de paiement, annulation, fin de période, reprise, traitement des webhooks et évolution réelle des droits Premium.

La recette ne peut commencer qu’après confirmation écrite de Chariow (ou documentation officielle du compte) des points suivants :

- le produit choisi est bien facturé automatiquement chaque mois, au montant et dans la devise prévus ;
- les événements Pulses réellement émis pour la souscription initiale, chaque renouvellement réussi, les paiements échoués/réessayés, l’annulation, l’expiration et, le cas échéant, remboursement/chargeback ;
- l’identifiant stable de la souscription ou licence, l’identifiant de vente par échéance, les horodatages, la période payée et le comportement d’une annulation en fin de période ;
- les possibilités de simuler ou d’accélérer les échéances en staging sans attendre un mois réel.

**Blocage connu à lever avant validation opérationnelle :** l’adaptateur DDA actuel accepte `successful.sale`, `failed.sale`, `abandoned.sale`, `license.activated`, `license.expired` et `license.revoked`. Il ne déclare pas de contrat d’événements d’abonnement récurrent dédiés. Il utilise `license.id` ou, à défaut, `sale.id` comme identifiant externe ; un identifiant de vente différent à chaque échéance ne représente donc pas nécessairement une adhésion récurrente unique. Le stockage actuel n’enregistre pas explicitement la prochaine échéance, la période payée, une annulation en fin de période ni un état de grâce. **Ne pas conclure que la récurrence est validée tant que les événements Chariow et leur correspondance serveur ne sont pas confirmés et implémentés.**

## 2. Environnement et garde-fous

- Utiliser un compte/projet Supabase de staging distinct de la production, avec schéma P4 appliqué et politiques RLS vérifiées.
- Utiliser le BFF de staging sous HTTPS, un produit Chariow de test dédié à 15 000 FCFA/mois et une allowlist contenant uniquement son identifiant exact.
- Injecter les secrets Chariow, Pulse et Supabase dans le gestionnaire de secrets du staging, jamais dans le dépôt, le navigateur, les journaux ou ce plan. Ne jamais réutiliser les secrets de production.
- Configurer les Pulses vers l’URL HTTPS du BFF de staging et conserver les payloads de recette expurgés de toute donnée sensible.
- Créer deux comptes QA DDA contrôlés : un compte Free sans adhésion et un compte QA d’essai Premium. Utiliser l’instrument de paiement de test explicitement fourni par Chariow pour le staging. Pas de carte personnelle ni de compte client réel.
- Aucun achat ou test de charge sur la production. Toute transaction réelle en production nécessitera une approbation distincte et explicite.
- Préparer un mécanisme documenté de remise à zéro des utilisateurs, memberships et livraisons de staging ; confirmer qu’il ne peut pas cibler la production.

## 3. Instrumentation et preuves à recueillir

Pour chaque cas, noter : ID de scénario, date UTC, identifiant de compte QA, produit/plan et devise, identifiant de souscription/licence, identifiant de vente, nom exact de l’événement Pulse, `x-pulse-delivery-id`, statut HTTP du webhook, état de la ligne de livraison, état de l’adhésion et entitlements retournés par le BFF. Masquer e-mails, coordonnées, secrets, tokens, en-têtes d’autorisation et données de carte.

Vérifier les événements reçus dans les journaux Chariow et les comparer au payload brut signé reçu par le BFF. Conserver le hash du payload plutôt que son contenu complet lorsque celui-ci contient des données personnelles.

## 4. Matrice de scénarios

| ID | Scénario et déroulement | Résultat attendu / critères |
|---|---|---|
| P0 | **Contrat fournisseur.** Depuis le mode test Chariow, effectuer une transaction initiale et déclencher (ou simuler selon les outils fournis) un renouvellement, une échéance échouée, une annulation et une expiration. | Le nom d’événement, les identifiants, leur stabilité et les dates de période sont documentés. Si Chariow n’émet pas un signal testable pour un état critique, le cas est bloqué ; ne pas fabriquer de payload comme preuve du comportement fournisseur. |
| P1 | **Configuration.** Vérifier les variables d’environnement de staging par présence/absence, URL HTTPS, allowlist, Pulse secret, clés API et accès au schéma. | Configuration valide sans afficher de secrets ; endpoint public uniquement pour le webhook signé ; RLS interdit aux rôles publics d’écrire les adhésions/livraisons. |
| P2 | **Checkout et présentation.** Ouvrir Membership depuis la landing/Academy, démarrer le checkout du produit de staging. Vérifier montant, devise, périodicité, nom du produit et conditions de renouvellement avant paiement. | Le checkout désigne bien le produit explicitement allowlisté, à 15 000 FCFA/mois ; le `dda_user_id` provient du contexte serveur et est transporté dans les métadonnées prévues. Aucun entitlement ne découle du simple retour navigateur ou de l’URL de succès. |
| P3 | **Souscription initiale réussie.** Compléter le paiement de test, attendre le Pulse de succès et interroger le BFF avec le compte QA. | Le Pulse signé est accepté une fois ; une seule adhésion appartient au bon `dda_user_id` ; produit et référence fournisseur correspondent ; Premium n’est accordé qu’après persistance serveur ; le compte Free reste Free. |
| P4 | **Renouvellement réussi — échéance suivante.** Laisser Chariow renouveler ou employer son outil officiel de test/horloge accélérée. Répéter pour au moins deux renouvellements, chacun avec un nouvel ID de livraison. | L’événement de renouvellement documenté prolonge la période payée sans interruption injustifiée, sans double adhésion ni double comptabilisation. Vérifier la stabilité de l’ID de souscription et la mise à jour de la fin de période. Si le seul signal est une nouvelle `successful.sale` avec un nouvel `sale.id`, arrêter et définir une corrélation stable avant de conclure. |
| P5 | **Livraison dupliquée.** Renvoyer exactement le même événement avec le même ID de livraison ; puis livrer deux fois en concurrence. | Le doublon déjà traité est dédupliqué ; une seule transition et une seule activation/renouvellement sont appliquées. Le même ID ne provoque ni double grant ni prolongation artificielle. |
| P6 | **Événements désordonnés et retardés.** Livrer un événement ancien après un événement plus récent, puis rejouer un ancien succès après expiration/révocation. | Un événement dont l’horodatage est périmé ne rétrograde ni ne réactive l’adhésion. Une révocation ne peut pas être annulée par une livraison ancienne. Toute exception est déterminée par une règle métier et une preuve Chariow documentées. |
| P7 | **Paiement de renouvellement échoué / retry.** Provoquer un échec de test, recevoir les tentatives de nouvelle facturation, puis soit payer avec succès soit laisser la période se terminer. | Aucun nouvel entitlement n’est accordé sur le seul événement d’échec. Déterminer et vérifier la règle de grâce : Premium reste accessible seulement jusqu’à la fin de la période déjà payée si telle est la politique ; une fois expiré, l’accès est retiré. Le retour au statut actif n’est autorisé qu’après un signal réussi valide et plus récent. |
| P8 | **Annulation avant échéance.** Annuler depuis le mécanisme officiel Chariow et observer l’état avant la prochaine date de renouvellement, puis après celle-ci. | Le comportement « annulation immédiate » ou « annulation à fin de période » correspond exactement à la politique communiquée à l’utilisateur. Aucun renouvellement inattendu ; accès maintenu jusqu’à la date déjà payée si annulation en fin de période ; accès retiré à l’échéance. Si Chariow ne fournit aucun signal/date de fin, scénario bloqué. |
| P9 | **Expiration et reprise.** Laisser expirer un abonnement, vérifier la perte d’accès, puis effectuer une reprise/paiement reconnu par Chariow. | L’expiration enlève les entitlements et l’accès Premium ; une nouvelle preuve réussie, plus récente et reliée au même compte peut rétablir l’accès. Une ancienne livraison ou une simple redirection ne le peut pas. |
| P10 | **Signature et intégrité.** Rejouer en staging un payload avec signature invalide, corps modifié après signature, ID de livraison absent, événement inconnu et produit hors allowlist. | Signature invalide : rejet sans mutation. Corps brut utilisé pour HMAC. ID requis. Produit inconnu/événement non pris en charge : aucun droit. Les rejets et événements ignorés sont traçables sans secret ni contenu sensible. |
| P11 | **Panne temporaire et reprise.** Simuler une erreur de persistance, constater l’échec, corriger le problème puis renvoyer la même livraison. | La première tentative n’accorde aucun entitlement et est marquée échouée/rejouable ; le rejeu peut réussir exactement une fois ; les répétitions ultérieures sont dédupliquées. Vérifier aussi les livraisons concurrentes. |
| P12 | **Frontières Free/Premium.** Tester chaque route et ressource Premium avec le compte Free, le compte QA actif, puis le compte expiré/révoqué. Modifier localement le plan ou suivre une URL de succès sans Pulse. | Seule l’adhésion active confirmée côté serveur donne les entitlements Premium ; Free, expiré, révoqué et état local falsifié restent refusés. Les écrans d’erreur/état d’abonnement restent compréhensibles. |
| P13 | **Réconciliation.** Comparer les adhésions BFF/Supabase avec les abonnements et transactions test Chariow après chaque transition, puis après reprise d’une livraison manquée. | Aucun abonnement orphelin, compte mal rattaché, double ligne active ou divergence silencieuse. Les écarts disposent d’une procédure de résolution et d’une piste d’audit. |

## 5. Conditions de sortie

La recette est **PASS** uniquement si :

1. Chariow confirme et démontre les événements récurrents utilisés ; le produit et le checkout montrent 15 000 FCFA par mois.
2. L’identifiant stable, les dates de période, la politique d’échec/grâce et la sémantique d’annulation sont établis et représentés dans le stockage et les contrôles d’accès serveur.
3. P3 à P13 sont exécutés en staging sans défaut bloquant ; aucune livraison invalide, répétée ou désordonnée n’accorde des droits incorrects.
4. Les adhésions/entitlements sont cohérents entre le BFF, Supabase et l’interface ; les comptes Free, expirés et révoqués n’ont pas d’accès Premium.
5. Les preuves sont expurgées, les anomalies sont traitées, et un responsable valide le résultat avant une demande séparée d’activation/déploiement en production.

Tout échec d’événement fournisseur, d’expiration, de renouvellement, d’annulation ou de rattachement de compte est **NO-GO**. Ne pas remplacer une preuve réelle du comportement Chariow par des fixtures unitaires : les fixtures servent aux tests d’adaptateur, pas à démontrer la récurrence en staging.

## 6. Fiche de résultat à remplir lors de la recette

- Environnement / version du BFF :
- Produit Chariow de staging / ID / devise / prix / périodicité :
- Date et preuve de confirmation des événements par Chariow :
- Identifiant stable de souscription/licence :
- Règle de grâce et d’annulation validée :
- Scénarios exécutés / résultat / lien vers preuve expurgée :
- Incidents et corrections :
- Décision finale : **PASS / NO-GO**
- Validation des responsables DDA / technique / opérations :
