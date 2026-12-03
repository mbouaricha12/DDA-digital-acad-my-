'use strict';
/*
 * Revenue & Activation (2026-11) — local browser simulation for the Chariow
 * checkout return. The tested frontend and createBff handler are real code;
 * the auth provider and entitlement store are fixtures. This does not call
 * Chariow, Supabase, a staging BFF, or any production service.
 * Phase 1's architecture read found two real gaps, fixed alongside this test:
 *
 *   1. CHARIOW_CHECKOUT_REDIRECT_URL was never configured in production, so
 *      a real payer had no way back to DDA after paying — they'd be left on
 *      Chariow's own page. Now set to
 *      https://dariusdigitalacademy.com/academy.html?checkout=return#membership
 *      (see the historical risk entry; this test does not inspect remote env).
 *   2. Even once back, dist/app.js's renderState() drove #membership-status
 *      (and the sidebar/profile plan badges) from the local, learner-
 *      editable demo flag (prototypeState.membership.plan), never from
 *      serverPremiumConfirmed — the SAME authority canUnlock('premium_track')
 *      already uses for real content gating. A real paying customer would
 *      see "DDA Free" even though their lessons correctly unlocked.
 *
 * This test boots the real BFF request handler (bff/src/app.js's createBff)
 * and the real dist/ build behind local HTTP(S) listeners, then drives them
 * through Chromium. The auth provider is a test double, and the entitlement
 * store is a mutable in-memory fixture; the actual webhook handler, Chariow,
 * Supabase and provider delivery are not exercised here.
 *
 * Simulation: `entitlements.getForUser()` is a mutable in-memory stand-in
 * whose membership flips between Free and Premium to model webhook timing.
 * It checks that browser return alone never grants access and that the UI
 * follows only the server response. Passing this simulation is not evidence
 * of a payment, a valid Chariow delivery, or a staging/production entitlement.
 *
 * Run with: node tests/test_checkout_return_e2e.js
 */
const assert = require('node:assert/strict');
const http = require('node:http');
const https = require('node:https');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const crypto = require('node:crypto');
const { execSync } = require('node:child_process');

try {
  require.resolve('playwright');
} catch {
  module.paths.push(execSync('npm root -g').toString().trim());
}
const { chromium } = require('playwright');

const { createBff } = require('../bff/src/app');
const { MemorySessionStore } = require('../bff/src/session-store');

const DIST = path.join(__dirname, '..', 'dist');
const SITE_PORT = 8767;
const SITE_BASE = `http://127.0.0.1:${SITE_PORT}`;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webmanifest': 'application/manifest+json' };

function startSiteServer() {
  const server = http.createServer((req, res) => {
    let filePath = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
    if (filePath === '/') filePath = '/index.html';
    const full = path.join(DIST, filePath);
    fs.readFile(full, (err, data) => {
      if (err) { res.writeHead(404); res.end('not found'); return; }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(full)] || 'application/octet-stream' });
      res.end(data);
    });
  });
  return new Promise(resolve => server.listen(SITE_PORT, '127.0.0.1', () => resolve(server)));
}

function makeAuth() {
  return {
    async login({ email }) { return { user: { id: 'u-checkout-return' }, access_token: 'a', refresh_token: 'r' }; },
    async getUser(userId) { return { user_id: userId, email: 'payer@example.com', email_verified: true, display_name: 'Payer', status: 'active', entitlements: [] }; }
  };
}

// Mutable membership stand-in for the Chariow Pulse webhook's eventual
// effect (bff/src/billing-store.js's real applyChariowTransition() writes
// exactly this shape into dda_billing_memberships in production).
function makeEntitlements() {
  let membership = null; // null/free until the simulated webhook lands
  return {
    setFree() { membership = null; },
    setPremium() { membership = { plan: 'premium', status: 'active', ends_at: null, revoked_at: null }; },
    async getForUser() {
      return { membership, entitlements: membership ? ['premium_track'] : [] };
    }
  };
}

// academy.html's CSP is `connect-src 'self' https:` — a plain http:// BFF on
// a different port would be silently blocked by the browser itself (CSP, not
// CORS), exactly as it would for any real cross-origin fetch. The real
// production BFF is HTTPS (api.dariusdigitalacademy.com), so this test must
// be too, same as tests/test_oauth_google_e2e.js and
// tests/test_password_recovery_pkce_e2e.js.
function makeSelfSignedCert() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dda-checkout-return-e2e-cert-'));
  const keyPath = path.join(dir, 'key.pem');
  const certPath = path.join(dir, 'cert.pem');
  execSync(`openssl req -x509 -newkey rsa:2048 -keyout "${keyPath}" -out "${certPath}" -days 2 -nodes -subj "/CN=127.0.0.1" -addext "subjectAltName=IP:127.0.0.1"`, { stdio: 'ignore' });
  return { key: fs.readFileSync(keyPath), cert: fs.readFileSync(certPath) };
}

