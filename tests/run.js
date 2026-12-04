'use strict';
/*
 * DDA — Playwright product regression harness.
 *
 * Context: the Master Build Register described 33+ test files (test_dda_v2..v34,
 * test_e2e_nav_integrity.js, etc.) with over 1200 assertions. None of them exist
 * in this git repository or its history — they were run in ephemeral sessions and
 * never committed. The committed safety net now covers state/migration,
 * visitor/free/premium permissions, deep-link routing, signup/onboarding, M0.1,
 * acquisition events, fail-closed local forms, profile-reset navigation purge,
 * Terminal practice, Journal proof handoff, responsive touch targets, and the
 * authored-curriculum completion state. Scenarios use real
 * browser actions; local learner fixtures seed once per page context so reloads
 * test persistence rather than resetting the state.
 *
 * Run with: node tests/run.js
 * Requires Chromium (pre-installed in this environment) via the globally
 * installed `playwright` package — no project-local dependency is added.
 */

const assert = require('assert/strict');
const http = require('http');
const path = require('path');
const fs = require('fs');
const vm = require('vm');
const { execSync } = require('child_process');

try {
  require.resolve('playwright');
} catch {
  module.paths.push(execSync('npm root -g').toString().trim());
}
const { chromium } = require('playwright');
// Lot 2 (mandate §6 audit): P2.1/P2.2's real content no longer ships in
// dist/p2-lessons.js — tests that need it to actually drive the UI (clicking
// real quiz buttons, etc.) in BFF mode mock /v1/premium/content/:id with
// this real data, the exact same content the BFF now serves.
const { PREMIUM_CONTENT } = require('../bff/src/premium-content.js');
// docs/RISK_REGISTER.md R-04 fix: M1.1/M1.2/M1.3's real content moved off
// the public dist/m1-*-lesson.js files the same way — tests that need M1
// content actually loaded (e.g. the end-of-curriculum check below) mock
// /v1/m1/content/:id in BFF mode with this real data.
const { M1_CONTENT } = require('../bff/src/m1-content.js');

const DIST = path.join(__dirname, '..', 'dist');
const PORT = 8743;
const BASE = `http://localhost:${PORT}`;
const ACADEMY_BASE = `${BASE}/academy.html`;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webmanifest': 'application/manifest+json' };

function startServer() {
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
  return new Promise(resolve => server.listen(PORT, () => resolve(server)));
}

let passed = 0;
const failures = [];
const testNameFilter = String(process.env.DDA_TEST_ONLY || '').trim().toLowerCase();

async function test(name, fn) {
  if (testNameFilter && !name.toLowerCase().includes(testNameFilter)) return;
  try {
    await fn();
    passed++;
    console.log(`  ok — ${name}`);
  } catch (error) {
    failures.push({ name, error });
    console.log(`  FAIL — ${name}`);
    console.log(`    ${error.message}`);
    if (error.stack) console.log(error.stack.split('\n').slice(1, 3).map(line => `    ${line.trim()}`).join('\n'));
  }
}

async function freshContext(browser, viewport) {
  const context = await browser.newContext(viewport ? { viewport } : undefined);
  // Simulate a returning visitor who has explicitly enabled analytics. This
  // keeps the consent banner from covering mobile controls in product E2E
  // tests while exercising the consent-aware analytics path. Live GTM is
  // deliberately disabled by the test-only flag.
  await context.addInitScript(() => {
    window.__DDA_TEST_MODE__ = true;
    try {
      localStorage.setItem('dda-consent-v1', JSON.stringify({
        version: 1,
        analytics: true,
        marketing: false,
        updatedAt: new Date().toISOString()
      }));
    } catch (_) {}
  });
  return context;
}

async function waitForText(page, selector, { includes, expected, timeout = 10000 } = {}) {
  const locator = page.locator(selector);
  await locator.waitFor({ state: 'attached', timeout });
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    const text = (await locator.textContent()) || '';
    if (text.trim() && (!includes || text.includes(includes)) && (!expected || text === expected)) return text;
    await new Promise(resolve => setTimeout(resolve, 50));
  }
  throw new Error(`Timed out waiting for text in ${selector}`);
}

async function waitForPageState(page, predicate, { timeout = 10000, description = 'page state' } = {}) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    if (await page.evaluate(predicate)) return;
    await new Promise(resolve => setTimeout(resolve, 50));
  }
  throw new Error(`Timed out waiting for ${description}`);
}

// The page's global `html{scroll-behavior:smooth}` means a browser-level
// scroll (scrollIntoViewIfNeeded, or scrollTo without an explicit instant
// behavior that the browser has already started animating) can still be
// mid-flight when a test's next step reads window.scrollY or a fixed
// setTimeout elapses — a longer landing page (more sections) makes that
// animation take longer, so a short fixed wait that used to be enough can
// start racing it. This polls for scrollY to stop moving before continuing.
async function waitForScrollSettled(page, { timeout = 2000 } = {}) {
  const deadline = Date.now() + timeout;
  let previous = await page.evaluate(() => window.scrollY);
  while (Date.now() < deadline) {
    await new Promise(resolve => setTimeout(resolve, 30));
    const current = await page.evaluate(() => window.scrollY);
    if (current === previous) return current;
    previous = current;
  }
  return previous;
}

async function waitForElementInViewport(page, selector, { timeout = 10000, allowPartial = false } = {}) {
  await page.locator(selector).waitFor({ state: 'attached', timeout });
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    const box = await page.evaluate((target) => {
      const element = document.querySelector(target);
      if (!element) return null;
      const rect = element.getBoundingClientRect();
      return { top: rect.top, bottom: rect.bottom };
    }, selector);
    const viewportHeight = await page.evaluate(() => innerHeight);
    if (box && (allowPartial ? box.bottom > 0 && box.top < viewportHeight : box.top >= 0 && box.top < viewportHeight)) return box;
    await new Promise(resolve => setTimeout(resolve, 50));
  }
  throw new Error(`Timed out waiting for ${selector} in the viewport`);
}

async function fillSignup(page, { firstName = 'Ada', email = 'ada@example.com' } = {}) {
  await page.fill('#first-name', firstName);
  await page.fill('#email', email);
  await page.check('#consent');
  await page.click('#signup-form button[type=submit]');
}

async function fillOnboarding(page, { level = 'Débutant', goal = 'Comprendre les marchés', time = '10 minutes par jour' } = {}) {
  await page.selectOption('#level', level);
  await page.selectOption('#goal', goal);
  await page.selectOption('#time', time);
  await page.click('#onboarding-form button[type=submit]');
}

// Lesson Tabs (founder mandate, done in this pass): the exercise/quiz block
// now lives in a `hidden` "Exercice/Quiz" tab panel until that tab is opened
// — a Playwright `.click()` on a button inside it would otherwise time out
// waiting for visibility. Every test that answers an exercise or quiz must
// open that lesson's tab first; `suffix` matches lessonUiIds' suffix ('' for
// M0.1, '-m2' for M0.2, '-p21' for P2.1, '-lab1' for LAB1, …).
async function openLessonExerciseTab(page, suffix = '') {
  await page.click(`#lesson-tab-exercise${suffix}`);
}

async function completeSignupFlow(page, opts) {
  await page.goto(`${ACADEMY_BASE}#access`);
  await fillSignup(page, opts);
  await fillOnboarding(page, opts);
  // Onboarding submit simulates a short loading delay before navigating to the lesson.
  await page.waitForSelector('.view.active#lesson');
}

async function seedLocalLearner(context, lessonProgress = {}, membershipPlan = 'free', accountId = 'u1') {
  await context.addInitScript(({ lessons, plan, accountId: seededAccountId }) => {
    const lessonIds = ['M0.1', 'M0.2', 'M0.3', 'M1.1', 'M1.2', 'M1.3', 'MBRVM.1', 'P2.1', 'P2.2', 'LAB1', 'LAB2', 'LAB3', 'LAB4', 'LABCAP'];
    const progress = Object.fromEntries(lessonIds.map(id => [id, {
      lessonViewed: false, exerciseComplete: false, quizComplete: false, ...(lessons[id] || {})
    }]));
    const seededState = JSON.stringify({
      schemaVersion: 4,
      user: { id: 'e2e-learner', name: 'Ada', email: 'ada@example.com', mode: 'device-demo' },
      membership: { plan, status: 'demo' },
      onboarding: { level: 'Débutant', goal: 'Comprendre les marchés', time: '10 minutes par jour', complete: true },
      lessons: progress,
      journal: { entries: [], plan: {} },
      preferences: { lowData: false, reminders: false },
      terminal: {},
      events: [],
      acquisition: {},
      updatedAt: null
    });
    const keys = [
      'dda-prototype-state-v4',
      'dda-prototype-state-v4:guest',
      `dda-prototype-state-v4:user:${encodeURIComponent(seededAccountId)}`
    ];
    keys.forEach(key => { if (!localStorage.getItem(key)) localStorage.setItem(key, seededState); });
  }, { lessons: lessonProgress, plan: membershipPlan, accountId });
}

