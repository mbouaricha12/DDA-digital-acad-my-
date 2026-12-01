const fs = require('fs');
const assert = require('assert');

const html = fs.readFileSync('dist/index.html', 'utf8');
const publicJs = fs.readFileSync('dist/public.js', 'utf8');
const css = fs.readFileSync('dist/alpha-polish.css', 'utf8');

assert(html.includes('href="#landing" data-view="landing"'), 'Le logo doit rester un retour interne vers la landing');
assert(html.includes('class="public-menu"'), 'Le menu mobile public doit exister');
assert(html.includes('class="legal-dialog" id="legal-dialog"'), 'La modale légale doit exister dans le shell public');
for (const key of ['terms', 'privacy', 'cookies', 'imprint']) {
  assert(html.includes(`data-legal="${key}"`), `Le document légal ${key} doit être accessible depuis le footer`);
  assert(publicJs.includes(`${key}: {`), `Le contenu légal ${key} doit être défini dans le runtime public`);
}
assert(publicJs.includes("a[href^=\"#landing\"]"), 'Les ancres publiques doivent être interceptées sans navigation externe');
assert(publicJs.includes('scrollIntoView'), 'Les ancres doivent utiliser le défilement fluide');
assert(publicJs.includes("removeAttribute('open')"), 'Le menu mobile doit se fermer après une rubrique');
assert(publicJs.includes('legalDialog.showModal'), 'Les documents légaux doivent s’ouvrir dans une vraie modale');
assert(publicJs.includes('entité n’est pas encore immatriculée'), 'Le statut non immatriculé doit être explicitement signalé');
assert(publicJs.includes('Aucun numéro RCCM ou identifiant fiscal'), 'Aucun identifiant administratif ne doit être inventé');
assert(!/\b(?:Abidjan|Bouaké|Côte d['’]Ivoire)\b/i.test(html), 'La landing ne doit pas revendiquer une ville ou un siège non validé');
assert(html.includes('AFRIQUE FRANCOPHONE') && html.includes('VOCATION INTERNATIONALE'), 'Le positionnement doit rester africain et international');
assert(css.includes('background:#07111f!important'), 'Le menu mobile doit rester opaque');
assert(css.includes('.legal-dialog::backdrop'), 'La modale légale doit avoir un backdrop accessible');
assert(!html.includes('Conditions — bientôt') && !html.includes('Cookies — bientôt'), 'Le footer ne doit plus afficher de mentions légales provisoires');
assert.match(html, /data-view="membership"[^>]*>Découvrir l’abonnement Premium/, 'La landing doit exposer un CTA Premium visible et relié à la vue d’abonnement réelle');
assert.match(publicJs, /const destination = \(view\) => view === 'landing'.*academy\.html#/, 'Le CTA Premium doit ouvrir la vue Academy correspondante, pas un lien mort');

console.log('RESULT: Landing launch, legal surface and mobile navigation contract passed');
