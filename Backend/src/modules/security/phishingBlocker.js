import { isSafeHref } from '../content/iksStudio.js';

const DANGEROUS_SCHEME_RE = /^(?:javascript|vbscript|data\s*:\s*(?:text\/html|application\/))/i;
const SHORTENER_HOSTS = new Set(['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd', 'rb.gy', 'cutt.ly', 'shorturl.at']);
const SUSPICIOUS_TLD_RE = /\.(?:tk|ml|ga|cf|gq|top|click|work|buzz)$/i;
const CREDENTIAL_PATH_RE = /\/(?:login|signin|verify|kyc|password|reset|wallet|update-bank|claim|airdrop)\b/i;
const IPV4_RE = /^\d{1,3}(?:\.\d{1,3}){3}$/;
const OFFICIAL_DOMAINS = new Set([
  'vyoma.org',
  'www.vyoma.org',
  'vyomausa.org',
  'www.vyomausa.org',
  'sanskritfromhome.org',
  'www.sanskritfromhome.org',
  'ai.vyoma.org',
  'cross-platform-chatbot.ai.vyoma.org',
  'vyoma-samskritam-stt.streamlit.app',
  'xn--j2b3a4c.com', // Authentic Devanagari Sanskrit portal (वेद.com) in Where IKS
]);

function isOfficialDomain(host) {
  return OFFICIAL_DOMAINS.has(host) || host.endsWith('.vyoma.org') || host === 'vyomalabs.in' || host.endsWith('.vyomalabs.in');
}

export function inspectUrlForPhishing(rawUrl, { allowRelative = true, allowShorteners = false } = {}) {
  if (typeof rawUrl !== 'string') return { safe: true };
  const trimmed = rawUrl.trim();
  if (!trimmed) return { safe: true };

  if (DANGEROUS_SCHEME_RE.test(trimmed)) {
    return { safe: false, code: 'PHISHING_DANGEROUS_SCHEME', reason: 'Dangerous script/HTML URL scheme blocked.' };
  }

  if (trimmed.startsWith('#')) return { safe: true };
  if (trimmed.startsWith('/')) {
    if (!allowRelative || trimmed.startsWith('//')) {
      return { safe: false, code: 'PHISHING_OPEN_REDIRECT', reason: 'Protocol-relative redirect URL blocked.' };
    }
    return { safe: true };
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    if (allowRelative && !trimmed.includes(':') && isSafeHref(`/${trimmed}`)) return { safe: true };
    return { safe: false, code: 'PHISHING_MALFORMED_URL', reason: 'Malformed or untrusted external URL.' };
  }

  if (parsed.protocol === 'mailto:' || parsed.protocol === 'tel:') {
    return { safe: true };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { safe: false, code: 'PHISHING_DANGEROUS_SCHEME', reason: `Disallowed URL scheme "${parsed.protocol}".` };
  }

  // Userinfo '@' spoofing e.g. https://vyoma.org@evil.example/login
  if (parsed.username || parsed.password) {
    return { safe: false, code: 'PHISHING_USERINFO_SPOOF', reason: 'URL contains embedded credentials (@) often used in phishing spoofs.' };
  }

  const host = parsed.hostname.toLowerCase();

  // Punycode IDN homograph check (skip curated verified Sanskrit IDN portals)
  if (host.includes('xn--') && !isOfficialDomain(host)) {
    return { safe: false, code: 'PHISHING_PUNYCODE_DOMAIN', reason: `Punycode domain "${host}" flagged as potential homograph phishing risk.` };
  }

  // Direct IP address host outside local development
  const isLocalHost = host === 'localhost' || host === '127.0.0.1';
  if (IPV4_RE.test(host) && !isLocalHost) {
    return { safe: false, code: 'PHISHING_RAW_IP_HOST', reason: `Direct IP URL "${host}" flagged as potential phishing host.` };
  }

  if (!allowShorteners && SHORTENER_HOSTS.has(host)) {
    return { safe: false, code: 'PHISHING_URL_SHORTENER', reason: `Obfuscated shortener link "${host}" blocked.` };
  }

  // Lookalike Vyoma / brand phishing check
  if (!isOfficialDomain(host) && host.includes('vyoma')) {
    return { safe: false, code: 'PHISHING_BRAND_SPOOF', reason: `Potential Vyoma lookalike domain "${host}" blocked.` };
  }

  if (SUSPICIOUS_TLD_RE.test(host) && CREDENTIAL_PATH_RE.test(parsed.pathname)) {
    return { safe: false, code: 'PHISHING_SUSPICIOUS_TLD', reason: `High-risk credential path on suspicious TLD "${host}".` };
  }

  return { safe: true };
}

export function extractUrlsFromValue(value, pathPrefix = '', out = [], depth = 0) {
  if (depth > 10 || value == null) return out;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (/^(?:https?:\/\/|javascript:|vbscript:|data:text\/html)/i.test(trimmed)) {
      out.push({ path: pathPrefix, url: trimmed });
    } else if (/<a\b[^>]*href=["']([^"']+)["']/i.test(trimmed)) {
      for (const m of trimmed.matchAll(/<a\b[^>]*href=["']([^"']+)["']/gi)) {
        out.push({ path: pathPrefix, url: m[1] });
      }
    }
    return out;
  }
  if (Array.isArray(value)) {
    value.forEach((item, i) => extractUrlsFromValue(item, `${pathPrefix}[${i}]`, out, depth + 1));
    return out;
  }
  if (typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      if (k === '_id' || k === 'passwordHash' || k === 'mfaSecret') continue;
      extractUrlsFromValue(v, pathPrefix ? `${pathPrefix}.${k}` : k, out, depth + 1);
    }
  }
  return out;
}

export function inspectPayloadUrlsForPhishing(body, { maxFindings = 5 } = {}) {
  const urls = extractUrlsFromValue(body);
  const findings = [];
  for (const item of urls) {
    const verdict = inspectUrlForPhishing(item.url);
    if (!verdict.safe) {
      findings.push({ ...item, ...verdict });
      if (findings.length >= maxFindings) break;
    }
  }
  return findings;
}
