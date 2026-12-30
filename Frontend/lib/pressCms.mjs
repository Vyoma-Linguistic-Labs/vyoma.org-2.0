// Shared, JSX-free validation for the dedicated Press editor
// (app/admin/content/press/page.js), kept as a plain module so it can be
// unit-tested with `node --test` (same convention as testimonialCms.mjs).
//
// Shapes (as published today, see Backend/scripts/seedData/media.js and
// Backend/scripts/wordpress/import/press-media-migration.mjs):
//   PRESS_PUBLICATIONS:      string[]  (an { name } object is also accepted,
//                                       matching media/press/page.js)
//   PRESS_CLIPPING_SECTIONS: [{ heading, items: [{ title, image: { url }, caption? }] }]
//   PRESS_RADIO:             [{ title, duration, url }]
//
// Only rules that the public Press page actually depends on are enforced, so
// the content that is live today always passes:
//   - every publication, section heading, clipping title and radio title is
//     non-blank (a blank one renders an empty chip, heading or card);
//   - section headings and radio titles are unique, because media/press
//     uses them as React keys (clipping titles may repeat: two live
//     "Tattva Loka Magazine" clippings do);
//   - every clipping has a usable image (the card is the image), and a radio
//     link, when given, is a usable URL;
//   - a radio duration, when given, reads like 3:07 or 1:02:45.

const URL_CONTROL_CHAR_RE = /[\x00-\x1F\x7F]/;
const EXPLICIT_HTTP_SCHEME_RE = /^https?:\/\/[^/\\\s]/i;
const DURATION_RE = /^\d{1,2}(:[0-5]\d){1,2}$/;

const isBlank = (v) => typeof v !== 'string' || v.trim() === '';

// Absolute http(s) URL without credentials, or a root-relative managed path.
export function isUsablePressUrl(raw) {
  if (typeof raw !== 'string' || URL_CONTROL_CHAR_RE.test(raw)) return false;
  const value = raw.trim();
  if (!value || value.includes('\\') || value.startsWith('//')) return false;
  if (value.startsWith('/')) return true;
  if (!EXPLICIT_HTTP_SCHEME_RE.test(value)) return false;
  try {
    const parsed = new URL(value);
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && !!parsed.hostname && !parsed.username && !parsed.password;
  } catch {
    return false;
  }
}

export function publicationName(pub) {
  if (typeof pub === 'string') return pub;
  if (pub && typeof pub === 'object') return pub.name || pub.title || '';
  return '';
}

function firstDuplicate(values) {
  const seen = new Set();
  for (const v of values) {
    const k = v.trim().toLowerCase();
    if (seen.has(k)) return v.trim();
    seen.add(k);
  }
  return null;
}

export function validatePressPublications(list) {
  if (list === undefined) return null;
  if (!Array.isArray(list)) return 'Publications must be a list.';
  for (let i = 0; i < list.length; i += 1) {
    if (isBlank(publicationName(list[i]))) return `Publication ${i + 1} needs a name.`;
  }
  return null;
}

export function validatePressClippingSections(sections) {
  if (sections === undefined) return null;
  if (!Array.isArray(sections)) return 'Clipping sections must be a list.';
  for (let s = 0; s < sections.length; s += 1) {
    const section = sections[s];
    if (!section || typeof section !== 'object') return `Clipping section ${s + 1} is invalid.`;
    if (isBlank(section.heading)) return `Clipping section ${s + 1} needs a heading.`;
    // media/press/page.js maps section.items directly, so it must be a list.
    const items = section.items;
    if (!Array.isArray(items)) return `Clippings in "${section.heading.trim()}" must be a list.`;
    for (let i = 0; i < items.length; i += 1) {
      const item = items[i];
      const where = `Clipping ${i + 1} in "${section.heading.trim()}"`;
      if (!item || typeof item !== 'object') return `${where} is invalid.`;
      if (isBlank(item.title)) return `${where} needs a title.`;
      if (!item.image?.url) return `${where} needs an image.`;
      if (!isUsablePressUrl(item.image.url)) return `${where} has an image link that is not a valid web address.`;
      if (item.caption != null && typeof item.caption !== 'string') return `${where} has an invalid caption.`;
    }
  }
  const dup = firstDuplicate(sections.map((s) => s.heading));
  if (dup) return `Two clipping sections are both called "${dup}". Each section heading must be different.`;
  return null;
}

export function validatePressRadio(list) {
  if (list === undefined) return null;
  if (!Array.isArray(list)) return 'Radio items must be a list.';
  for (let i = 0; i < list.length; i += 1) {
    const item = list[i];
    if (!item || typeof item !== 'object') return `Radio item ${i + 1} is invalid.`;
    if (isBlank(item.title)) return `Radio item ${i + 1} needs a title.`;
    const where = `Radio item "${item.title.trim()}"`;
    if (!isBlank(item.duration) && !DURATION_RE.test(item.duration.trim())) return `${where} has a duration that is not in the form 3:07.`;
    if (!isBlank(item.url) && !isUsablePressUrl(item.url)) return `${where} has an audio link that is not a valid web address.`;
  }
  const dup = firstDuplicate(list.map((r) => r.title));
  if (dup) return `Two radio items are both called "${dup}". Each radio title must be different.`;
  return null;
}

// ContentEditorShell `validate(data, baseline)` contract: an error string or null.
export function validatePressContent(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
  return (
    validatePressPublications(data.PRESS_PUBLICATIONS) ||
    validatePressClippingSections(data.PRESS_CLIPPING_SECTIONS) ||
    validatePressRadio(data.PRESS_RADIO) ||
    null
  );
}
