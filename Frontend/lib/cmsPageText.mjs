// Shared rules for CMS-managed page text (Phase 1 website-wide CMS work).
//
// A page-text setting is one object stored under a content key (for example
// pages/join-us CAREERS_TEXT = { workplaceNote: '...', ... }). For every field:
//   - never saved (key or field missing): the built-in default is shown, so
//     deploying a new setting changes nothing on the live site;
//   - saved as text: that text is shown (trimmed);
//   - saved empty / whitespace only: the element is hidden. The default never
//     comes back on its own, so an intentional removal stays removed.
// Lists follow the same rule: missing list -> default list, saved [] -> none.
//
// The same rule was proven by lib/impactSectionSubtitles.mjs (PR #111).

export const DEFAULT_MAX_TEXT_LENGTH = 600;

export const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const hasOwn = (obj, key) => isPlainObject(obj) && Object.prototype.hasOwnProperty.call(obj, key);

// Text the public page shows for one field; '' means "hide it".
export function resolveTextField(stored, field, fallback = '') {
  if (!hasOwn(stored, field)) return fallback ?? '';
  const value = stored[field];
  if (typeof value === 'string') return value.trim();
  if (value === null) return '';
  return fallback ?? '';
}

// Every field of `defaults`, resolved. Unknown stored fields are ignored.
export function resolvePageText(stored, defaults) {
  const out = {};
  for (const [field, fallback] of Object.entries(defaults || {})) out[field] = resolveTextField(stored, field, fallback);
  return out;
}

// The value an Admin input shows: the live text when never saved.
export function pageTextFieldValue(stored, field, fallback = '') {
  if (hasOwn(stored, field) && typeof stored[field] === 'string') return stored[field];
  if (hasOwn(stored, field) && stored[field] === null) return '';
  return fallback ?? '';
}

// A new stored object with one field changed. On the first edit every field
// is written explicitly (with its live value), so a later change to a code
// default can never silently alter published content.
export function setPageTextField(stored, defaults, field, value) {
  const next = {};
  for (const [key, fallback] of Object.entries(defaults || {})) next[key] = pageTextFieldValue(stored, key, fallback);
  if (isPlainObject(stored)) {
    for (const [key, v] of Object.entries(stored)) if (!(key in next)) next[key] = v;
  }
  next[field] = String(value ?? '');
  return next;
}

// A list setting: missing -> default list; an array -> that array (may be
// empty, meaning "show none"). Items with active === false are dropped.
export function resolveList(stored, fallback = []) {
  const list = Array.isArray(stored) ? stored : Array.isArray(fallback) ? fallback : [];
  return list.filter((item) => !(isPlainObject(item) && item.active === false));
}

// ContentEditorShell `validate` helper. `fields` = [{ key, label, required, maxLength }].
// Returns an error string or null. Only validates when the setting exists.
export function validatePageText(stored, fields, settingLabel) {
  if (stored === undefined) return null;
  if (!isPlainObject(stored)) return `${settingLabel}: the saved settings are invalid.`;
  for (const f of fields || []) {
    if (!hasOwn(stored, f.key)) continue;
    const value = stored[f.key];
    if (value !== null && typeof value !== 'string') return `${settingLabel}: "${f.label}" must be text.`;
    const text = typeof value === 'string' ? value.trim() : '';
    if (f.required && !text) return `${settingLabel}: "${f.label}" is required.`;
    const max = f.maxLength ?? DEFAULT_MAX_TEXT_LENGTH;
    if (text.length > max) return `${settingLabel}: "${f.label}" can be at most ${max} characters.`;
  }
  return null;
}

// Internal-or-https link check for editable button/link URLs (no javascript:,
// data:, protocol-relative or plain http). Empty is allowed (= hidden).
export function isSafeLink(href) {
  if (href === '' || href === undefined || href === null) return true;
  if (typeof href !== 'string') return false;
  const v = href.trim();
  if (/^\/(?!\/)/.test(v) || /^#[\w-]*$/.test(v)) return true;
  return /^https:\/\/[^\s/]+\.[^\s]+$/i.test(v) || /^mailto:[^\s@]+@[^\s@]+$/i.test(v);
}