(async () => {
  const server = await startServer();
  const browser = await chromium.launch();

  console.log('DDA — Acquisition V1 regression harness\n');
  console.log('-- A. État / migration --');

  await test('emptyState() has the current schema shape', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#access`);
    const state = await page.evaluate(() => window.DDA.load());
    assert.equal(state.schemaVersion, 4);
    assert.equal(state.user, null);
    assert.deepEqual(state.lessons, {});
    assert.equal(Array.isArray(state.events), true);
    await context.close();
  });

  await test('local forms fail closed without JavaScript and activate after their handlers bind', async () => {
    const disabledContext = await browser.newContext({ javaScriptEnabled: false });
    const disabledPage = await disabledContext.newPage();
    await disabledPage.goto(`${ACADEMY_BASE}#access`);
    const withoutJs = await disabledPage.evaluate(() => ({
      forms: [...document.querySelectorAll('form[data-js-submit]')].map(form => ({ method: form.method, disabled: form.querySelector('button[type="submit"]')?.disabled })),
      referrerPolicy: document.querySelector('meta[name="referrer"]')?.content
    }));
    assert.equal(withoutJs.forms.length, 6, 'all six local-submit forms must be marked fail-closed');
    assert.ok(withoutJs.forms.every(form => form.method === 'dialog' && form.disabled), 'forms cannot GET-fallback or submit before JavaScript is ready');
    assert.equal(withoutJs.referrerPolicy, 'no-referrer');
    assert.equal(await disabledPage.evaluate(() => document.querySelectorAll('link[href*="fonts.googleapis.com"], link[href*="fonts.gstatic.com"]').length), 0);
    await disabledContext.close();

    const enabledContext = await freshContext(browser);
    const enabledPage = await enabledContext.newPage();
    await enabledPage.goto(`${ACADEMY_BASE}#access`);
    const enabled = await enabledPage.evaluate(() => [...document.querySelectorAll('form[data-js-submit] button[type="submit"]')].map(button => button.disabled));
    assert.equal(enabled.length, 6);
    assert.ok(enabled.every(value => value === false), 'handlers must be installed before submit controls become active');
    await enabledContext.close();
  });

  await test('legacy v1 flat localStorage payload migrates without loss', async () => {
    const context = await freshContext(browser);
    // Must be seeded before app.js's own boot-time DDA.load()/track() ever writes
    // the current-schema key, or load() would find that key first and never
    // fall back to the legacy one — addInitScript runs before any page script.
    await context.addInitScript(() => {
      localStorage.setItem('dda-prototype-state', JSON.stringify({
        name: 'Ada', email: 'ada@example.com', onboardingComplete: true,
        exerciseComplete: true, quizComplete: true, level: 'Débutant', goal: 'Comprendre les marchés'
      }));
    });
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#access`);
    const migrated = await page.evaluate(() => window.DDA.load());
    assert.equal(migrated.user.name, 'Ada');
    assert.equal(migrated.user.email, 'ada@example.com');
    assert.equal(migrated.lessons['M0.1'].exerciseComplete, true);
    assert.equal(migrated.lessons['M0.1'].quizComplete, true);
    const migratedKeys = await page.evaluate(() => ({
      v4: localStorage.getItem('dda-prototype-state-v4'),
      legacy: ['dda-prototype-state-v3', 'dda-prototype-state-v2', 'dda-prototype-state'].map(key => localStorage.getItem(key))
    }));
    assert.ok(migratedKeys.v4, 'a successful migration must commit the normalized v4 state');
    assert.deepEqual(migratedKeys.legacy, [null, null, null], 'legacy copies are deleted only after the v4 commit');
    await context.close();
  });

  await test('legacy storage is preserved when the v4 migration write fails', async () => {
    const context = await freshContext(browser);
    await context.addInitScript(() => {
      localStorage.setItem('dda-prototype-state', JSON.stringify({ name: 'Ada', email: 'ada@example.com' }));
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (key === 'dda-prototype-state-v4') throw new DOMException('quota', 'QuotaExceededError');
        return original.call(this, key, value);
      };
    });
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#access`);
    const keys = await page.evaluate(() => ({
      v4: localStorage.getItem('dda-prototype-state-v4'),
      legacy: localStorage.getItem('dda-prototype-state')
    }));
    assert.equal(keys.v4, null, 'the simulated failed migration must not create a partial v4 record');
    assert.ok(keys.legacy, 'legacy data must remain recoverable when the v4 write fails');
    await context.close();
  });

  await test('profile reset purges remembered navigation and no previous view returns after reload', async () => {
    const context = await freshContext(browser);
    await context.addInitScript(() => {
      localStorage.setItem('dda-prototype-state-v4', JSON.stringify({
        schemaVersion: 4,
        user: { id: 'reset-user', name: 'Private Name', email: 'private@example.com', mode: 'device-demo' },
        membership: { plan: 'free', status: 'demo' },
        onboarding: { level: 'Débutant', goal: 'Comprendre les marchés', time: '10 minutes par jour', complete: true },
        lessons: {}, journal: { entries: [], plan: {} }, preferences: {}, events: [], acquisition: {}, updatedAt: null
      }));
      if (!sessionStorage.getItem('__profile_reset_test_seeded')) {
        sessionStorage.setItem('dda-nav-previous-view', 'journal');
        sessionStorage.setItem('__profile_reset_test_seeded', '1');
      }
    });
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#profile`);
    await page.click('#profile-reset');
    const afterReset = await page.evaluate(() => ({
      previous: sessionStorage.getItem('dda-nav-previous-view'),
      text: localStorage.getItem('dda-prototype-state-v4') || '',
      active: document.querySelector('.view.active')?.id
    }));
    assert.equal(afterReset.previous, null, 'session-only back navigation is part of a full profile reset');
    assert.equal(afterReset.text.includes('private@example.com'), false);
    assert.equal(afterReset.text.includes('Private Name'), false);
    assert.equal(afterReset.active, 'access');
    await page.reload();
    assert.equal(await page.evaluate(() => document.querySelector('.view.active')?.id), 'access');
    assert.equal(await page.evaluate(() => sessionStorage.getItem('dda-nav-previous-view')), null);
    await context.close();
  });

  await test('event log caps at 50 entries and rejects unknown event names', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#access`);
    const result = await page.evaluate(() => {
      let state = window.DDA.load();
      for (let i = 0; i < 60; i++) state = window.DDA.track(state, 'view_opened', { view: 'dashboard' });
      const beforeCount = state.events.length;
      const rejected = window.DDA.track(state, 'totally_made_up_event', { x: '1' });
      return { beforeCount, rejectedCount: rejected.events.length };
    });
    assert.equal(result.beforeCount, 50);
    assert.equal(result.rejectedCount, 50);
    await context.close();
  });

  console.log('\n-- B. Permissions visitor / free / premium --');

  await test('visitor tier cannot access free-tier surfaces', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#access`);
    const can = await page.evaluate(() => ({
      dashboard: window.DDA.can({ user: null }, 'dashboard'),
      access: window.DDA.can({ user: null }, 'access')
    }));
    assert.equal(can.dashboard, false);
    assert.equal(can.access, true);
    await context.close();
  });

  await test('free tier can reach free surfaces but not premium-only ones', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#access`);
    const can = await page.evaluate(() => {
      const state = { user: { id: 'x' }, membership: { plan: 'free' } };
      return {
        dashboard: window.DDA.can(state, 'dashboard'),
        brokerHub: window.DDA.can(state, 'broker_hub'),
        resourcesPremium: window.DDA.can(state, 'resources_premium')
      };
    });
    assert.equal(can.dashboard, true);
    assert.equal(can.brokerHub, true);
    assert.equal(can.resourcesPremium, false);
    await context.close();
  });

  await test('free tier does not receive authored P2 content before local Premium preview', async () => {
    const context = await freshContext(browser, { width: 390, height: 844 });
    await seedLocalLearner(context, {}, 'free');
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#premium-track`);
    const freeContent = await page.locator('#lesson-p21-main').innerText();
    assert.equal(freeContent.includes('Avant le trade, définis le risque.'), false, 'authored P2 content must not be mounted for Free');
    await page.click('#gate-unlock');
    await page.waitForTimeout(50);
    assert.equal(await page.evaluate(() => location.hash), '#premium-track');
    // Lot 2 (mandate §6 audit): this "Premium Demo" button only ever existed
    // in local/pilot mode (no BFF configured) — exactly the mode that can no
    // longer be trusted with real content, since the exact same public dist/
    // bundle is also what ships to production: embedding the real lesson
    // here "just for local mode" would be the identical leak this fix
    // closes, regardless of which hostname happens to load it. So the local
    // demo now honestly says the content needs a real server, instead of
    // mounting the real authored lesson the way it used to.
    assert.equal((await page.locator('#lesson-p21-main').innerText()).includes('Avant le trade, définis le risque.'), false, 'the real authored lesson must never be mounted in local/pilot (no BFF) mode, even after the local Premium Demo toggle');
    assert.match(await page.locator('#lesson-p21-main').innerText(), /indisponible/i, 'an honest "content unavailable without a server" message is shown instead');
    await context.close();
  });

  await test('in BFF mode, a server-confirmed Premium entitlement fetches and mounts the real P2.1/P2.2 content (Lot 2, mandate §6 audit)', async () => {
    const context = await freshContext(browser, { width: 390, height: 844 });
    await context.addInitScript(() => { window.DDA_BFF_BASE_URL = 'https://bff.test'; });
    await context.route('https://bff.test/v1/me', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ user_id: 'u1', email: 'ada@example.com', display_name: 'Ada', ref: null })
    }));
    await context.route('https://bff.test/v1/premium/preview', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ resource: 'premium_preview', entitlement: 'premium_track', server_authorized: true })
    }));
    const contentRequests = [];
    await context.route('https://bff.test/v1/premium/content/P2.1', route => {
      contentRequests.push('P2.1');
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ lesson: PREMIUM_CONTENT['P2.1'] }) });
    });
    await context.route('https://bff.test/v1/premium/content/P2.2', route => {
      contentRequests.push('P2.2');
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ lesson: PREMIUM_CONTENT['P2.2'] }) });
    });
    await seedLocalLearner(context, {}, 'free');
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#lesson-p21`);
    await page.waitForSelector('#lesson-p21.view.active');
    await waitForText(page, '#lesson-p21-main', { includes: 'Avant le trade, définis le risque.' });
    assert.ok(contentRequests.includes('P2.1'), 'the client actually called the authenticated content route for P2.1');
    assert.ok(contentRequests.includes('P2.2'), 'P2.2 is fetched too (needed once the learner reaches it), never embedded');
    await context.close();
  });

  await test('Final launch pass (2026-11): getProgress() and the Premium entitlement check now fire in parallel on boot, not one after the other', async () => {
    const context = await freshContext(browser, { width: 390, height: 844 });
    await context.addInitScript(() => { window.DDA_BFF_BASE_URL = 'https://bff.test'; });
    const callTimes = {};
    let premiumPreviewCalls = 0;
    await context.route('https://bff.test/v1/me', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ user_id: 'u1', email: 'ada@example.com', display_name: 'Ada', ref: null })
    }));
    await context.route('https://bff.test/v1/progress', async route => {
      callTimes.progress = Date.now();
      await new Promise(resolve => setTimeout(resolve, 200));
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ lessons: {}, onboarding: { complete: true } }) });
    });
    await context.route('https://bff.test/v1/premium/preview', async route => {
      callTimes.premiumPreview = Date.now();
      premiumPreviewCalls += 1;
      await new Promise(resolve => setTimeout(resolve, 200));
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ resource: 'premium_preview', entitlement: 'premium_track', server_authorized: true }) });
    });
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#dashboard`);
    await page.waitForSelector('#dashboard.view.active');
    assert.equal(premiumPreviewCalls, 1, 'the entitlement fetch fired by hydrateRemoteSession must be reused, not duplicated by refreshServerPremiumEntitlement()');
    assert.ok(Math.abs(callTimes.progress - callTimes.premiumPreview) < 150, `getProgress and the entitlement check must start within ~150ms of each other (parallel), not ~200ms apart (serial); actual gap: ${Math.abs(callTimes.progress - callTimes.premiumPreview)}ms`);
    await context.close();
  });

  await test('Resource library (2026-11): an empty catalogue shows the honest empty state, never a blank or broken shelf', async () => {
    const context = await freshContext(browser);
    await context.addInitScript(() => { window.DDA_BFF_BASE_URL = 'https://bff.test'; });
    await context.route('https://bff.test/v1/me', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ user_id: 'u1', email: 'ada@example.com', display_name: 'Ada' }) }));
    await context.route('https://bff.test/v1/progress', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ lessons: {}, onboarding: { complete: true } }) }));
    await context.route('https://bff.test/v1/premium/preview', route => route.fulfill({ status: 403, contentType: 'application/json', body: JSON.stringify({ code: 'premium_required' }) }));
    await context.route('https://bff.test/v1/resources', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items: [] }) }));
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#resources`);
    await page.waitForSelector('#resources.view.active');
    await waitForPageState(page, () => document.getElementById('resource-library-empty')?.hidden === false, { description: 'resource library empty state' });
    assert.match(await page.locator('#resource-library-empty').textContent(), /bibliothèque de ressources apparaîtra ici/);
    await context.close();
  });

  await test('Resource library (2026-11): a published resource renders grouped by category and downloads through the real authenticated endpoint', async () => {
    const context = await freshContext(browser);
    await context.addInitScript(() => { window.DDA_BFF_BASE_URL = 'https://bff.test'; });
    await context.route('https://bff.test/v1/me', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ user_id: 'u1', email: 'ada@example.com', display_name: 'Ada' }) }));
    await context.route('https://bff.test/v1/progress', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ lessons: {}, onboarding: { complete: true } }) }));
    await context.route('https://bff.test/v1/premium/preview', route => route.fulfill({ status: 403, contentType: 'application/json', body: JSON.stringify({ code: 'premium_required' }) }));
    await context.route('https://bff.test/v1/resources', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items: [
      { id: 'res-1', name: 'Checklist risque', description: 'desc', category: 'Gestion du risque', level: 'Débutant', membershipRequired: 'free', type: 'pdf' }
    ] }) }));
    let downloadCalled = false;
    await context.route('https://bff.test/v1/resources/res-1/download', route => {
      downloadCalled = true;
      return route.fulfill({ status: 200, contentType: 'application/pdf', headers: { 'Content-Disposition': 'attachment; filename="checklist-risque.pdf"' }, body: 'PDF_BYTES' });
    });
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#resources`);
    await page.waitForSelector('#resources.view.active');
    await waitForPageState(page, () => document.getElementById('resource-library-categories')?.textContent.includes('Checklist risque'), { description: 'resource library populated' });
    assert.match(await page.locator('#resource-library-categories').textContent(), /Gestion du risque/);
    assert.equal(await page.locator('#resource-library-empty').isHidden(), true);
    await page.click('.resource-library-download');
    const deadline = Date.now() + 5000;
    while (!downloadCalled && Date.now() < deadline) await new Promise(resolve => setTimeout(resolve, 50));
    assert.ok(downloadCalled, 'clicking the download button must fire a real authenticated request to the resource download endpoint');
    await context.close();
  });

  await test('Premium P2 completes lesson → lab → assessment → proof → progression → Journal with reloads', async () => {
    const context = await freshContext(browser, { width: 390, height: 844 });
    // Lot 2 (mandate §6 audit): this full walkthrough needs P2.1/P2.2's real
    // content, which only a real (or, here, mocked) BFF can provide any
    // more — local/pilot mode (no BFF) can no longer show it (see the two
    // tests above). The rest of the journey (Risk Plan Lab, Controlled
    // Decision assessment, Journal, Weekly Review) is unrelated static
    // product surface and is otherwise unaffected by Lot 2.
    await context.addInitScript(() => { window.DDA_BFF_BASE_URL = 'https://bff.test'; });
    await context.route('https://bff.test/v1/me', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ user_id: 'u1', email: 'ada@example.com', display_name: 'Ada', ref: null })
    }));
    await context.route('https://bff.test/v1/premium/preview', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ resource: 'premium_preview', entitlement: 'premium_track', server_authorized: true })
    }));
    await context.route('https://bff.test/v1/premium/content/P2.1', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ lesson: PREMIUM_CONTENT['P2.1'] }) }));
    await context.route('https://bff.test/v1/premium/content/P2.2', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ lesson: PREMIUM_CONTENT['P2.2'] }) }));
    await seedLocalLearner(context, {}, 'premium');
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#premium-track`);
    // Lot 2 (mandate §6 audit): in BFF mode, the very first render of a
    // premium_track view fails closed (canUnlock is null/false until
    // refreshServerPremiumEntitlement()'s mocked round trip resolves) — the
    // honest paywall gate opens first and only then re-navigates here once
    // the server confirms Premium (pendingGatedView). Wait for that to
    // settle instead of a fixed timeout.
    await page.waitForSelector('#premium-track.view.active', { timeout: 10000 });
    assert.equal(await page.locator('#premium-track').isVisible(), true);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'Premium Track must not overflow on mobile');

    await page.click('#premium-track [data-view="lesson-p21"]');
    await page.reload();
    // Lot 2 (mandate §6 audit): in BFF mode, canUnlock('premium_track') is
    // false until refreshServerPremiumEntitlement() resolves after each
    // reload (the gate briefly shows first) and the real content is then
    // fetched from the (mocked) BFF asynchronously — wait for the real
    // content to actually mount, instead of asserting isVisible()
    // immediately after reload, which can race both of those.
    await page.waitForSelector('[data-question="p21-decision"]', { state: 'attached' });
    assert.equal(await page.locator('#lesson-p21').isVisible(), true, 'P2.1 deep-link survives reload for Premium Demo');
    // P2.1's exercise/quiz now live in the "Exercice/Quiz" tab (hidden by
    // default) — open it before the question buttons are clickable.
    await openLessonExerciseTab(page, '-p21');
    await page.locator('[data-question="p21-decision"] button[data-correct="true"]').click();
    await page.locator('[data-question="p21-quiz"] button[data-correct="true"]').click();
    let state = await page.evaluate(() => window.DDA.load());
    assert.equal(state.lessons['P2.1'].exerciseComplete, true);
    assert.equal(state.lessons['P2.1'].quizComplete, true);

    await page.locator('#lesson-p21 [data-view="lesson-p22"]').last().click();
    await page.reload();
    await page.waitForSelector('[data-question="p22-sequence"]', { state: 'attached' });
    assert.equal(await page.locator('#lesson-p22').isVisible(), true, 'P2.2 opens only after P2.1 and survives reload');
    await openLessonExerciseTab(page, '-p22');
    await page.locator('[data-question="p22-sequence"] button[data-correct="true"]').click();
    await page.locator('[data-question="p22-quiz"] button[data-correct="true"]').click();
    state = await page.evaluate(() => window.DDA.load());
    assert.equal(state.lessons['P2.2'].exerciseComplete, true);
    assert.equal(state.lessons['P2.2'].quizComplete, true);

    await page.locator('#lesson-p22 [data-view="premium-lab"]').last().click();
    await page.reload();
    // Lot 2 (mandate §6 audit): in BFF mode, canUnlock('premium_track') is
    // false until refreshServerPremiumEntitlement() resolves after each
    // reload — a plain isVisible() can race that, unlike waitForSelector.
    await page.waitForSelector('#premium-lab.view.active');
    await page.selectOption('#p2-direction', 'Long');
    await page.fill('#p2-setup', 'The support zone matches the controlled bullish setup context.');
    await page.fill('#p2-entry', 'Wait for a clear reaction before considering an entry.');
    await page.fill('#p2-invalidation', 'The bullish hypothesis is invalid if the support structure fails clearly.');
    await page.fill('#p2-risk', '50');
    await page.fill('#p2-target', 'Review the scenario after a coherent move away from the zone.');
    await page.fill('#p2-no-trade', 'Do not trade when the invalidation or entry condition cannot be defined.');
    await page.locator('#premium-lab-form button[type="submit"]').click();
    state = await page.evaluate(() => window.DDA.load());
    assert.equal(state.premium.labs['p2-risk-plan'].status, 'validated');
    assert.ok((await page.locator('#premium-lab-feedback').textContent()).includes('Bien'));

    await page.click('#premium-lab [data-view="premium-track"]');
    await page.click('#premium-track [data-view="premium-assessment"]');
    await page.waitForSelector('#premium-assessment.view.active');
    const assessmentLabels = page.locator('#premium-assessment.view.active label');
    await assessmentLabels.filter({ hasText: 'Entrer avec une petite position.' }).click();
    await assessmentLabels.filter({ hasText: 'Ne pas exécuter dans ces conditions' }).click();
    await assessmentLabels.filter({ hasText: 'Le trade peut être perdant tout en étant correctement exécuté.' }).click();
    await assessmentLabels.filter({ hasText: 'Trader B : perdant, setup valide' }).click();
    await page.locator('#premium-assessment-form button[type="submit"]').click();
    state = await page.evaluate(() => window.DDA.load());
    assert.equal(state.premium.assessments['p2-controlled-decision'].passed, false);
    assert.equal(state.premium.assessments['p2-controlled-decision'].attempts, 1);
    await assessmentLabels.filter({ hasText: 'Attendre de pouvoir définir clairement' }).click();
    await page.locator('#premium-assessment-form button[type="submit"]').click();
    state = await page.evaluate(() => window.DDA.load());
    assert.equal(state.premium.assessments['p2-controlled-decision'].passed, true);
    assert.equal(state.premium.assessments['p2-controlled-decision'].attempts, 2);
    assert.equal(state.premium.proofs['p2-risk-foundations'].level, 'Niveau 3 — Appliquer');

    await page.reload();
    await page.waitForSelector('#premium-assessment.view.active');
    assert.equal(await page.locator('#premium-proof-receipt').isVisible(), true, 'proof receipt survives assessment reload');
    await page.click('#p2-journal-bridge');
    assert.equal(await page.evaluate(() => location.hash), '#journal');
    assert.equal(await page.locator('#journal-composer').isVisible(), true);
    assert.equal(await page.locator('#journal-market').inputValue(), 'XAUUSD — scénario synthétique');
    assert.ok((await page.locator('#journal-context').inputValue()).includes('zone de support'));
    await page.click('#journal-step-next');
    await page.click('#journal-step-next');
    await page.click('#journal-step-save');
    state = await page.evaluate(() => window.DDA.load());
    assert.equal(state.journal.entries.length, 1);
    assert.equal(state.journal.entries[0].sourceLesson, 'P2.2');
    assert.equal(state.journal.entries[0].proofId, 'p2-risk-foundations');

    await page.reload();
    await page.waitForSelector('#journal.view.active');
    await page.locator('#journal-list details').first().waitFor();
    assert.equal(await page.locator('#journal-list details').count(), 1, 'Journal entry survives reload');
    await page.click('.mobile-nav button[data-view="progress"]');
    const proofProgress = await page.locator('#premium-proof-progress').innerText();
    assert.ok(proofProgress.includes('Fondations du risque'));
    assert.ok(proofProgress.includes('Niveau 3 — Appliquer'));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'Progression must not overflow on mobile');
    await context.close();
  });

  await test('premium tier unlocks resources_premium and certificate_preview', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#access`);
    const can = await page.evaluate(() => {
      const state = { user: { id: 'x' }, membership: { plan: 'premium' } };
      return { resourcesPremium: window.DDA.can(state, 'resources_premium'), certificate: window.DDA.can(state, 'certificate_preview') };
    });
    assert.equal(can.resourcesPremium, true);
    assert.equal(can.certificate, true);
    await context.close();
  });

  await test('Weekly Review stays locked for Free and persists a Premium local review', async () => {
    const freeContext = await freshContext(browser, { width: 390, height: 844 });
    await seedLocalLearner(freeContext, {}, 'free');
    const freePage = await freeContext.newPage();
    await freePage.goto(`${ACADEMY_BASE}#journal`);
    await freePage.click('#weekly-review-open');
    assert.equal(await freePage.locator('#weekly-review-locked').isVisible(), true);
    assert.equal(await freePage.locator('#weekly-review-content').isVisible(), false);
    await freeContext.close();

    const premiumContext = await freshContext(browser, { width: 390, height: 844 });
    await seedLocalLearner(premiumContext, {}, 'premium');
    const premiumPage = await premiumContext.newPage();
    await premiumPage.goto(`${ACADEMY_BASE}#journal`);
    await premiumPage.evaluate(() => {
      let state = window.DDA.load();
      state = window.DDA.addJournalEntry(state, { market: 'XAUUSD', context: 'Support zone observed.', scenario: 'Wait for confirmation.', process: 'Checklist before decision.', decision: 'No trade until invalidation is clear.', outcome: 'Observation retained.', whatWorked: 'Risk boundary written first.', toImprove: 'Describe the trigger more clearly.' });
      state = window.DDA.addJournalEntry(state, { market: 'BRVM Composite', context: 'Range observed.', scenario: 'Study the structure.', process: 'Context before conclusion.', decision: 'Continue observing.', outcome: 'No execution.', note: 'Local learning trace.' });
      window.DDA.save(state);
    });
    await premiumPage.reload();
    await premiumPage.click('#weekly-review-open');
    assert.equal(await premiumPage.locator('#weekly-review-content').isVisible(), true);
    assert.ok((await premiumPage.locator('#weekly-review-evidence').innerText()).includes('2'));
    await premiumPage.fill('#weekly-review-strength', 'J’ai gardé le risque et le contexte visibles avant toute décision.');
    await premiumPage.fill('#weekly-review-pattern', 'Je dois mieux décrire les conditions qui invalident le scénario.');
    await premiumPage.fill('#weekly-review-focus', 'Observer une décision complète avant de conclure.');
    await premiumPage.fill('#weekly-review-next-action', 'Relire ma checklist avant chaque nouvelle observation.');
    await premiumPage.click('#weekly-review-save');
    let state = await premiumPage.evaluate(() => window.DDA.load());
    assert.equal(state.premium.reviews['weekly-review'].status, 'completed');
    assert.equal(state.premium.reviews['weekly-review'].entryCount, 2);
    await premiumPage.reload();
    assert.equal(await premiumPage.evaluate(() => window.DDA.load().premium.reviews['weekly-review']?.status), 'completed');
    await premiumPage.click('#weekly-review-open');
    assert.equal((await premiumPage.locator('#weekly-review-status').textContent()).trim(), 'Enregistrée');
    assert.ok((await premiumPage.locator('#weekly-review-focus').inputValue()).includes('Observer une décision'));
    assert.equal(await premiumPage.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await premiumContext.close();
  });

  console.log('\n-- C. Navigation critique #access --');

  await test('anonymous visitor with no local profile lands on a real entry view (never a fake dashboard)', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await page.goto(`${BASE}/`);
    const activeId = await page.evaluate(() => document.querySelector('.view.active')?.id);
    assert.notEqual(activeId, 'dashboard');
    await context.close();
  });

  await test('anonymous deep-link straight to #dashboard is redirected to #access (V1.1 regression guard)', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#dashboard`);
    const activeId = await page.evaluate(() => document.querySelector('.view.active')?.id);
    assert.equal(activeId, 'access');
    await context.close();
  });

  await test('#access deep-link still renders the real signup form', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#access`);
    await page.waitForSelector('#signup-form:not([hidden])');
    assert.equal(await page.isVisible('#first-name'), true);
    await context.close();
  });

  console.log('\n-- D. Création utilisateur / onboarding --');

  await test('completing signup + onboarding creates a local user and lands on the lesson', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await completeSignupFlow(page);
    const activeId = await page.evaluate(() => document.querySelector('.view.active')?.id);
    const state = await page.evaluate(() => window.DDA.load());
    assert.equal(activeId, 'lesson');
    assert.equal(state.user.name, 'Ada');
    assert.equal(state.onboarding.complete, true);
    await context.close();
  });

  await test('a brand-new learner never sees the "a progression already exists, resume or erase it?" nudge on step 2 of their own signup', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#access`);
    await page.waitForSelector('#signup-form:not([hidden])');
    await fillSignup(page);
    await page.waitForSelector('#onboarding-form:not([hidden])');
    assert.equal(await page.isVisible('#resume-device'), false, 'the resume/erase nudge is false and confusing for a user that was just created by this very step 1 submission');
    await context.close();
  });

  await test('a genuinely returning learner with a pre-existing, unfinished session sees the resume/erase nudge on #access', async () => {
    const context = await freshContext(browser);
    await context.addInitScript(() => {
      window.localStorage.setItem('dda-prototype-state-v4', JSON.stringify({
        schemaVersion: 4, user: { id: 'returning', name: 'Awa', email: 'awa@example.com', mode: 'device-demo' },
        membership: { plan: 'free', status: 'demo' }, onboarding: null,
        lessons: {}, journal: { entries: [], plan: {} }, preferences: { lowData: false, reminders: false },
        terminal: {}, events: [], acquisition: {}, updatedAt: null
      }));
    });
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#access`);
    await page.waitForTimeout(200);
    assert.equal(await page.isVisible('#resume-device'), true, 'a learner who genuinely has a prior, unfinished session must still be offered to resume or erase it');
    await context.close();
  });

  await test('onboarding_complete event is recorded locally', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await completeSignupFlow(page);
    const events = await page.evaluate(() => window.DDA.load().events.map(e => e.name));
    assert.equal(events.includes('onboarding_complete'), true);
    await context.close();
  });

  await test('custom onboarding select supports keyboard selection, Escape and native form state', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#access`);
    await fillSignup(page);
    await page.waitForSelector('#onboarding-form:not([hidden])');

    const wrapper = page.locator('[data-select-for="level"]');
    const trigger = wrapper.locator('.dda-select-trigger');
    await trigger.focus();
    await page.keyboard.press('ArrowDown');
    await page.waitForSelector('#level-dda-menu[role="listbox"]');
    assert.equal(await wrapper.locator('.dda-select-menu').isVisible(), true);
    await page.locator('.dda-select-option:focus').waitFor();
    assert.equal(await page.evaluate(() => document.activeElement?.textContent), 'Débutant', 'ArrowDown opens the list and focuses the next option');
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#level').inputValue(), 'Débutant', 'custom option updates the native select used by form validation');
    assert.equal(await trigger.getAttribute('aria-expanded'), 'false');

    await trigger.focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Escape');
    assert.equal(await trigger.getAttribute('aria-expanded'), 'false', 'Escape closes the listbox');
    await page.locator('#level-dda-menu').waitFor({ state: 'hidden' });
    assert.equal(await wrapper.locator('.dda-select-menu').isVisible(), false);
    await context.close();
  });

  await test('mobile onboarding dropdown stays within the viewport while public navigation is hidden', async () => {
    const context = await freshContext(browser, { width: 390, height: 844 });
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#access`);
    await fillSignup(page);
    await page.waitForSelector('#onboarding-form:not([hidden])');
    const wrapper = page.locator('[data-select-for="goal"]');
    await wrapper.locator('.dda-select-trigger').click();
    await page.waitForTimeout(220);
    // The open mobile sheet is reparented to <body> (see the stacking-context
    // fix below), so it must be found by id, not by a wrapper-scoped query.
    const geometry = await page.evaluate(() => {
      const menu = document.getElementById('goal-dda-menu');
      const nav = document.querySelector('.mobile-nav');
      const menuBox = menu.getBoundingClientRect();
      const navBox = nav.getBoundingClientRect();
      return { position: getComputedStyle(menu).position, menuBottom: menuBox.bottom, navTop: navBox.top, navVisible: getComputedStyle(nav).display !== 'none', viewportHeight: window.innerHeight, accessMode: document.body.classList.contains('access-mode'), visible: getComputedStyle(menu).visibility === 'visible', parent: menu.parentNode.tagName };
    });
    assert.equal(geometry.position, 'fixed');
    assert.equal(geometry.visible, true);
    assert.equal(geometry.accessMode, true, 'the learner is still in the public onboarding flow');
    assert.equal(geometry.navVisible, false, 'learner navigation stays hidden before onboarding is complete');
    assert.equal(geometry.parent, 'BODY', 'an open mobile sheet must be a direct child of <body>, not nested inside its field — see "mobile onboarding dropdown never overlaps a sibling field" below for why');
    assert.ok(geometry.menuBottom <= geometry.viewportHeight - 20, `dropdown must remain inside the viewport: ${JSON.stringify(geometry)}`);
    await context.close();
  });

  // Real bug (founder-reported, reproduced on real-device screenshots at
  // 360/390px): opening "Niveau" showed "Objectif pédagogique" bleeding on
  // top of it instead of its own field's options. Root cause — confirmed by
  // walking document.elementsFromPoint() at the overlapping coordinates
  // before the fix: #access.view.active carries a CSS fade-in animation
  // (`animation: dda-access-enter`), which establishes a stacking context.
  // That traps the mobile sheet's position:fixed/z-index:100 inside its own
  // field's local stacking order (z-index:2) instead of letting it escape to
  // the page root the way position:fixed visually promises — so a LATER
  // field's trigger, sharing the identical z-index, paints on top of an
  // EARLIER field's open sheet. The fix reparents the open sheet to <body>.
  await test('mobile onboarding dropdown never overlaps a sibling field (founder-reported overlap bug)', async () => {
    const context = await freshContext(browser, { width: 360, height: 780 });
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#access`);
    await fillSignup(page);
    await page.waitForSelector('#onboarding-form:not([hidden])');
    await page.click('[data-select-for="level"] .dda-select-trigger');
    await page.waitForTimeout(220);
    const result = await page.evaluate(() => {
      const goalTrigger = document.querySelector('[data-select-for="goal"] .dda-select-trigger');
      const r = goalTrigger.getBoundingClientRect();
      const topElement = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return {
        topElementIsGoalTrigger: topElement === goalTrigger,
        topElementInsideLevelMenu: Boolean(topElement.closest('#level-dda-menu')),
        levelMenuOptionTexts: [...document.querySelectorAll('#level-dda-menu .dda-select-option')].map(o => o.textContent)
      };
    });
    assert.equal(result.topElementIsGoalTrigger, false, '"Objectif pédagogique" must never paint on top of an open "Niveau" sheet');
    assert.equal(result.topElementInsideLevelMenu, true, 'the open "Niveau" sheet must legitimately cover the rest of the screen while open, like any modal bottom sheet');
    assert.deepEqual(result.levelMenuOptionTexts, ['Choisir', 'Débutant', 'Intermédiaire', 'Avancé'], 'the open sheet must only ever show its own field\'s options');
    await context.close();
  });

  console.log('\n-- E. M0.1 (exercice + quiz) --');

  await test('answering the M0.1 exercise correctly unlocks the quiz and marks exerciseComplete', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await completeSignupFlow(page);
    // M0.1's exercise now lives in the "Exercice/Quiz" tab (hidden by
    // default) — open it before the question is clickable.
    await openLessonExerciseTab(page);
    const correctExercise = page.locator('[data-question="exercise"] button[data-correct="true"]').first();
    await correctExercise.scrollIntoViewIfNeeded();
    await correctExercise.click();
    const state = await page.evaluate(() => window.DDA.load());
    assert.equal(state.lessons['M0.1'].exerciseComplete, true);
    await context.close();
  });

  await test('completing the M0.1 quiz correctly marks quizComplete and reveals the result card', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await completeSignupFlow(page);
    await openLessonExerciseTab(page);
    await page.locator('[data-question="exercise"] button[data-correct="true"]').first().click();
    const quizButton = page.locator('#quiz-block [data-question] button[data-correct="true"]').first();
    await quizButton.scrollIntoViewIfNeeded();
    await quizButton.click();
    const state = await page.evaluate(() => window.DDA.load());
    assert.equal(state.lessons['M0.1'].quizComplete, true);
    assert.equal(await page.isHidden('#result-card'), false);
    await context.close();
  });

  console.log('\n-- F. Acquisition V1 — capture --');

  await test('UTM params are captured once into state.acquisition with a pseudonymous visitorId', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await page.goto(`${BASE}/?utm_source=newsletter&utm_medium=email&utm_campaign=launch-2026-09-27#landing`);
    const acquisition = await page.evaluate(() => window.DDA.load().acquisition);
    assert.equal(acquisition.source, 'newsletter');
    assert.equal(acquisition.medium, 'email');
    assert.equal(acquisition.campaign, 'launch-2026-09-27');
    assert.equal(typeof acquisition.visitorId, 'string');
    assert.ok(acquisition.visitorId.length > 0);
    await context.close();
  });

  await test('acquisition keeps only known route fragments and scrubs query values from the address bar', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await page.goto(`${BASE}/?utm_source=ada%40example.com&utm_campaign=launch#landing`);
    const result = await page.evaluate(() => {
      const state = window.DDA.load();
      const unsafe = window.DDA.save({ ...state, acquisition: { ...state.acquisition, landingPath: '#richard-darius@example.com', visitorId: 'ada@example.com' } });
      const safe = window.DDA.save({ ...unsafe, acquisition: { ...unsafe.acquisition, landingPath: '#lesson-m02' } });
      return {
        url: location.href,
        query: location.search,
        capturedRoute: state.acquisition.landingPath,
        unsafeRoute: unsafe.acquisition.landingPath,
        unsafeVisitorId: unsafe.acquisition.visitorId,
        safeRoute: safe.acquisition.landingPath
      };
    });
    assert.equal(result.query, '', 'captured UTM parameters must not remain in the address bar');
    assert.equal(result.url.includes('ada%40example.com'), false, 'the address bar must not retain an email-like attribution value');
    assert.equal(result.capturedRoute, '#landing');
    assert.equal(result.unsafeRoute, null, 'arbitrary fragments are not persisted as acquisition data');
    assert.equal(result.unsafeVisitorId, null, 'caller-controlled PII cannot become an analytics identifier');
    assert.equal(result.safeRoute, '#lesson-m02', 'a known product route remains available for attribution');
    await context.close();
  });

  await test('UTM values containing an email or phone number are omitted before state persistence and analytics props', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await page.goto(`${BASE}/?utm_source=ada%40example.com&utm_medium=email&utm_campaign=tel-2250700000000-launch-2026-09-27#landing`);
    const { acquisition, entry } = await page.evaluate(() => ({
      acquisition: window.DDA.load().acquisition,
      entry: window.DDAAnalytics.getDebugQueue().find(event => event.localName === 'landing_visit')
    }));
    assert.equal(acquisition.source, null, 'email-like UTM source must not be persisted');
    assert.equal(acquisition.medium, 'email');
    assert.equal(acquisition.campaign, null, 'a phone number embedded in a campaign label must not be persisted');
    assert.equal(JSON.stringify(acquisition).includes('ada@example.com'), false);
    assert.equal(JSON.stringify(acquisition).includes('2250700000000'), false);
    assert.ok(entry, 'landing_visit should reach the analytics adapter');
    assert.equal('source' in entry.props, false);
    assert.equal(entry.props.medium, 'email');
    assert.equal('campaign' in entry.props, false);
    assert.equal(JSON.stringify(entry).includes('ada@example.com'), false);
    assert.equal(JSON.stringify(entry).includes('2250700000000'), false);
    await context.close();
  });

  await test('unrecognized free-text attribution values are rejected even when they contain no email or phone', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await page.goto(`${BASE}/?utm_source=Richard&utm_medium=email&utm_campaign=richard-project#landing`);
    const result = await page.evaluate(() => ({
      acquisition: window.DDA.load().acquisition,
      event: window.DDAAnalytics.getDebugQueue().find(entry => entry.localName === 'landing_visit')
    }));
    assert.equal(result.acquisition.source, null, 'a free-text name is not a source taxonomy value');
    assert.equal(result.acquisition.campaign, null, 'unapproved campaign strings are not persisted');
    assert.equal(result.event.props.source, undefined, 'analytics repeats the allowlist at the transport boundary');
    assert.equal(result.event.props.campaign, undefined);
    assert.equal(result.event.props.medium, 'email', 'known categorical values remain measurable');
    await context.close();
  });

  await test('referrer attribution keeps only a credential-free HTTP(S) origin', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await page.goto(`${BASE}/#landing`);
    const acquisition = await page.evaluate(() => {
      const state = window.DDA.load();
      return window.DDA.captureAcquisition({
        ...state,
        acquisition: { ...state.acquisition, visitorId: null }
      }, {
        source: 'newsletter',
        medium: 'email',
        campaign: 'launch',
        referrer: 'https://ada%40example.com:secret@referrer.example/path?email=ada%40example.com#phone-2250700000000'
      }).acquisition;
    });
    assert.equal(acquisition.referrer, 'https://referrer.example');
    assert.equal(JSON.stringify(acquisition).includes('ada@example.com'), false);
    assert.equal(JSON.stringify(acquisition).includes('secret'), false);
    assert.equal(JSON.stringify(acquisition).includes('2250700000000'), false);
    await context.close();
  });

  await test('first-touch attribution is preserved across a later visit with different UTM params', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await page.goto(`${BASE}/?utm_source=newsletter&utm_medium=email&utm_campaign=launch#landing`);
    const first = await page.evaluate(() => window.DDA.load().acquisition);
    await page.goto(`${BASE}/?utm_source=facebook&utm_medium=cpc&utm_campaign=retarget#landing`);
    const second = await page.evaluate(() => window.DDA.load().acquisition);
    assert.equal(second.visitorId, first.visitorId);
    assert.equal(second.source, 'newsletter');
    assert.equal(second.campaign, 'launch');
    await context.close();
  });

  await test('no email, name or PII is ever present in state.acquisition', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await completeSignupFlow(page, { firstName: 'Ada', email: 'ada@example.com' });
    const acquisition = await page.evaluate(() => window.DDA.load().acquisition);
    const serialized = JSON.stringify(acquisition);
    assert.equal(serialized.includes('ada@example.com'), false);
    assert.equal(serialized.includes('Ada'), false);
    await context.close();
  });

  console.log('\n-- G. Analytics adapter — funnel + data minimization --');

  await test('landing_visit reaches the analytics adapter with only safe acquisition props', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await page.goto(`${BASE}/?utm_source=newsletter&utm_medium=email&utm_campaign=launch#landing`);
    const queue = await page.evaluate(() => window.DDAAnalytics.getDebugQueue());
    const entry = queue.find(e => e.localName === 'landing_visit');
    assert.ok(entry, 'landing_visit should reach the adapter');
    assert.equal(entry.externalName, 'landing_visit');
    assert.equal(entry.props.source, 'newsletter');
    assert.equal(entry.props.campaign, 'launch');
    assert.equal('level' in entry.props, false);
    assert.equal('goal' in entry.props, false);
    await context.close();
  });

  await test('PostHog transport applies the UTM privacy filter even to unsanitized caller props', async () => {
    const context = await freshContext(browser);
    await context.addInitScript(() => {
      window.__posthogCalls = [];
      window.DDA_ANALYTICS_CONFIG = { posthogKey: 'playwright-test-key', posthogHost: 'https://analytics.test' };
    });
    const page = await context.newPage();
    let analyticsLoadedWithUrl = '';
    await page.route('https://analytics.test/static/array.js', route => {
      return route.fulfill({
        status: 200,
        contentType: 'application/javascript',
        body: 'window.posthog = { init: (...args) => window.__posthogCalls.push({ method: "init", args }), identify: (...args) => window.__posthogCalls.push({ method: "identify", args }), capture: (...args) => window.__posthogCalls.push({ method: "capture", args }) };'
      });
    });
    await page.goto(`${BASE}/?utm_source=ada%40example.com&utm_medium=email#landing`);
    // The test stub already provides window.posthog, so no script request is
    // required. Read the browser URL after public.js has removed raw UTM data.
    analyticsLoadedWithUrl = page.url();
    await waitForPageState(page, () => window.DDAAnalytics?.getTransport() === 'posthog', { description: 'PostHog analytics transport' });
    await page.evaluate(() => window.DDAAnalytics.send('landing_visit', {
      source: 'ada@example.com',
      medium: '+225 07 00 00 00 00',
      campaign: 'launch-2026',
      referrer: 'https://referrer.example/path?email=ada%40example.com#phone-2250700000000',
      visitorId: window.DDA.load().acquisition.visitorId,
      view: 'ada@example.com',
      position: 'mobile_sticky',
      broker: 'XM',
      section: 'free',
      step: 'private-note@example.com'
    }));
    const calls = await page.evaluate(() => window.__posthogCalls);
    const capture = calls.findLast(call => call.method === 'capture');
    assert.ok(capture, 'the mocked PostHog transport should receive a capture call');
    assert.equal(capture.args[0], 'landing_visit');
    assert.equal(new URL(analyticsLoadedWithUrl).search, '', 'the analytics script must not see raw UTM query values');
    assert.equal(analyticsLoadedWithUrl.includes('ada%40example.com'), false);
    assert.deepEqual(capture.args[1], {
      campaign: 'launch-2026', referrer: 'https://referrer.example',
      position: 'mobile_sticky', broker: 'XM', section: 'free'
    });
    assert.equal(JSON.stringify(calls).includes('ada@example.com'), false);
    assert.equal(JSON.stringify(calls).includes('2250700000000'), false);
    assert.equal(JSON.stringify(calls).includes('/path?'), false);
    assert.equal(JSON.stringify(calls).includes('private-note'), false, 'unrecognized keys and free-text values are dropped');
    await context.close();
  });

  await test('Final pre-launch audit (2026-11): with no window.DDA_ANALYTICS_CONFIG set, dda-analytics.js fetches the PostHog key from the BFF instead of staying stuck in debug mode forever', async () => {
    const context = await freshContext(browser);
    await context.addInitScript(() => { window.DDA_BFF_BASE_URL = 'https://bff.test'; });
    await context.route('https://bff.test/v1/analytics/config', route => route.fulfill({
      status: 200, contentType: 'application/json', body: JSON.stringify({ posthogKey: 'remote-test-key', posthogHost: 'https://analytics.test' })
    }));
    await context.route('https://analytics.test/static/array.js', route => route.fulfill({
      status: 200, contentType: 'application/javascript', body: 'window.posthog = { init(){}, identify(){}, capture(){} };'
    }));
    const page = await context.newPage();
    await page.goto(`${BASE}/#landing`);
    await waitForPageState(page, () => window.DDAAnalytics?.getTransport() === 'posthog', { description: 'PostHog transport via the remote BFF config' });
    assert.equal(await page.evaluate(() => window.DDA_ANALYTICS_CONFIG), undefined, 'the key is never written into the global the app code reads, only used internally');
    await context.close();
  });

  await test('Final pre-launch audit (2026-11): no BFF configured on this host (bare static hosting) never breaks analytics -- it just stays in debug mode, exactly as before', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await page.goto(`${BASE}/#landing`);
    const transport = await page.evaluate(() => window.DDAAnalytics.getTransport());
    assert.equal(transport, 'debug', 'no DDA_BFF_BASE_URL on this host means the remote-config fetch is skipped entirely, not attempted and failed');
    const queue = await page.evaluate(() => window.DDAAnalytics.getDebugQueue());
    assert.ok(queue.some(e => e.localName === 'landing_visit'), 'events still record locally while no key is configured anywhere');
    await context.close();
  });

  await test('signup forwards to the adapter as onboarding_completed without level/goal/name/email', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await completeSignupFlow(page, { firstName: 'Ada', email: 'ada@example.com' });
    const queue = await page.evaluate(() => window.DDAAnalytics.getDebugQueue());
    const entry = queue.find(e => e.localName === 'onboarding_complete');
    assert.ok(entry, 'onboarding_complete should reach the adapter');
    // Renamed from the legacy external name 'dda_signup' (Lot H) to match the
    // DDA Product & Conversion Alignment Audit's event dictionary.
    assert.equal(entry.externalName, 'onboarding_completed');
    assert.equal('level' in entry.props, false);
    assert.equal('goal' in entry.props, false);
    assert.equal(JSON.stringify(entry).includes('ada@example.com'), false);
    assert.equal(JSON.stringify(entry).includes('Ada'), false);
    await context.close();
  });

  await test('Revenue & Activation Phase 6: Premium funnel events (membership view + CTA click + checkout start) are now forwardable, not stuck in the local debug queue', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await completeSignupFlow(page, { firstName: 'Ada', email: 'ada@example.com' });
    await page.click('.sidebar .sidebar-premium-card [data-view="membership"]');
    await page.click('#premium-subscribe-cta');
    const queue = await page.evaluate(() => window.DDAAnalytics.getDebugQueue());
    const viewed = queue.filter(e => e.localName === 'view_opened' && e.props?.view === 'membership').pop();
    assert.ok(viewed, 'a membership view_opened should have reached the adapter');
    assert.equal(viewed.externalName, 'view_opened', 'the Premium page visit step of the funnel must now be forwardable');
    const clicked = queue.find(e => e.localName === 'premium_subscribe_cta_clicked');
    assert.ok(clicked, 'clicking the subscribe CTA should fire a trackEvent, even when the BFF is disabled and it falls back to the waitlist');
    assert.equal(clicked.externalName, 'premium_subscribe_cta_clicked');
    await context.close();
  });

  await test('purely local product-analytics events (e.g. exercise_attempt) never reach the external event map', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await completeSignupFlow(page);
    await openLessonExerciseTab(page);
    await page.locator('[data-question="exercise"] button[data-correct="true"]').first().click();
    const queue = await page.evaluate(() => window.DDAAnalytics.getDebugQueue());
    const entry = queue.find(e => e.localName === 'exercise_attempt');
    assert.ok(entry, 'exercise_attempt should have reached the adapter boundary');
    assert.equal(entry.externalName, null, 'exercise_attempt must never be forwarded externally');
    assert.equal(entry.sent, false);
    await context.close();
  });

  await test('activation_v1 fires exactly once, the first time M0.1 quiz completes', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await completeSignupFlow(page);
    await openLessonExerciseTab(page);
    await page.locator('[data-question="exercise"] button[data-correct="true"]').first().click();
    const quizButton = page.locator('#quiz-block [data-question] button[data-correct="true"]').first();
    await quizButton.scrollIntoViewIfNeeded();
    await quizButton.click();
    const state = await page.evaluate(() => window.DDA.load());
    const localActivations = state.events.filter(e => e.name === 'activation_v1');
    const queue = await page.evaluate(() => window.DDAAnalytics.getDebugQueue());
    const forwarded = queue.filter(e => e.localName === 'activation_v1');
    assert.equal(localActivations.length, 1);
    assert.equal(forwarded.length, 1);
    assert.equal(forwarded[0].externalName, 'activation_v1');
    await context.close();
  });

  console.log('\n-- H. Broker Hub --');

  await test('Deriv, HFM, XM and Weltrade are all present with strictly identical structure', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await completeSignupFlow(page);
    // The app only re-routes via showView() calls (nav clicks), not via hash
    // changes without a full reload (documented navigation debt, DDA_ROUTE_MAP.md)
    // — so reaching #brokers here means clicking the real nav item, like a user.
    await page.click('.sidebar .nav-item[data-view="brokers"]');
    assert.equal(await page.evaluate(() => document.querySelector('.view.active')?.id), 'brokers');
    const rows = await page.evaluate(() => Array.from(document.querySelectorAll('.broker-row')).map(row => ({
      broker: row.dataset.broker,
      hasVerificationBadge: Boolean(row.querySelector('.verification')),
      hasDetailButton: Boolean(row.querySelector('.broker-detail')),
      featured: row.classList.contains('featured') || row.classList.contains('recommended')
    })));
    const brokers = rows.map(r => r.broker).sort();
    assert.deepEqual(brokers, ['Deriv', 'HFM', 'Weltrade', 'XM']);
    assert.ok(rows.every(r => r.hasVerificationBadge && r.hasDetailButton && !r.featured), 'every broker row must carry the same honest, non-featured treatment');
    await context.close();
  });

  await test('clicking a broker card fires broker_selected with the right broker, never affiliate_link_click', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await completeSignupFlow(page);
    await page.click('.sidebar .nav-item[data-view="brokers"]');
    await page.locator('.broker-row[data-broker="XM"] .broker-detail').click();
    const state = await page.evaluate(() => window.DDA.load());
    const selected = state.events.find(e => e.name === 'broker_selected');
    assert.ok(selected);
    assert.equal(selected.metadata.broker, 'XM');
    assert.equal(state.events.some(e => e.name === 'affiliate_link_click'), false);
    await context.close();
  });

  console.log('\n-- I. Landing — public surface --');

  await test('#landing hides sidebar, topbar, mobile nav and the prototype banner', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await page.goto(`${BASE}/#landing`);
    const visibility = await page.evaluate(() => ({
      sidebar: document.querySelector('.sidebar') ? getComputedStyle(document.querySelector('.sidebar')).display : 'none',
      topbar: document.querySelector('.topbar') ? getComputedStyle(document.querySelector('.topbar')).display : 'none',
      mobileNav: document.querySelector('.mobile-nav') ? getComputedStyle(document.querySelector('.mobile-nav')).display : 'none',
      banner: document.querySelector('.prototype-banner') ? getComputedStyle(document.querySelector('.prototype-banner')).display : 'none'
    }));
    assert.equal(visibility.sidebar, 'none');
    assert.equal(visibility.topbar, 'none');
    assert.equal(visibility.mobileNav, 'none');
    assert.equal(visibility.banner, 'none');
    await context.close();
  });

  await test('the landing "ecosystem" strip never shows a feature as "Actif" unless it is genuinely rendered — regression guard for the misleading banner fixed 2026-11-21', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await page.goto(`${BASE}/`);
    const strip = page.locator('.dda-ecosystem-strip');
    if (await strip.count() > 0) {
      assert.equal(await strip.first().isVisible(), false, 'the ecosystem strip\'s chips are hardcoded "Actif"/price labels (DDA Lab, Marchés & BRVM, DDA Premium) — it must stay hidden until those claims are genuinely true, never shown by accident');
    }
    const visibleActiveChips = page.locator('.dda-ecosystem-chip:visible');
    assert.equal(await visibleActiveChips.count(), 0, 'no chip claiming "Actif" may ever be visible on the public landing page while the strip is not a validated, real status indicator');
    await context.close();
  });

  await test('#access still shows its chrome as before (landing does not leak into other views)', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#access`);
    const topbarDisplay = await page.evaluate(() => getComputedStyle(document.querySelector('.topbar')).display);
    assert.notEqual(topbarDisplay, 'none');
    await context.close();
  });

  await test('a first-time anonymous visitor with no hash lands on #landing, and its CTA reaches #access', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await page.goto(`${BASE}/`);
    assert.equal(await page.evaluate(() => document.getElementById('landing')?.classList.contains('active')), true);
    await page.click('#landing [data-view="access"]');
    await page.waitForURL('**/academy.html#access');
    assert.equal(await page.evaluate(() => document.querySelector('.view.active')?.id), 'access');
    await context.close();
  });

  console.log('\n-- I. Landing — scène WebGL réelle --');

  await test('landing 3D scene runs WebGL perspective on desktop/mobile and respects visibility, motion and data preferences', async () => {
    const webglBrowser = await chromium.launch({ args: ['--enable-webgl', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
    try {
      for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
        const context = await webglBrowser.newContext({ viewport });
        const page = await context.newPage();
        const pageErrors = [];
        page.on('pageerror', error => pageErrors.push(error.message));
        try {
          await page.emulateMedia({ reducedMotion: 'no-preference' });
          await page.goto(`${BASE}/#landing`);
          await page.locator('[data-landing-3d-canvas]').waitFor({ state: 'attached' });
          await page.waitForFunction(() => {
            const scene = document.querySelector('#landing .landing-3d-scene');
            return scene?.dataset.sceneState === 'webgl' && Number(scene.dataset.sceneFrames || 0) > 1;
          }, null, { timeout: 10000 });

          const rendered = await page.evaluate(() => {
            const scene = document.querySelector('#landing .landing-3d-scene');
            const canvas = scene.querySelector('canvas');
            const rect = canvas.getBoundingClientRect();
            return {
              state: scene.dataset.sceneState,
              mode: scene.dataset.sceneMode,
              frames: Number(scene.dataset.sceneFrames || 0),
              width: Math.round(rect.width),
              height: Math.round(rect.height),
              bufferWidth: canvas.width,
              bufferHeight: canvas.height,
              visibleInFirstFold: rect.top < window.innerHeight && rect.bottom > 0,
              horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth,
              hasWebGL: Boolean(canvas.getContext('webgl'))
            };
          });
          assert.equal(rendered.state, 'webgl', 'the scene must initialize the shader-based renderer');
          assert.equal(rendered.mode, 'animated', 'default motion preference runs the 3D scene');
          assert.ok(rendered.frames > 1, 'the perspective scene must render multiple animation frames');
          assert.ok(rendered.width > 200 && rendered.height > 150, 'the scene must have visible desktop/mobile dimensions');
          assert.ok(rendered.bufferWidth > 0 && rendered.bufferHeight > 0 && rendered.hasWebGL, 'the canvas must own a live WebGL drawing buffer');
          assert.equal(rendered.horizontalOverflow, false, 'the reflowed hero must not introduce horizontal overflow');
          if (viewport.width < 500) assert.equal(rendered.visibleInFirstFold, true, 'mobile visitors should see the 3D scene in the first viewport');

          await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
          await page.waitForFunction(() => document.querySelector('.landing-3d-scene')?.dataset.sceneMode === 'paused-offscreen');
          await page.waitForTimeout(250);
          const pausedFrames = await page.locator('.landing-3d-scene').getAttribute('data-scene-frames');
          await page.waitForTimeout(250);
          assert.equal(await page.locator('.landing-3d-scene').getAttribute('data-scene-frames'), pausedFrames, 'offscreen animation must stop advancing frames');

          await page.evaluate(() => window.scrollTo(0, 0));
          await page.waitForFunction(() => document.querySelector('.landing-3d-scene')?.dataset.sceneMode === 'animated');
          await page.emulateMedia({ reducedMotion: 'reduce' });
          await page.waitForFunction(() => document.querySelector('.landing-3d-scene')?.dataset.sceneMode === 'static-reduced-motion');
          await page.evaluate(() => document.body.classList.add('low-data'));
          await page.waitForFunction(() => document.querySelector('.landing-3d-scene')?.dataset.sceneMode === 'static-low-data');
          assert.deepEqual(pageErrors, [], 'the scene must not raise browser runtime errors');
        } finally {
          await context.close();
        }
      }
    } finally {
      await webglBrowser.close();
    }
  });

  console.log('\n-- J. Full funnel proof: landing → access → onboarding → M0.1 → activation --');

  await test('a single visitorId is traceable end-to-end through the full acquisition funnel', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();

    await page.goto(`${BASE}/?utm_source=youtube&utm_medium=video&utm_campaign=m0-launch#landing`);
    await page.click('#landing [data-view="access"]');
    await fillSignup(page, { firstName: 'Fatou', email: 'fatou@example.com' });
    await fillOnboarding(page);
    await page.waitForSelector('.view.active#lesson');
    await page.click('.sidebar .nav-item[data-view="brokers"]');
    await page.locator('.broker-row[data-broker="Deriv"] .broker-detail').click();
    await page.click('.sidebar .nav-item[data-view="lesson"]');
    await openLessonExerciseTab(page);
    await page.locator('[data-question="exercise"] button[data-correct="true"]').first().click();
    const quizButton = page.locator('#quiz-block [data-question] button[data-correct="true"]').first();
    await quizButton.scrollIntoViewIfNeeded();
    await quizButton.click();

    const { visitorId, queue } = await page.evaluate(() => ({
      visitorId: window.DDA.load().acquisition.visitorId,
      queue: window.DDAAnalytics.getDebugQueue()
    }));

    const forwardedNames = queue.filter(e => e.externalName).map(e => e.externalName);
    assert.ok(forwardedNames.includes('landing_visit'));
    // Renamed from the legacy external name 'dda_signup' (Lot H) to match the
    // DDA Product & Conversion Alignment Audit's event dictionary.
    assert.ok(forwardedNames.includes('onboarding_completed'));
    assert.ok(forwardedNames.includes('broker_selected'));
    assert.ok(forwardedNames.includes('activation_v1'));
    assert.equal(forwardedNames.includes('affiliate_link_click'), false);

    const funnelEvents = queue.filter(e => e.externalName);
    assert.ok(funnelEvents.every(e => e.distinctId === visitorId), 'every funnel event must carry the same visitorId');
    assert.ok(funnelEvents.every(e => !JSON.stringify(e).includes('fatou@example.com') && !JSON.stringify(e).includes('Fatou')), 'no PII may ever reach the adapter');

    const order = forwardedNames.filter(n => ['landing_visit', 'onboarding_completed', 'broker_selected', 'activation_v1'].includes(n));
    assert.deepEqual(order, ['landing_visit', 'onboarding_completed', 'broker_selected', 'activation_v1'], 'funnel steps must be recorded in the real order they happened');

    await context.close();
  });


  console.log('\n-- K. Fin du curriculum authored — cohérence M1 complète --');

  await test('M1.3 completed leaves no phantom lesson and keeps M2 honestly coming soon', async () => {
    const context = await freshContext(browser);
    // docs/RISK_REGISTER.md R-04 fix: M1.1/M1.2/M1.3's real content now
    // only ever arrives from the authenticated BFF (never embedded in the
    // public bundle any more), so this learner's claimed M1 completion is
    // only honest with a real, server-confirmed advanced_modules
    // entitlement behind it — exactly the additive, membership-independent
    // grant the admin-entitlements layer exists to make possible. Local
    // plan stays 'free': the point of this fixture is that an entitlement
    // can unlock advanced_modules on its own, with no Premium plan at all.
    await context.addInitScript(() => { window.DDA_BFF_BASE_URL = 'https://bff.test'; });
    await context.route('https://bff.test/v1/me', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ user_id: 'u1', email: 'ada@example.com', display_name: 'Ada', ref: null })
    }));
    await context.route('https://bff.test/v1/m1/preview', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ resource: 'm1_preview', entitlement: 'advanced_modules', server_authorized: true })
    }));
    for (const id of ['M1.1', 'M1.2', 'M1.3']) {
      await context.route(`https://bff.test/v1/m1/content/${id}`, route => route.fulfill({
        status: 200, contentType: 'application/json', body: JSON.stringify({ lesson: M1_CONTENT[id] })
      }));
    }
    // A deliberately narrow lessons object (only the 6 authored M0/M1 ids —
    // never seedLocalLearner's full id set, which also seeds a default,
    // untouched 'MBRVM.1' key): any key at all for 'MBRVM.1' makes
    // bootAcademyAfterSessionCheck's savedLessons check
    // (/^MBRVM\./.test(id)) true, which lazy-loads the independent BRVM
    // lesson and makes it a second, legitimate "next actionable" item —
    // not a bug, but not what this fixture is testing either. Written to
    // all three storage-scope keys because hydrateRemoteSession() switches
    // to the BFF user-id-keyed namespace (DDA.setStorageScope('u1')) the
    // moment /v1/me resolves — a seed at only the unscoped key would be
    // invisible there.
    await context.addInitScript(() => {
      const done = { lessonViewed: true, exerciseComplete: true, quizComplete: true };
      const seededState = JSON.stringify({
        schemaVersion: 4,
        user: { id: 'u1', name: 'Ada', email: 'ada@example.com', mode: 'device-demo' },
        membership: { plan: 'free', status: 'demo' },
        onboarding: { level: 'Débutant', goal: 'Comprendre les marchés', time: '10 minutes par jour', complete: true },
        lessons: { 'M0.1': done, 'M0.2': done, 'M0.3': done, 'M1.1': done, 'M1.2': done, 'M1.3': done },
        journal: { entries: [], plan: {} },
        preferences: { lowData: false, reminders: false },
        events: [],
        acquisition: {},
        updatedAt: null
      });
      ['dda-prototype-state-v4', 'dda-prototype-state-v4:guest', 'dda-prototype-state-v4:user:u1']
        .forEach(key => localStorage.setItem(key, seededState));
    });
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#dashboard`);
    await page.waitForSelector('#dashboard.view.active');
    // The M1 lazy group's own fetch (triggered because saved progress
    // already names an M1.* lesson — see bootAcademyAfterSessionCheck in
    // dist/app.js) is asynchronous; give it a moment to resolve and
    // refresh the curriculum before reading module status below.
    await page.waitForFunction(() => window.DDA?.curriculum?.modules?.find(m => m.id === 'M1')?.lessons?.length === 3);
    await page.waitForSelector('#dashboard.view.active');

    const productState = await page.evaluate(() => ({
      active: document.querySelector('.view.active')?.id,
      next: window.DDALearning.nextActionable(window.DDA.curriculum, window.DDA.load()),
      m0: window.DDALearning.moduleStatus(window.DDA.curriculum, 'M0', window.DDA.load()),
      m1: window.DDALearning.moduleStatus(window.DDA.curriculum, 'M1', window.DDA.load()),
      m2: window.DDALearning.moduleStatus(window.DDA.curriculum, 'M2', window.DDA.load()),
      terminalTitle: document.getElementById('terminal-lead-title')?.textContent?.trim(),
      terminalIndex: document.getElementById('lesson-index-label')?.textContent?.trim(),
      primaryView: document.getElementById('lesson-primary-action')?.dataset?.view,
      progressNext: document.getElementById('progress-next-step')?.textContent?.trim()
    }));

    assert.equal(productState.active, 'dashboard');
    assert.equal(productState.next, null, 'there must be no fabricated next lesson after M1.3');
    assert.equal(productState.m0, 'completed');
    assert.equal(productState.m1, 'completed');
    assert.equal(productState.m2, 'coming_soon');
    assert.equal(productState.terminalTitle, 'Toutes les leçons disponibles sont validées.');
    assert.equal(productState.terminalIndex, 'PARCOURS DISPONIBLE · LEÇONS VALIDÉES', 'Terminal completion label must remain learner-facing after all authored lessons are validated');
    assert.equal(productState.primaryView, 'journal', 'with an empty journal, the honest daily action is Journal — not a phantom lesson');
    assert.equal(productState.progressNext, 'Toutes les leçons disponibles sont validées. Ton prochain module sera bientôt disponible.');

    await page.click('.sidebar .nav-item[data-view="path"]');
    const pathState = await page.evaluate(() => ({
      active: document.querySelector('.view.active')?.id,
      module: document.querySelector('.journey-current-tag')?.textContent?.trim(),
      why: document.querySelector('.journey-current-why')?.textContent?.trim(),
      target: document.querySelector('.journey-current')?.dataset?.view
    }));
    assert.equal(pathState.active, 'path');
    assert.equal(pathState.module, 'Comprendre les marchés financiers');
    assert.ok(pathState.why.includes('Compétence validée'));
    assert.equal(pathState.target, 'lesson-m13', 'Parcours review target must be the last real authored lesson');

    await page.reload();
    assert.equal(await page.evaluate(() => window.DDALearning.nextActionable(window.DDA.curriculum, window.DDA.load())), null, 'completion state must survive reload');
    await context.close();
  });

  console.log('\n-- L. Landing — Private Alpha acquisition readiness --');

  await test('#landing demonstrates the real product (demo/steps/plans/guardrails) with no fabricated numbers', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await page.goto(`${BASE}/#landing`);

    const counts = await page.evaluate(() => ({
      demo: document.querySelectorAll('.landing-demo-grid article').length,
      problem: document.querySelectorAll('.landing-problem-list li').length,
      steps: document.querySelectorAll('.landing-steps-list li').length,
      plans: document.querySelectorAll('.landing-plan-card').length,
      guardrails: document.querySelectorAll('.landing-guardrail-list li').length,
      finalCtaView: document.querySelector('.landing-final-cta [data-view]')?.dataset?.view
    }));
    assert.ok(counts.demo >= 3, 'product demonstration must list several real screens');
    assert.ok(counts.problem >= 3, 'problem section must name concrete pain points');
    assert.ok(counts.steps >= 3 && counts.steps <= 5, 'how-it-works must stay to 3-5 steps per the mandate');
    assert.equal(counts.plans, 2, 'exactly Free and Premium, no invented third tier');
    assert.ok(counts.guardrails >= 3, 'trust section must state concrete guardrails');
    assert.equal(counts.finalCtaView, 'access', 'closing CTA must lead to the real signup entry point');

    const bodyText = await page.evaluate(() => document.getElementById('landing').textContent);
    assert.doesNotMatch(bodyText, /\d+[\s ]*(000|k)?\s*(utilisateurs|membres|apprenants|élèves)/i, 'no fabricated user-count claim');
    assert.doesNotMatch(bodyText, /gagnez|devenez rentable|rendement garanti|par jour\b.*FCFA/i, 'no financial-promise language');
    assert.doesNotMatch(bodyText, /témoignage|"[^"]{20,}"\s*[-—]\s*[A-Z]/i, 'no testimonial-shaped content');
    await context.close();
  });

  await test('landing market cards preserve the existing visitor access gate', async () => {
    const context = await freshContext(browser, { width: 390, height: 844 });
    const page = await context.newPage();
    await page.goto(`${BASE}/#landing`);
    assert.equal(await page.locator('.landing-market-card').count(), 5);
    await page.locator('.landing-market-card').first().click();
    await page.locator('#access.view.active').waitFor();
    assert.equal(await page.locator('#markets').evaluate(node => node.classList.contains('active')), false, 'anonymous visitors must not bypass the existing access gate');
    assert.equal(await page.locator('#access').isVisible(), true, 'the existing signup/access view is the visitor destination');
    await context.close();
  });

  await test('landing BRVM ticker stays hidden with no BFF configured', async () => {
    const context = await freshContext(browser, { width: 1440, height: 900 });
    const page = await context.newPage();
    await page.goto(`${BASE}/#landing`);
    await page.waitForSelector('#landing.view.active');
    assert.equal(await page.locator('#brvm-ticker').isHidden(), true, 'no DDA_BFF_BASE_URL on this host means the ticker never activates');
    await context.close();
  });

  await test('landing BRVM ticker stays hidden on an empty registry, distinctly from a service failure', async () => {
    const context = await freshContext(browser, { width: 1440, height: 900 });
    await context.addInitScript(() => { window.DDA_BFF_BASE_URL = 'https://bff.test'; });
    const page = await context.newPage();
    const infoLogs = [];
    page.on('console', message => { if (message.type() === 'info') infoLogs.push(message.text()); });
    await page.route('https://bff.test/v1/publications/brvm', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items: [] }) }));
    await page.goto(`${BASE}/#landing`);
    await page.waitForLoadState('networkidle');
    assert.equal(await page.locator('#brvm-ticker').isHidden(), true, 'empty registry never shows a placeholder banner');
    assert.ok(infoLogs.some(line => /no verified publication/.test(line)), 'empty registry is logged as reachable-but-empty, for diagnostics only');
    await context.close();
  });

  await test('landing BRVM ticker stays hidden and logs distinctly when the service fails', async () => {
    const context = await freshContext(browser, { width: 1440, height: 900 });
    await context.addInitScript(() => { window.DDA_BFF_BASE_URL = 'https://bff.test'; });
    const page = await context.newPage();
    const infoLogs = [];
    page.on('console', message => { if (message.type() === 'info') infoLogs.push(message.text()); });
    await page.route('https://bff.test/v1/publications/brvm', route => route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ code: 'publications_unavailable' }) }));
    await page.goto(`${BASE}/#landing`);
    await page.waitForLoadState('networkidle');
    assert.equal(await page.locator('#brvm-ticker').isHidden(), true, 'a service failure must never surface as a visible banner');
    assert.ok(infoLogs.some(line => /unavailable/.test(line)), 'service failure is logged distinctly from an empty registry');
    assert.ok(!infoLogs.some(line => /no verified publication/.test(line)), 'a failure is never misreported as an empty registry');
    await context.close();
  });

  await test('landing BRVM ticker only shows verified, non-expired publications and links to the real document', async () => {
    const context = await freshContext(browser, { width: 1440, height: 900 });
    await context.addInitScript(() => { window.DDA_BFF_BASE_URL = 'https://bff.test'; });
    const page = await context.newPage();
    await page.route('https://bff.test/v1/publications/brvm', route => route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ items: [
        { id: 'pw-valid', title: 'Avis BRVM — fixture Playwright', source: 'Source de test', sourceUrl: 'https://source.test/', documentUrl: 'https://source.test/avis.pdf', referenceDate: '2026-10-20', retrievedAt: '2026-10-21T09:00:00.000Z', verificationStatus: 'verified', freshnessStatus: 'current', redistributionRights: 'authorized' },
        { id: 'pw-pending', title: 'Ne doit jamais apparaître — en attente', source: 'Source de test', sourceUrl: 'https://source.test/', documentUrl: 'https://source.test/pending.pdf', referenceDate: '2026-10-20', retrievedAt: '2026-10-21T09:00:00.000Z', verificationStatus: 'pending', freshnessStatus: 'current', redistributionRights: 'authorized' },
        { id: 'pw-stale', title: 'Ne doit jamais apparaître — expirée', source: 'Source de test', sourceUrl: 'https://source.test/', documentUrl: 'https://source.test/stale.pdf', referenceDate: '2026-10-20', retrievedAt: '2026-10-21T09:00:00.000Z', verificationStatus: 'verified', freshnessStatus: 'expired', redistributionRights: 'authorized' },
        { id: 'pw-insecure', title: 'Ne doit jamais apparaître — URL non HTTPS', source: 'Source de test', sourceUrl: 'https://source.test/', documentUrl: 'http://source.test/insecure.pdf', referenceDate: '2026-10-20', retrievedAt: '2026-10-21T09:00:00.000Z', verificationStatus: 'verified', freshnessStatus: 'current', redistributionRights: 'authorized' }
      ] })
    }));
    await page.goto(`${BASE}/#landing`);
    await page.waitForLoadState('networkidle');
    await page.locator('#brvm-ticker').getByText('Avis BRVM — fixture Playwright').waitFor();
    assert.equal(await page.locator('#brvm-ticker').isHidden(), false, 'at least one verified publication reveals the banner');
    assert.equal(await page.locator('.brvm-ticker-item').count(), 1, 'pending, expired and non-HTTPS rows are all rejected client-side');
    assert.equal(await page.locator('.brvm-ticker-item').first().getAttribute('href'), 'https://source.test/avis.pdf');
    assert.ok((await page.locator('.brvm-ticker-meta').first().textContent()).includes('2026-10-20'), 'reference date is shown');
    await context.close();
  });

  await test('landing BRVM ticker fits without horizontal overflow at 360/390/720/1440px', async () => {
    for (const width of [360, 390, 720, 1440]) {
      const context = await freshContext(browser, { width, height: 900 });
      await context.addInitScript(() => { window.DDA_BFF_BASE_URL = 'https://bff.test'; });
      const page = await context.newPage();
      await page.route('https://bff.test/v1/publications/brvm', route => route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ items: [
          { id: 'pw-valid', title: 'Avis BRVM — fixture Playwright pour la largeur ' + width, source: 'Source de test', sourceUrl: 'https://source.test/', documentUrl: 'https://source.test/avis.pdf', referenceDate: '2026-10-20', retrievedAt: '2026-10-21T09:00:00.000Z', verificationStatus: 'verified', freshnessStatus: 'current', redistributionRights: 'authorized' }
        ] })
      }));
      await page.goto(`${BASE}/#landing`);
      await page.waitForLoadState('networkidle');
      await page.locator('.brvm-ticker-item').first().waitFor();
      const dimensions = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
      assert.ok(dimensions[0] <= dimensions[1] + 1, `ticker does not cause horizontal overflow at ${width}px (${dimensions.join('/')})`);
      await context.close();
    }
  });

  await test('landing BRVM ticker never animates under prefers-reduced-motion, and never animates for a single item', async () => {
    const singleItem = { id: 'pw-valid', title: 'Avis BRVM — fixture unique', source: 'Source de test', sourceUrl: 'https://source.test/', documentUrl: 'https://source.test/avis.pdf', referenceDate: '2026-10-20', retrievedAt: '2026-10-21T09:00:00.000Z', verificationStatus: 'verified', freshnessStatus: 'current', redistributionRights: 'authorized' };
    const secondItem = { ...singleItem, id: 'pw-valid-2', title: 'Avis BRVM — fixture secondaire', documentUrl: 'https://source.test/avis-2.pdf' };

    const reducedMotionContext = await freshContext(browser, { width: 1440, height: 900 });
    await reducedMotionContext.addInitScript(() => { window.DDA_BFF_BASE_URL = 'https://bff.test'; });
    const reducedMotionPage = await reducedMotionContext.newPage();
    await reducedMotionPage.emulateMedia({ reducedMotion: 'reduce' });
    await reducedMotionPage.route('https://bff.test/v1/publications/brvm', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items: [singleItem, secondItem] }) }));
    await reducedMotionPage.goto(`${BASE}/#landing`);
    await reducedMotionPage.waitForLoadState('networkidle');
    await reducedMotionPage.locator('.brvm-ticker-item').first().waitFor();
    assert.equal(await reducedMotionPage.locator('#brvm-ticker.brvm-ticker-animated').count(), 0, 'prefers-reduced-motion disables the scroll animation even with multiple publications');
    await reducedMotionContext.close();

    const singleItemContext = await freshContext(browser, { width: 1440, height: 900 });
    await singleItemContext.addInitScript(() => { window.DDA_BFF_BASE_URL = 'https://bff.test'; });
    const singleItemPage = await singleItemContext.newPage();
    await singleItemPage.route('https://bff.test/v1/publications/brvm', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items: [singleItem] }) }));
    await singleItemPage.goto(`${BASE}/#landing`);
    await singleItemPage.waitForLoadState('networkidle');
    await singleItemPage.locator('.brvm-ticker-item').first().waitFor();
    assert.equal(await singleItemPage.locator('#brvm-ticker.brvm-ticker-animated').count(), 0, 'a single publication never needs to loop');
    assert.equal(await singleItemPage.locator('.brvm-ticker-item').count(), 1, 'the single item is still reachable without animation');
    await singleItemContext.close();
  });

  await test('BRVM publication gallery stays honestly empty and responsive without a BFF at 360/390px', async () => {
    for (const width of [360, 390]) {
      const context = await freshContext(browser, { width, height: 900 });
      await seedLocalLearner(context);
      const page = await context.newPage();
      await page.goto(`${ACADEMY_BASE}#markets`);
      await page.locator('#markets.view.active').waitFor();
      await page.getByText('Aucune publication vérifiée disponible').waitFor();
      const result = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        document: document.documentElement.scrollWidth,
        gallery: document.querySelector('#brvm-publications-list').scrollWidth,
        records: document.querySelectorAll('.brvm-publication-row').length,
        status: document.querySelector('#brvm-publications-list').getAttribute('aria-live')
      }));
      assert.equal(result.records, 0, 'no local or synthetic publication is rendered');
      assert.equal(result.status, 'polite');
      assert.ok(result.document <= result.viewport + 1, `document has no horizontal overflow at ${width}px (${result.document}/${result.viewport})`);
      assert.ok(result.gallery <= result.viewport + 1, `publication gallery fits at ${width}px`);
      await context.close();
    }
  });

  await test('BRVM gallery shows the empty state when the configured server returns no verified records', async () => {
    const context = await freshContext(browser, { width: 390, height: 844 });
    await seedLocalLearner(context);
    await context.addInitScript(() => { window.DDA_BFF_BASE_URL = 'https://bff.test'; });
    const page = await context.newPage();
    await page.route('https://bff.test/v1/publications/brvm', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items: [] }) }));
    await page.goto(`${ACADEMY_BASE}#markets`);
    await page.getByText('Aucune publication vérifiée disponible').waitFor();
    assert.equal(await page.locator('.brvm-publication-row').count(), 0);
    assert.equal(await page.locator('#brvm-publications-list a').count(), 0);
    await context.close();
  });

  await test('BRVM gallery renders only server-returned verified rows and escapes their text', async () => {
    const context = await freshContext(browser, { width: 390, height: 900 });
    await seedLocalLearner(context);
    await context.addInitScript(() => { window.DDA_BFF_BASE_URL = 'https://bff.test'; });
    const page = await context.newPage();
    let releaseResponse;
    const pendingResponse = new Promise(resolve => { releaseResponse = resolve; });
    await page.route('https://bff.test/v1/publications/brvm', async route => {
      await pendingResponse;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ items: [
        { id: 'pw-doc', title: 'Fixture Playwright — publication non réelle <img src=x onerror=alert(1)>', source: 'Source de test', sourceUrl: 'https://source.test/', documentUrl: 'https://source.test/document-test.pdf', referenceDate: '2026-10-15', retrievedAt: '2026-10-17T12:00:00.000Z', verificationStatus: 'verified', freshnessStatus: 'current', redistributionRights: 'authorized' },
        { id: 'pw-unverified', title: 'Fixture en attente — ne pas afficher', source: 'Source de test', sourceUrl: 'https://source.test/', documentUrl: 'https://source.test/pending.pdf', referenceDate: '2026-10-15', retrievedAt: '2026-10-17T12:00:00.000Z', verificationStatus: 'pending', freshnessStatus: 'current', redistributionRights: 'authorized' }
        ] })
      });
    });
    await page.goto(`${ACADEMY_BASE}#markets`);
    await page.getByText('Chargement des publications vérifiées').waitFor();
    releaseResponse();
    await page.getByText('Fixture Playwright — publication non réelle <img src=x onerror=alert(1)>').waitFor();
    assert.equal(await page.locator('.brvm-publication-row').count(), 1, 'pending row is excluded by client-side verification too');
    assert.equal(await page.getByText('Fixture en attente — ne pas afficher').count(), 0);
    assert.equal(await page.locator('.brvm-publication-row img').count(), 0, 'untrusted publication titles are rendered as text, not markup');
    assert.equal(await page.locator('.brvm-publication-row a').first().getAttribute('href'), 'https://source.test/document-test.pdf');
    assert.ok(await page.locator('.brvm-publication-row a[rel="noopener noreferrer"]').count() >= 2, 'document and source links open safely');
    await context.close();
  });

  await test('BRVM gallery distinguishes BFF failure from an empty registry and shows no links', async () => {
    const context = await freshContext(browser, { width: 360, height: 844 });
    await seedLocalLearner(context);
    await context.addInitScript(() => { window.DDA_BFF_BASE_URL = 'https://bff.test'; });
    const page = await context.newPage();
    await page.route('https://bff.test/v1/publications/brvm', route => route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ code: 'publications_unavailable' }) }));
    await page.goto(`${ACADEMY_BASE}#markets`);
    await page.getByText('Publications temporairement indisponibles').waitFor();
    assert.equal(await page.locator('.brvm-publication-row a').count(), 0, 'service failure cannot expose stale/fallback links');
    assert.equal(await page.getByText('Aucune publication vérifiée disponible').count(), 0, 'service failure is not misreported as an empty registry');
    const dimensions = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    assert.ok(dimensions[0] <= dimensions[1] + 1, `error state does not overflow at 360px (${dimensions.join('/')})`);
    await context.close();
  });

  await test('the Elite theme covers every route and remaining product surface', async () => {
    const context = await freshContext(browser, { width: 1440, height: 1000 });
    await seedLocalLearner(context);
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#progress`);
    await page.locator('#progress.view.active').waitFor();
    const theme = await page.evaluate(() => {
      const deepNavy = [6, 27, 71];
      const views = [...document.querySelectorAll('.view')].map(node => ({
        id: node.id,
        color: getComputedStyle(node).backgroundColor
      }));
      const selectors = '.prototype-banner,.access-card,.principle,.example-callout,.result-card,.result-stats,.certificate-mock,.practice-proof-row,.brvm-panel,.plan-card,.premium-lab-form,.premium-assessment-form,.broker-row,.support-contact,.support-faq-panel,.community-tile,.profile-panel,.preference-panel,.journal-panel,.journal-composer,.resource-feature,.journey-future-note,.mastery-context-note,.gate-card,.toast,.storage-warning';
      const surfaces = [...document.querySelectorAll(selectors)].map(node => {
        const style = getComputedStyle(node);
        const values = style.backgroundColor.match(/[\d.]+/g)?.map(Number) || [0, 0, 0, 0];
        const alpha = values.length > 3 ? values[3] : 1;
        const effective = values.slice(0, 3).map((channel, index) => channel * alpha + deepNavy[index] * (1 - alpha));
        return { selector: node.id || node.className, color: style.backgroundColor, luminanceCeiling: Math.max(...effective) };
      });
      const progressPhotoFilter = getComputedStyle(document.querySelector('#progress .view-photo-band .photo-fill')).filter;
      return { views, surfaces, progressPhotoFilter };
    });
    assert.ok(theme.views.length >= 24, `all app views must be audited (got ${theme.views.length})`);
    for (const view of theme.views) {
      assert.equal(view.color, 'rgb(6, 27, 71)', `${view.id} must use the resting Deep Navy canvas`);
    }
    assert.ok(theme.surfaces.length >= 20, `expected to inspect common page surfaces (got ${theme.surfaces.length})`);
    for (const surface of theme.surfaces) {
      assert.ok(surface.luminanceCeiling < 150, `${surface.selector} must not regress to a light/cream surface (${surface.color})`);
    }
    assert.match(theme.progressPhotoFilter, /saturate\(0\.68\)/, 'the Progress poster keeps an atmospheric feel while DDA color remains visible');
    await page.locator('.sidebar .nav-item[data-scroll-to="analysis-terminal"]').click();
    await page.locator('#dashboard.view.active').waitFor();
    await waitForElementInViewport(page, '#terminal-chart');
    assert.equal(await page.locator('.view.active').getAttribute('id'), 'dashboard', 'the desktop shortcut scrolls to the existing Terminal inside Dashboard');
    await context.close();
  });

  await test('DDA Aurora carries branded glass light and respects motion preferences', async () => {
    const context = await freshContext(browser, { width: 1440, height: 900 });
    await seedLocalLearner(context);
    const page = await context.newPage();
    await page.goto(`${BASE}/#landing`);
    const visuals = await page.evaluate(() => {
      const get = selector => document.querySelector(selector);
      const style = selector => getComputedStyle(get(selector));
      const views = [...document.querySelectorAll('.view')];
      return {
        viewsWithLightField: views.filter(node => getComputedStyle(node).backgroundImage.includes('radial-gradient')).length,
        viewCount: views.length,
        apertureLight: style('#landing .landing-aperture .photo-scrim').backgroundImage,
        stageMotion: style('#landing .landing-aperture .aperture-grid').animationName,
        reflectionMotion: getComputedStyle(get('#landing .landing-aperture'), '::after').animationName,
        glass: style('#landing .landing-market-card').backdropFilter,
        action: style('#landing .landing-actions .primary-action').backgroundImage,
        landingFeatureBackground: style('#landing .landing-free-grid article').backgroundImage
      };
    });
    const academyPage = await context.newPage();
    await academyPage.goto(`${ACADEMY_BASE}#dashboard`);
    await academyPage.locator('#dashboard.view.active').waitFor();
    const academyLightFields = await academyPage.evaluate(() => [...document.querySelectorAll('.view')].filter(node => getComputedStyle(node).backgroundImage.includes('radial-gradient')).length);
    assert.ok(academyLightFields >= 24, 'the route light field should apply throughout the Academy views');
    assert.match(visuals.apertureLight, /radial-gradient/, 'the DDA Aperture has a custom instrument-light treatment');
    assert.match(visuals.stageMotion, /dda-grid-drift/, 'the Aperture grid has gentle ambient movement');
    assert.match(visuals.glass, /blur\(8px\)/, 'market cards use restrained glass on desktop');
    assert.match(visuals.action, /linear-gradient/, 'the landing action uses the DDA electric-blue finish');
    assert.match(visuals.landingFeatureBackground, /linear-gradient/, 'feature modules use smoked glass rather than a generic light card');

    await page.emulateMedia({ reducedMotion: 'reduce' });
    const reducedMotion = await page.locator('#landing .landing-aperture .aperture-grid').evaluate(node => getComputedStyle(node).animationName);
    assert.equal(reducedMotion, 'none', 'reduced-motion turns off the ambient Aperture grid movement');
    const reducedReflection = await page.locator('#landing .landing-aperture').evaluate(node => getComputedStyle(node, '::after').animationName);
    assert.equal(reducedReflection, 'none', 'reduced-motion also stops the Aperture light-breathe animation');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.evaluate(() => document.body.classList.add('low-data'));
    const lowDataMotion = await page.locator('#landing .landing-aperture .aperture-grid').evaluate(node => getComputedStyle(node).animationName);
    assert.equal(lowDataMotion, 'none', 'low-data mode keeps the Aperture grid static');
    const lowDataReflection = await page.locator('#landing .landing-aperture').evaluate(node => getComputedStyle(node, '::after').animationName);
    assert.equal(lowDataReflection, 'none', 'low-data mode also stops the Aperture light-breathe animation');
    await context.close();
  });

  await test('mobile Back, Forward and in-app Retour follow DDA screen history', async () => {
    const context = await freshContext(browser, { width: 390, height: 844 });
    await seedLocalLearner(context);
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#dashboard`);
    await page.locator('#dashboard.view.active').waitFor();

    await page.locator('.mobile-nav button[data-view="path"]').click();
    await page.locator('#path.view.active').waitFor();
    await page.locator('.mobile-nav button[data-view="progress"]').click();
    await page.locator('#progress.view.active').waitFor();

    await page.goBack();
    await page.locator('#path.view.active').waitFor();
    assert.equal(await page.evaluate(() => history.state?.__ddaAppView), 'path');
    await page.goForward();
    await page.locator('#progress.view.active').waitFor();

    await page.locator('.mobile-nav button[data-view="journal"]').click();
    await page.locator('#journal.view.active').waitFor();
    await page.locator('#journal .back-link[data-view="back"]').click();
    await page.locator('#progress.view.active').waitFor();
    assert.equal(await page.evaluate(() => location.hash), '#progress', 'the in-app back button returns to the previous route');
    await page.goForward();
    await page.locator('#journal.view.active').waitFor();
    assert.equal(await page.evaluate(() => location.origin), new URL(BASE).origin, 'mobile Back/Forward stays in the DDA document');

    await page.locator('.mobile-nav button[data-view="dashboard"]').click();
    await page.locator('#dashboard.view.active').waitFor();
    await page.locator('.terminal-divider-go').click();
    await page.waitForTimeout(500);
    assert.equal(await page.locator('.terminal-practice-mission').count(), 1, 'the Dashboard keeps the guided Terminal mission mounted after the shortcut');
    assert.equal(await page.evaluate(() => document.querySelector('.view.active')?.id), 'dashboard', 'Terminal shortcut keeps the existing Dashboard route');
    await context.close();
  });

  await test('#landing renders with no horizontal overflow at 360/390/720/1024/1440px', async () => {
    for (const width of [360, 390, 720, 1024, 1440]) {
      const context = await freshContext(browser, { width, height: 900 });
      const page = await context.newPage();
      await page.goto(`${BASE}/#landing`);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      assert.ok(overflow <= 1, `#landing must not overflow horizontally at ${width}px (got ${overflow}px)`);
      await context.close();
    }
  });

  await test('#dashboard renders with no horizontal overflow at 360/390/720/1024/1440px', async () => {
    for (const width of [360, 390, 720, 1024, 1440]) {
      const context = await freshContext(browser, { width, height: 900 });
      await seedLocalLearner(context);
      const page = await context.newPage();
      await page.goto(`${ACADEMY_BASE}#dashboard`);
      await page.locator('#dashboard.view.active').waitFor();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      assert.ok(overflow <= 1, `#dashboard must not overflow horizontally at ${width}px (got ${overflow}px)`);
      await context.close();
    }
  });

  await test('mobile landing is full-bleed Deep Navy with inset cards and no sticky-CTA overlap', async () => {
    const context = await freshContext(browser, { width: 390, height: 844 });
    const page = await context.newPage();
    await page.goto(`${BASE}/#landing`);

    const shell = await page.evaluate(() => {
      const landing = document.getElementById('landing');
      const style = getComputedStyle(landing);
      return {
        width: landing.getBoundingClientRect().width,
        viewportWidth: window.innerWidth,
        background: style.backgroundColor,
        paddingBottom: parseFloat(style.paddingBottom),
        visibleDialogs: [...document.querySelectorAll('[role="dialog"], dialog, [aria-modal="true"]')]
          .filter(node => !node.hidden && getComputedStyle(node).display !== 'none' && node.getBoundingClientRect().width > 0)
          .length,
        visibleCloseButtons: [...document.querySelectorAll('.reader-close')]
          .filter(node => getComputedStyle(node).display !== 'none' && getComputedStyle(node).visibility !== 'hidden' && node.getBoundingClientRect().width > 0)
          .length
      };
    });
    assert.equal(shell.width, shell.viewportWidth, 'landing must occupy the full mobile viewport width');
    assert.equal(shell.background, 'rgb(6, 27, 71)', 'landing must use Deep Navy #061b47');
    assert.ok(shell.paddingBottom >= 120, `landing needs substantial bottom clearance (got ${shell.paddingBottom}px)`);
    assert.equal(shell.visibleDialogs, 0, 'no closeable modal/dialog should appear over the idle landing');
    assert.equal(shell.visibleCloseButtons, 0, 'no modal close button should appear over the idle landing');

    const cards = await page.locator('.landing-free-grid article').evaluateAll(nodes => nodes.map(node => {
      const rect = node.getBoundingClientRect();
      return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom };
    }));
    assert.equal(cards.length, 4, 'DDA Free must keep all four numbered cards');
    assert.ok(cards[0].left >= 15, `cards need visible mobile gutters (left=${cards[0].left}px)`);
    assert.ok(cards[0].right <= 375, `cards need visible mobile gutters (right=${cards[0].right}px)`);
    assert.ok(cards[1].top - cards[0].bottom >= 10, 'cards should have consistent breathing room');

    await page.evaluate(() => window.scrollTo({ top: 960, behavior: 'instant' }));
    await page.locator('body.landing-has-scrolled').waitFor();
    await page.waitForTimeout(40);
    assert.equal(await page.locator('.landing-mobile-cta').isVisible(), true, 'CTA should appear in a safe mobile scroll interval');
    const touchTargetMinHeight = await page.locator('.landing-mobile-cta button').evaluate(node => parseFloat(getComputedStyle(node).minHeight));
    assert.ok(touchTargetMinHeight >= 44, 'the sticky CTA should retain a usable touch target');
    await page.evaluate(() => {
      const card = document.querySelector('.landing-free-grid article:last-child');
      const cta = document.querySelector('.landing-mobile-cta');
      const top = card.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top - (window.innerHeight - cta.getBoundingClientRect().height / 2), behavior: 'instant' });
    });
    await page.waitForTimeout(40);
    await page.locator('body.landing-cta-covering-content').waitFor();
    assert.equal(await page.locator('.landing-mobile-cta').isVisible(), false, 'sticky CTA must yield while it geometrically overlaps card 04');
    const overlap = await page.evaluate(() => {
      const card = document.querySelector('.landing-free-grid article:last-child').getBoundingClientRect();
      return {
        intersectsStickyBounds: card.bottom > window.innerHeight - 12 - 62 && card.top < window.innerHeight - 12,
        guardActive: document.body.classList.contains('landing-cta-covering-content')
      };
    });
    assert.ok(overlap.intersectsStickyBounds, 'the regression fixture must position the CTA over the last card to exercise the guard');
    assert.equal(overlap.guardActive, true, 'the overlap guard should activate when the last card enters the sticky area');
    await context.close();

    const learnerContext = await freshContext(browser, { width: 390, height: 844 });
    await seedLocalLearner(learnerContext);
    const learnerPage = await learnerContext.newPage();
    await learnerPage.goto(`${ACADEMY_BASE}#dashboard`);
    const learnerHome = await learnerPage.evaluate(() => ({
      activeView: document.querySelector('.view.active')?.id,
      background: getComputedStyle(document.body).backgroundColor,
      dialogs: [...document.querySelectorAll('[role="dialog"], dialog, [aria-modal="true"]')]
        .filter(node => !node.hidden && getComputedStyle(node).display !== 'none' && node.getBoundingClientRect().width > 0).length,
      closeButtons: [...document.querySelectorAll('.reader-close')]
        .filter(node => getComputedStyle(node).display !== 'none' && getComputedStyle(node).visibility !== 'hidden' && node.getBoundingClientRect().width > 0).length
    }));
    assert.equal(learnerHome.activeView, 'dashboard', 'a local learner should see the actual learning home');
    assert.equal(learnerHome.background, 'rgb(6, 27, 71)', 'learning home should use the same Deep Navy canvas');
    assert.equal(learnerHome.dialogs, 0, 'learning home should not be enclosed by a fake white dialog');
    assert.equal(learnerHome.closeButtons, 0, 'learning home should not show an unrelated dialog close button');
    await learnerContext.close();
  });

  await test('landing funnel records a reached section once and reveals the mobile sticky CTA after scroll', async () => {
    const context = await freshContext(browser, { width: 390, height: 844 });
    const page = await context.newPage();
    await page.goto(`${BASE}/#landing`);
    assert.equal(await page.locator('.landing-mobile-cta').isVisible(), false, 'sticky CTA must not cover the first landing decision');

    await page.evaluate(() => window.scrollTo({ top: 960, behavior: 'instant' }));
    await page.locator('body.landing-has-scrolled').waitFor();
    await page.locator('.landing-mobile-cta').waitFor({ state: 'visible' });
    assert.equal(await page.locator('.landing-mobile-cta').isVisible(), true, 'sticky CTA should appear in a safe interval after the hero');

    await page.locator('[data-funnel-section="free"]').scrollIntoViewIfNeeded();
    await waitForPageState(page, () => window.DDA.load().events.some(event => event.name === 'landing_section_reached' && event.metadata?.section === 'free'), { description: 'free landing section event' });
    await waitForScrollSettled(page);
    await page.waitForTimeout(40);
    const freeCardOverlap = await page.evaluate(() => document.body.classList.contains('landing-cta-covering-content'));
    assert.equal(await page.locator('.landing-mobile-cta').isVisible(), !freeCardOverlap, 'sticky CTA should yield whenever readable content intersects its bounds');

    await page.evaluate(() => window.scrollTo({ top: 960, behavior: 'instant' }));
    await waitForPageState(page, () => window.scrollY === 960, { description: 'scroll settled back at 960 after the instant jump' });
    await page.locator('.landing-mobile-cta').waitFor({ state: 'visible' });
    assert.equal(await page.locator('.landing-mobile-cta').isVisible(), true, 'CTA should be visible once a safe interval follows the hero');
    await page.locator('[data-funnel-section="free"]').scrollIntoViewIfNeeded();
    await page.waitForTimeout(80);
    const funnel = await page.evaluate(() => window.DDA.load().events.filter(event => event.name === 'landing_section_reached' && event.metadata?.section === 'free'));
    assert.equal(funnel.length, 1, 'each funnel section is recorded once per page visit');
    await context.close();
  });

  await test('landing sticky CTA never covers readable copy across mobile sections', async () => {
    const targets = [
      '#landing-experience h2', '#landing-experience p',
      '#landing-product h2', '#landing-product h3',
      '#landing-proof h2', '#landing-proof p',
      '#landing-free h2', '#landing-free h3',
      '#landing-ecosystem h2', '#landing-ecosystem p',
      // #landing-future is temporarily hidden (founder decision, 2026-11-15:
      // mask the 5 not-yet-ready public teaser spaces from navigation) — its
      // copy has zero geometry while hidden, so it is excluded here rather
      // than asserted against an invisible target. Re-add once the section
      // is unhidden.
      '#landing-trust h2', '.landing-final-cta h2', '.landing-final-cta p'
    ];
    for (const width of [360, 390, 414]) {
      const context = await freshContext(browser, { width, height: 844 });
      const page = await context.newPage();
      await page.goto(`${BASE}/#landing`);
      for (const selector of targets) {
        const geometry = await page.evaluate(async (targetSelector) => {
          const target = document.querySelector(targetSelector);
          const cta = document.querySelector('.landing-mobile-cta');
          const targetRect = target.getBoundingClientRect();
          const ctaHeight = cta.getBoundingClientRect().height;
          const targetTop = targetRect.top + window.scrollY;
          window.scrollTo({ top: targetTop - (window.innerHeight - ctaHeight / 2), behavior: 'instant' });
          await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          const rect = target.getBoundingClientRect();
          const sticky = cta.getBoundingClientRect();
          return { intersects: rect.bottom > sticky.top && rect.top < sticky.bottom };
        }, selector);
        await page.locator('body.landing-cta-covering-content').waitFor();
        assert.equal(geometry.intersects, true, `${selector} must intersect sticky bounds at ${width}px`);
        assert.equal(await page.locator('.landing-mobile-cta').isVisible(), false, `sticky CTA must yield over ${selector} at ${width}px`);
      }
      await context.close();
    }
  });

  await test('the hero CTA fires hero_cta_click, and #access records signup_started + qualification_started exactly once', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await page.goto(`${BASE}/#landing`);

    await page.click('#landing .landing-actions [data-view="access"][data-analytics="hero_cta_click"]');
    await page.waitForURL('**/academy.html#access');
    const afterHero = await page.evaluate(() => window.DDA.load().events.map(e => e.name));
    assert.ok(afterHero.includes('hero_cta_click'), 'hero CTA click must be recorded');
    assert.ok(afterHero.includes('signup_started'), '#access entry must record signup_started');
    assert.ok(afterHero.includes('qualification_started'), '#access entry must record qualification_started');

    await page.goto(`${ACADEMY_BASE}#access`);
    await page.goto(`${ACADEMY_BASE}#access`);
    const afterRevisit = await page.evaluate(() => window.DDA.load().events.filter(e => e.name === 'signup_started').length);
    assert.equal(afterRevisit, 1, 'signup_started must not be recorded again once the visitor already reached #access');
    await context.close();
  });

  await test('DDA Funnel Audit (2026-11): the 4 landing CTAs that carried data-analytics wiring but were never actually tracked (product/lab/resources missing from EVENT_NAMES; the free-guide link missing a listener entirely) are now recorded and forwardable', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    // product/lab/resources are [data-view="access"] buttons — SPA navigation.
    for (const selector of ['[data-analytics="landing_cta_product"]', '[data-analytics="landing_cta_lab"]', '[data-analytics="landing_cta_resources"]']) {
      await page.goto(`${BASE}/#landing`);
      const name = await page.locator(selector).getAttribute('data-analytics');
      await page.click(selector);
      await page.waitForURL('**/academy.html#access');
      const recorded = await page.evaluate(eventName => (window.DDA.load().events || []).some(e => e.name === eventName), name);
      assert.ok(recorded, `${selector} click must be recorded locally, not silently dropped by EVENT_NAMES`);
      const forwarded = await page.evaluate(eventName => {
        const entry = (window.DDAAnalytics?.getDebugQueue?.() || []).filter(e => e.localName === eventName).pop();
        return entry?.externalName || null;
      }, name);
      assert.equal(forwarded, 'landing_cta_clicked', `${selector} must forward externally as landing_cta_clicked`);
    }
    // The "Découvrir le parcours Free" link is a plain <a href="commencer/">,
    // not a [data-view] SPA route — it had no click listener at all before
    // this fix, so data-analytics/data-funnel-position were pure decoration.
    await page.goto(`${BASE}/#landing`);
    await page.click('[data-analytics="landing_cta_free_guide"]');
    await page.waitForURL('**/commencer/');
    // commencer/ is a separate static page that never loads dda-core.js
    // (no window.DDA there) — go back to a page that does, same origin so
    // localStorage (where track() already wrote, before navigation) persists.
    await page.goto(`${BASE}/#landing`);
    const freeGuideRecorded = await page.evaluate(() => (window.DDA.load().events || []).some(e => e.name === 'landing_cta_free_guide'));
    assert.ok(freeGuideRecorded, 'the free-guide link click must now be recorded — it previously had no listener at all');
    const freeGuideForwarded = await page.evaluate(() => {
      const entry = (window.DDAAnalytics?.getDebugQueue?.() || []).filter(e => e.localName === 'landing_cta_free_guide').pop();
      return entry?.externalName || null;
    });
    assert.equal(freeGuideForwarded, 'landing_cta_clicked', 'the free-guide link must forward externally as landing_cta_clicked');
    await context.close();
  });

  await test('DDA Funnel Audit (2026-11): Premium funnel + activation/retention events recorded locally (premium_track_viewed, waitlist, Lab, weekly review, progress card share) are now forwardable, not stuck in the local debug queue', async () => {
    const context = await freshContext(browser);
    // #premium-track carries the real premium_track permission (dist/app.js
    // viewPermissions) — a plain signup leaves the learner on the Free plan,
    // so showView() redirects away before ever reaching the
    // trackEvent('premium_track_viewed', ...) line. Seed a local Premium
    // learner (no BFF configured in this harness, so canUnlock falls back to
    // the local plan) so the view actually renders.
    await seedLocalLearner(context, {}, 'premium');
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#premium-track`);
    // Wait on the tracked event itself, not on the view's visual settle —
    // decouples this analytics check from render timing.
    await page.waitForFunction(() => window.DDAAnalytics.getDebugQueue().some(e => e.localName === 'premium_track_viewed'), null, { timeout: 10000 });
    const queue = await page.evaluate(() => window.DDAAnalytics.getDebugQueue());
    const viewed = queue.filter(e => e.localName === 'premium_track_viewed').pop();
    assert.ok(viewed, 'visiting the Premium track must record premium_track_viewed');
    assert.equal(viewed.externalName, 'premium_track_viewed', 'premium_track_viewed must now forward externally, not sit unforwarded in the debug queue');
    await context.close();
  });

  await test('completing signup fires signup_completed, and completing onboarding fires qualification_completed', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await completeSignupFlow(page);
    const names = await page.evaluate(() => window.DDA.load().events.map(e => e.name));
    assert.ok(names.includes('signup_completed'), 'signup_completed must fire once the account is created');
    assert.ok(names.includes('qualification_completed'), 'qualification_completed must fire once onboarding is submitted');
    await context.close();
  });

  console.log('\n-- M. Verrous directs et boucle Terminal → Journal --');

  await test('direct lesson URLs respect every declared prerequisite, and work once it is completed', async () => {
    const cases = [
      { view: 'lesson-m02', prerequisite: 'M0.1' },
      { view: 'lesson-m03', prerequisite: 'M0.2' },
      { view: 'lesson-m11', prerequisite: 'M0.3', plan: 'premium' },
      { view: 'lesson-m12', prerequisite: 'M1.1', plan: 'premium' },
      { view: 'lesson-m13', prerequisite: 'M1.2', plan: 'premium' }
    ];
    for (const item of cases) {
      const blockedContext = await freshContext(browser);
      await seedLocalLearner(blockedContext, {}, item.plan || 'free');
      const blockedPage = await blockedContext.newPage();
      await blockedPage.goto(`${ACADEMY_BASE}#${item.view}`);
      assert.equal(await blockedPage.evaluate(() => document.querySelector('.view.active')?.id), 'path', `${item.view} must be blocked without ${item.prerequisite}`);
      assert.ok((await blockedPage.locator('#toast').textContent()).includes('se débloque'), 'the blocked learner receives a clear explanation');
      await blockedContext.close();

      const unlockedContext = await freshContext(browser);
      await seedLocalLearner(unlockedContext, { [item.prerequisite]: { quizComplete: true } }, item.plan || 'free');
      const unlockedPage = await unlockedContext.newPage();
      await unlockedPage.goto(`${ACADEMY_BASE}#${item.view}`);
      const unlockedState = await unlockedPage.evaluate(() => ({
        active: [...document.querySelectorAll('.view.active')].map(view => view.id),
        plan: window.DDA.load().membership.plan,
        prerequisite: window.DDA.load().lessons,
        entitled: window.DDA.can(window.DDA.load(), 'advanced_modules')
      }));
      assert.deepEqual(unlockedState.active, [item.view], `${item.view} must open after ${item.prerequisite} is complete: ${JSON.stringify(unlockedState)}`);
      await unlockedContext.close();
    }
  });

  await test('Terminal annotation → failed retry → validated proof → saved Journal metadata → Progression and source lesson', async () => {
    const context = await freshContext(browser);
    await seedLocalLearner(context, { 'M0.1': { quizComplete: true } });
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#lesson-m02`);
    await page.click('[data-practice-launch="M0.2"]');
    assert.equal(await page.evaluate(() => document.querySelector('.view.active')?.id), 'dashboard');
    assert.equal(await page.evaluate(() => window.DDA.load().terminal.practice.sourceLessonTitle), 'Support & Résistance');

    await page.fill('#terminal-observation', 'Plusieurs réactions apparaissent autour de la même zone centrale.');
    await page.click('#terminal-save-observation');
    await page.selectOption('#terminal-timeframe', '4H');
    await page.click('#terminal-zoom-in');
    assert.equal(await page.locator('[data-terminal-tool="crosshair"]').getAttribute('aria-pressed'), 'true', 'crosshair is the accessible initial tool');
    assert.equal(await page.locator('#terminal-zoom-value').textContent(), '2×', 'compact zoom dock reflects its selected level');
    await page.click('#terminal-practice-validate');
    let practice = await page.evaluate(() => window.DDA.load().terminal.practice);
    assert.ok(practice, 'Terminal state must be persisted after the first attempt');
    assert.equal(practice.status, 'retry', 'no drawing must not validate the exercise');
    assert.equal(practice.attempts, 1);
    assert.equal(practice.completedAt, undefined, 'a failed attempt must never receive a completion timestamp');

    const chart = page.locator('#terminal-chart');
    await chart.scrollIntoViewIfNeeded();
    const box = await chart.boundingBox();
    assert.ok(box && box.width > 100 && box.height > 100, 'interactive chart has a real pointer target');
    await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.4);
    assert.match(await page.locator('#terminal-candle-readout').textContent(), /Séquence \d{2}/, 'crosshair immediately reports the hovered synthetic candle');
    const crosshairValueY = await page.locator('#terminal-chart .crosshair-value-label').evaluate(node => Number(node.getAttribute('transform').match(/translate\(0\s*([^)]+)\)/)?.[1]));
    assert.ok(crosshairValueY > 100 && crosshairValueY < 250, `crosshair value label follows the hovered chart level (got ${crosshairValueY})`);
    await page.locator('[data-terminal-tool="zone"]').click();
    assert.equal(await page.locator('[data-terminal-tool="zone"]').getAttribute('aria-pressed'), 'true', 'selected drawing tool exposes its active state');
    await chart.scrollIntoViewIfNeeded();
    const drawingBox = await chart.boundingBox();
    assert.ok(drawingBox && drawingBox.width > 100 && drawingBox.height > 100, 'drawing gesture uses the chart box after toolbar selection');
    await page.mouse.move(drawingBox.x + drawingBox.width * 0.24, drawingBox.y + drawingBox.height * 0.35);
    await page.mouse.down();
    await page.mouse.move(drawingBox.x + drawingBox.width * 0.76, drawingBox.y + drawingBox.height * 0.54, { steps: 8 });
    await page.mouse.up();
    await page.click('#terminal-practice-validate');
    practice = await page.evaluate(() => window.DDA.load().terminal.practice);
    assert.equal(practice.status, 'validated', 'a learner-placed zone matching the taught range validates');
    assert.equal(practice.attempts, 2);
    assert.ok(practice.completedAt, 'successful proof is timestamped');
    const drawnTerminal = await page.evaluate(() => window.DDA.load().terminal);
    assert.equal(drawnTerminal.drawings.length, 1, 'a pointer drag creates and persists one annotation');
    assert.equal(drawnTerminal.drawings[0].type, 'zone');
    assert.equal(drawnTerminal.timeframe, '4H', 'compact timeframe selector persists in schema v4');
    assert.equal(drawnTerminal.zoom, 2, 'compact zoom controls persist their selected level');
    assert.deepEqual(practice.proof, {
      id: 'm02-zone-identification', type: 'zone_identification', lessonId: 'M0.2', status: 'validated'
    });
    assert.equal(await page.locator('#terminal-practice-proof').textContent(), 'Preuve conservée localement');

    await page.reload();
    const reloadedTerminal = await page.evaluate(() => window.DDA.load().terminal);
    assert.equal(reloadedTerminal.practice.status, 'validated', 'proof survives a full page reload');
    assert.equal(reloadedTerminal.observation, 'Plusieurs réactions apparaissent autour de la même zone centrale.');
    assert.equal(reloadedTerminal.timeframe, '4H');

    const unsavedObservation = 'Hypothèse de travail : plusieurs réactions encadrent cette aire pédagogique.';
    await page.fill('#terminal-observation', unsavedObservation);
    await page.click('#terminal-journal-handoff');
    assert.equal(await page.evaluate(() => document.querySelector('.view.active')?.id), 'journal');
    assert.equal(await page.locator('#journal-source-context').isVisible(), true, 'composer names the real Terminal source');
    assert.equal(await page.locator('#journal-market').inputValue(), 'BRVM Composite');
    assert.ok((await page.locator('#journal-context').inputValue()).includes('timeframe 4H'), 'handoff transfers the selected timeframe');
    assert.ok((await page.locator('#journal-context').inputValue()).includes('sans cotation en temps réel'), 'handoff preserves the no-live-quotes disclosure');
    assert.equal(await page.locator('#journal-scenario').inputValue(), unsavedObservation, 'one-click Journal handoff includes the current unsaved hypothesis');
    assert.ok((await page.locator('#journal-process').inputValue()).includes('zoom 2/3'));
    assert.ok((await page.locator('#journal-process').inputValue()).includes('annotations : zone Support/Résistance'));
    await page.click('#journal-step-next');
    await page.fill('#journal-decision', 'Je documente la zone observée sans en déduire un signal.');
    await page.click('#journal-step-next');
    await page.fill('#journal-whatworked', 'J’ai comparé plusieurs réactions avant de tracer.');
    await page.click('#journal-step-save');

    const savedEntry = await page.evaluate(() => window.DDA.load().journal.entries[0]);
    assert.equal(savedEntry.terminalSource, true);
    assert.equal(savedEntry.sourceLesson, 'M0.2');
    assert.equal(savedEntry.proofId, 'm02-zone-identification');
    assert.equal(savedEntry.proofType, 'zone_identification');
    assert.equal(savedEntry.decision, 'Je documente la zone observée sans en déduire un signal.');

    await page.click('.sidebar .nav-item[data-view="progress"]');
    const progressProof = await page.locator('#progress-practice-proof').textContent();
    assert.ok(progressProof.includes('Preuve pédagogique'), 'Progression surfaces the same stable practice proof');
    assert.ok(progressProof.includes('Identification de zone'), 'Progression classifies the artifact as practice, not as a quiz result');
    assert.ok(progressProof.includes('Support & Résistance'), 'Progression preserves the mission source');
    const lessonProgress = await page.evaluate(() => window.DDA.load().lessons['M0.2']);
    assert.equal(lessonProgress.quizComplete, false, 'a valid Practice Terminal proof does not fabricate lesson mastery');

    await page.click('.sidebar .nav-item[data-view="journal"]');
    await page.locator('#journal-list details summary').click();
    await page.locator('#journal-list .journal-proof-source').click();
    assert.equal(await page.evaluate(() => document.querySelector('.view.active')?.id), 'lesson-m02', 'Journal source link reaches its real M0.2 lesson');
    await context.close();
  });

  // Real bug (founder-reported): a system-looking "Impossible d'enregistrer"
  // toast seen on mobile around the Journal. No such string exists anywhere
  // in this codebase (verified by search) — the app never generates a raw
  // native-looking notification. The real, confirmed defect this audit
  // found: when the underlying localStorage write genuinely fails (quota,
  // private browsing, a storage-restricted in-app browser), DDA.save()
  // already catches that silently and never throws, but every Journal save
  // path still showed its success toast ("Entrée enregistrée localement.")
  // unconditionally — telling the learner their entry was saved when it was
  // not. These two tests prove both halves: the previously-missing honest
  // failure message, and that a healthy save still gets its normal
  // confirmation (no regression).
  await test('Journal save failure (storage unavailable) shows an honest in-app message, never a false "saved" toast', async () => {
    const context = await freshContext(browser, { width: 390, height: 844 });
    await seedLocalLearner(context, { 'M0.1': { quizComplete: true } });
    const page = await context.newPage();
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(String(error)));
    await page.goto(`${ACADEMY_BASE}#journal`);
    await page.evaluate(() => {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (key === 'dda-prototype-state-v4') throw new DOMException('Quota exceeded', 'QuotaExceededError');
        return original.call(this, key, value);
      };
    });
    await page.click('#journal-new-entry');
    await page.fill('#journal-market', 'EUR/USD');
    await page.fill('#journal-context', 'Simulated storage failure.');
    await page.click('#journal-step-next');
    await page.click('#journal-step-next');
    await page.click('#journal-entry-form button[type="submit"]');
    const toastText = (await page.locator('#toast').textContent()).trim();
    assert.equal(toastText.includes('Entrée enregistrée localement'), false, 'a failed save must never claim success');
    assert.match(toastText, /Impossible d.enregistrer/, 'the learner must see an honest, specific failure message');
    assert.equal(await page.locator('#storage-warning').isHidden(), false, 'the persistent storage banner also reflects the real failure');
    assert.deepEqual(pageErrors, [], 'a blocked write must never surface as an uncaught, native-looking error');
    await context.close();
  });

  await test('Journal save with healthy storage still shows its normal success toast and actually persists', async () => {
    const context = await freshContext(browser, { width: 390, height: 844 });
    await seedLocalLearner(context, { 'M0.1': { quizComplete: true } });
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#journal`);
    await page.click('#journal-new-entry');
    await page.fill('#journal-market', 'EUR/USD');
    await page.fill('#journal-context', 'Healthy storage control case.');
    await page.click('#journal-step-next');
    await page.click('#journal-step-next');
    await page.click('#journal-entry-form button[type="submit"]');
    const toastText = (await page.locator('#toast').textContent()).trim();
    assert.equal(toastText, 'Entrée enregistrée localement.');
    assert.equal(await page.locator('#storage-warning').isHidden(), true);
    assert.equal(await page.evaluate(() => window.DDA.load().journal.entries.length), 1, 'the entry must actually be persisted when storage genuinely works');
    await context.close();
  });

  await test('Terminal practice has no horizontal overflow and usable touch controls at 360/390/1440px', async () => {
    for (const width of [360, 390, 1440]) {
      const context = await freshContext(browser, { width, height: 900 });
      await seedLocalLearner(context, { 'M0.1': { quizComplete: true } });
      const page = await context.newPage();
      await page.goto(`${ACADEMY_BASE}#dashboard`);
      const result = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        controls: [...document.querySelectorAll('[data-terminal-tool], #terminal-zoom-in, #terminal-zoom-out, #terminal-pan-left, #terminal-pan-right, #terminal-undo-drawing, #terminal-clear-drawings, #terminal-practice-validate, #terminal-save-observation, #terminal-journal-handoff')]
          .map(element => ({ id: element.id || element.dataset.terminalTool, width: element.getBoundingClientRect().width, height: element.getBoundingClientRect().height }))
      }));
      assert.ok(result.overflow <= 1, `Terminal must not overflow horizontally at ${width}px (got ${result.overflow}px)`);
      if (width <= 700) {
        const undersized = result.controls.filter(control => control.width < 44 || control.height < 44);
        assert.deepEqual(undersized, [], `Terminal touch controls must be at least 44×44px at ${width}px`);
      }
      await context.close();
    }
  });

  console.log('\n-- N. DDA Lab — catalogue, parcours et verrou Premium --');

  await test('dda-lab.js is never fetched for a visitor who never opens the DDA Lab, but loads on demand when they do (Lot 1, mandate §6 audit)', async () => {
    const context = await freshContext(browser);
    await seedLocalLearner(context, { 'M0.1': { quizComplete: true } }, 'free');
    const page = await context.newPage();
    const requestedUrls = [];
    page.on('request', request => requestedUrls.push(request.url()));
    await page.goto(`${ACADEMY_BASE}#dashboard`);
    await page.waitForSelector('#dashboard.view.active');
    await page.click('[data-view="path"]');
    await page.waitForSelector('#path.view.active');
    await page.click('[data-view="progress"]');
    await page.waitForSelector('#progress.view.active');
    assert.equal(requestedUrls.some(url => url.endsWith('dda-lab.js')), false, 'dda-lab.js must not be downloaded while the visitor never navigates into the Lab');

    requestedUrls.length = 0;
    await page.click('[data-view="lab"]');
    await page.waitForSelector('#lab.view.active');
    assert.equal(requestedUrls.some(url => url.endsWith('dda-lab.js')), true, 'opening the DDA Lab must still load its content on demand');
    assert.equal((await page.locator('#lab-LAB1-status').textContent()).trim(), 'À commencer', 'the Lab catalog actually renders real data once loaded');
    await context.close();
  });

  await test('DDA Lab catalog opens for Free, LAB1 completes end to end, and LAB2 unlocks', async () => {
    const context = await freshContext(browser, { width: 390, height: 844 });
    await seedLocalLearner(context, {}, 'free');
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#lab`);
    assert.equal(await page.locator('#lab').isVisible(), true);
    assert.equal((await page.locator('#lab-LAB1-status').textContent()).trim(), 'À commencer');
    assert.equal((await page.locator('#lab-LAB4-status').textContent()).trim(), 'DDA Premium', 'Free never sees LAB4 as a plain sequential lock');
    assert.equal((await page.locator('#lab-LABCAP-status').textContent()).trim(), 'DDA Premium');

    await page.click('[data-view="lesson-lab1"]');
    await page.waitForSelector('#lesson-lab1.view.active');
    await openLessonExerciseTab(page, '-lab1');
    await page.locator('[data-question="lab1-exercise"] button[data-correct="true"]').first().click();
    let state = await page.evaluate(() => window.DDA.load());
    assert.equal(state.lessons['LAB1'].exerciseComplete, true);
    await page.locator('[data-question="lab1-quiz"] button[data-correct="true"]').first().click();
    state = await page.evaluate(() => window.DDA.load());
    assert.equal(state.lessons['LAB1'].quizComplete, true);

    await page.goto(`${ACADEMY_BASE}#lab`);
    await page.waitForSelector('#lab.view.active');
    assert.equal((await page.locator('#lab-LAB1-status').textContent()).trim(), 'Terminé');
    assert.equal((await page.locator('#lab-LAB2-status').textContent()).trim(), 'À commencer', 'LAB2 unlocks the moment LAB1 is quiz-complete');
    await context.close();
  });

  await test('a Free learner is gated to the Premium preview when opening LAB4 directly, never shown the authored content', async () => {
    const context = await freshContext(browser, { width: 1024, height: 900 });
    await seedLocalLearner(context, { LAB1: { quizComplete: true }, LAB2: { quizComplete: true }, LAB3: { quizComplete: true } }, 'free');
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#lesson-lab4`);
    assert.notEqual(await page.evaluate(() => location.hash), '#lesson-lab4', 'Free is redirected away before the authored LAB4 view is shown');
    const main = await page.locator('#lesson-lab4-main').innerHTML();
    assert.equal(main.includes('lab4-exercise'), false, 'the authored LAB4 blocks must never be mounted for Free, gate or no gate');
    await page.click('#gate-unlock');
    await page.waitForTimeout(50);
    assert.equal(await page.evaluate(() => location.hash), '#lesson-lab4', 'the local Premium preview simulation lands back on the exact lesson that was requested');
    assert.equal((await page.locator('#lesson-lab4-main').innerText()).length > 0, true, 'after activating the preview, LAB4 actually mounts real content');
    await context.close();
  });

  await test('with LAB1-3 done and a Premium membership, LAB4 shows a plain sequential status, never the Premium lock label', async () => {
    const context = await freshContext(browser, { width: 1024, height: 900 });
    await seedLocalLearner(context, { LAB1: { quizComplete: true }, LAB2: { quizComplete: true }, LAB3: { quizComplete: true } }, 'premium');
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#lab`);
    assert.equal((await page.locator('#lab-LAB4-status').textContent()).trim(), 'À commencer', 'Premium + prerequisite satisfied makes LAB4 available, not Premium-locked');
    await page.click('[data-view="lesson-lab4"]');
    await page.waitForSelector('#lesson-lab4.view.active');
    // Lot 2 (mandate §6 audit): LAB4's real content is no longer embedded in
    // this public bundle — in this local/pilot (no BFF) run there is no
    // server left to fetch it from, so the honest "unavailable" message is
    // shown instead of the real exercise/quiz (see the BFF-mode test below
    // for the real fetch-and-mount flow this closes the leak with).
    await page.waitForSelector('#lesson-lab4-main .lesson-premium-unavailable');
    assert.match(await page.locator('#lesson-lab4-main').innerText(), /indisponible/i);
    assert.equal(await page.locator('[data-question="lab4-exercise"]').count(), 0, 'the real LAB4 exercise must never be mounted without a server to fetch it from');
    await context.close();
  });

  await test('in BFF mode, a server-confirmed Premium entitlement fetches and mounts the real LAB4/LABCAP content (Lot 2, mandate §6 audit)', async () => {
    const context = await freshContext(browser, { width: 1024, height: 900 });
    await context.addInitScript(() => { window.DDA_BFF_BASE_URL = 'https://bff.test'; });
    await context.route('https://bff.test/v1/me', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ user_id: 'u1', email: 'ada@example.com', display_name: 'Ada', ref: null })
    }));
    await context.route('https://bff.test/v1/premium/preview', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ resource: 'premium_preview', entitlement: 'premium_track', server_authorized: true })
    }));
    const contentRequests = [];
    await context.route('https://bff.test/v1/premium/content/LAB4', route => { contentRequests.push('LAB4'); return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ lesson: PREMIUM_CONTENT.LAB4 }) }); });
    await context.route('https://bff.test/v1/premium/content/LABCAP', route => { contentRequests.push('LABCAP'); return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ lesson: PREMIUM_CONTENT.LABCAP }) }); });
    await seedLocalLearner(context, { LAB1: { quizComplete: true }, LAB2: { quizComplete: true }, LAB3: { quizComplete: true } }, 'free');
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#lesson-lab4`);
    await page.waitForSelector('#lesson-lab4.view.active');
    await page.waitForSelector('[data-question="lab4-exercise"]', { state: 'attached' });
    assert.ok(contentRequests.includes('LAB4'), 'the client actually called the authenticated content route for LAB4');
    await openLessonExerciseTab(page, '-lab4');
    await page.locator('[data-question="lab4-exercise"] button[data-correct="true"]').first().click();
    await page.locator('[data-question="lab4-quiz"] button[data-correct="true"]').first().click();
    const state = await page.evaluate(() => window.DDA.load());
    assert.equal(state.lessons['LAB4'].quizComplete, true);
    await context.close();
  });

  await test('in BFF mode, a server-confirmed Premium entitlement fetches and mounts the real LABCAP capstone, and its self-check quiz completes the project (Lot F follow-up, DDA Lab)', async () => {
    const context = await freshContext(browser, { width: 1024, height: 900 });
    await context.addInitScript(() => { window.DDA_BFF_BASE_URL = 'https://bff.test'; });
    await context.route('https://bff.test/v1/me', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ user_id: 'u1', email: 'ada@example.com', display_name: 'Ada', ref: null })
    }));
    await context.route('https://bff.test/v1/premium/preview', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ resource: 'premium_preview', entitlement: 'premium_track', server_authorized: true })
    }));
    await context.route('https://bff.test/v1/premium/content/LAB4', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ lesson: PREMIUM_CONTENT.LAB4 }) }));
    const contentRequests = [];
    await context.route('https://bff.test/v1/premium/content/LABCAP', route => { contentRequests.push('LABCAP'); return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ lesson: PREMIUM_CONTENT.LABCAP }) }); });
    await seedLocalLearner(context, { LAB1: { quizComplete: true }, LAB2: { quizComplete: true }, LAB3: { quizComplete: true }, LAB4: { quizComplete: true } }, 'free');
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#lesson-lab-capstone`);
    await page.waitForSelector('#lesson-lab-capstone.view.active');
    await page.waitForSelector('[data-question="labcap-quiz"]', { state: 'attached' });
    assert.ok(contentRequests.includes('LABCAP'), 'the client actually called the authenticated content route for LABCAP');
    await openLessonExerciseTab(page, '-labcap');
    assert.equal(await page.locator('[data-question="labcap-exercise"]').count(), 0, 'the capstone has no server-graded exercise — only a self-check quiz against the rubric');
    await page.locator('[data-question="labcap-quiz"] button[data-correct="true"]').first().click();
    const state = await page.evaluate(() => window.DDA.load());
    assert.equal(state.lessons['LABCAP'].quizComplete, true, 'the capstone is marked complete locally once the learner self-declares against the rubric');

    await page.goto(`${ACADEMY_BASE}#lab`);
    await page.waitForSelector('#lab.view.active');
    assert.equal((await page.locator('#lab-LABCAP-status').textContent()).trim(), 'Terminé', 'the Lab catalog reflects the finished capstone, same status label as any other completed lesson');
    await context.close();
  });

  await test('LAB4 and the LABCAP capstone, once their real Premium content is fetched from the BFF, render with no horizontal overflow at 360/390px (mobile)', async () => {
    for (const width of [360, 390]) {
      const context = await freshContext(browser, { width, height: 844 });
      await context.addInitScript(() => { window.DDA_BFF_BASE_URL = 'https://bff.test'; });
      await context.route('https://bff.test/v1/me', route => route.fulfill({
        status: 200, contentType: 'application/json',
        body: JSON.stringify({ user_id: 'u1', email: 'ada@example.com', display_name: 'Ada', ref: null })
      }));
      await context.route('https://bff.test/v1/premium/preview', route => route.fulfill({
        status: 200, contentType: 'application/json',
        body: JSON.stringify({ resource: 'premium_preview', entitlement: 'premium_track', server_authorized: true })
      }));
      await context.route('https://bff.test/v1/premium/content/LAB4', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ lesson: PREMIUM_CONTENT.LAB4 }) }));
      await context.route('https://bff.test/v1/premium/content/LABCAP', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ lesson: PREMIUM_CONTENT.LABCAP }) }));
      // LABCAP's prerequisite is LAB4 — without it quiz-complete, the router
      // sends a direct #lesson-lab-capstone navigation back to LAB4 instead
      // of mounting the capstone, exactly like the main curriculum's chain.
      await seedLocalLearner(context, { LAB1: { quizComplete: true }, LAB2: { quizComplete: true }, LAB3: { quizComplete: true }, LAB4: { quizComplete: true } }, 'free');
      const page = await context.newPage();

      await page.goto(`${ACADEMY_BASE}#lesson-lab4`);
      await page.waitForSelector('#lesson-lab4.view.active');
      await page.waitForSelector('[data-question="lab4-exercise"]', { state: 'attached' });
      await openLessonExerciseTab(page, '-lab4');
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `LAB4 real content must not overflow at ${width}px`);

      await page.goto(`${ACADEMY_BASE}#lesson-lab-capstone`);
      await page.waitForSelector('#lesson-lab-capstone.view.active');
      await page.waitForSelector('[data-question="labcap-quiz"]', { state: 'attached' });
      await openLessonExerciseTab(page, '-labcap');
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `LABCAP real content must not overflow at ${width}px`);

      await context.close();
    }
  });

  console.log('\n-- O. Navigation — sommaire de module, sorties Lab/Premium, lien back-office --');

  await test('a lesson\'s module summary (.module-toc) lists its sibling lessons with live status, and clicking a sibling navigates there — the mobile/tablet rendering below the 860px breakpoint, where the right-hand sidecard is display:none', async () => {
    // Design audit (Lot C): a learner used to see this .module-toc block AND
    // the right-hand "Module en cours" sidecard's own copy of the same list
    // at the same time on wide viewports — a double inventory. Fixed by
    // hiding .module-toc once the sidecard itself becomes visible
    // (min-width:860px in styles.css), so this specific block is now only
    // ever the thing a learner sees below that width — pinned here instead
    // of the suite's default (wide) viewport, which used to work only
    // because the sidecard didn't yet duplicate this list. See the sibling
    // test right below for the >=860px / sidecard-embedded rendering of the
    // exact same feature.
    const context = await freshContext(browser, { width: 820, height: 1000 });
    await seedLocalLearner(context, { 'M0.1': { quizComplete: true }, 'M0.2': { quizComplete: true } }, 'free');
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#lesson-m02`);
    await page.waitForSelector('#lesson-m02.view.active');
    const items = await page.locator('#lesson-m02 .module-toc-item').allTextContents();
    assert.equal(items.length, 3, 'M0 has three lessons (M0.1, M0.2, M0.3)');
    assert.match(await page.textContent('#lesson-m02 .module-toc-heading'), /Fondations des marchés/);
    const m01Status = await page.locator('#lesson-m02 .module-toc-item', { hasText: 'Leçon en cours' }).locator('.module-toc-status').textContent();
    assert.equal(m01Status.trim(), 'Terminée', 'M0.1 already completed shows as done from inside M0.2');
    assert.equal(await page.locator('#lesson-m02 .module-toc-item.is-current .module-toc-link').isDisabled(), false);

    await page.locator('#lesson-m02 .module-toc-link', { hasText: 'Lire une tendance' }).click();
    await page.waitForSelector('#lesson-m03.view.active');
    await context.close();
  });

  await test('the same module summary, embedded in the right-hand "Module en cours" sidecard (>=860px, where .module-toc is hidden instead) — single inventory, not a second copy', async () => {
    // Companion to the test above: at the suite's default (wide) viewport,
    // .module-toc is CSS-hidden and renderLessonSidecard's own copy of the
    // identical list (moduleTocListMarkup's 'sidecard' variant —
    // .sidecard-toc-* classes, data-sidecard-view instead of data-view, see
    // dist/app.js) is the one a learner actually sees and can click.
    const context = await freshContext(browser);
    await seedLocalLearner(context, { 'M0.1': { quizComplete: true }, 'M0.2': { quizComplete: true } }, 'free');
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#lesson-m02`);
    await page.waitForSelector('#lesson-m02.view.active');
    assert.equal(await page.locator('#lesson-m02 .module-toc').isVisible(), false, 'the full-width block is hidden once the sidecard itself is visible');
    const items = await page.locator('#lesson-m02-sidecard .sidecard-toc-item').allTextContents();
    assert.equal(items.length, 3, 'M0 has three lessons (M0.1, M0.2, M0.3)');
    const m01Status = await page.locator('#lesson-m02-sidecard .sidecard-toc-item', { hasText: 'Leçon en cours' }).locator('.sidecard-toc-status').textContent();
    assert.equal(m01Status.trim(), 'Terminée', 'M0.1 already completed shows as done from inside M0.2');
    assert.equal(await page.locator('#lesson-m02-sidecard .sidecard-toc-item.is-current .sidecard-toc-link').isDisabled(), false);

    await page.locator('#lesson-m02-sidecard .sidecard-toc-link', { hasText: 'Lire une tendance' }).click();
    await page.waitForSelector('#lesson-m03.view.active');
    await context.close();
  });

  await test('DDA Lab lessons get the same quick-nav and previous-lesson link as the main curriculum', async () => {
    const context = await freshContext(browser);
    await seedLocalLearner(context, { LAB1: { quizComplete: true } }, 'free');
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#lesson-lab2`);
    await page.waitForSelector('#lesson-lab2.view.active');
    assert.equal(await page.locator('#lesson-lab2 .lesson-quick-nav [data-view="path"]').isVisible(), true, 'Lab lessons get Mon parcours like main-curriculum lessons');
    assert.equal(await page.locator('#lesson-lab2 .lesson-quick-nav [data-view="dashboard"]').isVisible(), true);
    const prevLink = page.locator('#lesson-lab2 [data-lesson-prev]');
    assert.equal(await prevLink.isVisible(), true, 'LAB2 shows a previous-lesson link back to LAB1');
    await prevLink.click();
    await page.waitForSelector('#lesson-lab1.view.active');
    await context.close();
  });

  await test('Premium P2 lessons get the quick-nav, module summary and previous-lesson link too — no longer a single isolated back button', async () => {
    const context = await freshContext(browser);
    await seedLocalLearner(context, { 'P2.1': { quizComplete: true } }, 'premium');
    const page = await context.newPage();
    // Premium Demo lessons mount only after the Premium Track hub activates
    // the local preview (same flow the existing P2 funnel test uses) — a
    // cold direct deep-link to #lesson-p22 renders before that mount runs.
    await page.goto(`${ACADEMY_BASE}#premium-track`);
    await page.click('#premium-track [data-view="lesson-p22"]');
    await page.reload();
    await page.waitForSelector('#lesson-p22.view.active');
    assert.equal(await page.locator('#lesson-p22 .lesson-quick-nav [data-view="path"]').isVisible(), true);
    assert.equal(await page.locator('#lesson-p22 .lesson-quick-nav [data-view="dashboard"]').isVisible(), true);
    assert.match(await page.textContent('#lesson-p22 .module-toc-heading'), /Premium Track/);
    assert.equal(await page.locator('#lesson-p22 .module-toc-item').count(), 2, 'the Premium Track module summary lists P2.1 and P2.2');
    const prevLink = page.locator('#lesson-p22 [data-lesson-prev]');
    await prevLink.click();
    await page.waitForSelector('#lesson-p21.view.active');
    await context.close();
  });

  await test('the back-office link stays hidden for an ordinary local session, and appears only once the server confirms an admin role', async () => {
    const context = await freshContext(browser);
    await seedLocalLearner(context, {}, 'free');
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#dashboard`);
    await page.waitForSelector('#dashboard.view.active');
    assert.equal(await page.locator('#sidebar-admin-link').isVisible(), false, 'no BFF configured — no server to confirm an admin role, so the link never shows');
    await context.close();

    const bffContext = await freshContext(browser);
    await bffContext.addInitScript(() => { window.DDA_BFF_BASE_URL = 'https://bff.test'; });
    await bffContext.route('https://bff.test/v1/me', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ user_id: 'owner-1', email: 'owner@example.com', display_name: 'Owner', status: 'active' })
    }));
    await bffContext.route('https://bff.test/v1/admin/overview', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ contract: 'dda-admin-overview-v1', generated_at: new Date().toISOString(), caller: { user_id: 'owner-1', role: 'owner' }, metrics: {} })
    }));
    await seedLocalLearner(bffContext, {}, 'free', 'owner-1');
    const bffPage = await bffContext.newPage();
    await bffPage.goto(`${ACADEMY_BASE}#dashboard`);
    await bffPage.waitForSelector('#dashboard.view.active');
    await bffPage.waitForSelector('#sidebar-admin-link:not([hidden])');
    assert.equal(await bffPage.getAttribute('#sidebar-admin-link', 'href'), 'admin.html');
    await bffContext.close();

    const nonAdminContext = await freshContext(browser);
    await nonAdminContext.addInitScript(() => { window.DDA_BFF_BASE_URL = 'https://bff.test'; });
    await nonAdminContext.route('https://bff.test/v1/me', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ user_id: 'free-1', email: 'free@example.com', display_name: 'Free', status: 'active', entitlements: [] })
    }));
    await nonAdminContext.route('https://bff.test/v1/admin/overview', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ contract: 'dda-admin-overview-v1', generated_at: new Date().toISOString(), caller: { user_id: 'free-1', role: 'content_author' }, metrics: {} })
    }));
    const nonAdminPage = await nonAdminContext.newPage();
    await nonAdminPage.goto(`${ACADEMY_BASE}#dashboard`);
    await nonAdminPage.waitForSelector('#dashboard.view.active');
    await nonAdminPage.waitForTimeout(100);
    assert.equal(await nonAdminPage.locator('#sidebar-admin-link').isVisible(), false, 'a non-control-plane role never reveals Back-office even after a 200 response');
    await nonAdminContext.close();
  });

  console.log('\n-- P. Accessibilité — lien d\'évitement --');

  await test('the skip link is present, visually hidden at rest, visible when it receives focus, and moves focus to the main content when activated', async () => {
    for (const url of [BASE, ACADEMY_BASE, `${BASE}/admin.html`]) {
      const context = await freshContext(browser);
      const page = await context.newPage();
      await page.goto(url);
      const link = page.locator('.skip-link');
      assert.equal(await link.count(), 1, `${url}: exactly one skip link`);
      assert.match((await link.textContent()) || '', /Aller au contenu/);
      const restingBox = await link.boundingBox();
      assert.ok(!restingBox || restingBox.width <= 1 || restingBox.x < 0, `${url}: the skip link must not occupy visible on-screen space before it has focus`);

      // Tab-order simulation from a blank focus state is unreliable in this
      // harness on academy.html's large dynamic DOM (independently
      // reproduced even for unrelated elements, not specific to this link) —
      // .focus() instead verifies the real thing that matters: the link is
      // genuinely focusable (no display:none/visibility:hidden trap) and its
      // :focus CSS actually brings it on screen, exactly like a sequential
      // Tab arriving at it would.
      await link.focus();
      await page.waitForTimeout(50);
      const focusedBox = await link.boundingBox();
      assert.ok(focusedBox && focusedBox.width > 1 && focusedBox.x >= 0, `${url}: the focused skip link must become visible, not stay off-screen`);

      const targetId = await link.evaluate(el => el.getAttribute('href').slice(1));
      await page.keyboard.press('Enter');
      assert.equal(await page.evaluate(() => document.activeElement.id), targetId, `${url}: activating the skip link must move focus to its declared target`);
      await context.close();
    }
  });

  console.log('\n-- Q. Bibliothèque vidéo — registre et lecteur YouTube léger --');

  await test('every VIDEO_REGISTRY entry declares a valid video_visibility and a real https://youtube.com(/...) or youtu.be URL, never invented', async () => {
    const appJs = fs.readFileSync(path.join(DIST, 'app.js'), 'utf8');
    const match = appJs.match(/const VIDEO_REGISTRY = Object\.freeze\((\[[\s\S]*?\])\);/);
    assert.ok(match, 'VIDEO_REGISTRY literal must exist in dist/app.js');
    const registry = vm.runInNewContext(match[1]);
    assert.ok(registry.length >= 1, 'at least one video is registered');
    const allowedVisibility = new Set(['public_youtube', 'unlisted_youtube', 'protected_host']);
    for (const video of registry) {
      assert.ok(video.id && video.title && video.url, `${video.id || '(no id)'}: id, title and url are required`);
      assert.ok(allowedVisibility.has(video.video_visibility), `${video.id}: video_visibility must be one of ${[...allowedVisibility]}`);
      assert.match(video.url, /^https:\/\/(youtube\.com|www\.youtube\.com|youtu\.be)\//, `${video.id}: url must be a real YouTube link`);
      assert.equal(typeof video.preview, 'boolean', `${video.id}: preview must be an explicit boolean`);
    }
  });

  await test('the resources view lists every registered video, and opening one shows a thumbnail with no iframe until the play button is clicked', async () => {
    const context = await freshContext(browser);
    await seedLocalLearner(context, {}, 'free');
    const page = await context.newPage();
    const cspViolations = [];
    page.on('console', msg => { if (msg.type() === 'error' && /Content Security Policy/i.test(msg.text())) cspViolations.push(msg.text()); });
    await page.goto(`${ACADEMY_BASE}#resources`);
    await page.waitForSelector('#resources.view.active');
    const videoEntries = page.locator('#video-shelf-list .library-entry');
    const count = await videoEntries.count();
    assert.ok(count >= 1, 'the video shelf lists at least one video');
    await page.locator('#video-shelf-list .resource-open').first().click();
    await page.waitForSelector('#resource-reader:not([hidden])');
    assert.equal(await page.locator('#reader-content .video-lite-thumb').isVisible(), true, 'a static thumbnail is shown before any click');
    assert.equal(await page.locator('#reader-content iframe').count(), 0, 'no iframe — and so no YouTube request — is created before the learner clicks play');
    const youtubeFallback = page.locator('#reader-content .video-explainer-caption a');
    assert.equal(await youtubeFallback.textContent().then(text => text.includes('Ouvrir sur YouTube')), true, 'a direct YouTube fallback is visible without loading the iframe');
    assert.match(await youtubeFallback.getAttribute('href'), /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]+$/);
    assert.equal(await youtubeFallback.getAttribute('target'), '_blank');
    assert.match(await youtubeFallback.getAttribute('rel'), /noopener/);
    assert.equal(cspViolations.length, 0, `the thumbnail must not be silently blocked by CSP (img-src): ${cspViolations.join(' | ')}`);
    await page.locator('#reader-content .video-lite-play').click();
    const iframeSrc = await page.locator('#reader-content iframe').getAttribute('src');
    assert.match(iframeSrc, /^https:\/\/www\.youtube-nocookie\.com\/embed\//, 'the loaded player must use the privacy-enhanced nocookie domain');
    assert.equal(await youtubeFallback.isVisible(), true, 'direct playback remains available if YouTube embedding fails');
    assert.ok(!/autoplay/.test(iframeSrc), 'no autoplay parameter — the mandate requires no autoplay');
    assert.equal(cspViolations.length, 0, `the YouTube iframe must not be silently blocked by CSP (frame-src): ${cspViolations.join(' | ')}`);
    await context.close();
  });

  await test('the membership page\'s Free/Premium plan-card checkmarks (CSS mask data: URI) are not silently blocked by CSP img-src', async () => {
    const context = await freshContext(browser);
    await seedLocalLearner(context, {}, 'free');
    const page = await context.newPage();
    const cspViolations = [];
    page.on('console', msg => { if (msg.type() === 'error' && /Content Security Policy/i.test(msg.text())) cspViolations.push(msg.text()); });
    await page.goto(`${ACADEMY_BASE}#membership`);
    await page.waitForSelector('#membership.view.active');
    await page.waitForTimeout(200);
    const checkmarkSize = await page.locator('.plan-card li').first().evaluate(el => {
      const before = getComputedStyle(el, '::before');
      return { width: before.width, maskImage: before.webkitMaskImage || before.maskImage };
    });
    assert.notEqual(checkmarkSize.width, '0px', 'the checkmark pseudo-element must actually render, not collapse to zero width');
    assert.ok(/data:/.test(checkmarkSize.maskImage || ''), 'the checkmark uses a data: mask-image, which img-src must explicitly allow');
    assert.equal(cspViolations.length, 0, `plan-card checkmarks must not be silently blocked by CSP (img-src): ${cspViolations.join(' | ')}`);
    await context.close();
  });

  await test('authored lessons referencing a VIDEO_REGISTRY entry (M0.2, M0.3) show the real click-to-load video, and a lesson without one shows no video block', async () => {
    const context = await freshContext(browser);
    await seedLocalLearner(context, { 'M0.1': { quizComplete: true }, 'M0.2': { quizComplete: true } }, 'free');
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#lesson-m03`);
    await page.waitForSelector('#lesson-m03.view.active');
    const frame = page.locator('#lesson-m03-main .video-lite-frame');
    assert.equal(await frame.isVisible(), true, 'M0.3 shows the lite video block for its referenced VIDEO_REGISTRY entry');
    assert.equal(await page.locator('#lesson-m03-main iframe').count(), 0, 'no iframe before the learner clicks play');
    await page.locator('#lesson-m03-main .video-lite-play').click();
    const iframeSrc = await page.locator('#lesson-m03-main iframe').getAttribute('src');
    assert.match(iframeSrc, /^https:\/\/www\.youtube-nocookie\.com\/embed\//, 'the lesson video loads through the same privacy-enhanced nocookie player');
    assert.equal(await page.locator('#lesson-m03-main .video-explainer-caption a').isVisible(), true, 'M0.3 retains a direct YouTube fallback after the iframe is inserted');
    assert.ok(!/autoplay/.test(iframeSrc), 'no autoplay parameter on a lesson video either');
    await page.goto(`${ACADEMY_BASE}#lesson-m02`);
    await page.waitForSelector('#lesson-m02.view.active');
    assert.equal(await page.locator('#lesson-m02-main .video-lite-frame').isVisible(), true, 'M0.2 shows its own referenced video (Supports et résistances)');
    await page.goto(`${ACADEMY_BASE}#lesson`);
    await page.waitForSelector('#lesson.view.active');
    assert.equal(await page.locator('#lesson-main .video-lite-frame').count(), 0, 'a lesson with no video field (M0.1) never shows a video block');
    await context.close();
  });

  await test('a lesson video thumbnail shows a title + key-points overlay drawn only from that lesson\'s own already-authored outline, and the overlay is gone once the video is launched', async () => {
    const context = await freshContext(browser);
    await seedLocalLearner(context, { 'M0.1': { quizComplete: true } }, 'free');
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#lesson-m02`);
    await page.waitForSelector('#lesson-m02.view.active');
    const overlay = page.locator('#lesson-m02-main .video-lite-overlay');
    assert.equal(await overlay.isVisible(), true, 'a real VIDEO_REGISTRY-backed lesson video shows the overlay');
    assert.match(await overlay.locator('strong').textContent(), /Support/, 'the overlay title is the real lesson title, never a placeholder');
    const pointCount = await overlay.locator('li').count();
    assert.ok(pointCount >= 2 && pointCount <= 4, `expected 2-4 key points, got ${pointCount}`);
    const outlineText = await page.locator('#lesson-outline-list-m2').textContent();
    const firstPoint = (await overlay.locator('li').first().textContent()).trim();
    assert.ok(outlineText.includes(firstPoint), 'every overlay point is text already authored in this lesson\'s own outline, never invented');
    await page.locator('#lesson-m02-main .video-lite-play').click();
    assert.equal(await page.locator('#lesson-m02-main .video-lite-overlay').count(), 0, 'the overlay disappears the instant the real video is launched');

    // A lesson with a real video but no "lesson"-step outline beats would
    // show no overlay rather than an invented one — resources/library videos
    // (never lesson context) are the one real case: assert they stay clean.
    await page.goto(`${ACADEMY_BASE}#resources`);
    await page.waitForSelector('#resources.view.active');
    await page.click('.resource-open[data-video]');
    await page.waitForSelector('#resource-reader:not([hidden])');
    assert.equal(await page.locator('#resource-reader .video-lite-overlay').count(), 0, 'the video library reader never shows a lesson-style overlay — it is not lesson context');
    await context.close();
  });

  console.log('\n-- R. Paywall Premium honnête, aperçu gratuit et liste d\'attente --');

  await test('the public access screen hides learner navigation on mobile and desktop and has a clear return link', async () => {
    for (const width of [390, 1440]) {
      const context = await freshContext(browser, { width, height: 844 });
      const page = await context.newPage();
      await page.goto(`${ACADEMY_BASE}#access`);
      await page.waitForSelector('#access.view.active');
      assert.equal(await page.locator('body').evaluate(el => el.classList.contains('access-mode')), true);
      for (const selector of ['.sidebar', '.mobile-nav', '.topbar-user', '.profile-chip']) {
        assert.equal(await page.locator(selector).isVisible(), false, `${selector} is hidden before identity exists at ${width}px`);
      }
      assert.equal(await page.locator('.access-back-link').getAttribute('href'), './index.html');
      assert.equal(await page.locator('.access-sequence').evaluate(el => getComputedStyle(el).display), 'flex');
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, `no horizontal overflow at ${width}px`);
      await context.close();
    }
  });

  await test('a Free learner can follow the explicitly local Premium preview CTA into the existing Risk Lab', async () => {
    const context = await freshContext(browser);
    await seedLocalLearner(context, {}, 'free');
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#resources`);
    await page.waitForSelector('#resources.view.active');
    await page.click('.premium-resource .premium-gate');
    await page.waitForSelector('#gate-layer:not([hidden])');
    assert.match(await page.locator('#gate-description').textContent(), /Démonstration pédagogique sur cet appareil uniquement/);
    await page.click('#gate-unlock');
    await page.waitForSelector('#premium-lab.view.active');
    assert.equal(await page.evaluate(() => location.hash), '#premium-lab');
    assert.equal(await page.locator('#premium-lab-form').isVisible(), true, 'the CTA opens the existing Risk Lab instead of only showing a toast');
    await context.close();
  });

  await test('BFF Free learner cannot unlock Premium locally from the resource CTA', async () => {
    const context = await freshContext(browser);
    await context.addInitScript(() => { window.DDA_BFF_BASE_URL = 'https://bff.test'; });
    await context.route('https://bff.test/v1/me', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ user_id: 'u1', email: 'ada@example.com', display_name: 'Ada', ref: null })
    }));
    await context.route('https://bff.test/v1/premium/preview', route => route.fulfill({
      status: 403, contentType: 'application/json',
      body: JSON.stringify({ code: 'premium_required', message: 'An active Premium entitlement is required.' })
    }));
    await seedLocalLearner(context, {}, 'free');
    const page = await context.newPage();
    const previewCheck = page.waitForResponse(response => response.url() === 'https://bff.test/v1/premium/preview');
    await page.goto(`${ACADEMY_BASE}#resources`);
    await page.waitForSelector('#resources.view.active');
    await previewCheck;
    await page.click('.premium-resource .premium-gate');
    await page.waitForSelector('#gate-layer:not([hidden])');
    assert.equal(await page.locator('#gate-unlock').isVisible(), false, 'BFF mode never offers a local entitlement toggle');
    assert.match(await page.locator('#gate-description').textContent(), /droit Premium confirmé par le serveur/);
    assert.equal(await page.evaluate(() => window.DDA.load().membership.plan), 'free', 'opening the gate does not promote local membership');
    assert.equal(await page.evaluate(() => location.hash), '#resources', 'the Risk Lab remains closed without the server entitlement');
    await context.close();
  });

  await test('BFF server-confirmed Premium lets the resource CTA open the existing Risk Lab', async () => {
    const context = await freshContext(browser);
    await context.addInitScript(() => { window.DDA_BFF_BASE_URL = 'https://bff.test'; });
    await context.route('https://bff.test/v1/me', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ user_id: 'u1', email: 'ada@example.com', display_name: 'Ada', ref: null })
    }));
    await context.route('https://bff.test/v1/premium/preview', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ resource: 'premium_preview', entitlement: 'premium_track', server_authorized: true })
    }));
    await seedLocalLearner(context, {}, 'free');
    const page = await context.newPage();
    const previewCheck = page.waitForResponse(response => response.url() === 'https://bff.test/v1/premium/preview');
    await page.goto(`${ACADEMY_BASE}#resources`);
    await page.waitForSelector('#resources.view.active');
    await previewCheck;
    await page.click('.premium-resource .premium-gate');
    await page.waitForSelector('#premium-lab.view.active');
    assert.equal(await page.locator('#gate-layer').isVisible(), false, 'a positive server confirmation opens the requested Lab');
    assert.equal(await page.evaluate(() => window.DDA.load().membership.plan), 'free', 'the server entitlement is not copied into a fake local Premium plan');
    await context.close();
  });

  await test('P2.1 is marked preview=true and stays open for a Free learner despite its premium_track permission', async () => {
    const context = await freshContext(browser);
    await seedLocalLearner(context, {}, 'free');
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#lesson-p21`);
    await page.waitForTimeout(50);
    assert.equal(await page.evaluate(() => location.hash), '#lesson-p21', 'the preview lesson is never redirected for a Free learner');
    assert.equal(await page.locator('#gate-layer').isVisible(), false, 'no paywall is shown over a preview lesson');
    await context.close();
  });

  await test('P2.2 (not a preview) shows an honest paywall for Free with the real lesson title, duration and objectives, and "Continuer gratuitement" exits with no dead end', async () => {
    const context = await freshContext(browser);
    await seedLocalLearner(context, { 'P2.1': { quizComplete: true } }, 'free');
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#lesson-p22`);
    await page.waitForSelector('#gate-layer:not([hidden])');
    assert.match(await page.textContent('#gate-title'), /anatomie d.un trade contrôlé/, 'the real lesson title is shown, not a generic label');
    assert.match(await page.textContent('#gate-meta'), /18 min/, 'the real duration is shown');
    assert.equal(await page.locator('#gate-objectives li').count(), 2, 'the lesson\'s real objectives are listed');
    await page.click('#gate-continue-free');
    await page.waitForSelector('#gate-layer', { state: 'hidden' });
    assert.notEqual(await page.evaluate(() => location.hash), '#lesson-p22', 'closing the paywall never leaves the learner on the locked lesson');
    await context.close();
  });

  await test('the Premium interest preference requires consent, makes no notification promise, and survives a reload locally', async () => {
    const context = await freshContext(browser);
    await seedLocalLearner(context, {}, 'free');
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#membership`);
    await page.waitForSelector('#membership.view.active');
    assert.match(await page.locator('#premium-waitlist-panel').textContent(), /ne crée ni compte, ni abonnement, ni liste d’attente et n’envoie aucune notification/);
    assert.equal(await page.locator('#premium-waitlist-join').textContent(), 'Enregistrer mon intérêt sur cet appareil');
    assert.equal(await page.isDisabled('#premium-waitlist-join'), true, 'joining is blocked until consent is given');
    await page.check('#premium-waitlist-consent');
    assert.equal(await page.isDisabled('#premium-waitlist-join'), false);
    await page.click('#premium-waitlist-join');
    await page.waitForSelector('#premium-waitlist-confirmation:not([hidden])');
    assert.equal(await page.locator('#premium-waitlist-form').isVisible(), false, 'the form is replaced by a confirmation, not stacked alongside it');
    await page.reload();
    await page.waitForSelector('#membership.view.active');
    assert.equal(await page.locator('#premium-waitlist-confirmation').isVisible(), true, 'the consent is a real local record, not a one-time UI flag');
    assert.match(await page.locator('#premium-waitlist-confirmation').textContent(), /aucune liste et ne recevras pas de notification/);
    await context.close();
  });

  await test('Final pre-launch audit (2026-11): joining the Premium waitlist now actually reaches the analytics forwarding choke point, not just the local record', async () => {
    const context = await freshContext(browser);
    await seedLocalLearner(context, {}, 'free');
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#membership`);
    await page.waitForSelector('#membership.view.active');
    await page.check('#premium-waitlist-consent');
    await page.click('#premium-waitlist-join');
    await page.waitForSelector('#premium-waitlist-confirmation:not([hidden])');
    const entry = await page.evaluate(() => window.DDAAnalytics.getDebugQueue().find(e => e.localName === 'premium_waitlist_joined'));
    assert.ok(entry, 'premium_waitlist_joined must reach DDAAnalytics.send(), not just DDA.track()');
    assert.equal(entry.externalName, 'premium_waitlist_joined', 'it was already allow-listed in FORWARDABLE_EVENTS -- the bug was never reaching that choke point at all');
    await context.close();
  });

  console.log('\n-- S. Attribution partenaire (ref) + export CSV admin --');

  await test('a valid ref= param is captured once into state.acquisition.partnerRef, lowercased, and survives a later visit with a different ref', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await page.goto(`${BASE}/?ref=Partner-01#landing`);
    const first = await page.evaluate(() => window.DDA.load().acquisition.partnerRef);
    assert.equal(first, 'partner-01');
    await page.goto(`${BASE}/?ref=someone-else#landing`);
    const second = await page.evaluate(() => window.DDA.load().acquisition.partnerRef);
    assert.equal(second, 'partner-01', 'partner attribution is first-touch and immutable, exactly like UTM source/medium/campaign');
    await context.close();
  });

  await test('an invalid ref= param (bad characters, too long) is rejected and never stored', async () => {
    const context = await freshContext(browser);
    const page = await context.newPage();
    await page.goto(`${BASE}/?ref=not%20a%20valid%20ref!!#landing`);
    assert.equal(await page.evaluate(() => window.DDA.load().acquisition.partnerRef), null);
    await context.close();
  });

  await test('signing up through the BFF forwards the captured partner ref to /v1/auth/register', async () => {
    const context = await freshContext(browser);
    await context.addInitScript(() => { window.DDA_BFF_BASE_URL = 'https://bff.test'; });
    await context.route('https://bff.test/v1/security/csrf', route => route.fulfill({ status: 204 }));
    let capturedBody = null;
    await context.route('https://bff.test/v1/auth/register', route => {
      capturedBody = JSON.parse(route.request().postData());
      return route.fulfill({ status: 202, contentType: 'application/json', body: JSON.stringify({ message: 'If the registration can be completed, a verification message will be sent.' }) });
    });
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}?ref=ambassador-7#access`);
    await page.fill('#first-name', 'Ada');
    await page.fill('#email', 'ada-ref-test@example.com');
    await page.fill('#access-password', 'a-long-enough-password');
    await page.check('#consent');
    await page.click('#signup-form button[type=submit]');
    await waitForText(page, '#bff-auth-status', { includes: 'vérification' });
    assert.equal(capturedBody?.ref, 'ambassador-7', 'the BFF registration request carries the partner ref captured at first visit');
    await context.close();
  });

  await test('the admin Utilisateurs table shows a Partenaire column and can export the loaded page as CSV', async () => {
    const context = await freshContext(browser);
    await context.addInitScript(() => { window.DDA_BFF_BASE_URL = 'https://bff.test'; });
    await context.route('https://bff.test/v1/admin/overview', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ contract: 'dda-admin-overview-v1', generated_at: new Date().toISOString(), caller: { user_id: 'owner-1', role: 'owner' }, metrics: {} })
    }));
    await context.route('https://bff.test/v1/admin/users*', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ contract: 'dda-admin-users-v1', page: 1, per_page: 20, total: 1, users: [
        { user_id: 'u1', email: 'learner@example.com', display_name: 'Learner', status: 'active', role: null, ref: 'ambassador-7', created_at: '2026-09-01T00:00:00.000Z', last_sign_in_at: null }
      ] })
    }));
    const page = await context.newPage();
    const downloadPromise = page.waitForEvent('download');
    await page.goto(`${BASE}/admin.html`);
    await page.click('[data-admin-view="users"]');
    await page.waitForSelector('#admin-users-body tr');
    assert.match(await page.textContent('#admin-view-users thead'), /Partenaire/);
    assert.match(await page.textContent('#admin-users-body'), /ambassador-7/);
    await page.click('#admin-users-export');
    const download = await downloadPromise;
    const csvPath = await download.path();
    const csv = require('fs').readFileSync(csvPath, 'utf8');
    assert.match(csv, /ambassador-7/);
    assert.match(csv, /^email,display_name,status,role,ref,created_at,last_sign_in_at/);
    await context.close();
  });

  await test('an owner can view, grant, and suspend/reactivate a user\'s admin-granted entitlements; a non-owner admin never sees the grant form', async () => {
    const context = await freshContext(browser);
    await context.addInitScript(() => { window.DDA_BFF_BASE_URL = 'https://bff.test'; });
    await context.route('https://bff.test/v1/security/csrf', route => route.fulfill({ status: 204 }));
    await context.route('https://bff.test/v1/admin/overview', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ contract: 'dda-admin-overview-v1', generated_at: new Date().toISOString(), caller: { user_id: 'owner-1', role: 'owner' }, metrics: {} })
    }));
    await context.route('https://bff.test/v1/admin/users*', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ contract: 'dda-admin-users-v1', page: 1, per_page: 20, total: 1, users: [
        { user_id: 'u1', email: 'learner@example.com', display_name: 'Learner', status: 'active', role: null, ref: null, created_at: '2026-09-01T00:00:00.000Z', last_sign_in_at: null }
      ] })
    }));
    let grants = [{ entitlement_key: 'premium_track', status: 'active', granted_by: 'owner-1', reason: 'geste commercial', expires_at: null, updated_at: '2026-11-01T00:00:00.000Z' }];
    let lastGrantBody = null;
    let lastPatchBody = null;
    await context.route('https://bff.test/v1/admin/entitlements/u1', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ contract: 'dda-admin-entitlements-v1', user_id: 'u1', valid_entitlements: ['premium_track', 'resources_premium', 'certificate_preview', 'advanced_modules'], grants })
    }));
    await context.route('https://bff.test/v1/admin/entitlements', route => {
      lastGrantBody = JSON.parse(route.request().postData());
      grants = [...grants, { entitlement_key: lastGrantBody.entitlement_key, status: 'active', granted_by: 'owner-1', reason: lastGrantBody.reason, expires_at: lastGrantBody.expires_at || null, updated_at: new Date().toISOString() }];
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ contract: 'dda-admin-entitlements-v1', entitlement_key: lastGrantBody.entitlement_key, status: 'active', expires_at: lastGrantBody.expires_at || null }) });
    });
    await context.route('https://bff.test/v1/admin/entitlements/u1/premium_track', route => {
      lastPatchBody = JSON.parse(route.request().postData());
      grants = grants.map(row => row.entitlement_key === 'premium_track' ? { ...row, status: lastPatchBody.status } : row);
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ contract: 'dda-admin-entitlements-v1', entitlement_key: 'premium_track', status: lastPatchBody.status }) });
    });
    const page = await context.newPage();
    page.on('dialog', dialog => dialog.accept());
    await page.goto(`${BASE}/admin.html`);
    await page.click('[data-admin-view="users"]');
    await page.waitForSelector('#admin-users-body tr');
    await page.click('[data-entitlements-user-id="u1"]');
    await page.waitForSelector('#admin-view-entitlements.active');
    assert.match(await page.textContent('#admin-entitlements-subject'), /learner@example\.com/);
    await page.waitForSelector('#admin-entitlements-body tr');
    assert.match(await page.textContent('#admin-entitlements-body'), /premium_track/);
    assert.equal(await page.locator('#admin-entitlements-grant-form').isHidden(), false, 'the grant form renders for an owner');
    await page.selectOption('#admin-entitlements-key', 'resources_premium');
    await page.click('#admin-entitlements-grant-form button[type=submit]');
    await waitForText(page, '#admin-entitlements-feedback', { includes: 'obligatoire' });
    assert.equal(lastGrantBody, null, 'an empty reason is rejected client-side — no request is ever sent');
    await page.fill('#admin-entitlements-reason', 'incident technique à compenser');
    await page.click('#admin-entitlements-grant-form button[type=submit]');
    await waitForText(page, '#admin-entitlements-feedback', { includes: 'accordé' });
    assert.equal(lastGrantBody?.entitlement_key, 'resources_premium');
    assert.equal(lastGrantBody?.reason, 'incident technique à compenser');
    assert.match(await page.textContent('#admin-entitlements-body'), /resources_premium/);
    await page.click('#admin-entitlements-body [data-entitlement-key="premium_track"]');
    await waitForText(page, '#admin-entitlements-body', { includes: 'suspended' });
    assert.equal(lastPatchBody?.status, 'suspended');
    await context.close();
  });

  await test('a non-owner admin never sees the entitlements grant form', async () => {
    const context = await freshContext(browser);
    await context.addInitScript(() => { window.DDA_BFF_BASE_URL = 'https://bff.test'; });
    await context.route('https://bff.test/v1/security/csrf', route => route.fulfill({ status: 204 }));
    await context.route('https://bff.test/v1/admin/overview', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ contract: 'dda-admin-overview-v1', generated_at: new Date().toISOString(), caller: { user_id: 'admin-1', role: 'admin' }, metrics: {} })
    }));
    await context.route('https://bff.test/v1/admin/users*', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ contract: 'dda-admin-users-v1', page: 1, per_page: 20, total: 1, users: [
        { user_id: 'u1', email: 'learner@example.com', display_name: 'Learner', status: 'active', role: null, ref: null, created_at: '2026-09-01T00:00:00.000Z', last_sign_in_at: null }
      ] })
    }));
    await context.route('https://bff.test/v1/admin/entitlements/u1', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ contract: 'dda-admin-entitlements-v1', user_id: 'u1', valid_entitlements: ['premium_track'], grants: [] })
    }));
    const page = await context.newPage();
    await page.goto(`${BASE}/admin.html`);
    await page.click('[data-admin-view="users"]');
    await page.waitForSelector('#admin-users-body tr');
    await page.click('[data-entitlements-user-id="u1"]');
    await page.waitForSelector('#admin-view-entitlements.active');
    assert.equal(await page.locator('#admin-entitlements-grant-form').isHidden(), true, 'a non-owner admin never sees the grant form — the server would 403 it anyway');
    await context.close();
  });

  await test('the back-office header search filters the real admin sidebar items, and the profile chip shows the real connected admin name/role from /v1/me, never a fake identity', async () => {
    const context = await freshContext(browser);
    await context.addInitScript(() => { window.DDA_BFF_BASE_URL = 'https://bff.test'; });
    await context.route('https://bff.test/v1/admin/overview', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ contract: 'dda-admin-overview-v1', generated_at: new Date().toISOString(), caller: { user_id: 'owner-1', role: 'owner' }, metrics: {} })
    }));
    await context.route('https://bff.test/v1/me', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ user_id: 'owner-1', email: 'owner@dariusdigitalacademy.com', display_name: 'Richard Owner', status: 'active', entitlements: [] })
    }));
    const page = await context.newPage();
    await page.goto(`${BASE}/admin.html`);
    await page.waitForSelector('#admin-topbar-name');
    await waitForText(page, '#admin-topbar-name', { expected: 'Richard Owner' });
    assert.equal(await page.textContent('#admin-topbar-role'), 'owner', 'the role shown is the real server-derived caller role, never a client guess');
    assert.equal(await page.textContent('#admin-topbar-avatar'), 'RO');

    await page.fill('#admin-topbar-search-input', 'abonnements');
    assert.equal(await page.locator('.sidebar [data-admin-view="memberships"]').isVisible(), true, 'the matching item stays visible');
    assert.equal(await page.locator('.sidebar [data-admin-view="users"]').isVisible(), false, 'a non-matching real admin nav item is hidden, not a fake search result');
    await page.fill('#admin-topbar-search-input', '');
    assert.equal(await page.locator('.sidebar [data-admin-view="users"]').isVisible(), true, 'clearing the search restores every item');
    await context.close();
  });

  console.log('\n-- T. Broker Hub — registre préparatoire --');

  await test('every BROKER_REGISTRY entry is not_configured with no affiliate_url, and no fiche can be active without a confirmed disclosure and regulation status', async () => {
    const appJs = fs.readFileSync(path.join(DIST, 'app.js'), 'utf8');
    const match = appJs.match(/const BROKER_REGISTRY = Object\.freeze\((\[[\s\S]*?\])\);/);
    assert.ok(match, 'BROKER_REGISTRY literal must exist in dist/app.js');
    const registry = vm.runInNewContext(match[1]);
    assert.equal(registry.length, 4, 'the 4 known broker candidates are registered');
    for (const broker of registry) {
      assert.equal(broker.affiliate_status, 'not_configured', `${broker.id}: no program has been validated yet — never invent one`);
      assert.equal(broker.affiliate_url, null, `${broker.id}: no real affiliate link may exist without founder validation`);
      // The one rule this registry exists to enforce: a fiche can only ever
      // go active once disclosure is required AND regulation is confirmed —
      // never on affiliate_status alone.
      if (broker.affiliate_status === 'active') {
        assert.equal(broker.disclosure_required, true, `${broker.id}: an active fiche must carry the disclosure requirement`);
        assert.notEqual(broker.regulation_status, 'to_verify', `${broker.id}: an active fiche must have a confirmed regulation status, never "to_verify"`);
      }
    }
  });

  await test('the Broker Hub renders all 4 registered brokers from BROKER_REGISTRY, and clicking a card still only fires broker_selected, never affiliate_link_click', async () => {
    const context = await freshContext(browser);
    await seedLocalLearner(context, {}, 'free');
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#brokers`);
    await page.waitForSelector('#brokers.view.active');
    const rows = await page.locator('#broker-grid .broker-row').count();
    assert.equal(rows, 4, 'the 4 registry entries are rendered, none hardcoded twice');
    await page.click('#broker-grid .broker-row[data-broker="Deriv"] .broker-detail');
    const events = await page.evaluate(() => window.DDA.load().events.map(e => e.name));
    assert.ok(events.includes('broker_selected'), 'the click is measured as interest');
    assert.equal(events.includes('affiliate_link_click'), false, 'no real link exists yet — this event must never fire from the registry-rendered cards');
    await context.close();
  });

  console.log('\n-- U. Carte de progression partageable --');

  await test('the share card shows the real XP/modules/days already computed for Progression, with no personal data, and copying it records progress_card_shared', async () => {
    const context = await freshContext(browser);
    await seedLocalLearner(context, { 'M0.1': { quizComplete: true } }, 'free');
    await context.addInitScript(() => {
      navigator.clipboard.writeText = text => { window.__copiedText = text; return Promise.resolve(); };
      Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
    });
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#progress`);
    await page.waitForSelector('#progress.view.active');
    const realXp = await page.textContent('#progress-total-xp');
    const realModules = await page.textContent('#progress-modules-started');
    await page.click('#progress-share-open');
    await page.waitForSelector('#share-card-layer:not([hidden])');
    assert.equal(await page.textContent('#share-card-xp'), `${realXp} XP`, 'the card shows the exact same XP Progression already computed, never a second figure');
    assert.match(await page.textContent('#share-card-modules'), new RegExp(realModules.replace('/', '\\/')));
    await page.click('#share-card-copy');
    const copied = await page.evaluate(() => window.__copiedText);
    assert.match(copied, /DDA/);
    assert.doesNotMatch(copied, /ada@example\.com|Ada\b/i, 'no name or e-mail ever enters the shared text');
    assert.equal(await page.locator('#share-card-confirmation').isVisible(), true);
    const events = await page.evaluate(() => window.DDA.load().events.map(e => e.name));
    assert.ok(events.includes('progress_card_shared'));
    await page.click('#share-card-close');
    await page.waitForSelector('#share-card-layer', { state: 'hidden' });
    await context.close();
  });

  console.log('\n-- V. Protection Premium côté serveur (P1.1) --');

  await test('in local/pilot mode (no BFF), a learner who sets plan to premium locally still bypasses the paywall gate — but, since Lot 2 (mandate §6 audit), never sees the real content either', async () => {
    const context = await freshContext(browser);
    await seedLocalLearner(context, { 'P2.1': { quizComplete: true } }, 'premium');
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#lesson-p22`);
    await page.waitForSelector('#lesson-p22.view.active');
    assert.equal(await page.locator('#gate-layer').isVisible(), false, 'local-only mode keeps today\'s honest local-plan gate behavior untouched: no paywall shown');
    // Lot 2 (mandate §6 audit): the real P2.2 content is never embedded in
    // this public bundle any more, so a locally-forced "premium" plan with
    // no real server behind it (trivially editable from the browser
    // console) can no longer unlock it either — the exact same dist/ bundle
    // is what ships to production, so "local mode only" would reopen the
    // leak. The honest "unavailable without a server" message is shown
    // instead of either the real content or a silently blank lesson.
    await page.waitForSelector('#lesson-p22-main .lesson-premium-unavailable');
    assert.match(await page.locator('#lesson-p22-main').innerText(), /indisponible/i);
    await context.close();
  });

  await test('in BFF mode, a locally-forced premium plan does NOT unlock real Premium content without a positive server check', async () => {
    const context = await freshContext(browser);
    await context.addInitScript(() => { window.DDA_BFF_BASE_URL = 'https://bff.test'; });
    await context.route('https://bff.test/v1/me', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ user_id: 'u1', email: 'ada@example.com', display_name: 'Ada', ref: null })
    }));
    await context.route('https://bff.test/v1/premium/preview', route => route.fulfill({
      status: 403, contentType: 'application/json',
      body: JSON.stringify({ code: 'premium_required', message: 'An active Premium entitlement is required.' })
    }));
    // The console-tamper scenario the mandate names explicitly: the local
    // state already claims plan=premium (e.g. a learner editing it directly,
    // or a stale copy from before the account's entitlement changed).
    await seedLocalLearner(context, { 'P2.1': { quizComplete: true } }, 'premium');
    const page = await context.newPage();
    // A deep-link straight to the Premium lesson: the initial render must
    // fail closed (the server check hasn't resolved yet) and stay closed
    // once it resolves to "not entitled" — never a flash of real content.
    await page.goto(`${ACADEMY_BASE}#lesson-p22`);
    await page.waitForSelector('#gate-layer:not([hidden])');
    assert.notEqual(await page.evaluate(() => location.hash), '#lesson-p22', 'a locally-forced premium plan is rejected: the Premium lesson never activates without server confirmation');
    assert.match(await page.textContent('#gate-title'), /anatomie d.un trade contrôlé/, 'the honest paywall is shown instead, same as a genuine Free learner');
    await page.waitForTimeout(200);
    assert.equal(await page.locator('#gate-layer').isVisible(), true, 'the gate stays shown once the server confirms there is no entitlement');
    await context.close();
  });

  await test('in BFF mode, a server-confirmed Premium entitlement unlocks the real lesson', async () => {
    const context = await freshContext(browser);
    await context.addInitScript(() => { window.DDA_BFF_BASE_URL = 'https://bff.test'; });
    await context.route('https://bff.test/v1/me', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ user_id: 'u1', email: 'ada@example.com', display_name: 'Ada', ref: null })
    }));
    await context.route('https://bff.test/v1/premium/preview', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ resource: 'premium_preview', entitlement: 'premium_track', server_authorized: true })
    }));
    await seedLocalLearner(context, { 'P2.1': { quizComplete: true } }, 'premium');
    const page = await context.newPage();
    // Same deep-link, same initial fail-closed gate — but this time the
    // server genuinely confirms the entitlement, so the app must finish the
    // navigation the learner actually asked for, not leave them on the gate.
    await page.goto(`${ACADEMY_BASE}#lesson-p22`);
    await page.waitForSelector('#lesson-p22.view.active');
    assert.equal(await page.locator('#gate-layer').isVisible(), false, 'a genuine server-confirmed entitlement unlocks the real lesson');
    await context.close();
  });

  console.log('\n-- W. DDA AI — assistant pédagogique réel --');

  await test('without a BFF configured, the chat is honestly offline and never fakes a reply', async () => {
    const context = await freshContext(browser);
    await seedLocalLearner(context);
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#intelligence`);
    await page.waitForSelector('#intelligence.view.active');
    assert.equal((await page.textContent('#dda-ai-chat-status')).trim(), 'Service en attente de configuration');
    await page.fill('#dda-ai-input', 'Qu’est-ce qu’un support ?');
    await page.click('#dda-ai-submit');
    await page.waitForSelector('.dda-ai-message-assistant');
    const replies = await page.locator('.dda-ai-message-assistant .dda-ai-message-copy').allTextContents();
    assert.ok(replies.some(text => /en préparation/i.test(text)), 'an unconfigured BFF must say so, never invent a pedagogical answer');
    await context.close();
  });

  await test('in BFF mode, a real reply is rendered, persisted locally across a reload, and the forbidden-signal boundary copy is present', async () => {
    const context = await freshContext(browser);
    await context.addInitScript(() => { window.DDA_BFF_BASE_URL = 'https://bff.test'; });
    await context.route('https://bff.test/v1/security/csrf', route => route.fulfill({ status: 204 }));
    await context.route('https://bff.test/v1/me', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ user_id: 'u1', email: 'ada@example.com', display_name: 'Ada', ref: null })
    }));
    let askBody = null;
    await context.route('https://bff.test/v1/ai/ask', route => {
      askBody = route.request().postDataJSON();
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ reply: 'Un support est une zone de prix observée historiquement.' }) });
    });
    await seedLocalLearner(context, {}, 'free');
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#intelligence`);
    await page.waitForSelector('#intelligence.view.active');
    assert.match(await page.textContent('.intelligence-boundaries'), /ne fera jamais.*signal/is, 'the chat page must still state the no-signal boundary');
    await page.fill('#dda-ai-input', 'Qu’est-ce qu’un support ?');
    await page.click('#dda-ai-submit');
    await page.waitForSelector('.dda-ai-message-assistant:has-text("zone de prix")');
    assert.equal(askBody.message, 'Qu’est-ce qu’un support ?');
    assert.deepEqual(askBody.history, []);
    await page.reload();
    await page.waitForSelector('#intelligence.view.active');
    await page.waitForSelector('.dda-ai-message-user:has-text("Qu’est-ce qu’un support ?")');
    await page.waitForSelector('.dda-ai-message-assistant:has-text("zone de prix")');
    await context.close();
  });

  await test('a rate-limit response shows a distinct honest message, never a generic failure or a fake reply', async () => {
    const context = await freshContext(browser);
    await context.addInitScript(() => { window.DDA_BFF_BASE_URL = 'https://bff.test'; });
    await context.route('https://bff.test/v1/security/csrf', route => route.fulfill({ status: 204 }));
    await context.route('https://bff.test/v1/me', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ user_id: 'u1', email: 'ada@example.com', display_name: 'Ada', ref: null })
    }));
    await context.route('https://bff.test/v1/ai/ask', route => route.fulfill({
      status: 429, contentType: 'application/json',
      body: JSON.stringify({ code: 'rate_limited', message: 'Too many questions in a short time. Please try again later.' })
    }));
    await seedLocalLearner(context, {}, 'free');
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#intelligence`);
    await page.waitForSelector('#intelligence.view.active');
    await page.fill('#dda-ai-input', 'Une autre question');
    await page.click('#dda-ai-submit');
    await page.waitForSelector('.dda-ai-message-assistant:has-text("limite pédagogique")');
    await context.close();
  });

  await test('a suggested prompt button fills the composer without sending', async () => {
    const context = await freshContext(browser);
    await seedLocalLearner(context);
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#intelligence`);
    await page.waitForSelector('#intelligence.view.active');
    await page.click('[data-ai-prompt="Explique-moi ce que signifie la liquidité dans un marché."]');
    assert.equal(await page.inputValue('#dda-ai-input'), 'Explique-moi ce que signifie la liquidité dans un marché.');
    assert.equal(await page.locator('.dda-ai-message').count(), 0, 'filling a suggested prompt must never auto-send it');
    await context.close();
  });

  console.log('\n-- Y. Lesson Experience V3 — breadcrumb, module progress, right-hand module card --');

  await test('the lesson player header shows a real breadcrumb and the module\'s true % complete', async () => {
    const context = await freshContext(browser);
    await seedLocalLearner(context, { 'M0.1': { quizComplete: true } }, 'free');
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#lesson-m02`);
    await page.waitForSelector('#lesson-m02.view.active');
    const breadcrumb = await page.textContent('#lesson-m02-progress-head .lesson-breadcrumb');
    assert.match(breadcrumb, /Mon parcours/);
    assert.match(breadcrumb, /Fondations des marchés/);
    assert.match(breadcrumb, /Support/);
    // M0 has 3 lessons (M0.1, M0.2, M0.3); only M0.1 is done here → 33%.
    assert.match(await page.textContent('#lesson-m02-progress-head .lesson-module-progress-label'), /33% du module complété/);
    await context.close();
  });

  await test('the right-hand module card shows a real lesson-count/ring recap, a working quiz shortcut and a real next-lesson button', async () => {
    const context = await freshContext(browser);
    // M0.2's quiz is already complete here: the sidecard's "next lesson"
    // button still goes through the exact same sequential-lock check as
    // every other navigation (showView), so it must not be fabricated-open
    // against a lesson whose prerequisite is not actually satisfied.
    await seedLocalLearner(context, { 'M0.1': { quizComplete: true }, 'M0.2': { quizComplete: true } }, 'free');
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#lesson-m02`);
    await page.waitForSelector('#lesson-m02.view.active');
    const card = page.locator('#lesson-m02-sidecard');
    assert.match(await card.locator('.lesson-sidecard-recap').textContent(), /3 leçons/);
    // M0 lessons declare no `duration` in LESSON_REGISTRY — the card must
    // never invent one.
    assert.doesNotMatch((await card.locator('.lesson-sidecard-recap-facts').textContent()).trim(), /min au total/);
    await card.locator('[data-scroll-anchor]').click();
    await waitForElementInViewport(page, '#m2-quiz-block');
    assert.match(await card.locator('.lesson-sidecard-next').textContent(), /Lire une tendance/, 'the real next lesson title, never a generic label');
    await card.locator('.lesson-sidecard-next').click();
    await page.waitForSelector('#lesson-m03.view.active');
    await context.close();
  });

  await test('the module card shows a real total duration only when every sibling lesson actually declares one (Premium Track), and offers Premium to a Free learner on the preview lesson', async () => {
    const context = await freshContext(browser);
    await seedLocalLearner(context, {}, 'free');
    const page = await context.newPage();
    // P2.1 is the honest free preview of the Premium Track (preview: true) —
    // showView() never gates it for Free, unlike P2.2.
    await page.goto(`${ACADEMY_BASE}#lesson-p21`);
    await page.waitForSelector('#lesson-p21.view.active');
    const card = page.locator('#lesson-p21-sidecard');
    assert.match(await card.locator('.lesson-sidecard-recap-facts').textContent(), /33 min au total/, 'P2.1 (15) + P2.2 (18) are both real durations declared in LESSON_REGISTRY');
    assert.equal(await card.locator('.lesson-sidecard-premium').count(), 1, 'a Free learner previewing the Premium Track still gets the Premium upsell card');
    await context.close();
  });

  await test('a Premium learner on P2.2 (the last authored lesson — nothing has it as a prerequisite) sees no Premium upsell card and a real "back to path" exit, never a fabricated next lesson', async () => {
    const context = await freshContext(browser);
    await seedLocalLearner(context, { 'P2.1': { quizComplete: true } }, 'premium');
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#premium-track`);
    await page.click('#premium-track [data-view="lesson-p22"]');
    await page.reload();
    await page.waitForSelector('#lesson-p22.view.active');
    const card = page.locator('#lesson-p22-sidecard');
    assert.equal(await card.locator('.lesson-sidecard-premium').count(), 0, 'a confirmed Premium learner never sees the Premium upsell card');
    assert.match(await card.locator('.lesson-sidecard-next').textContent(), /Retourner à mon parcours/);
    await card.locator('.lesson-sidecard-next').click();
    await page.waitForSelector('#path.view.active');
    await context.close();
  });

  console.log('\n-- AA. Sidebar labels — aligned to the founder\'s mockup wording where it is a real feature --');

  await test('the sidebar and mobile drawer use the mockup wording (Mes Parcours, Ressources, Journal de trading) while routing to the exact same real views', async () => {
    const context = await freshContext(browser);
    await seedLocalLearner(context, {}, 'free');
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#dashboard`);
    await page.waitForSelector('#dashboard.view.active');
    assert.match(await page.textContent('.sidebar .nav-item[data-view="path"]'), /Mes Parcours/);
    assert.match(await page.textContent('.sidebar .nav-item[data-view="resources"]'), /Ressources/);
    assert.match(await page.textContent('.sidebar .nav-item[data-view="journal"]'), /Journal de trading/);
    await page.click('.sidebar .nav-item[data-view="path"]');
    await page.waitForSelector('#path.view.active');
    await page.click('.sidebar .nav-item[data-view="resources"]');
    await page.waitForSelector('#resources.view.active');
    await page.click('.sidebar .nav-item[data-view="journal"]');
    await page.waitForSelector('#journal.view.active');
    await context.close();
  });

  console.log('\n-- Z. Layout shell — no horizontal overflow at 360/390/1440px (mobile touch targets) --');

  await test('the new topbar search/help/user chip and the lesson module card add no horizontal scroll at 360, 390 or 1440px', async () => {
    for (const width of [360, 390, 1440]) {
      const context = await freshContext(browser, { width, height: 844 });
      // M0.2 has a prerequisite (M0.1) — mark it done so this reaches the
      // real lesson view (with its module card) instead of being redirected.
      await seedLocalLearner(context, { 'M0.1': { quizComplete: true } });
      const page = await context.newPage();
      await page.goto(`${ACADEMY_BASE}#lesson-m02`);
      await page.waitForSelector('#lesson-m02.view.active');
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
      assert.equal(overflow, false, `no horizontal overflow at ${width}px on the redesigned lesson view`);
      await context.close();
    }
  });

  console.log('\n-- AB. Socle pédagogique BRVM — leçon d\'introduction --');

  await test('MBRVM.1 is reachable from #markets without completing M0/M1, independent of the Premium Track, and survives exercise + quiz', async () => {
    const context = await freshContext(browser);
    await seedLocalLearner(context, {}, 'free');
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#markets`);
    await page.waitForSelector('#markets.view.active');
    const cta = page.locator('[data-view="lesson-mbrvm1"]');
    assert.equal(await cta.isVisible(), true, 'the BRVM panel links to the introductory lesson');
    await cta.click();
    await page.waitForSelector('#lesson-mbrvm1.view.active');
    assert.match(await page.textContent('#lesson-title-mbrvm1'), /Introduction à la BRVM/);
    assert.equal(await page.evaluate(() => window.DDALearning.moduleStatus(window.DDA.curriculum, 'M2', window.DDA.load())), 'coming_soon', 'the independent BRVM lesson never changes the honest Premium Track (M2) status for a Free learner');

    // MBRVM.1's exercise/quiz now live in the "Exercice/Quiz" tab (hidden by
    // default, Lesson Tabs — PR #207) — open it before the question buttons
    // are clickable, same as every other lesson in this suite.
    await openLessonExerciseTab(page, '-mbrvm1');
    assert.equal(await page.locator('#lesson-tab-exercise-mbrvm1').getAttribute('aria-selected'), 'true', 'opening the tab actually activates it');
    const exercise = page.locator('[data-question="mbrvm1-exercise"] button[data-correct="true"]').first();
    await exercise.scrollIntoViewIfNeeded();
    await exercise.click();
    assert.equal(await page.evaluate(() => window.DDA.load().lessons['MBRVM.1']?.exerciseComplete), true, 'the exercise gates the quiz like every other lesson');
    const quiz = page.locator('#mbrvm1-quiz-block [data-question] button[data-correct="true"]').first();
    await quiz.scrollIntoViewIfNeeded();
    await quiz.click();
    assert.equal(await page.isHidden('#result-card-mbrvm1'), false, 'the real result card opens, not a generic one');

    const progress = await page.evaluate(() => window.DDA.load().lessons['MBRVM.1']);
    assert.equal(progress?.quizComplete, true, 'completing the BRVM lesson records real progress like any other lesson');
    await page.reload();
    assert.equal(await page.evaluate(() => window.DDA.load().lessons['MBRVM.1']?.quizComplete), true, 'BRVM progress survives reload');
    await context.close();
  });

  console.log('\n-- AC. Boot structure fix — a returning learner with no hash never sees a blank shell --');

  await test('an already-onboarded local learner opening academy.html with no hash lands on #dashboard, not a blank app shell (fix/design-structure-color-3d-alignment)', async () => {
    const context = await freshContext(browser);
    await seedLocalLearner(context);
    const page = await context.newPage();
    await page.goto(ACADEMY_BASE); // no hash at all — a bare bookmark/typed URL
    await page.waitForSelector('#dashboard.view.active');
    assert.equal(await page.locator('.dda-app-surface.is-active').count(), 1, 'the learner-app surface is actually shown, not left display:none');
    assert.match(await page.textContent('#dashboard-title'), /Ada/, 'the real dashboard content renders (greeting), not an empty shell');
    assert.match(page.url(), /#dashboard$/, 'the URL hash is normalized to #dashboard for an onboarded learner');
    await context.close();
  });

  await test('the DDA AI sidebar entry (desktop + mobile drawer) opens the real #intelligence view for a Free learner', async () => {
    const context = await freshContext(browser);
    await seedLocalLearner(context, {}, 'free');
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#dashboard`);
    await page.waitForSelector('#dashboard.view.active');
    await page.click('.sidebar .nav-item[data-view="intelligence"]');
    await page.waitForSelector('#intelligence.view.active');
    await context.close();
  });

  console.log('\n-- AD. Academy sidebar restructure — Academy group, Mes Leçons/Exercices & Quiz deep-links, Certificats, Communauté, DDA Premium card (founder reference maquette) --');

  await test('the Academy section opens expanded by default on desktop and collapses/expands on click, without touching routing', async () => {
    const context = await freshContext(browser);
    await seedLocalLearner(context);
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#dashboard`);
    await page.waitForSelector('#dashboard.view.active');
    assert.equal(await page.getAttribute('#nav-academy-toggle', 'aria-expanded'), 'true', 'expanded by default, matching the maquette');
    assert.equal(await page.isVisible('.sidebar .nav-item[data-view="path"]'), true, 'Mes Parcours is visible without any extra click');
    await page.click('#nav-academy-toggle');
    assert.equal(await page.getAttribute('#nav-academy-toggle', 'aria-expanded'), 'false');
    assert.equal(await page.isVisible('.sidebar .nav-item[data-view="path"]'), false, 'collapsing really hides the sub-items');
    await page.click('#nav-academy-toggle');
    assert.equal(await page.getAttribute('#nav-academy-toggle', 'aria-expanded'), 'true');
    assert.equal(await page.isVisible('.sidebar .nav-item[data-view="path"]'), true, 'expanding again restores them');
    await context.close();
  });

  await test('"Mes Leçons" and "Exercices & Quiz" follow the real current lesson, and Exercices & Quiz opens straight on that lesson\'s real Exercice/Quiz tab', async () => {
    const context = await freshContext(browser);
    await seedLocalLearner(context);
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#dashboard`);
    await page.waitForSelector('#dashboard.view.active');
    assert.equal(await page.getAttribute('#nav-current-lesson', 'data-view'), 'lesson', 'Mes Leçons targets the real current lesson (M0.1 for a fresh learner)');
    assert.equal(await page.getAttribute('#nav-current-exercise', 'data-view'), 'lesson');
    assert.equal(await page.getAttribute('#nav-current-exercise', 'data-scroll-to'), 'lesson-panel-exercise');
    await page.click('#nav-current-exercise');
    await page.waitForSelector('#lesson.view.active');
    await page.locator('#lesson-tab-exercise[aria-selected="true"]').waitFor();
    assert.equal(await page.isVisible('#lesson-panel-exercise'), true, 'the real Exercice/Quiz panel is actually shown, not just targeted');
    await context.close();
  });

  await test('"Mes Leçons" and "Exercices & Quiz" advance together once a lesson is completed (no stale M0.1 shortcut)', async () => {
    const context = await freshContext(browser);
    await seedLocalLearner(context, { 'M0.1': { lessonViewed: true, exerciseComplete: true, quizComplete: true } });
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#dashboard`);
    await page.waitForSelector('#dashboard.view.active');
    assert.equal(await page.getAttribute('#nav-current-lesson', 'data-view'), 'lesson-m02', 'Mes Leçons moved on to the real next lesson, M0.2');
    assert.equal(await page.getAttribute('#nav-current-exercise', 'data-view'), 'lesson-m02');
    assert.equal(await page.getAttribute('#nav-current-exercise', 'data-scroll-to'), 'lesson-panel-exercise-m2', 'the exercise deep-link uses M0.2\'s real panel id');
    await context.close();
  });

  await test('"Certificats" opens the real certification-preview panel inside Progression, honestly — not a fabricated standalone Certificats page', async () => {
    const context = await freshContext(browser);
    await seedLocalLearner(context);
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#dashboard`);
    await page.waitForSelector('#dashboard.view.active');
    await page.click('.sidebar .nav-item[data-view="progress"][data-scroll-to="certificate-panel"]');
    await page.waitForSelector('#progress.view.active');
    await waitForElementInViewport(page, '#certificate-panel', { timeout: 4000, allowPartial: true });
    await context.close();
  });

  await test('"Communauté" is a direct, working sidebar entry to the real (honest "coming soon") community view', async () => {
    const context = await freshContext(browser);
    await seedLocalLearner(context);
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#dashboard`);
    await page.waitForSelector('#dashboard.view.active');
    await page.click('.sidebar .nav-item[data-view="community"]');
    await page.waitForSelector('#community.view.active');
    await context.close();
  });

  await test('the sidebar\'s DDA Premium card opens the real Premium preview, and the equivalent mobile-drawer card is reachable and not clipped at 390px', async () => {
    const context = await freshContext(browser, { width: 1440, height: 900 });
    await seedLocalLearner(context);
    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#dashboard`);
    await page.waitForSelector('#dashboard.view.active');
    assert.match(await page.textContent('.sidebar .sidebar-premium-card'), /DDA Premium/);
    await page.click('.sidebar .sidebar-premium-card [data-view="membership"]');
    await page.waitForSelector('#membership.view.active');
    await context.close();

    const mobileContext = await freshContext(browser, { width: 390, height: 844 });
    await seedLocalLearner(mobileContext);
    const mobilePage = await mobileContext.newPage();
    await mobilePage.goto(`${ACADEMY_BASE}#dashboard`);
    await mobilePage.waitForSelector('#dashboard.view.active');
    await mobilePage.click('#mobile-menu-toggle');
    await mobilePage.waitForSelector('#mobile-drawer:not([hidden])');
    const card = mobilePage.locator('.mobile-drawer .sidebar-premium-card');
    await card.scrollIntoViewIfNeeded();
    assert.equal(await card.isVisible(), true, 'the Premium card is reachable in the mobile drawer, not buried off-screen');
    const box = await card.boundingBox();
    assert.ok(box, 'the Premium card has a real, measurable box in the drawer');
    assert.ok(box.width <= 390, 'the Premium card never forces the drawer wider than the viewport');
    assert.equal(await mobilePage.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, 'no page-level horizontal overflow at 390px with the drawer open');
    await mobileContext.close();
  });

  await test('the restructured Academy group and DDA Premium card render with no horizontal overflow at 360/390/1440px, drawer included', async () => {
    for (const viewport of [{ width: 360, height: 780 }, { width: 390, height: 844 }, { width: 1440, height: 900 }]) {
      const context = await freshContext(browser, viewport);
      await seedLocalLearner(context);
      const page = await context.newPage();
      await page.goto(`${ACADEMY_BASE}#dashboard`);
      await page.waitForSelector('#dashboard.view.active');
      if (viewport.width < 860) {
        await page.click('#mobile-menu-toggle');
        await page.waitForSelector('#mobile-drawer:not([hidden])');
      }
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      assert.ok(overflow <= 1, `no horizontal overflow at ${viewport.width}px (measured ${overflow}px)`);
      await context.close();
    }
  });

  await test('BFF sessions isolate guest data, learner progress and DDA AI history by authenticated user_id', async () => {
    const context = await freshContext(browser, { width: 390, height: 844 });
    await context.addInitScript(() => {
      window.DDA_BFF_BASE_URL = 'https://api.dariusdigitalacademy.com';
      localStorage.setItem('dda-prototype-state-v4', JSON.stringify({
        schemaVersion: 4,
        user: { id: 'old-device-user', name: 'Guest Private', email: 'guest@example.com' },
        onboarding: { level: 'Avancé', goal: 'Ancien objectif privé', time: '45 minutes, 3 fois par semaine', complete: true },
        lessons: { 'M0.1': { lessonViewed: true, exerciseComplete: true, quizComplete: true } },
        journal: { entries: [{ id: 'guest-journal-secret', note: 'DO_NOT_IMPORT_JOURNAL' }], plan: {} },
        terminal: { observation: 'DO_NOT_IMPORT_TERMINAL' }, preferences: {}, events: [], acquisition: {}
      }));
      localStorage.setItem('dda-ai-chat-v1', JSON.stringify([{ role: 'user', content: 'PRIVATE_GUEST_AI_HISTORY' }]));
      localStorage.setItem('dda-ai-chat-v1:user:account-a', JSON.stringify([{ role: 'assistant', content: 'PRIVATE_ACCOUNT_A_AI_HISTORY' }]));
    });
    let currentAccount = 'account-a';
    const progressImports = [];
    let logoutRequests = 0;
    await context.route('https://api.dariusdigitalacademy.com/**', async route => {
      const pathname = new URL(route.request().url()).pathname;
      const cors = {
        'Access-Control-Allow-Origin': BASE,
        'Access-Control-Allow-Credentials': 'true',
        'Access-Control-Allow-Headers': 'Content-Type, X-CSRF-Token',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, OPTIONS',
        'Content-Type': 'application/json'
      };
      if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
      if (pathname === '/v1/security/csrf') return route.fulfill({ status: 204, headers: cors });
      if (pathname === '/v1/auth/logout' && route.request().method() === 'POST') {
        logoutRequests++;
        return route.fulfill({ status: 204, headers: cors });
      }
      if (['/v1/progress/lesson', '/v1/progress/onboarding'].includes(pathname) && route.request().method() === 'PUT') {
        const body = route.request().postDataJSON();
        progressImports.push({ pathname, body });
        return route.fulfill({ status: 200, headers: cors, body: JSON.stringify({ saved: true }) });
      }
      if (pathname === '/v1/me') return route.fulfill({ status: 200, headers: cors, body: JSON.stringify({ user_id: currentAccount, email: `${currentAccount}@example.com`, display_name: `Learner ${currentAccount}`, status: 'active', entitlements: [] }) });
      if (pathname === '/v1/progress') return route.fulfill({ status: 200, headers: cors, body: JSON.stringify(currentAccount === 'account-a' ? {
        lessons: { 'M0.1': { lessonViewed: true, exerciseComplete: true, quizComplete: true } },
        onboarding: { level: 'Débutant', goal: 'Comprendre les marchés', time: '10 minutes par jour', complete: true }
      } : { lessons: {}, onboarding: null }) });
      if (pathname === '/v1/premium/preview') return route.fulfill({ status: 403, headers: cors, body: JSON.stringify({ code: 'premium_required' }) });
      if (pathname === '/v1/admin/overview') return route.fulfill({ status: 403, headers: cors, body: JSON.stringify({ code: 'admin_required' }) });
      return route.fulfill({ status: 404, headers: cors, body: JSON.stringify({ code: 'not_found' }) });
    });

    const page = await context.newPage();
    await page.goto(`${ACADEMY_BASE}#dashboard`);
    await page.waitForSelector('#dashboard.view.active');
    assert.equal(await page.textContent('#dashboard-name'), 'Learner account-a', 'the authenticated name comes from the BFF, not guest localStorage');
    assert.equal(await page.locator('#profile-storage-scope').textContent(), 'Compte DDA');
    assert.equal(await page.locator('#profile-first-name').inputValue(), 'Learner account-a');
    const firstBoot = await page.evaluate(() => ({
      oldGlobal: localStorage.getItem('dda-prototype-state-v4'),
      guestScoped: localStorage.getItem('dda-prototype-state-v4:guest'),
      accountA: JSON.parse(localStorage.getItem('dda-prototype-state-v4:user:account-a') || 'null'),
      statusHidden: document.getElementById('session-check-status').hidden,
      transcript: document.getElementById('dda-ai-transcript').innerText
    }));
    assert.equal(JSON.parse(firstBoot.oldGlobal).user.name, 'Guest Private', 'historic unscoped data stays untouched');
    assert.ok(firstBoot.guestScoped, 'BFF guest data is written only to its separate guest key');
    assert.equal(firstBoot.accountA.user.email, 'account-a@example.com');
    assert.equal(firstBoot.accountA.lessons['M0.1'].quizComplete, true);
    assert.equal(firstBoot.statusHidden, true, 'the session-check overlay disappears after hydration');
    assert.match(firstBoot.transcript, /PRIVATE_ACCOUNT_A_AI_HISTORY/);
    assert.doesNotMatch(firstBoot.transcript, /PRIVATE_GUEST_AI_HISTORY/);
    assert.doesNotMatch(await page.locator('#academy-shell').innerText(), /Guest Private|Ancien objectif privé/);

    currentAccount = 'account-b';
    await page.reload();
    await page.waitForSelector('#dashboard.view.active');
    assert.equal(await page.textContent('#dashboard-name'), 'Learner account-b');
    const accountB = await page.evaluate(() => JSON.parse(localStorage.getItem('dda-prototype-state-v4:user:account-b') || 'null'));
    assert.equal(accountB.user.email, 'account-b@example.com');
    assert.equal(accountB.lessons['M0.1'], undefined, 'account B never sees account A progress');
    assert.doesNotMatch(await page.locator('#dda-ai-transcript').innerText(), /PRIVATE_ACCOUNT_A_AI_HISTORY|PRIVATE_GUEST_AI_HISTORY/);
    await page.goto(`${ACADEMY_BASE}#profile`);
    await page.waitForSelector('#profile.view.active');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'the account profile actions fit on mobile');
    assert.equal(await page.locator('#profile-import-notice').isVisible(), true, 'a separately consented import is offered after the account is known');
    page.on('dialog', dialog => dialog.accept());
    await page.locator('#profile-import-progress').click();
    await waitForPageState(page, () => localStorage.getItem('dda-progress-import-v1:user:account-b') === 'done', { description: 'account progress import completion' });
    assert.equal(await page.locator('#profile-import-notice').isHidden(), true, 'successful import is not offered again for the same account');
    assert.equal(await page.locator('#profile-error').textContent(), '');
    assert.equal(progressImports.length, 2, 'only one lesson proof and onboarding are sent to the BFF');
    assert.deepEqual(progressImports.map(item => item.pathname).sort(), ['/v1/progress/lesson', '/v1/progress/onboarding']);
    assert.equal(progressImports.some(item => JSON.stringify(item.body).includes('DO_NOT_IMPORT')), false, 'journal and terminal data never leave the device during migration');
    assert.equal(progressImports.some(item => JSON.stringify(item.body).includes('guest@example.com') || JSON.stringify(item.body).includes('Guest Private')), false, 'guest identity is never copied into the account');
    const importedAccountB = await page.evaluate(() => JSON.parse(localStorage.getItem('dda-prototype-state-v4:user:account-b') || 'null'));
    assert.equal(importedAccountB.lessons['M0.1'].quizComplete, true, 'the learner-selected lesson completion is merged into this account only');
    assert.equal(importedAccountB.journal.entries.length, 0, 'local Journal stays outside the imported subset');
    assert.equal(importedAccountB.terminal.observation, '', 'local Terminal remains outside the imported subset');
    await page.locator('#profile-logout').evaluate(button => button.click());
    await page.waitForSelector('#access.view.active');
    assert.equal(logoutRequests, 1, 'the logout action revokes the BFF session');
    assert.equal(await page.textContent('#dashboard-name'), 'Apprenant', 'the prior account name is removed from visible UI after logout');
    assert.equal(await page.locator('#dda-ai-transcript').innerText(), '', 'the prior account chat history is removed from the active transcript');
    assert.ok(await page.evaluate(() => localStorage.getItem('dda-prototype-state-v4:user:account-b')), 'logout preserves the isolated account storage instead of deleting learner work');
    await context.close();
  });

  await browser.close();
  await new Promise(resolve => server.close(resolve));

  console.log(`\n${passed} passed, ${failures.length} failed`);
  if (failures.length) {
    console.log('\nFailures:');
    failures.forEach(f => console.log(`  - ${f.name}: ${f.error.message}`));
    process.exit(1);
  }
})();
