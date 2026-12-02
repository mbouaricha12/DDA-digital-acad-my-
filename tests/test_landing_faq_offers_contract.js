'use strict';

// Contract for the landing's FAQ extract and DDA Free / DDA Premium cards
// (DDA — Plan de construction landing, sections 1 et 2, 30/10/2026).
// Verifies: the FAQ answers are copied verbatim from /faq/ (never a second,
// divergent version of the same answer), the offer cards only describe
// already-confirmed product features, and no payment mechanism is exposed.

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const index = fs.readFileSync(path.join(root, 'dist', 'index.html'), 'utf8');
const faq = fs.readFileSync(path.join(root, 'dist', 'faq', 'index.html'), 'utf8');

const heroFeaturesEnd = index.indexOf('</section>', index.indexOf('class="landing-hero-features"'));
const offerPosition = index.indexOf('id="landing-free"');
const presentationPosition = index.indexOf('id="landing-presentation-video"');
assert.ok(heroFeaturesEnd >= 0 && heroFeaturesEnd < offerPosition && offerPosition < presentationPosition, 'Free/Premium appears immediately after the hero features, before the presentation and long-form sections');
assert.doesNotMatch(index, /<section class="landing-pathways"/, 'Pathways is not a separate, repeated full section');
assert.match(index, /class="landing-pathway-links" id="landing-pathways"/, 'the existing Pathways anchor remains as compact links inside Ecosystem');

// --- FAQ extract ---

const faqSection = index.match(/<section class="landing-faq"[\s\S]*?<\/section>/)?.[0];
assert.ok(faqSection, 'landing must expose a #landing-faq section');
assert.match(faqSection, /id="landing-faq"/, 'FAQ section must be anchorable');

const QUESTIONS = [
  'Qu’est-ce que DDA ?',
  'Que comprend DDA Free ?',
  'DDA Free est-il vraiment gratuit ?',
  'Où est conservée ma progression ?',
  'DDA donne-t-elle des signaux ou des recommandations ?'
].map(q => q.replace(' ', ' ')); // normalize the nbsp used before '?' in French typography

function extractAnswer(html, question) {
  const escaped = question.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = html.match(new RegExp(`<h2>${escaped}</h2><p>([\\s\\S]*?)</p>`));
  return match ? match[1] : null;
}
function extractSummaryAnswer(html, question) {
  const escaped = question.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = html.match(new RegExp(`<summary>${escaped}</summary><p>([\\s\\S]*?)</p>`));
  return match ? match[1] : null;
}

assert.equal((faqSection.match(/<details>/g) || []).length, 5, 'the homepage extract must show exactly the 5 selected questions, not the full 8');

for (const question of QUESTIONS) {
  const fullAnswer = extractAnswer(faq, question);
  assert.ok(fullAnswer, `/faq/ must still contain the question "${question}" this extract relies on`);
  const extractAnswerText = extractSummaryAnswer(faqSection, question);
  assert.ok(extractAnswerText, `landing FAQ extract must contain the question "${question}"`);
  assert.equal(extractAnswerText, fullAnswer, `the landing's answer to "${question}" must be byte-for-byte identical to /faq/ — never a second, divergent copy`);
}

assert.match(faqSection, /href="faq\/"/, 'the extract must link to the full FAQ page for the remaining questions');

// --- Validated detailed Premium section, restored from PR #313 ---

const premiumSection = index.match(/<section class="landing-premium-offer" id="landing-premium"[\s\S]*?<\/section>/)?.[0];
assert.ok(premiumSection, 'landing must expose the validated detailed Premium section');
assert.equal((index.match(/id="landing-premium"/g) || []).length, 1, 'the Premium section anchor is unique');
assert.match(index, /href="landing-premium\.css"/, 'the dedicated Premium styles are loaded');
const premiumCss = fs.readFileSync(path.join(root, 'dist', 'landing-premium.css'), 'utf8');
assert.ok(premiumCss.includes('@media(max-width:900px)') && premiumCss.includes('@media(max-width:620px)'), 'the validated Premium layout has tablet and mobile breakpoints');
assert.match(premiumSection, /15 000 FCFA \/ mois/);
assert.match(premiumSection, /href="academy\.html#membership"[^>]*aria-label="Découvrir les avantages de DDA Premium"/);
assert.match(premiumSection, /Découvrir Premium/);
assert.match(premiumSection, /Risk Plan Lab/);
assert.match(premiumSection, /Controlled Decision/);
assert.match(premiumSection, /indicateurs automatiques ou en temps réel ne sont pas présentés comme intégrés/i);
assert.match(premiumSection, /Aucun bot de trading/i);
assert.match(premiumSection, /LAB4/);
assert.match(premiumSection, /Capstone/);
assert.match(premiumSection, /paiement Premium n’est pas actif/i);
assert.match(premiumSection, /aucun paiement ni déverrouillage automatique/i);
assert.match(premiumSection, /confirmation serveur/i);

// --- DDA Free / DDA Premium cards ---

const plansBlock = index.match(/<div class="landing-plans plan-rail"[\s\S]*?<\/div>\s*<\/section>/)?.[0] || index.match(/<div class="landing-plans plan-rail"[\s\S]*?<\/div>/)?.[0];
assert.ok(plansBlock, 'landing must expose the DDA Free / DDA Premium plan cards');
assert.equal((plansBlock.match(/class="landing-plan-card/g) || []).length, 2, 'exactly two plan cards — Free and Premium, no invented third tier');

assert.match(plansBlock, /aucun paiement(?: ni abonnement)? actif/i, 'the Premium card must explicitly say no real payment or subscription is active');
assert.doesNotMatch(plansBlock, /<button[^>]*>(?:(?!<\/button>).)*(?:Payer|Souscrire|S'abonner|Acheter)/i, 'the plan cards must never expose a payment action');
assert.doesNotMatch(plansBlock, /chariow/i, 'the landing must never reference the payment provider directly');
assert.match(plansBlock, /15 000 FCFA\/mois/, 'the sole monthly Premium reference is 15,000 FCFA');
assert.doesNotMatch(plansBlock, /12 000 FCFA/, 'the old public price is removed');
const premiumCard = plansBlock.match(/<article class="landing-plan-card landing-plan-card-gold">[\s\S]*?<\/article>/)?.[0];
assert.ok(premiumCard, 'the Premium card is present');
assert.equal((premiumCard.match(/<li>/g) || []).length, 3, 'Premium is limited to three essential benefits');
assert.doesNotMatch(premiumCard, /Revue hebdomadaire|bots?/i, 'the concise Premium card does not promise weekly service or bots');

// Detailed titles remain on the detailed Academy page; the landing names only
// the essential, already-built tools and routes.
const academy = fs.readFileSync(path.join(root, 'dist', 'academy.html'), 'utf8');
for (const feature of ['Le risque avant l’entrée', 'L’anatomie d’un trade contrôlé']) {
  assert.ok(academy.includes(feature), `the detailed Academy page must retain "${feature}"`);
  assert.ok(!premiumCard.includes(feature), `the landing card stays concise and relocates "${feature}" to Academy`);
}
for (const feature of ['Risk Plan Lab', 'Controlled Decision']) {
  assert.ok(academy.includes(feature), `the detailed Academy page must retain "${feature}"`);
  assert.ok(premiumCard.includes(feature), `the Premium card must reference the essential feature "${feature}"`);
}
assert.match(academy, /P2 Premium Track/);
assert.match(premiumCard, /Parcours P2 structuré/);

console.log('RESULT: Landing FAQ extract and DDA Free/Premium offer cards contract passed');
