// Edge Web Application Firewall (WAF) helpers for Next.js middleware.
// Combines scanner probe blocking, XSS/SQLi/NoSQL injection defense,
// phishing / open-redirect URL protection across all public page URLs, and
// security response headers — controllable via Backend security flags.

const EDGE_PROBE_RE =
  /(?:\.\.[/\\]|%2e%2e|\/\.env(?:$|\/|\.)|\/\.git(?:$|\/)|\/wp-login\.php|\/wp-admin|\/xmlrpc\.php|\/phpinfo(?:\.php)?|\/\.aws\/|\/\.ssh\/|\/etc\/passwd|\/cgi-bin\/)/i;

const EDGE_INJECTION_RE =
  /(?:<script\b|javascript:|onerror\s*=|onload\s*=|<iframe\b|document\.cookie|\bunion\s+(?:all\s+)?select\b|;\s*drop\s+(?:table|database)\b|\$where\b|\$ne\b|\$regex\b|\$gt\b)/i;

// Phishing & open-redirect patterns across page URLs & query parameters:
// - URL userinfo spoofing (?next=https://vyoma.org@evil.com)
// - Punycode IDN homograph lookalikes in URL parameters (?url=https://xn--...)
// - Protocol-relative open redirect parameters (?next=//evil.com)
// - Dangerous active URL schemes / phishing TLDs
const EDGE_PHISHING_RE =
  /(?:(?:next|redirect|return|returnTo|url|target|dest|continue)\s*=\s*(?:\/\/|https?:\/\/[^&#]*@|https?:\/\/[^&#]*xn--)|(?:javascript|vbscript):|data\s*:\s*text\/html|\/\/[a-z0-9.-]*\.(?:tk|ml|ga|cf|gq)\b)/i;

const REDIRECT_USERINFO_RE = /^https?:\/\/[^/?#]*@/i;
const REDIRECT_PUNYCODE_RE = /^https?:\/\/[^/?#]*xn--/i;
const DANGEROUS_REDIRECT_SCHEME_RE = /^(?:javascript|vbscript|data\s*:)/i;

export function inspectEdgeRequest(pathname = '', search = '', flags = {}) {
  if (flags.completeSiteProtection === false) {
    return { blocked: false, reason: null };
  }

  const hackingOn = flags.hackingBlocker !== false;
  const phishingOn = flags.phishingBlocker !== false;
  const combined = `${pathname}${search}`;
  let decoded = combined;
  try {
    decoded = decodeURIComponent(combined);
  } catch {
    // Keep raw string when malformed percent-encoding is sent by a scanner
  }

  if (hackingOn) {
    if (EDGE_PROBE_RE.test(combined) || EDGE_PROBE_RE.test(decoded)) {
      return { blocked: true, reason: 'EDGE_WAF_PROBE' };
    }
    if (EDGE_INJECTION_RE.test(combined) || EDGE_INJECTION_RE.test(decoded)) {
      return { blocked: true, reason: 'EDGE_WAF_INJECTION' };
    }
  }

  if (phishingOn && (EDGE_PHISHING_RE.test(combined) || EDGE_PHISHING_RE.test(decoded))) {
    return { blocked: true, reason: 'EDGE_WAF_PHISHING' };
  }

  return { blocked: false, reason: null };
}

export function inspectEdgeRedirectDestination(dest = '') {
  if (typeof dest !== 'string' || !dest.trim()) return { safe: false, reason: 'Empty redirect target.' };
  const s = dest.trim();
  if (DANGEROUS_REDIRECT_SCHEME_RE.test(s)) return { safe: false, reason: 'Unsafe scheme blocked.' };
  if (s.startsWith('//')) return { safe: false, reason: 'Protocol-relative redirect blocked.' };
  if (REDIRECT_USERINFO_RE.test(s) || REDIRECT_PUNYCODE_RE.test(s)) {
    return { safe: false, reason: 'Suspicious phishing redirect target blocked.' };
  }
  return { safe: true, reason: null };
}

export function applySecurityHeaders(response, { securityHardener = true } = {}) {
  if (!securityHardener) return response;
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  response.headers.set('X-DNS-Prefetch-Control', 'on');
  response.headers.set('X-Permitted-Cross-Domain-Policies', 'none');
  return response;
}
