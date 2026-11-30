'use strict';

// Regression guard: a remote account without display_name must never inherit
// the name cached in the previously used local account (identity leak).

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'dist', 'app.js'), 'utf8');

const fnStart = app.indexOf('function showOnboardingAfterRemoteAuth(user)');
assert.ok(fnStart !== -1, 'showOnboardingAfterRemoteAuth must exist');
const fnEnd = app.indexOf('\n}\n', fnStart);
const body = app.slice(fnStart, fnEnd);

assert.doesNotMatch(body, /prototypeState\.user/, 'remote onboarding must not read the cached local user name');
assert.match(body, /const name = user\.display_name \|\| 'Apprenant';/, 'remote onboarding must fall back to the neutral label only');
assert.doesNotMatch(app, /['"]Richard['"]/, 'no hardcoded founder name may appear as a visible fallback');

console.log('remote identity fallback contract: PASS');
