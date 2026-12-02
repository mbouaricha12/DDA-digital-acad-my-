# DDA — suivi de l’audit SEO public

**État observé :** 1er décembre 2026
**Branche examinée :** `fix/seo-public-copy-metadata-20261201`
**`main` après `git fetch origin main` :** `8d9d1727029a14ce28a52b78d084b3f8fc4ccf27`

Le site publié sert encore les anciens titres longs des pages Cookies et Risques. C’est cohérent avec le fait que les corrections de cette branche ne sont ni fusionnées ni déployées. Le `main` distant est resté au SHA indiqué ci-dessus; les vérifications web ci-dessous sont des observations directes du domaine public, non une preuve du SHA de déploiement. Aucune action de production n’a été effectuée.

## Site publié et indexabilité

Les douze URL d’indexation présentes dans le sitemap ont répondu HTTP 200 sans redirection : [accueil](https://dariusdigitalacademy.com/), [Commencer](https://dariusdigitalacademy.com/commencer/), [Launch](https://dariusdigitalacademy.com/launch/), [À propos](https://dariusdigitalacademy.com/about/), [Conditions](https://dariusdigitalacademy.com/terms/), [Confidentialité](https://dariusdigitalacademy.com/privacy/), [Cookies](https://dariusdigitalacademy.com/cookies/), [Mentions légales](https://dariusdigitalacademy.com/imprint/), [Risques](https://dariusdigitalacademy.com/risks/), [Accessibilité](https://dariusdigitalacademy.com/accessibility/), [Contact](https://dariusdigitalacademy.com/contact/) et [FAQ](https://dariusdigitalacademy.com/faq/). Les pages contrôlées ont un canonical absolu auto-référencé, `lang="fr-FR"` et des titres/descriptions distincts. Aucun en-tête `X-Robots-Tag` n’a été observé. Le sitemap public [6] contient ces douze URL et `robots.txt` [7] ne bloque pas les pages publiques ni l’Academy.

`/academy.html` répond HTTP 200, reste accessible au crawl et porte `noindex, nofollow`; elle est absente du sitemap [6] [8]. Il faut donc la décrire comme une page publiquement accessible mais volontairement exclue des résultats, et non comme une page privée au sens d’un contrôle d’accès. Cette distinction est importante : Google ne peut lire une directive `noindex` que si le robot peut accéder à la page [1] [2].

Les cinq pages futures [Live](https://dariusdigitalacademy.com/live/), [Business](https://dariusdigitalacademy.com/business/), [Experts](https://dariusdigitalacademy.com/experts/), [Communauté](https://dariusdigitalacademy.com/community/) et [AI](https://dariusdigitalacademy.com/ai/) restent conservées et accessibles en HTTP 200. Elles portent `noindex, follow` et ne figurent pas dans le sitemap. L’exclusion de l’index et du sitemap est documentée comme intentionnelle dans `main` par le commit `334650033ef78bf1385ee5473b4d1f9d11b9c4a3`; aucune page n’a été supprimée. Retirer une URL du sitemap ne suffit pas, à lui seul, à empêcher son indexation : le maintien du `noindex` accessible au robot est donc le contrôle déterminant [2] [3].

Dans le graphe des liens statiques entre les douze pages indexables, aucune page n’est orpheline. `/launch/` a toutefois un seul lien entrant depuis une autre route — la homepage — et son maillage est donc le plus faible du groupe. Les liens internes et fragments contrôlés n’ont révélé aucune destination cassée. Le CTA Free et le lien `/commencer/` sont visibles depuis l’accueil.

Les huit images `<img>` de la homepage ont un attribut `alt`; les sept images hors hero déclarent `loading="lazy"`. L’image hero WebP pèse 49 560 octets et est chargée en priorité. Deux JPEGs dépassent 200 ko : `landing-hero-globe-africa.jpg` (302 198 octets; 1536 × 1024) et `lab-ai-collaboration.jpg` (281 405 octets; 1408 × 768). Les huit balises `<img>` de la homepage n’ont pas d’attribut HTML `width`/`height`; les styles CSS peuvent réserver l’espace et le test labo a mesuré CLS 0 sur ses deux tailles d’écran, mais aucune donnée terrain ne permet de confirmer le résultat pour les visiteurs réels. La vidéo de présentation source pèse 7 155 568 octets; son élément déclare `preload="none"`, `width="1920"` et `height="1080"`, et le fichier n’apparaît pas dans les 619 199 octets transférés lors du run labo.

L’image OG publiée [10] répond 200 en JPEG, mesure 1200 × 630 px et pèse 126 624 octets. Le favicon PNG effectivement référencé [11] répond 200; `/favicon.ico` retourne 404, mais aucun HTML contrôlé ne le référence.

## Corrections éditoriales et métadonnées préparées

La copie Free reste fidèle au périmètre vérifié : trois fondations M0 sont accessibles en Free et trois leçons M1 complètent le catalogue avec le droit avancé correspondant. Aucun contenu pédagogique, prix, droit d’accès ou permission runtime n’a été modifié. Le texte public de Launch et sa description SEO restent cohérents avec le registre documentaire partagé et la copie HTML statique.

La branche raccourcit le titre de `/cookies/` en « Cookies et stockage local — Darius Digital Academy » (50 caractères) et celui de `/risks/` en « Risques financiers et limites — Darius Digital Academy » (54 caractères). Les balises `<title>`, les H1, les noms JSON-LD et les titres Open Graph/Twitter correspondants sont mis à jour avec la source documentaire partagée. Le contrat limite les titres à 30–60 caractères et contrôle leur unicité ainsi que la correspondance OG/Twitter pour les pages documentaires, sans retirer de couverture.

La microcopie visible « Feedback » devient « Retour » sur la homepage. D’autres anglicismes internes (« authored », « retry », « feedback ») sont remplacés par une formulation française dans les copies publiques concernées. Les fichiers statiques Launch et Accessibilité restent synchronisés avec `dist/public-docs.js`. Un contrat no-JavaScript vérifie le texte rendu dans le HTML brut; le CTA Free de `/commencer/` est préservé [9].

Les corrections et contrats se limitent à neuf fichiers : `dist/index.html`, `dist/commencer/index.html`, `dist/launch/index.html`, `dist/accessibility/index.html`, `dist/cookies/index.html`, `dist/risks/index.html`, `dist/public-docs.js`, `tests/test_public_autonomous_pages.js` et `tests/test_public_seo_metadata_contract.js`. Aucun changement n’a été fait aux droits, au contenu des leçons, aux paiements ou à la configuration de production.

## Performance et données structurées

La mesure Playwright/Chromium est un test de laboratoire ponctuel du site publié, pas une mesure terrain CrUX. Sur mobile, la homepage a mesuré LCP 3,672 s, FCP 3,672 s et CLS 0; `/commencer/` a mesuré LCP 2,008 s, FCP 2,008 s et CLS 0. Sur ordinateur, `/commencer/` a mesuré LCP 1,872 s, FCP 1,872 s et CLS 0. Le LCP de la homepage desktop n’a pas été recueilli. Le run n’a pas mesuré l’INP.

PageSpeed Insights a répondu HTTP 429 pour les essais mobile et ordinateur. Aucune donnée CrUX récente, aucun INP terrain et aucun résultat de terrain au 75e percentile ne peuvent donc être confirmés dans cet audit. Les cibles recommandées pour une bonne expérience sont LCP ≤ 2,5 s, INP ≤ 200 ms et CLS ≤ 0,1 au 75e percentile, sur données réelles segmentées par appareil; la mesure labo sert au diagnostic, pas à remplacer ces données [4] [5].

Les données structurées présentes restent vérifiables et n’ajoutent ni avis, note, certification, prix ou résultat fictif. Le contrat JSON-LD existant passe avec 85 assertions. Aucun nouveau schéma `Course` n’a été ajouté dans ce lot.

## Validation et livraison

Les contrats SEO/métadonnées (15 pages publiques : dix pages documentaires et cinq pages futures), sitemap/robots, JSON-LD (85 assertions), contenu public, pages autonomes sans JavaScript, Launch, structure de landing et `/commencer/` passent. Les contrôles Free/Premium, l’intégration et le runtime M1, les contrôles anti-fuite M1/Premium et la protection des ressources passent également. Le test d’acquisition de la landing passe avec 15 scénarios. Le harnais E2E complet passe avec **141 scénarios, 0 échec**. `node --check` sur les scripts modifiés et `git diff --check` passent.

`package.json` ne définit aucune commande `build`; le dépôt publie les fichiers statiques déjà présents dans `dist/`. Aucun build ne pouvait être lancé sous le nom `npm run build`. La PR SEO distincte [#331](https://github.com/mbouaricha12/DDA-digital-acad-my-/pull/331) est ouverte contre `main` et reste non fusionnée. Le workflow Pages déclenché sur `pull_request` [14] vérifie les fichiers et téléverse un artefact d’aperçu; son job public `deploy` est limité aux événements `push` et `workflow_dispatch` [13]. Le contrôle Vercel signale séparément l’achèvement de l’aperçu de la PR [12]. Aucun déploiement public GitHub Pages ni déploiement de production n’a été effectué. La mission PR #330 reste hors périmètre et la PR #245 n’a pas été modifiée.

## References

[12]: https://github.com/mbouaricha12/DDA-digital-acad-my-/pull/331 "PR SEO distincte numéro 331"
[13]: https://github.com/mbouaricha12/DDA-digital-acad-my-/blob/fix/seo-public-copy-metadata-20261201/.github/workflows/pages.yml "Workflow de vérification et déploiement GitHub Pages"
[14]: https://github.com/mbouaricha12/DDA-digital-acad-my-/actions/runs/46709366414 "Exécution du workflow Pages sur la PR SEO"
[1]: https://developers.google.com/search/docs/crawling-indexing/robots/intro "Google Search Central robots.txt guide"
[2]: https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag "Google Search Central robots meta directives"
[3]: https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview "Google Search Central sitemap overview"
[4]: https://web.dev/articles/vitals "Web Vitals guidance"
[5]: https://developers.google.com/search/docs/appearance/core-web-vitals "Google Search Central Core Web Vitals"
[6]: https://dariusdigitalacademy.com/sitemap.xml "Sitemap public DDA"
[7]: https://dariusdigitalacademy.com/robots.txt "Robots.txt public DDA"
[8]: https://dariusdigitalacademy.com/academy.html "Page Academy publique"
[9]: https://dariusdigitalacademy.com/commencer/ "Page Commencer de DDA"
[10]: https://dariusdigitalacademy.com/images/dda-og-image.jpg "Image Open Graph DDA"
[11]: https://dariusdigitalacademy.com/images/favicon-32.png "Favicon PNG DDA"
