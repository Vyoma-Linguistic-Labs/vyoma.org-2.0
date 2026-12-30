import { sanitizeLegalBody } from './sanitizeLegalBody.js';

// Privacy Policy / Terms & Conditions content rules, shared by draft save,
// publish, restore and the admin-only sanitize/PDF helpers.
export const LEGAL_CONTENT_TYPES = new Set(['pages/privacy', 'pages/terms']);

// A legal page whose body is shorter than this (as visible text) is treated
// as blank/invalid: the real documents are ~11k (Privacy) and ~16k (Terms)
// characters of text, so this only ever rejects an empty or near-empty
// document, never a genuine edit.
export const MIN_LEGAL_TEXT_LENGTH = 200;
export const MAX_LEGAL_TITLE_LENGTH = 200;
export const MAX_LEGAL_EFFECTIVE_DATE_LENGTH = 60;
// Request-size guard for the sanitize/PDF helpers (the documents are ~25 KB).
export const MAX_LEGAL_BODY_LENGTH = 500_000;

const NAMED_ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0' };

export function decodeHtmlEntities(text) {
  return String(text).replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity) => {
    if (entity[0] === '#') {
      const code = entity[1] === 'x' || entity[1] === 'X' ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
    }
    const named = NAMED_ENTITIES[entity.toLowerCase()];
    return named === undefined ? match : named;
  });
}

// Visible text of a legal body, whitespace-collapsed.
export function legalBodyText(html) {
  if (typeof html !== 'string') return '';
  return decodeHtmlEntities(html.replace(/<[^>]*>/g, ' '))
    .replace(/[\s\u00a0]+/g, ' ')
    .trim();
}

// The rule for one legal field (TITLE, EFFECTIVE_DATE or BODY), or null.
// Shared by whole-document validation (draft save, publish, restore) and
// the HR department change-request workflow, which proposes single sections.
// BODY is judged by its text AFTER sanitization, so markup that the
// sanitizer removes (scripts, images, tables) never counts as content.
export function legalFieldError(key, value) {
  if (key === 'TITLE') {
    if (typeof value !== 'string' || !value.trim()) return 'Title is required.';
    if (value.trim().length > MAX_LEGAL_TITLE_LENGTH) return `Title must be at most ${MAX_LEGAL_TITLE_LENGTH} characters.`;
    return null;
  }
  if (key === 'EFFECTIVE_DATE') {
    if (value == null) return null;
    if (typeof value !== 'string') return 'Effective date must be text.';
    if (value.length > MAX_LEGAL_EFFECTIVE_DATE_LENGTH) return `Effective date must be at most ${MAX_LEGAL_EFFECTIVE_DATE_LENGTH} characters.`;
    return null;
  }
  if (key === 'BODY') {
    if (typeof value !== 'string') return 'Body is required.';
    if (legalBodyText(sanitizeLegalBody(value)).length < MIN_LEGAL_TEXT_LENGTH) {
      return `Body is empty or too short (at least ${MIN_LEGAL_TEXT_LENGTH} characters of text are required). The published policy was not changed.`;
    }
    return null;
  }
  return null;
}

// Returns the first problem with a whole legal page payload, or null.
export function validateLegalContent(data) {
  if (data === null || typeof data !== 'object' || Array.isArray(data)) return 'Legal page content is malformed.';
  for (const key of ['TITLE', 'EFFECTIVE_DATE', 'BODY']) {
    const error = legalFieldError(key, data[key]);
    if (error) return error;
  }
  return null;
}

// Tokenizes SANITIZED legal HTML (sanitizeLegalBody output only: a fixed tag
// allowlist with quoted attributes) into open/close/text tokens. Not a general
// HTML parser and never used on unsanitized input.
export function tokenizeLegalHtml(html) {
  const tokens = [];
  const re = /<(\/?)([a-z0-9]+)((?:\s+[a-z-]+(?:="[^"]*")?)*)\s*(\/?)>|([^<]+)/gi;
  let match;
  while ((match = re.exec(html)) !== null) {
    if (match[5] !== undefined) {
      tokens.push({ kind: 'text', text: decodeHtmlEntities(match[5]) });
      continue;
    }
    const tag = match[2].toLowerCase();
    if (match[1]) {
      tokens.push({ kind: 'close', tag });
      continue;
    }
    const attrs = {};
    for (const a of match[3].matchAll(/([a-z-]+)(?:="([^"]*)")?/gi)) attrs[a[1].toLowerCase()] = decodeHtmlEntities(a[2] ?? '');
    tokens.push({ kind: 'open', tag, attrs, selfClosing: Boolean(match[4]) || tag === 'br' });
  }
  return tokens;
}