function startBffServer(entitlements) {
  const sessions = new MemorySessionStore();
  const handler = createBff({
    auth: makeAuth(), sessions, entitlements,
    config: {
      allowedOrigins: [SITE_BASE], secureCookies: true, sessionIdleMs: 60 * 60 * 1000, sessionAbsoluteMs: 24 * 60 * 60 * 1000,
      sessionEncryptionKey: crypto.randomBytes(32).toString('base64url'),
      emailRedirectTo: `${SITE_BASE}/academy.html#access`,
      passwordRecoveryRedirectTo: `${SITE_BASE}/academy.html?type=recovery#access`
    },
    clock: () => new Date()
  });
  const { key, cert } = makeSelfSignedCert();
  const server = https.createServer({ key, cert }, handler);
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server)));
}

async function loginAndOpenMembership(context, bffBase) {
  await context.addInitScript(base => { window.DDA_BFF_BASE_URL = base; }, bffBase);
  const page = await context.newPage();
  // Real sign-in first (the checkout return handler only acts once a BFF
  // session exists — refreshServerPremiumEntitlement() is a no-op without one).
  await page.goto(`${SITE_BASE}/academy.html#access`);
  await page.evaluate(async base => {
    await fetch(`${base}/v1/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ email: 'payer@example.com', password: 'whatever-long-enough' }) });
  }, bffBase);
  await page.evaluate(() => {
    const lessonIds = ['M0.1', 'M0.2', 'M0.3', 'M1.1', 'M1.2', 'M1.3', 'MBRVM.1', 'P2.1', 'P2.2', 'LAB1', 'LAB2', 'LAB3', 'LAB4', 'LABCAP'];
    const lessons = Object.fromEntries(lessonIds.map(id => [id, { lessonViewed: false, exerciseComplete: false, quizComplete: false }]));
    lessons['P2.1'] = { lessonViewed: true, exerciseComplete: true, quizComplete: true };
    localStorage.setItem('dda-prototype-state-v4', JSON.stringify({
      schemaVersion: 4,
      user: { id: 'u-checkout-return', name: 'Payer', email: 'payer@example.com', mode: 'bff' },
      membership: { plan: 'free', status: 'active' },
      onboarding: { level: 'Débutant', goal: 'Comprendre les marchés', time: '10 minutes par jour', complete: true },
      lessons, journal: { entries: [], plan: {} }, preferences: {}, terminal: {}, events: [], acquisition: {}, updatedAt: null
    }));
  });
  // The browser-visible hop returns on the configured Chariow return URL.
  await page.goto(`${SITE_BASE}/academy.html?checkout=return#membership`);
  await page.waitForSelector('#membership.view.active', { timeout: 15000 });
  await page.waitForFunction(() => {
    const panel = document.getElementById('premium-panel');
    return panel && getComputedStyle(panel).visibility !== 'hidden' && panel.getBoundingClientRect().height > 0;
  }, null, { timeout: 15000 });
  return page;
}

let passed = 0;
const failures = [];
const EVIDENCE_DIR = path.join(__dirname, '..', 'artifacts', 'p4-premium');
fs.mkdirSync(EVIDENCE_DIR, { recursive: true });
async function test(name, fn) {
  try { await fn(); passed++; console.log(`  ok — ${name}`); }
  catch (error) { failures.push({ name, error }); console.log(`  FAIL — ${name}`); console.log(`    ${error.message}`); }
}

(async () => {
  const site = await startSiteServer();
  const browser = await chromium.launch();

  try {
    await test('A. simulated server entitlement exists before return: Premium status follows the server response', async () => {
      const entitlements = makeEntitlements();
      entitlements.setPremium();
      const bff = await startBffServer(entitlements);
      const bffBase = `https://127.0.0.1:${bff.address().port}`;
      try {
        const context = await browser.newContext({ ignoreHTTPSErrors: true });
        const page = await loginAndOpenMembership(context, bffBase);
        await page.waitForFunction(() => document.getElementById('membership-status')?.textContent === 'DDA Premium', null, { timeout: 15000 });
        const note = await page.textContent('#membership-status-note');
        assert.match(note, /confirmé par paiement réel/, `expected the server-confirmed status wording, got: "${note}"`);
        assert.equal(await page.isHidden('#revert-free'), true, '"revert to free" must not be offered for a server-confirmed subscription');
        await page.waitForFunction(() => {
          const toast = document.getElementById('toast');
          return !toast || toast.hidden;
        }, null, { timeout: 10000 });
        await page.locator('#premium-panel').screenshot({ path: path.join(EVIDENCE_DIR, 'membership-confirmed-simulation.png') });
        await context.close();
      } finally { await new Promise(resolve => bff.close(resolve)); }
    });

    await test('B. simulated entitlement arrives AFTER browser return: Free remains visible first, then server status updates', async () => {
      const entitlements = makeEntitlements();
      entitlements.setFree();
      const bff = await startBffServer(entitlements);
      const bffBase = `https://127.0.0.1:${bff.address().port}`;
      try {
        const context = await browser.newContext({ ignoreHTTPSErrors: true });
        const page = await loginAndOpenMembership(context, bffBase);
        // Wait until boot/hydration has actually reached Membership. The static
        // initial label is Free too, so checking only that text would capture
        // an unfinished boot rather than the checkout-return state.
        await page.waitForFunction(() => {
          const membership = document.getElementById('membership');
          const toast = document.getElementById('toast');
          return membership?.classList.contains('active') && toast && !toast.hidden && /Vérification de ton paiement en cours/.test(toast.textContent);
        }, null, { timeout: 15000 });
        // Before the fixture changes, the server response is still Free — no
        // premature/fabricated confirmation.
        await page.waitForFunction(() => document.getElementById('membership-status')?.textContent === 'DDA Free', null, { timeout: 5000 });
        // The assertion above proves the verification toast rendered; let it
        // fade before capturing the underlying Free entitlement card.
        await page.waitForFunction(() => {
          const toast = document.getElementById('toast');
          return !toast || toast.hidden;
        }, null, { timeout: 10000 });
        // Simulate the in-memory store changing mid-poll; this is not a Pulse delivery.
        await page.locator('#premium-panel').screenshot({ path: path.join(EVIDENCE_DIR, 'checkout-verification-pending-simulation.png') });
        setTimeout(() => entitlements.setPremium(), 1500);
        await page.waitForFunction(() => document.getElementById('membership-status')?.textContent === 'DDA Premium', null, { timeout: 15000 });
        await context.close();
      } finally { await new Promise(resolve => bff.close(resolve)); }
    });

    await test('C. entitlement never appears in the fixture: the exact final processing toast is visible and account stays Free', async () => {
      const entitlements = makeEntitlements();
      entitlements.setFree();
      const bff = await startBffServer(entitlements);
      const bffBase = `https://127.0.0.1:${bff.address().port}`;
      try {
        const context = await browser.newContext({ ignoreHTTPSErrors: true });
        const page = await loginAndOpenMembership(context, bffBase);
        await page.waitForFunction(() => {
          const toast = document.getElementById('toast');
          return toast && !toast.hidden && toast.textContent.startsWith('Ton paiement est en cours de traitement.');
        }, null, { timeout: 18000 });
        assert.match(await page.textContent('#toast'), /^Ton paiement est en cours de traitement\./, 'the final UI must say processing, not confirmed');
        assert.equal(await page.textContent('#membership-status'), 'DDA Free', 'the server never confirmed — status must not have flipped to Premium');
        await page.screenshot({ path: path.join(EVIDENCE_DIR, 'checkout-still-processing-simulation.png'), fullPage: true });
        await context.close();
      } finally { await new Promise(resolve => bff.close(resolve)); }
    });

    await test('D. local Free fixture sees the protected paywall and no Premium lesson content', async () => {
      const entitlements = makeEntitlements();
      entitlements.setFree();
      const bff = await startBffServer(entitlements);
      const bffBase = `https://127.0.0.1:${bff.address().port}`;
      try {
        const context = await browser.newContext({ ignoreHTTPSErrors: true });
        await context.addInitScript(() => {
          const lessonIds = ['M0.1', 'M0.2', 'M0.3', 'M1.1', 'M1.2', 'M1.3', 'MBRVM.1', 'P2.1', 'P2.2', 'LAB1', 'LAB2', 'LAB3', 'LAB4', 'LABCAP'];
          const lessons = Object.fromEntries(lessonIds.map(id => [id, { lessonViewed: false, exerciseComplete: false, quizComplete: false }]));
          lessons['P2.1'] = { lessonViewed: true, exerciseComplete: true, quizComplete: true };
          localStorage.setItem('dda-prototype-state-v4', JSON.stringify({
            schemaVersion: 4,
            user: { id: 'paywall-free', name: 'Payer Free', email: 'free@example.com', mode: 'device-demo' },
            membership: { plan: 'free', status: 'demo' },
            onboarding: { level: 'Débutant', goal: 'Comprendre les marchés', time: '10 minutes par jour', complete: true },
            lessons, journal: { entries: [], plan: {} }, preferences: {}, terminal: {}, events: [], acquisition: {}, updatedAt: null
          }));
        });
        const page = await context.newPage();
        await page.goto(`${SITE_BASE}/academy.html#lesson-p22`);
        await page.waitForSelector('#gate-layer:not([hidden])', { timeout: 10000 });
        assert.match(await page.textContent('#gate-title'), /anatomie d.un trade contrôlé/i, 'the authored lesson title is shown in the paywall');
        assert.equal(await page.locator('#lesson-p22-main .lesson-premium-unavailable').count(), 0, 'the authored Premium content is not mounted for Free');
        assert.equal(await page.locator('#gate-layer').isVisible(), true, 'the server-denied paywall remains visible');
        await page.screenshot({ path: path.join(EVIDENCE_DIR, 'paywall-free-simulation.png'), fullPage: true });
        await context.close();
      } finally { await new Promise(resolve => bff.close(resolve)); }
    });

    await test('E. Membership shows the indicative 15,000 FCFA/month offer and interest CTA, with no checkout request', async () => {
      const entitlements = makeEntitlements();
      entitlements.setFree();
      const bff = await startBffServer(entitlements);
      const bffBase = `https://127.0.0.1:${bff.address().port}`;
      const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 390, height: 844 } });
      try {
        const page = await loginAndOpenMembership(context, bffBase);
        const checkoutRequests = [];
        page.on('request', request => {
          if (request.url().includes('/v1/billing/checkout')) checkoutRequests.push(request.url());
        });
        await page.waitForFunction(() => document.getElementById('membership')?.classList.contains('active'));
        await page.locator('#premium-panel').waitFor({ state: 'attached' });
        await page.locator('#premium-panel').scrollIntoViewIfNeeded();
        await page.waitForFunction(() => {
          const panel = document.getElementById('premium-panel');
          return panel && getComputedStyle(panel).visibility !== 'hidden' && panel.getBoundingClientRect().height > 0;
        });
        assert.match(await page.locator('#membership-title').innerText(), /Grandir à ton rythme/);
        assert.match(await page.locator('#premium-panel').innerText(), /15 000 FCFA[\s\S]*\/ mois/);
        assert.match(await page.locator('#premium-panel').innerText(), /tarif de référence indicatif/i);
        assert.match(await page.locator('#premium-panel').innerText(), /aucun paiement ni abonnement actif/i);
        assert.match(await page.locator('#premium-subscribe-cta').innerText(), /Manifester mon intérêt pour Premium/);
        assert.equal(await page.locator('#premium-waitlist-join').isDisabled(), true, 'the local-interest action requires explicit acknowledgement');
        // Let the local return-state toast auto-dismiss so this offer-only
        // evidence cannot be misread as a fresh checkout or pending payment.
        await page.waitForFunction(() => {
          const toast = document.getElementById('toast');
          return !toast || toast.hidden;
        }, null, { timeout: 10000 });
        await page.locator('#premium-panel').screenshot({ path: path.join(EVIDENCE_DIR, 'membership-offer-no-checkout.png') });
        await page.locator('#premium-subscribe-cta').click();
        await page.waitForFunction(() => {
          const toast = document.getElementById('toast');
          return toast && !toast.hidden && /validation finale/.test(toast.textContent);
        });
        assert.deepEqual(checkoutRequests, [], 'the visible interest CTA must not create a checkout session');
      } finally {
        await context.close();
        await new Promise(resolve => bff.close(resolve));
      }
    });
  } finally {
    await browser.close();
    await new Promise(resolve => site.close(resolve));
  }

  console.log(`\n${passed} passed, ${failures.length} failed`);
  if (failures.length) {
    failures.forEach(f => console.log(`FAIL: ${f.name}\n${f.error.stack}`));
    process.exit(1);
  }
  console.log('RESULT: local Premium checkout-return simulation (real frontend/BFF handler, mocked auth/entitlement; no provider call) — PASS');
})();
