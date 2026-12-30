import { sendError } from '../utils/apiResponse.js';
import {
  getSecurityConfigSnapshot,
  isFeatureActive,
  recordSecurityEvent,
  incrementHardenerCount,
  resetSecurityEngineForTests,
} from '../modules/security/securityEngine.js';
import { inspectPayloadUrlsForPhishing } from '../modules/security/phishingBlocker.js';
import { getVerifiedProxyClientIp } from './trustedProxyClientIp.js';

// Security Firewall: combines Security Hardener headers, Hacking Blocker
// (probe & prototype-pollution prevention), Cyber Security Guard (burst DDoS
// shield), and Phishing URL Blocker, all switchable via the Admin Security
// Control Center while remaining completely safe for legitimate traffic & SSR.

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const PROBE_PATH_RE =
  /(?:\.\.[/\\]|%2e%2e|\/\.env(?:$|\/|\.)|\/\.git(?:$|\/)|\/wp-login\.php|\/wp-admin|\/xmlrpc\.php|\/phpinfo(?:\.php)?|\/\.aws\/|\/\.ssh\/|\/etc\/passwd|\/cgi-bin\/)/i;

const EXPLOIT_HEADER_RE = /(?:\$\{jndi:|;\s*(?:rm|wget|curl|nc|bash)\s+-\w|<script\b)/i;

const stats = {
  inspected: 0,
  blocked: 0,
  byRule: {},
};

const CYBER_WINDOW_MS = 10_000;
const cyberBuckets = new Map();

function findBadKey(value, depth = 0) {
  if (depth > 12 || value == null || typeof value !== 'object') return null;
  for (const key of Object.getOwnPropertyNames(value)) {
    if (FORBIDDEN_KEYS.has(key)) return 'PROTOTYPE_POLLUTION';
    const hit = findBadKey(value[key], depth + 1);
    if (hit) return hit;
  }
  return null;
}

function isLoopbackIp(ip = '') {
  const s = String(ip).trim();
  return s === '127.0.0.1' || s === '::1' || s === '::ffff:127.0.0.1' || s === 'localhost' || !s;
}

// The site's own servers (server-rendered pages calling the API) must never
// be burst-limited: on Lightsail they reach the API through nginx from the
// instance's own private address, so every visitor's page render would share
// one bucket. Private (RFC 1918) addresses are exempt -- an outside visitor's
// req.ip, resolved through the trusted proxy, is never private -- plus any
// addresses listed in SECURITY_BURST_EXEMPT_IPS (comma-separated).
const PRIVATE_IPV4_RE = /^(?:::ffff:)?(?:10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)/;
const EXTRA_EXEMPT_IPS = new Set(
  String(process.env.SECURITY_BURST_EXEMPT_IPS || '')
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean)
);

export function isBurstExemptIp(ip = '') {
  const s = String(ip).trim();
  return isLoopbackIp(s) || PRIVATE_IPV4_RE.test(s) || EXTRA_EXEMPT_IPS.has(s);
}

// Client identity for rate limiting and security events: the proxy-supplied
// x-trusted-client-ip ONLY when the request also carries the matching
// AUTH_PROXY_SHARED_SECRET (verified by the same helper the login proxy
// uses); otherwise req.ip. The raw header alone is attacker-controlled.
export function securityClientIp(req) {
  return String(getVerifiedProxyClientIp(req) || req.ip || '');
}

function checkCyberBurst(ip, maxInWindow) {
  if (isBurstExemptIp(ip)) return true;
  const now = Date.now();
  if (cyberBuckets.size > 2000) {
    for (const [k, rec] of cyberBuckets.entries()) {
      if (now - rec.start > CYBER_WINDOW_MS) cyberBuckets.delete(k);
    }
  }
  const current = cyberBuckets.get(ip);
  if (!current || now - current.start > CYBER_WINDOW_MS) {
    cyberBuckets.set(ip, { start: now, count: 1 });
    return true;
  }
  current.count += 1;
  return current.count <= maxInWindow;
}

/**
 * Pure request inspection helper used by middleware and tests.
 */
