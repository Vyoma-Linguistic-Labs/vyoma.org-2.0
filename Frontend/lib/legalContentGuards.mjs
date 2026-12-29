// Privacy Policy / Terms & Conditions editor guards. Mirrors the Backend's
// legalContent.js validateLegalContent (which is the real enforcement); these
// give the admin the same message before a request is made.
export const MIN_LEGAL_TEXT_LENGTH = 200;
export const MAX_LEGAL_TITLE_LENGTH = 200;
export const MAX_LEGAL_EFFECTIVE_DATE_LENGTH = 60;
// Publishing a document whose text is less than this fraction of the
// published one asks for explicit confirmation (likely a truncated import).
export const LEGAL_SHRINK_CONFIRM_RATIO = 0.5;

const NAMED_ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

export function legalBodyText(html) {
  if (typeof html !== 'string') return '';
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
      if (e[0] === '#') {
        const code = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
        return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
      }
      return NAMED_ENTITIES[e.toLowerCase()] ?? m;
    })
    .replace(/[\s\u00a0]+/g, ' ')
    .trim();
}

export function validateLegalDraft(data) {
  if (!data || typeof data !== 'object') return 'The document has not loaded yet.';
  const title = typeof data.TITLE === 'string' ? data.TITLE.trim() : '';
  if (!title) return 'Title is required.';
  if (title.length > MAX_LEGAL_TITLE_LENGTH) return `Title must be at most ${MAX_LEGAL_TITLE_LENGTH} characters.`;
  if (data.EFFECTIVE_DATE && String(data.EFFECTIVE_DATE).length > MAX_LEGAL_EFFECTIVE_DATE_LENGTH) {
    return `Effective date must be at most ${MAX_LEGAL_EFFECTIVE_DATE_LENGTH} characters.`;
  }
  if (legalBodyText(data.BODY).length < MIN_LEGAL_TEXT_LENGTH) {
    return `Body is empty or too short (at least ${MIN_LEGAL_TEXT_LENGTH} characters of text are required). The published policy was not changed.`;
  }
  return null;
}

// Returns { current, published, ratio } when publishing `next` would cut the
// published text below LEGAL_SHRINK_CONFIRM_RATIO, else null.
export function legalShrinkWarning(next, published) {
  const before = legalBodyText(published?.BODY).length;
  if (!before) return null;
  const after = legalBodyText(next?.BODY).length;
  const ratio = after / before;
  return ratio < LEGAL_SHRINK_CONFIRM_RATIO ? { current: after, published: before, ratio } : null;
}

// Fixed download names per page (not derived from the editable title), so a
// downloaded file always carries a recognisable name and extension and can
// be edited and uploaded again without renaming. Mirrors the Backend's PDF
// Content-Disposition names (content.admin.controller.js).
export const LEGAL_DOWNLOAD_NAMES = Object.freeze({
  'pages/privacy': 'privacy-policy',
  'pages/terms': 'terms-and-conditions',
});

export function legalDownloadBaseName(type) {
  return LEGAL_DOWNLOAD_NAMES[type] || 'legal-document';
}
