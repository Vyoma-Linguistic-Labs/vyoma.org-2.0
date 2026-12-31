// Server-side validation for the per-role workplace details on Careers roles
// (pages/join-us CAREER_ROLES[i].workMode / .locationNote, Phase 1 CMS).
//
// Mirrors (without importing) Frontend/lib/joinUsPageText.mjs
// resolveRoleWorkplace/validateCareerRoleWorkplace, so a direct API request
// cannot store a value the Admin editors would never produce:
//   workMode     absent or null -> page default (accepted: existing records)
//                ''             -> "none" (no work mode label)
//                'On-site' | 'Hybrid' | 'Remote' -> that label
//                anything else  -> rejected
//   locationNote absent or null -> page default (accepted: existing records)
//                string         -> custom note ('' = "none"), at most
//                                  LOCATION_NOTE_MAX_LENGTH characters after
//                                  trimming, plain text on one paragraph
//                anything else  -> rejected
// Only these two fields are checked; no other role field gains new rules,
// so every existing record stays valid. Called from validateJoinUsContent(),
// which already runs on every core and department save, publish and
// revision restore of pages/join-us.

export const WORK_MODES = Object.freeze(['On-site', 'Hybrid', 'Remote']);
export const LOCATION_NOTE_MAX_LENGTH = 300;
// Control characters other than ordinary whitespace are never legitimate text.
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;

function roleName(role, index) {
  const title = typeof role.title === 'string' && role.title.trim() ? role.title.trim() : null;
  return title ? `Careers role "${title}"` : `Careers role ${index + 1}`;
}

export function validateCareerRoleWorkplace(roles) {
  if (!Array.isArray(roles)) return null; // container shape is not part of this check
  for (let i = 0; i < roles.length; i += 1) {
    const role = roles[i];
    if (role === null || typeof role !== 'object' || Array.isArray(role)) continue;
    const name = roleName(role, i);

    if (Object.prototype.hasOwnProperty.call(role, 'workMode') && role.workMode !== null) {
      if (typeof role.workMode !== 'string') return `${name}: work mode must be On-site, Hybrid, Remote, none or the page default.`;
      const mode = role.workMode.trim();
      if (mode !== '' && !WORK_MODES.includes(mode)) {
        return `${name}: work mode "${role.workMode}" is not supported. Use On-site, Hybrid, Remote, none or the page default.`;
      }
    }

    if (Object.prototype.hasOwnProperty.call(role, 'locationNote') && role.locationNote !== null) {
      if (typeof role.locationNote !== 'string') return `${name}: the location note must be text.`;
      const note = role.locationNote.trim();
      if (note.length > LOCATION_NOTE_MAX_LENGTH) return `${name}: the location note can be at most ${LOCATION_NOTE_MAX_LENGTH} characters.`;
      if (CONTROL_CHARS.test(note)) return `${name}: the location note contains characters that are not allowed.`;
    }
  }
  return null;
}
