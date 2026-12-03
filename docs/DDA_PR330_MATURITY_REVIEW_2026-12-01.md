# DDA — Revue de maturité avant fusion de la PR #330

Date : 2026-12-01  
PR : [#330](https://github.com/mbouaricha12/DDA-digital-acad-my-/pull/330)  
Branche : `feat/public-maturity-copy-recovered`  
SHA contrôlé avant corrections : `da1d466f1b420c5ae83af47328811df1d81e1a35`  
Décision : **ne pas fusionner avant le nouveau commit et le retour au vert du Product Gate**.

## 1. Périmètre et preuve fournie

Le fichier fourni `/home/ubuntu/upload/pasted_content.txt` est présent et possède le SHA-256 `a353a969af4a4337314a76e34d1e337a91c5a78b730c037af57ab76382d64c02` (120 lignes, 4 565 octets). Il s’agit d’un cahier d’audit UX transversal, pas d’un fichier applicatif `App.es` à fusionner. Il demande notamment l’inventaire de la landing, des navigations, du Dashboard, des leçons, de la progression, du Journal, des Ressources, des Marchés/BRVM, de Broker Hub, de Membership, du Profil et du back-office. Le code réellement contrôlé reste celui du SHA de la PR et de son registre de routes.

## 2. Corrections indispensables appliquées dans le worktree

### Prix Premium

La décision la plus récente des documents canoniques (`DDA_MASTER_CHARTER_2027.md`, `DDA_EXECUTION_BACKLOG_2026-12_2027-02.md`, `docs/DECISION_LOG.md`, `docs/EXECUTION_LOG.md`, `docs/RISK_REGISTER.md`) est **15 000 FCFA/mois**. Les surfaces suivantes ont été harmonisées :

- `dist/index.html` ;
- `dist/academy.html` / Membership ;
- `dist/launch/index.html` ;
- `dist/faq/index.html` ;
- `dist/public-docs.js` ;
- contrats de prix UX et Free/Premium.

Le prix reste libellé comme **indicatif / sous réserve de validation finale** là où il s’agit d’une préparation commerciale. Aucun paiement, abonnement, confirmation ou entitlement Premium n’est simulé par ces changements. L’intégration Chariow et les contrôles serveur sont conservés.

### Contrat pédagogique M1

Le contrat runtime est maintenant cohérent avec l’arbitrage produit :

- M1.1 → M1.2 → M1.3 reste séquentiel après M0.3 ;
- les trois leçons utilisent `permission: 'lesson_m01'` ;
- M1 est Free pour un apprenant authentifié ;
- le contenu réel reste exclusivement dans `bff/src/m1-content.js` ;
- `/v1/m1/preview` et `/v1/m1/content/:lessonId` exigent toujours une session serveur via `withUser` ;
- une requête anonyme reçoit 401 et ne reçoit jamais le contenu ;
- une session Free authentifiée reçoit le contenu M1 sans entitlement commerciale ;
- `advanced_modules` demeure dans l’allowlist pour compatibilité historique, mais n’est plus une permission runtime M1.

Les tests anti-fuite ont donc été renforcés dans le sens du contrat réel : anonyme refusé, Free authentifié autorisé, contenu servi exactement depuis le registre BFF, absence de marqueurs authored dans les bundles publics.

## 3. Matrice KEEP / SIMPLIFY / MERGE / RELOCATE / REMOVE / DEFER

| Surface / élément | Décision | Justification et destination canonique |
|---|---|---|
| Landing publique `/` | **KEEP + SIMPLIFY** | Une mission : comprendre DDA, Free, Premium et commencer. CTA principal vers `/commencer/`; ne pas dupliquer le parcours Academy. |
| `/commencer/` et Access | **KEEP** | Entrée authentification/onboarding. Conserve les sorties vers le premier parcours et le mode local honnête. |
| Navigation Academy principale | **SIMPLIFY** | Garder les catégories fonctionnelles et les libellés alignés ; éviter qu’un raccourci crée une seconde source de vérité. |
| Dashboard / Aujourd’hui | **KEEP** | Mission : choisir la prochaine action. Les métriques doivent rester réelles et ne pas compter une simple ouverture de vue. |
| Parcours / Path | **KEEP** | Source de vérité du curriculum et des prérequis ; les cartes doivent renvoyer vers les leçons réelles. |
| Leçons M0–M1 | **KEEP** | Valeur pédagogique complète ; M1 reste séquentiel et serveur-authentifié, sans supprimer M1.3. |
| Progression | **SIMPLIFY** | Garder le récapitulatif et la prochaine action ; éviter de recopier la totalité du Parcours. |
| Journal | **KEEP** | Sortie de preuve et de réflexion depuis Terminal/Practice ; conserver le lien Terminal → Journal. |
| Terminal / Practice | **KEEP** | Surface d’action réelle ; aucune fusion avec Journal, qui conserve la responsabilité de preuve personnelle. |
| Marchés / BRVM | **KEEP + DEFER** | Garder l’état vide et les contrôles de provenance/droits/vérification ; publications non vérifiées restent bloquées. |
| Ressources | **SIMPLIFY** | Catalogue et lecture restent regroupés ; les ressources Premium suivent le contrôle serveur et non localStorage. |
| Broker Hub | **DEFER** | Registre préparatoire conservé ; pas d’affiliation active, pas de lien inventé, pas de recommandation. |
| Membership / Premium | **KEEP + SIMPLIFY** | Une seule source de vérité commerciale : aperçu Premium, 15 000 FCFA indicatifs, demande d’intérêt, aucune souscription fictive. |
| P2 / Premium Track / Lab | **MERGE logique** | Conserver les routes et permissions ; regrouper les sorties et la progression dans le même parcours Premium plutôt que créer de nouvelles pages. |
| Weekly Review | **KEEP** | Valeur de rétention distincte ; verrou Premium honnête et sortie claire. |
| Communauté / Live / Business / Experts / AI futurs | **DEFER** | Ne pas les présenter comme actifs sans parcours et backend opérationnels. Garder les routes si elles sont référencées, avec état honnête. |
| Profil / paramètres | **KEEP** | Identité, préférences et sortie ; ne pas déplacer les contrôles administratifs ici. |
| Back-office | **KEEP + SIMPLIFY** | Conserver utilisateurs, entitlements, ressources, audit et supervision ; accès admin confirmé par le serveur, non par état local. |
| Pages légales / FAQ / launch | **KEEP + MERGE de copy** | Pages distinctes utiles pour SEO/conformité, mais prix, statut et limites doivent provenir d’une formulation cohérente. |

Aucune suppression de route, de Terminal, de Journal, de M1.3, de BRVM ou de fonction back-office n’est introduite dans cette passe.

## 4. Contrôles exécutés

### Tests ciblés après corrections

- Prix Free/Premium : **PASS** ;
- UX landing / orientation : **PASS** ;
- Membership / Access : **PASS** ;
- contrat runtime M1 : **6 checks PASS** ;
- anti-fuite M1 et BFF : **6 checks PASS** ;
- SEO public : **15 pages PASS** ;
- registre des leçons : **12 checks PASS** ;
- cohérence routes/registre : **PASS** ;
- audit launch final : **PASS**.

La suite E2E précédente sur le SHA initial a terminé à **141 passed, 0 failed**. La nouvelle suite complète relancée après les corrections a également terminé à **141 passed, 0 failed**. Le résultat post-correction est donc validé localement.

## 5. Captures réelles

Captures produites localement avec Playwright, sans mock visuel :

- [Landing mobile 390 px](evidence-pr330/landing-mobile-390.png)
- [Landing desktop 1440 px](evidence-pr330/landing-desktop-1440.png)
- [Membership desktop 1440 px](evidence-pr330/membership-desktop-1440.png)

La landing expose rapidement la proposition Free et l’accès vers `/commencer/`. Membership montre Premium comme aperçu, le prix indicatif harmonisé et l’absence de paiement actif.

## 6. Checks GitHub au SHA initial contrôlé

Au dernier contrôle GitHub sur `da1d466f1b420c5ae83af47328811df1d81e1a35` :

- Product Gate : **échec** ;
- E2E GitHub : **succès** ;
- couverture : **succès** ;
- CodeQL et CodeQL Advanced : **succès** ;
- Lesson Registry Check : **succès** ;
- M1.2 Order Execution Check : **succès** ;
- Vercel : **succès** ;
- déploiement GitHub Pages : **skippé / non lancé** selon les conditions du workflow ;
- aucun déploiement de production demandé ou exécuté par cette reprise.

Le log Product Gate indique que son échec venait des anciennes assertions qui attendaient encore la phrase M1 « droit avancé » dans `/launch/` et `public-docs.js`. Ces surfaces ont été harmonisées dans le worktree ; le nouveau SHA devra être poussé puis contrôlé à nouveau.

## 7. Risques et blocages restants

1. La PR ne doit pas être fusionnée tant que le nouveau SHA n’a pas obtenu un Product Gate vert et que les checks requis ne sont pas terminés.
2. La validation réelle de production Chariow, du produit, des clés, des secrets, des webhooks et d’un paiement contrôlé reste hors de cette reprise ; aucun paiement n’a été simulé.
3. Les publications BRVM restent bloquées tant que provenance, droits et vérification ne sont pas validés.
4. La disponibilité Premium commerciale réelle et la validation juridique finale ne sont pas prouvées dans cet environnement.
5. Le prix de référence est désormais unique : **15 000 FCFA/mois**, avec statut indicatif tant que l’ouverture commerciale n’est pas validée.

## Verdict avant nouveau contrôle GitHub

**Correction locale indispensable réalisée ; fusion non autorisée à ce stade.** Le nouveau commit doit encore être poussé et les checks GitHub requis doivent revenir au vert. Aucun déploiement ou merge n’est autorisé dans cette reprise.
