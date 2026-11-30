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

// --- DDA Free / DDA Premium presentation ---
const freeSection = index.match(/<section class="landing-free"[\s\S]*?<\/section>/)?.[0];
assert.ok(freeSection, 'landing must expose the Free offer anchor');
assert.match(freeSection, /Commencer gratuitement/);
assert.doesNotMatch(freeSection, /DDA Premium/, 'the Premium presentation must no longer be buried inside the Free section');
const premiumSection = index.match(/<section class="landing-premium-offer"[\s\S]*?<\/section>/)?.[0];
assert.ok(premiumSection, 'landing must expose a standalone Premium section');
assert.match(premiumSection, /id="landing-premium"/);
assert.match(premiumSection, /15 000 FCFA \/ mois/);
assert.match(premiumSection, /Découvrir Premium/);
assert.match(premiumSection, /href="academy\.html#membership"/, 'Premium CTA must lead to the existing Membership view');
assert.match(premiumSection, /paiement Premium n’est pas actif/i);
assert.match(premiumSection, /LAB4/);
assert.match(premiumSection, /Capstone/);
assert.match(premiumSection, /Risk Plan Lab/);
assert.match(premiumSection, /Controlled Decision/);
assert.match(premiumSection, /bot de trading[\s\S]*?n’est inclus/i);
assert.match(premiumSection, /indicateurs automatiques ou en temps réel ne sont pas présentés comme intégrés/i);
assert.doesNotMatch(premiumSection, /<button[^>]*>(?:(?!<\/button>).)*(?:Payer|Souscrire|S’abonner|Acheter)/i, 'the landing must not expose a payment action');
assert.doesNotMatch(premiumSection, /chariow/i, 'the landing must never reference the payment provider directly');
const premiumCss = fs.readFileSync(path.join(root, 'dist', 'landing-premium.css'), 'utf8');
assert.match(premiumCss, /@media\(max-width:900px\)/, 'Premium cards must reflow for tablet widths');
assert.match(premiumCss, /@media\(max-width:620px\)/, 'Premium cards and CTA must remain usable on mobile');
// Premium claims must correspond to real features in the existing Academy.
const academy = fs.readFileSync(path.join(root, 'dist', 'academy.html'), 'utf8');
for (const feature of ['Le risque avant l’entrée', 'L’anatomie d’un trade contrôlé', 'Risk Plan Lab', 'Controlled Decision']) {
  assert.ok(academy.includes(feature), `"${feature}" must exist in the current Academy before the landing references it`);
  assert.ok(premiumSection.includes(feature), `Premium landing must describe the existing "${feature}"`);
}
console.log('RESULT: Landing FAQ extract and DDA Free/Premium offer cards contract passed');
