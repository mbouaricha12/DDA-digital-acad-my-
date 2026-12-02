const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const landing = fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8');
const academy = fs.readFileSync(path.join(root, 'dist/academy.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'dist/app.js'), 'utf8');
const polish = fs.readFileSync(path.join(root, 'dist/alpha-polish.css'), 'utf8');
const core = fs.readFileSync(path.join(root, 'dist/dda-core.js'), 'utf8');

// Hero convergence pass (2026-11-20, founder-approved): the Free value
// block's three bullets were changed from naming internal lesson codes to
// three outcome-focused benefits — "Apprendre à ton rythme / Pratiquer en
// conditions réelles / Développer des compétences durables" — per the
// founder's explicit "rangée de bénéfices" request. The "6 leçons" guard
// (never promise locked M1 content as Free) still applies to the new copy.
assert.match(landing, /class="landing-free-proof"/, 'landing exposes a concrete Free value block near the hero CTA');
assert.match(landing, /Apprendre à ton rythme/, 'landing names the founder-approved "learn at your own pace" benefit');
assert.match(landing, /Pratiquer en conditions réelles/, 'landing names the founder-approved "practice in realistic conditions" benefit');
assert.match(landing, /Développer des compétences durables/, 'landing names the founder-approved "build durable skills" benefit');
assert.doesNotMatch(landing, /6 leçons/, 'landing does not promise locked M1 lessons as Free content');
assert.match(landing, /sans carte bancaire/, 'landing removes payment anxiety near the CTA');
assert.match(academy, /id="access-form-title">Commence ton parcours <em>Free<\/em>/, 'access form names the Free journey');
assert.match(academy, /id="access-form-note"/, 'access form explains the local journey');
assert.match(academy, /Sans compte serveur, tes données restent sur cet appareil/, 'local storage is described conditionally, not as the only account mode');
assert.match(academy, /class="access-back-link" href="\.\/index\.html"/, 'the public access screen has a clear route back to the site');
assert.match(academy, /id="access-email-help"/, 'email handling has a dedicated disclosure target');
assert.match(academy, /Je comprends que ma progression est stockée uniquement sur cet appareil/, 'local storage consent is explicit');
assert.match(academy, /id="onboarding-form-note"/, 'onboarding explains why calibration fields are requested');
assert.match(academy, /aria-describedby="onboarding-form-note onboarding-error"/, 'onboarding fields expose accessible context and errors');
assert.match(academy, /id="progress-next-action"/, 'progression exposes a dedicated next-action control');
// UX V1 consolidation: retain only the indicative 15,000 FCFA reference and
// keep the server-confirmed entitlement guard; checkout wiring is untouched.
assert.match(academy, /15 000 FCFA\/mois/, 'membership shows the indicative Premium reference price');
assert.doesNotMatch(academy, /12 000 FCFA/, 'membership removes the superseded public price');
assert.match(academy, /Les droits Premium ne sont jamais accordés par un changement d’état local/, 'membership preserves the real server-confirmed entitlement guard');
assert.match(academy, /href="launch\/"/, 'membership links to commercial preparation');
assert.match(academy, /data-permission="premium_track" data-premium-target="premium-lab"/, 'the resource CTA points to the protected Risk Lab, not a dead-end toast');
assert.match(academy, /Intérêt pour Premium/, 'the local interest preference is not presented as a real waiting list');
assert.match(academy, /ne crée ni compte, ni abonnement, ni liste d’attente et n’envoie aucune notification/, 'the interest preference discloses that it creates no account, subscription, waitlist, or notification');
assert.match(academy, /Enregistrer mon intérêt sur cet appareil/, 'the action label accurately describes a local preference');
assert.match(academy, /ne recevras pas de notification/, 'the confirmation does not claim a future contact');
assert.match(app, /getElementById\('access-form-note'\)/, 'BFF auth mode updates the access note');
assert.match(app, /if \(emailHelp\) emailHelp\.textContent = login/, 'BFF login/signup dynamically explains email transmission');
assert.match(app, /login \? 'Se connecter' : 'Commence ton parcours Free'/, 'login and local signup copy remain distinct');
assert.match(app, /const localPreviewAvailable = !window\.DDABFF\?\.enabled\(\)/, 'a local Premium preview cannot create server entitlement');
assert.match(app, /targetView: target/, 'the gated resource carries its real destination through the preview dialog');
assert.match(app, /Choisis ton niveau pour construire ton parcours/, 'onboarding gives a level-specific validation message');
assert.match(app, /Choisis ton objectif pour construire ton parcours/, 'onboarding gives a goal-specific validation message');
assert.match(app, /Choisis ton rythme pour construire ton parcours/, 'onboarding gives a time-specific validation message');
assert.match(app, /className = 'feedback-next'/, 'question feedback exposes a concrete next action');
assert.match(app, /Relis le raisonnement présenté, puis choisis une autre réponse/, 'incorrect answers invite a meaningful retry');
assert.match(app, /Le quiz de vérification est maintenant accessible/, 'correct exercises explain the quiz transition');
assert.match(app, /Cette validation est conservée localement sur cet appareil/, 'correct quizzes explain local persistence');
assert.match(app, /getElementById\('progress-next-action'\)/, 'progression updates a dedicated next-action control');
assert.match(app, /DDA Premium · démonstration/, 'membership runtime keeps the pedagogical demo status');
assert.match(polish, /\.landing-free-proof\{/, 'Free value block has dedicated styling');
assert.match(polish, /#access \.access-form-note\{/, 'access note has dedicated styling');
assert.match(polish, /#access \.onboarding-form-note\{/, 'onboarding note has dedicated styling');
assert.match(polish, /\.lesson-main \.feedback-next\{/, 'feedback next action has dedicated styling');
assert.match(polish, /#progress \.progress-next-action\{/, 'progression next action has dedicated styling');
assert.match(polish, /#membership \.premium-local-status\{/, 'premium local status has dedicated styling');
assert.match(polish, /body\.access-mode \.mobile-nav/, 'visitor access does not show the learner mobile navigation');
assert.match(polish, /#access \.access-sequence\{display:flex[^}]*color:#d5dfed/, 'the three-step entry guide is spaced and high-contrast on the dark background');
assert.match(polish, /#access \.access-sequence>span b\{color:#f5c96b/, 'the step numbers use a high-contrast accent');
assert.match(polish, /#access \.access-back-link\{[^}]*color:#f5c96b/, 'the public return link has visible, high-contrast styling on the dark access card');
assert.match(polish, /@media\(min-width:860px\)\{body\.dda-auth-shell #access\{min-height:0;align-items:start\}body\.dda-auth-shell #access \.access-shell\{min-height:0;align-items:start\}\}/, 'desktop access content is aligned to the top in the actual auth shell');
assert.match(core, /id: 'lesson', label: 'Comprendre'[\s\S]*id: 'exercise', label: 'Essayer'[\s\S]*id: 'quiz', label: 'Vérifier'[\s\S]*id: 'review', label: 'Continuer'/, 'M0.1 exposes the four pedagogical stages');
assert.match(core, /id: 'exercise', outline: practice\.heading, step: 'exercise'/, 'M0.1 keeps the exercise gate in the exercise stage');
assert.match(core, /id: 'quiz', outline: evaluation\.heading, step: 'quiz', locked: true/, 'M0.1 keeps the quiz locked until the exercise is completed');
console.log('UX-2A-01 access entry contract: PASS');
