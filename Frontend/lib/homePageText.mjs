// CMS-managed Home page text (Phase 1 website-wide CMS work, workstream B).
//
// The single source of the Home page's built-in business text: the public
// page (app/(public)/page.js, components/sections/home/HeroCarousel.jsx) and
// the Admin forms (components/admin/cms/home/*) both read their fallback text
// from here. Stored in pages/home as:
//   HOME_TEXT       { [field]: string }  (Super Admin only)
//   ECOSYSTEM_CARDS [card]               (Super Admin only)
// plus optional per-item fields on existing lists:
//   HERO_SLIDES[i].caption, HOME_ACTIVITIES[i].category,
//   TOPICS[i].href.
//
// Rules (lib/cmsPageText.mjs): never saved -> today's exact text; saved
// text -> that text; saved empty -> hidden (the default never comes back).

import { isPlainObject, isSafeLink, resolveList, resolvePageText, validatePageText } from './cmsPageText.mjs';

export const DEFAULT_HOME_TEXT = Object.freeze({
  heroEyebrow: 'Saṃskṛta · Saṃskṛti · Saṃskāra',
  heroSupportLabel: 'Support Vyoma',
  impactEyebrow: 'Our Impact',
  impactHeading: 'Transforming Sanskrit access at scale',
  impactLinkLabel: 'Read full impact report',
  impactLinkHref: '/impact',
  topicsEyebrow: 'Key Focus Areas Across Sanskrit & IKS',
  ecosystemEyebrow: 'Digital Ecosystem',
  ecosystemHeading: 'Platforms built for global Sanskrit learning',
  ecosystemButtonLabel: 'Explore all programs',
  ecosystemButtonHref: '/our-work',
  activitiesEyebrow: 'What We Do',
  activitiesHeading: "Vyoma's Activities",
  activitiesIntro: 'Comprehensively answering four questions about Saṃskṛta, Saṃskṛti and Saṃskāra (SSS).',
  testimonialsPill: 'Learner Voices',
  testimonialsHeading: 'What People Are Saying',
  testimonialsIntro: 'Reflections from scholars, physicians, educators, and lifelong Sanskrit learners worldwide.',
  testimonialsLinkLabel: 'Read more testimonials',
  testimonialsLinkHref: '/media/testimonials',
  testimonialsBadge: 'Verified Learner',
  sponsorsHeading: 'Co-Sponsors',
});

const LINK_HINT = 'A page on this site (starting with "/") or a full https:// address. Empty hides the link.';
const ARROW_HINT = 'The arrow (→) is added automatically.';

// Admin field groups, in public page order. Every field is optional.
export const HOME_TEXT_GROUPS = Object.freeze([
  {
    key: 'hero',
    title: 'Hero banner',
    fields: [
      { key: 'heroEyebrow', label: 'Small label above the slide heading', maxLength: 120 },
      {
        key: 'heroSupportLabel',
        label: 'Second button label (opens the donation window)',
        maxLength: 60,
        hint: 'Empty hides this button. The donation window itself is unchanged.',
      },
    ],
  },
  {
    key: 'impact',
    title: 'Our Impact (statistics)',
    fields: [
      { key: 'impactEyebrow', label: 'Small label above the heading', maxLength: 80 },
      { key: 'impactHeading', label: 'Heading', maxLength: 160 },
      { key: 'impactLinkLabel', label: 'Impact report link text', maxLength: 80, hint: ARROW_HINT },
      { key: 'impactLinkHref', label: 'Impact report link destination', maxLength: 300, hint: LINK_HINT },
    ],
  },
  {
    key: 'topics',
    title: 'Topics',
    fields: [{ key: 'topicsEyebrow', label: 'Label above the topic pills', maxLength: 120 }],
  },
  {
    key: 'ecosystem',
    title: 'Digital Ecosystem',
    fields: [
      { key: 'ecosystemEyebrow', label: 'Small label above the heading', maxLength: 80 },
      { key: 'ecosystemHeading', label: 'Heading', maxLength: 160 },
      { key: 'ecosystemButtonLabel', label: 'Button label', maxLength: 60, hint: ARROW_HINT },
      { key: 'ecosystemButtonHref', label: 'Button destination', maxLength: 300, hint: LINK_HINT },
    ],
  },
  {
    key: 'activities',
    title: "Vyoma's Activities",
    fields: [
      { key: 'activitiesEyebrow', label: 'Small label above the heading', maxLength: 80 },
      { key: 'activitiesHeading', label: 'Heading', maxLength: 160 },
      { key: 'activitiesIntro', label: 'Introduction', multiline: true, maxLength: 400 },
    ],
  },
  {
    key: 'testimonials',
    title: 'Testimonials',
    fields: [
      { key: 'testimonialsPill', label: 'Small label above the heading', maxLength: 80 },
      { key: 'testimonialsHeading', label: 'Heading', maxLength: 160 },
      { key: 'testimonialsIntro', label: 'Introduction', multiline: true, maxLength: 400 },
      { key: 'testimonialsLinkLabel', label: 'Button label', maxLength: 60, hint: ARROW_HINT },
      { key: 'testimonialsLinkHref', label: 'Button destination', maxLength: 300, hint: LINK_HINT },
      { key: 'testimonialsBadge', label: 'Badge on each testimonial card', maxLength: 40 },
    ],
  },
  {
    key: 'sponsors',
    title: 'Co-Sponsors',
    fields: [{ key: 'sponsorsHeading', label: 'Heading above the logos', maxLength: 80 }],
  },
]);

