// Optional subtitles for the Impact page metric sections (Reach at scale,
// What we invest, What we've built), stored in pages/impact as
// SECTION_SUBTITLES: { IMPACT?: string, INPUT?: string, OUTPUT?: string }.
//
// - Never saved (key or section missing): the original subtitle is shown, so
//   existing content is unchanged until an admin edits it.
// - Saved as text: that text is shown as entered (trimmed).
// - Saved empty / whitespace only: the subtitle is hidden.

export const SUBTITLE_SECTIONS = ['IMPACT', 'INPUT', 'OUTPUT'];

export const DEFAULT_SECTION_SUBTITLES = Object.freeze({
  IMPACT: 'Learners, touch-prints, and global digital footprint',
  INPUT: 'Dedicated scholars, staff hours, and community efforts',
  OUTPUT: 'Courses, research publications, and open Sanskrit resources',
});

export const MAX_SUBTITLE_LENGTH = 200;

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const has = (obj, key) => isObject(obj) && Object.prototype.hasOwnProperty.call(obj, key);

// The text the public page shows for a section; '' means "hide it".
export function resolveSectionSubtitle(stored, section) {
  if (!has(stored, section)) return DEFAULT_SECTION_SUBTITLES[section] ?? '';
  const value = stored[section];
  return typeof value === 'string' ? value.trim() : DEFAULT_SECTION_SUBTITLES[section] ?? '';
}

// The value the admin field shows (the live text when never saved).
export function subtitleFieldValue(stored, section) {
  if (has(stored, section) && typeof stored[section] === 'string') return stored[section];
  return DEFAULT_SECTION_SUBTITLES[section] ?? '';
}

// A new SECTION_SUBTITLES object with one section's text replaced. Every
// section is written explicitly so later default changes never alter what an
// admin has already published.
export function setSectionSubtitle(stored, section, text) {
  const next = {};
  for (const key of SUBTITLE_SECTIONS) next[key] = subtitleFieldValue(stored, key);
  next[section] = String(text ?? '');
  return next;
}

// ContentEditorShell `validate` contract: an error string, or null.
export function validateSectionSubtitles(data) {
  if (!isObject(data) || data.SECTION_SUBTITLES === undefined) return null;
  const stored = data.SECTION_SUBTITLES;
  if (!isObject(stored)) return 'Impact section subtitles are invalid.';
  for (const section of SUBTITLE_SECTIONS) {
    if (!has(stored, section)) continue;
    if (typeof stored[section] !== 'string') return 'Impact section subtitles are invalid.';
    if (stored[section].trim().length > MAX_SUBTITLE_LENGTH) {
      return `A section subtitle can be at most ${MAX_SUBTITLE_LENGTH} characters.`;
    }
  }
  return null;
}
