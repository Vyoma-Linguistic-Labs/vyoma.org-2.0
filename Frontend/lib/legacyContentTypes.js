// Content types the legacy generic editor (/admin/content, /admin/content/[...type])
// must not edit.
//
// - Types with their own structured editor are hidden from the list so there
//   is exactly one place to edit them (the CMS redesign's "old editor is a
//   fallback, not a second workflow" rule).
// - 'media' is the legacy public twin of the authoritative 'pages/media'
//   record. The Backend refuses any direct edit that is not a faithful mirror
//   of 'pages/media' (409 MEDIA_TWIN_READ_ONLY, see
//   Backend/src/modules/content/mediaTwinWriteGuard.js), so it is hidden from
//   the list and a direct visit shows a read-only notice instead of a form.
//   'pages/media' itself stays listed: its hub cards (MEDIA_SECTIONS) have
//   no other editor.
export const STRUCTURED_EDITOR_TYPES = Object.freeze([
  'pages/home',
  'pages/about',
  'pages/our-work',
  'pages/impact',
  'pages/credibility',
  'pages/join-us',
  'pages/donate',
  'pages/faq',
  'pages/contact',
  'pages/privacy',
  'pages/terms',
]);

export const READ_ONLY_LEGACY_TYPES = Object.freeze(['media']);

export const MEDIA_DEDICATED_EDITORS = Object.freeze([
  { label: 'Events', href: '/admin/content/events' },
  { label: 'Gallery', href: '/admin/content/gallery' },
  { label: 'Newsletter', href: '/admin/content/newsletter' },
  { label: 'Press', href: '/admin/content/press' },
  { label: 'Testimonials', href: '/admin/content/testimonials' },
  { label: 'What Sanskrit?', href: '/admin/content/what-sanskrit' },
  { label: 'Where IKS', href: '/admin/content/where-iks' },
]);

export function isReadOnlyLegacyType(type) {
  return READ_ONLY_LEGACY_TYPES.includes(type);
}

export function legacyEditorTypes(types) {
  return (Array.isArray(types) ? types : []).filter((t) => !STRUCTURED_EDITOR_TYPES.includes(t) && !isReadOnlyLegacyType(t));
}
