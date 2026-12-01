'use strict';

function createReadinessProbe({ checks, cacheMs = 5000, timeoutMs = 1000, clock = () => Date.now() }) {
  if (!checks || typeof checks !== 'object' || Array.isArray(checks) || !Object.keys(checks).length) {
    throw new Error('At least one readiness check is required');
  }
  if (!Number.isFinite(cacheMs) || cacheMs < 0) throw new Error('cacheMs must be a non-negative number');
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) throw new Error('timeoutMs must be positive');

  let cached = null;
  let inFlight = null;

  async function runCheck(check) {
    let timer;
    const controller = new AbortController();
    try {
      await Promise.race([
        Promise.resolve().then(() => check({ signal: controller.signal })),
        new Promise((_, reject) => {
          timer = setTimeout(() => {
            controller.abort();
            reject(new Error('readiness_timeout'));
          }, timeoutMs);
        })
      ]);
      return true;
    } catch {
      return false;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function evaluate() {
    const entries = await Promise.all(Object.entries(checks).map(async ([name, check]) => {
      const ok = typeof check === 'function' ? await runCheck(check) : false;
      return [name, ok];
    }));
    const result = {
      ready: entries.every(([, ok]) => ok),
      checks: Object.fromEntries(entries),
      checkedAt: clock()
    };
    cached = result;
    return result;
  }

  return {
    async check() {
      const now = clock();
      if (cached && now - cached.checkedAt < cacheMs) return cached;
      if (!inFlight) inFlight = evaluate().finally(() => { inFlight = null; });
      return inFlight;
    },
    clearCache() {
      cached = null;
    }
  };
}

module.exports = { createReadinessProbe };