export const HOME_TEXT_FIELDS = Object.freeze(HOME_TEXT_GROUPS.flatMap((g) => g.fields));
export const HOME_TEXT_LINK_FIELDS = Object.freeze(['impactLinkHref', 'ecosystemButtonHref', 'testimonialsLinkHref']);

export function resolveHomeText(stored) {
  return resolvePageText(stored, DEFAULT_HOME_TEXT);
}

// A label + destination pair: shown only when both are non-empty and the
// destination is a safe link.
export function resolveHomeLink(label, href) {
  if (!label || !href || !isSafeLink(href)) return null;
  return { label, href, external: /^https:\/\//i.test(href) };
}

// --- Digital Ecosystem cards ------------------------------------------------

const card = (eyebrow, title, description, url, alt, label, href, external) => ({
  eyebrow,
  title,
  description,
  image: { mediaId: null, url, alt },
  link: { label, href, external, newTab: external },
  active: true,
});

// Today's three hardcoded cards, verbatim.
export const DEFAULT_ECOSYSTEM_CARDS = Object.freeze([
  card(
    'Course Ecosystem',
    'Sanskrit From Home',
    'Over 500 structured live and self-paced courses spanning Vyakarana, Vedanta, Gita, and Stotras — completely free for learners worldwide.',
    '/images/hero-1.png',
    'Sanskrit From Home global e-learning community',
    'Browse Course Catalog',
    'https://www.sanskritfromhome.org/',
    true
  ),
  card(
    'OTT Streaming Format',
    'Digital Sanskrit Platform',
    "The world's first OTT-style Sanskrit learning platform, organizing curated courses, audio-visual series, and chants for accessible daily study.",
    '/images/hero-2.png',
    'Digital Sanskrit OTT format e-learning showcase',
    'Launch OTT Platform',
    'https://digitalsanskrit.com/',
    true
  ),
  card(
    'Research & Heritage',
    'Seven Schools & IKS VIKALPA',
    'Dedicated schools bridging traditional shastra scholarship with computational linguistics, AI labs, value education, and open repositories.',
    '/images/hero-4.png',
    'IKS VIKALPA Library and Vyoma Seven Schools research',
    'Explore Seven Schools',
    '/our-work',
    false
  ),
]);

export const NEW_ECOSYSTEM_CARD = Object.freeze({
  eyebrow: '',
  title: '',
  description: '',
  image: null,
  link: { label: '', href: '', external: false, newTab: false },
  active: true,
});

// Admin list value: the stored list, or a fresh copy of today's cards.
export function ecosystemCardsForAdmin(stored) {
  return Array.isArray(stored) ? stored : DEFAULT_ECOSYSTEM_CARDS.map((c) => structuredClone(c));
}

const str = (v) => (typeof v === 'string' ? v.trim() : '');

// Public cards: missing -> today's 3 cards; [] -> none; hidden cards and
// cards with no title and no link are dropped.
export function resolveEcosystemCards(stored) {
  return resolveList(stored, DEFAULT_ECOSYSTEM_CARDS)
    .filter(isPlainObject)
    .map((c) => {
      const href = str(c.link?.href);
      const safeHref = href && isSafeLink(href) ? href : '';
      return {
        eyebrow: str(c.eyebrow),
        title: str(c.title),
        description: str(c.description),
        imageUrl: str(c.image?.url),
        imageAlt: str(c.image?.alt),
        ctaLabel: str(c.link?.label),
        href: safeHref,
        external: Boolean(safeHref) && /^https:\/\//i.test(safeHref),
      };
    })
    .filter((c) => c.title || c.href);
}

// --- Per-item optional fields on existing lists -----------------------------

const hasOwn = (obj, key) => isPlainObject(obj) && Object.prototype.hasOwnProperty.call(obj, key);

// Hero caption bar: missing -> today's text (photo alt text, else heading);
// '' -> no caption; text -> that text. Alt text stays accessibility text.
export function heroSlideCaptionFallback(slide) {
  return slide?.image?.alt || slide?.heading || '';
}
export function resolveHeroSlideCaption(slide) {
  if (hasOwn(slide, 'caption') && typeof slide.caption === 'string') return slide.caption.trim();
  return heroSlideCaptionFallback(slide);
}

// Built-in Activity card category/summary, keyed by the card title (today's
// behaviour). The icons stay in app/(public)/page.js (they are SVG markup).
export const ACTIVITY_DEFAULTS = Object.freeze({
  'What SSS?': {
    category: 'Framework',
    summary: "Understand the foundational 3S model — Saṃskṛtam, Saṃskṛtiḥ, and Saṃskāraḥ — across India's knowledge systems.",
  },
  'Why SSS?': {
    category: 'Discourses',
    summary: 'Watch talks and scholarly lectures illustrating why Sanskrit enriches thought, cognition, and modern life.',
  },
  'How SSS?': {
    category: 'Learning Tracks',
    summary: 'Follow structured pathways tailored for beginners, children, families, and serious shastra students.',
  },
  'Where SSS?': {
    category: 'Repositories',
    summary: 'Access reference publications, research links, audio collections, and curated institutional study resources.',
  },
});

const activityDefault = (title) =>
  typeof title === 'string' && Object.prototype.hasOwnProperty.call(ACTIVITY_DEFAULTS, title) ? ACTIVITY_DEFAULTS[title] : {};

// Category: missing/null -> title-keyed default; '' -> hidden; text -> text.
export function resolveActivityCategory(activity) {
  if (hasOwn(activity, 'category') && typeof activity.category === 'string') return activity.category.trim();
  return activityDefault(activity?.title).category || '';
}

// Description: exactly as on main -- a stored description when non-empty,
// otherwise the title-keyed built-in summary.
export function resolveActivityDescription(activity) {
  return activity?.description || activityDefault(activity?.title).summary || '';
}

// Topic pill link: missing -> '/our-work' (today); '' -> plain pill, no link.
export const DEFAULT_TOPIC_HREF = '/our-work';
export function resolveTopicHref(topic) {
  if (!hasOwn(topic, 'href') || typeof topic.href !== 'string') return DEFAULT_TOPIC_HREF;
  const href = topic.href.trim();
  return href && isSafeLink(href) ? href : '';
}

// --- Validation (ContentEditorShell `validate`) -----------------------------

export function validateHomePageText(data) {
  const stored = data?.HOME_TEXT;
  const textError = validatePageText(stored, HOME_TEXT_FIELDS, 'Home page text');
  if (textError) return textError;
  if (isPlainObject(stored)) {
    for (const key of HOME_TEXT_LINK_FIELDS) {
      if (typeof stored[key] === 'string' && !isSafeLink(stored[key])) {
        const label = HOME_TEXT_FIELDS.find((f) => f.key === key)?.label || key;
        return `Home page text: "${label}" must be a page on this site (starting with "/") or a full https:// address.`;
      }
    }
  }

  const cards = data?.ECOSYSTEM_CARDS;
  if (cards !== undefined) {
    if (!Array.isArray(cards)) return 'Digital Ecosystem cards are invalid.';
    for (const [i, c] of cards.entries()) {
      const where = `Digital Ecosystem card "${str(c?.title) || `#${i + 1}`}"`;
      if (!isPlainObject(c)) return `${where} is invalid.`;
      if (c.active === false) continue;
      if (!str(c.title)) return `${where}: a title is required (or hide the card).`;
      const href = str(c.link?.href);
      if (!href) return `${where}: a link destination is required.`;
      if (!isSafeLink(href)) return `${where}: the link must be a page on this site (starting with "/") or a full https:// address.`;
      if (c.link?.external && !/^https:\/\//i.test(href)) return `${where}: an external link must start with https://.`;
      if (!c.link?.external && !href.startsWith('/')) return `${where}: an internal link must start with "/".`;
    }
  }

  for (const [i, t] of (Array.isArray(data?.TOPICS) ? data.TOPICS : []).entries()) {
    if (isPlainObject(t) && typeof t.href === 'string' && !isSafeLink(t.href)) {
      return `Topic "${str(t.label) || `#${i + 1}`}": the link must be a page on this site (starting with "/") or a full https:// address.`;
    }
  }

  return null;
}
