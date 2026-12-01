# DDA — DECISION_LOG

Les entrées distinguent une recommandation opératoire d’une décision commerciale du propriétaire. Les décisions qui touchent prix, droits ou paiements ne sont pas réputées approuvées par un simple test technique.

| ID | Date | Décision / recommandation | Portée et état |
|---|---|---|---|
| D-001 | 2026-11-18 | Employer **DDA Free** et **DDA Premium** comme nomenclature commerciale publique. Garder `advanced_modules` comme entitlement interne; préférer « droit aux modules avancés » en copie publique. | Recommandation de cohérence; ne change aucun gate. Confirmer le mapping commercial définitif avec le propriétaire. |
| D-002 | 2026-11-18 | `/launch/` décrit six leçons au catalogue, dont trois M0 incluses en Free et trois M1 sous droit avancé, hors périmètre Free. | Cohérent avec le texte live vérifié; ne pas requalifier les M1 en Free sans décision explicite. |
| D-003 | 2026-11-18 | Premium demeure un aperçu/démonstration; aucun paiement ni abonnement actif ne doit être annoncé. | Bloquant pour toute ouverture payante jusqu’à validation juridique, produit marchand, staging et cycle webhook/entitlement. |
| D-004 | 2026-11-18 | Ne pas modifier les contenus pédagogiques, le curriculum ou les permissions pendant la passe SEO/audit, sauf correctif technique isolé approuvé. | Respecté : seul le calcul du pourcentage de progression intacte a été changé. |
| D-005 | 2026-11-18 | Une validation locale/preview ne satisfait pas Visible Delivery; toute déclaration de livraison exige CI, merge autorisé, publication, test de domaine officiel et capture. | Règle active pour tous les agents. |
| D-006 | 2026-11-18 | PR #121 est fermée sans merge et ne doit pas être cherry-pickée en bloc; réutiliser seulement des protections vérifiées sur `main`. PR #245 est fusionnée. | État observé GitHub; toute nouvelle analyse doit comparer les branches à `origin/main`. |
| D-007 | 2026-11-18 | Les bundles M1 sont accessibles publiquement; `advanced_modules` n’est pas une autorisation BFF observée pour ces fichiers. | Ne pas déclarer les leçons M1 protégées. Construire le chargement BFF authentifié et supprimer les bundles publics dans une PR séparée avant toute offre avancée; préserver le curriculum et le droit logique. |


## 2026-11-30 — Orientations proposées dans la PR #315 (historique)

Les éléments ci-dessous sont des orientations de pilotage consignées dans une PR documentaire non fusionnée. Leur présence ici ne vaut pas validation commerciale ou autorisation d'exécution. Les statuts « direction » et « principe » décrivent l'intention proposée; prix, quotas, budgets, seuils et fournisseurs restent à confirmer avant toute activation.

- **Architecture :** préserver le dépôt, les composants et l'architecture existants; auditer avant toute refonte ou migration.
- **Modèle économique :** étudier abonnements, affiliation, partenariats, ressources spécialisées, DDA Business et services IA/automatisation; distinguer revenus encaissés, commissions attendues, coûts et bénéfice net.
- **Réinvestissement :** privilégier la fiabilité, les outils, les données, l'automatisation et le produit; formaliser une politique budgétaire après mesure des coûts.
- **DDA Business :** piste à 25 000 FCFA/mois et seuil stratégique indicatif de 500 à 1 000 abonnés; ces éléments sont des propositions historiques non confirmées.
- **Premium :** 15 000 FCFA/mois était alors une valeur de travail; la décision ultérieure du fondateur est consignée ci-dessous.
- **Agent :** évaluer Codex Cloud et comparer une alternative sur une tâche identique; aucune promesse d'exécution illimitée.
- **Paiement :** auditer Chariow et étudier SaSPay; aucune substitution sans preuve technique, commerciale et sandbox.
- **Terminal :** direction multi-marchés à auditer; vérifier sources, droits et statut des données; pas de temps réel non prouvé.
- **n8n / Higgsfield :** n8n pour l'orchestration externe non critique; Higgsfield pour les assets créatifs, sans dépendance runtime.

### Points à confirmer
Prix et renouvellement Premium; quotas Free/Premium/Business; périmètre et calendrier Business; fournisseurs et droits de redistribution; fournisseur de paiement; budgets; fonctionnalités Terminal par offre; conditions des programmes partenaires.


## 2026-12-01 — Décisions confirmées du fondateur

| ID | Décision | Statut et portée |
|---|---|---|
| F-001 | Prix DDA Premium fixé à **15 000 FCFA/mois**. | **CONFIRMÉ — décision commerciale du fondateur.** Utiliser ce prix comme référence dans les documents, maquettes et analyses économiques. L'ouverture publique reste conditionnée à la fiabilité, aux tests de paiement, aux droits serveur et à la validation de release. |
| F-002 | **DDA Business reporté à une phase ultérieure.** | **CONFIRMÉ — décision de séquencement.** Conserver l'offre dans la vision future, mais ne pas lancer, commercialiser ni engager un développement dédié maintenant. Le prix historique de 25 000 FCFA/mois et le seuil de 500–1 000 abonnés restent des propositions non confirmées. |
| F-003 | Première priorité technique : **Reliability (fiabilité)**. | **CONFIRMÉ — priorité P0 transversale.** Commencer par une baseline reproductible et l'audit des parcours critiques, puis traiter les risques prouvés avant d'accélérer les nouvelles fonctionnalités. |

### Propositions qui restent ouvertes
- Quotas exacts Free/Premium et coûts unitaires.
- Périmètre précis des éléments inclus dans Premium et calendrier d'activation publique.
- Prix, seuil de lancement, périmètre et calendrier DDA Business (reportés).
- Choix de fournisseur de paiement après audit Chariow et due diligence SaSPay.
- Budget, fournisseurs de données Terminal, droits de redistribution et fonctionnalités par offre.
- Choix d'un agent longue durée après évaluation comparative.
