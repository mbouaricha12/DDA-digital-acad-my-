'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..', 'dist');
const html = fs.readFileSync(path.join(root, 'academy.html'), 'utf8');
const strategy = fs.readFileSync(path.join(root, '..', 'DDA_FREE_PREMIUM_ACCESS_STRATEGY.md'), 'utf8');

assert.match(html, /id="membership"/);
assert.match(html, /id="access-model-panel"|class="panel access-model-panel"/);
assert.match(html, /DDA Free/);
assert.match(html, /DDA Premium/);
assert.match(html, /DDA Access/);
assert.match(html, /Aucun paiement actif/);
assert.match(html, /Non disponible aujourd’hui/);
// UX V1 consolidation: display one indicative monthly reference, avoid stale
// prices or payment-provider claims, and preserve server-side entitlement.
assert.match(html, /15 000 FCFA\/mois/);
assert.match(html, /tarif de référence indicatif/i);
assert.match(html, /sous réserve de validation de production/);
assert.match(html, /Les droits Premium ne sont jamais accordés par un changement d.état local/);
assert.doesNotMatch(html, /12 000 FCFA|33 000 FCFA/, 'superseded and unvalidated package prices are absent');
assert.doesNotMatch(html, /Paiement sécurisé via Chariow/, 'public copy does not announce active payment infrastructure');
const approvedPrices = ['15 000 FCFA'];
const allPriceMatches = html.match(/[0-9][0-9\s]*(FCFA|EUR|USD|€|\$)/gi) || [];
for (const match of allPriceMatches) {
  assert.ok(approvedPrices.some(price => match.includes(price)), `unapproved price found in academy.html: "${match}"`);
}
assert.match(strategy, /KEEP \/ MODIFY \/ ADD \/ DEFER/);
assert.match(strategy, /entitlements.*côté serveur|Entitlements serveur/i);
assert.match(strategy, /bourses|tarifs réduits|accès sponsorisés/i);
console.log('Free/Premium/Access contract: PASS');
