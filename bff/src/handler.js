'use strict';

// Shared handler construction — used by both the local dev server
// (src/server.js, which wraps this in http.createServer().listen()) and the
// Vercel serverless entry point (api/index.js, which exports this directly,
// since a serverless function never calls .listen() itself). Keeping this in
// one place means the two runtimes can never drift apart on routing, config
// validation or store wiring.
const { createBff, configFromEnv, validateRuntimeConfig } = require('./app');
const { SupabaseAuthAdapter } = require('./supabase-auth');
const { PostgrestSessionStore } = require('./session-store');
const { PostgrestBusinessStore } = require('./business-store');
const { PostgrestBillingStore } = require('./billing-store');
const { PostgrestBrvmPublicationStore } = require('./brvm-publication-store');
const { PostgrestAdminRolesStore } = require('./admin-roles-store');
const { PostgrestAccessAuditStore } = require('./access-audit-store');
const { PostgrestProgressStore } = require('./progress-store');
const { PostgrestEntitlementsStore } = require('./entitlements-store');
const { PostgrestRateLimiter } = require('./rate-limiter');
const { chariowConfigFromEnv, handleChariowPulse } = require('./chariow');
const { marketDataConfigFromEnv } = require('./market-data');
const { PostgrestCommunityStore } = require('./community-store');
const { PostgrestResourcesStore } = require('./premium-resources-store');
const { SupabaseStorageAdapter } = require('./resources-storage');
const { trackServerEvent } = require('./analytics');
const { aiAssistantFromEnv } = require('./ai-assistant');
const { createReadinessProbe } = require('./readiness');

function buildHandler(env = process.env) {
  const config = configFromEnv(env);
  const configIssues = validateRuntimeConfig(config, env);
  if (configIssues.length) {
    throw new Error(`BFF startup refused: ${configIssues.join('; ')}.`);
  }

  const auth = new SupabaseAuthAdapter({
    supabaseUrl: env.SUPABASE_URL,
    publishableKey: env.SUPABASE_PUBLISHABLE_KEY,
    serviceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY
  });
  const sessions = new PostgrestSessionStore({ supabaseUrl: env.SUPABASE_URL, serviceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY });
  const businessStore = new PostgrestBusinessStore({ supabaseUrl: env.SUPABASE_URL, serviceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY });
  const billingStore = new PostgrestBillingStore({ supabaseUrl: env.SUPABASE_URL, serviceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY });
  const brvmPublicationStore = new PostgrestBrvmPublicationStore({ supabaseUrl: env.SUPABASE_URL, serviceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY });
  const adminRoles = new PostgrestAdminRolesStore({ supabaseUrl: env.SUPABASE_URL, serviceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY });
  const accessAudit = new PostgrestAccessAuditStore({ supabaseUrl: env.SUPABASE_URL, serviceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY });
  const progressStore = new PostgrestProgressStore({ supabaseUrl: env.SUPABASE_URL, serviceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY });
  const entitlementsStore = new PostgrestEntitlementsStore({ supabaseUrl: env.SUPABASE_URL, serviceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY });
  const logger = (event, fields) => console.info(JSON.stringify({ event, ...fields }));
  const rateLimiter = new PostgrestRateLimiter({ supabaseUrl: env.SUPABASE_URL, serviceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY, logger });
  const chariowConfig = chariowConfigFromEnv(env);
  const marketDataConfig = marketDataConfigFromEnv(env);
  const communityStore = new PostgrestCommunityStore({ supabaseUrl: env.SUPABASE_URL, serviceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY });
  const premiumResourcesStore = new PostgrestResourcesStore({ supabaseUrl: env.SUPABASE_URL, serviceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY });
  const resourceFileStorage = new SupabaseStorageAdapter({ supabaseUrl: env.SUPABASE_URL, serviceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY });
  const resourceUploadMaxBytes = Number(env.RESOURCE_UPLOAD_MAX_BYTES) > 0 ? Number(env.RESOURCE_UPLOAD_MAX_BYTES) : undefined;
  const aiAssistant = aiAssistantFromEnv(env, { logger });
  const readiness = createReadinessProbe({
    cacheMs: config.readinessCacheMs,
    timeoutMs: config.readinessTimeoutMs,
    checks: {
      auth: async options => {
        if (typeof auth.getProviderSettings !== 'function') throw new Error('auth_probe_unavailable');
        await auth.getProviderSettings(options);
      },
      sessions: async options => {
        if (typeof sessions.probe === 'function') {
          const healthy = await sessions.probe(options);
          if (healthy !== true) throw new Error('session_probe_invalid');
          return;
        }
        if (typeof sessions.countActive !== 'function') throw new Error('session_probe_unavailable');
        const count = await sessions.countActive();
        if (!Number.isInteger(count) || count < 0) throw new Error('session_probe_invalid');
      }
    }
  });
  const academyHandler = createBff({ config, auth, sessions, businessStore, billingStore, brvmPublicationStore, adminRoles, accessAudit, rateLimiter, progressStore, entitlementsStore, aiAssistant, entitlements: billingStore, chariowConfig, marketDataConfig, communityStore, premiumResourcesStore, resourceFileStorage, resourceUploadMaxBytes, readiness, logger });

  return async function handler(req, res) {
    if (req.method === 'POST' && new URL(req.url, 'http://bff.local').pathname === '/webhooks/chariow') {
      if (!chariowConfig.pulseSecret) {
        res.writeHead(503, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
        return res.end(JSON.stringify({ error: 'billing_webhook_not_configured' }));
      }
      try {
        const result = await handleChariowPulse(req, {
          secret: chariowConfig.pulseSecret,
          config: chariowConfig,
          idempotencyStore: billingStore,
          applyEvent: async event => billingStore.applyChariowTransition(event),
          trackEvent: (name, distinctId, properties) => trackServerEvent(name, distinctId, properties)
        });
        res.writeHead(result.status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
        return res.end(result.body ? JSON.stringify(result.body) : '');
      } catch (error) {
        console.error(JSON.stringify({ event: 'chariow_webhook_failed' }));
        res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
        return res.end(JSON.stringify({ error: 'billing_webhook_failed' }));
      }
    }
    return academyHandler(req, res);
  };
}

module.exports = { buildHandler };
