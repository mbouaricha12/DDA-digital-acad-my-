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
// The 15 000 FCFA/month Premium price is indicative pending final commercial
// validation; no checkout or payment is active. Chariow is technically
// integrated, but commercial activation has not been confirmed. Premium
// access must never be granted by local state and requires server-side
// authorization. No price may appear in academy.html other than the two
// existing figures, and the Pack Fondateur figure must always carry its
// "sous réserve" qualifier, never presented as final.
assert.match(html, /accès Premium n.est jamais accordé par un changement d.état local/);
assert.match(html, /15 000 FCFA/, 'the indicative monthly price must be shown pending final validation');
assert.match(html, /33 000 FCFA[\s\S]{0,400}sous réserve de confirmation définitive|sous réserve de confirmation définitive[\s\S]{0,400}33 000 FCFA/, 'the Founder Pack price must always carry its "sous réserve" qualifier, never presented as final');
const approvedPrices = ['15 000 FCFA', '33 000 FCFA'];
const allPriceMatches = html.match(/[0-9][0-9\s]*(FCFA|EUR|USD|€|\$)/gi) || [];
for (const match of allPriceMatches) {
  assert.ok(approvedPrices.some(price => match.includes(price)), `unapproved price found in academy.html: "${match}"`);
}
assert.match(strategy, /KEEP \/ MODIFY \/ ADD \/ DEFER/);
assert.match(strategy, /entitlements.*côté serveur|Entitlements serveur/i);
assert.match(strategy, /bourses|tarifs réduits|accès sponsorisés/i);
console.log('Free/Premium/Access contract: PASS');
