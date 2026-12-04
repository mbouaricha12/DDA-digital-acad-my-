'use strict';

const assert = require('node:assert/strict');
const http = require('node:http');
const { createBff } = require('../bff/src/app');
const { createReadinessProbe } = require('../bff/src/readiness');
const { PostgrestSessionStore } = require('../bff/src/session-store');

function request(server, path) {
  return new Promise((resolve, reject) => {
    const req = http.request({ ...server.address(), method: 'GET', path }, res => {
      let text = '';
      res.on('data', chunk => { text += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: text ? JSON.parse(text) : null }));
    });
    req.on('error', reject);
    req.end();
  });
}

(async () => {
  let now = 0;
  let authCalls = 0;
  let sessionCalls = 0;
  let authHealthy = true;
  const probe = createReadinessProbe({
    cacheMs: 100,
    timeoutMs: 20,
    clock: () => now,
    checks: {
      auth: async () => { authCalls++; if (!authHealthy) throw new Error('provider secret must never escape'); },
      sessions: async () => { sessionCalls++; }
    }
  });
  const handler = createBff({
    auth: {},
    sessions: {},
    readiness: probe,
    config: { allowedOrigins: ['http://localhost:8744'], secureCookies: true, readinessCacheMs: 100, readinessTimeoutMs: 20, sessionIdleMs: 1000, sessionAbsoluteMs: 2000, sessionEncryptionKey: null, emailRedirectTo: 'http://localhost:8744/access', passwordRecoveryRedirectTo: 'http://localhost:8744/access?type=recovery' }
  });
  const server = http.createServer(handler);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    let response = await request(server, '/healthz');
    assert.equal(response.status, 200);
    assert.deepEqual(response.body, { status: 'ok' });
    assert.equal(response.headers['cache-control'], 'no-store');

    response = await request(server, '/readyz');
    assert.equal(response.status, 200);
    assert.deepEqual(response.body, { status: 'ready', checks: { auth: 'ok', sessions: 'ok' } });
    assert.equal(authCalls, 1);
    assert.equal(sessionCalls, 1);

    response = await request(server, '/readyz');
    assert.equal(response.status, 200);
    assert.equal(authCalls, 1, 'readiness must use the cache within the configured window');
    assert.equal(sessionCalls, 1, 'readiness must not repeat dependency calls on every request');

    now = 101;
    authHealthy = false;
    response = await request(server, '/readyz');
    assert.equal(response.status, 503);
    assert.deepEqual(response.body, { status: 'not_ready', checks: { auth: 'unavailable', sessions: 'ok' } });
    assert.equal(JSON.stringify(response.body).includes('provider secret'), false, 'provider errors must never be exposed');

    let aborted = false;
    const timeoutProbe = createReadinessProbe({
      cacheMs: 0,
      timeoutMs: 5,
      checks: {
        slow: ({ signal }) => new Promise((resolve, reject) => {
          signal.addEventListener('abort', () => { aborted = true; reject(new Error('aborted')); }, { once: true });
        })
      }
    });
    const started = Date.now();
    const timeoutResult = await timeoutProbe.check();
    assert.equal(timeoutResult.ready, false);
    assert.equal(timeoutResult.checks.slow, false);
    assert.equal(aborted, true, 'readiness timeout must abort a cancellable dependency request');
    assert.ok(Date.now() - started < 250, 'readiness timeout must bound the dependency wait');

    let probeRequest;
    const sessionStore = new PostgrestSessionStore({
      supabaseUrl: 'https://project.supabase.co',
      serviceRoleKey: 'test-service-key',
      fetchImpl: async (url, options) => {
        probeRequest = { url, options };
        return { ok: true, async text() { return '[]'; } };
      }
    });
    const probeSignal = new AbortController().signal;
    assert.equal(await sessionStore.probe({ signal: probeSignal }), true);
    assert.match(probeRequest.url, /select=session_id&limit=1/);
    assert.doesNotMatch(probeRequest.url, /count=exact/);
    assert.equal(probeRequest.options.signal, probeSignal, 'session probe must propagate cancellation');

    console.log('RESULT: BFF readiness HTTP, cache, timeout and redaction checks passed');
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