export function inspectRequestSecurity(req) {
  const url = String(req.originalUrl || req.url || '');
  const pathOnly = url.split('?')[0];
  let decodedPath = pathOnly;
  try {
    decodedPath = decodeURIComponent(pathOnly);
  } catch {
    // Malformed escapes: test raw path only.
  }

  if (PROBE_PATH_RE.test(pathOnly) || PROBE_PATH_RE.test(decodedPath)) {
    return { ok: false, rule: 'PATH_PROBE', message: 'Forbidden path.' };
  }

  const queryHit = findBadKey(req.query);
  if (queryHit) {
    return { ok: false, rule: queryHit, message: 'Unsupported query parameter.' };
  }

  const bodyHit = findBadKey(req.body);
  if (bodyHit) {
    return { ok: false, rule: bodyHit, message: 'Unsupported request payload.' };
  }

  const ua = req.headers?.['user-agent'] || '';
  const referer = req.headers?.referer || '';
  if (EXPLOIT_HEADER_RE.test(String(ua)) || EXPLOIT_HEADER_RE.test(String(referer))) {
    return { ok: false, rule: 'EXPLOIT_HEADER', message: 'Suspicious header payload rejected.' };
  }

  return { ok: true };
}

export function securityFirewallMiddleware(req, res, next) {
  stats.inspected += 1;
  const path = String(req.originalUrl || req.url || '');
  const ip = securityClientIp(req);

  // 1. Security Hardener Headers
  if (isFeatureActive('securityHardener')) {
    incrementHardenerCount();
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  }

  // Never block security admin status/config calls so admins can never lock themselves out
  if (path.startsWith('/api/v1/admin/security')) {
    return next();
  }

  // 2. Hacking Blocker (probes, prototype pollution, exploit headers)
  if (isFeatureActive('hackingBlocker')) {
    const verdict = inspectRequestSecurity(req);
    if (!verdict.ok) {
      stats.blocked += 1;
      stats.byRule[verdict.rule] = (stats.byRule[verdict.rule] || 0) + 1;
      recordSecurityEvent({
        module: 'hackingBlocker',
        severity: 'high',
        code: `REQUEST_${verdict.rule}`,
        target: path,
        ip,
        detail: verdict.message,
        action: 'blocked',
      });
      return sendError(res, { status: 400, code: `REQUEST_${verdict.rule}`, message: verdict.message });
    }
  }

  // 3. Cyber Security Guard (burst DDoS/scanner shield for external callers)
  if (isFeatureActive('cyberGuard')) {
    const cfg = getSecurityConfigSnapshot();
    const limit = Number(cfg.cyberGuardMaxPer10s || 180);
    if (!checkCyberBurst(ip, limit)) {
      stats.blocked += 1;
      stats.byRule.CYBER_GUARD_BURST = (stats.byRule.CYBER_GUARD_BURST || 0) + 1;
      recordSecurityEvent({
        module: 'cyberGuard',
        severity: 'critical',
        code: 'CYBER_GUARD_THROTTLED',
        target: path,
        ip,
        detail: `Exceeded ${limit} requests per 10s threshold.`,
        action: 'blocked',
      });
      return sendError(res, {
        status: 429,
        code: 'CYBER_GUARD_THROTTLED',
        message: 'Too many rapid requests detected by Cyber Security Guard. Please wait a moment.',
      });
    }
  }

  // 4. Phishing & Malicious URL Blocker on public writes & redirect inputs
  if (
    isFeatureActive('phishingBlocker') &&
    (path.startsWith('/api/v1/forms/') || path.startsWith('/api/v1/admin/redirects')) &&
    req.method !== 'GET' &&
    req.body
  ) {
    const hits = inspectPayloadUrlsForPhishing(req.body);
    if (hits.length > 0) {
      stats.blocked += 1;
      stats.byRule[hits[0].code] = (stats.byRule[hits[0].code] || 0) + 1;
      recordSecurityEvent({
        module: 'phishingBlocker',
        severity: 'high',
        code: hits[0].code,
        target: path,
        ip,
        detail: `${hits[0].reason} (${hits[0].url.slice(0, 80)})`,
        action: 'blocked',
      });
      return sendError(res, {
        status: 422,
        code: hits[0].code,
        message: `Blocked by Phishing URL Protection: ${hits[0].reason}`,
      });
    }
  }

  return next();
}

export function getFirewallStats() {
  return {
    status: isFeatureActive('hackingBlocker') ? 'active' : 'disabled',
    inspected: stats.inspected,
    blocked: stats.blocked,
    byRule: { ...stats.byRule },
  };
}

export function resetFirewallState() {
  stats.inspected = 0;
  stats.blocked = 0;
  stats.byRule = {};
  cyberBuckets.clear();
  resetSecurityEngineForTests();
}
