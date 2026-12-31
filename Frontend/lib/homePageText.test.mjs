// Phase 1 CMS (workstream B): Home page text, Digital Ecosystem cards and the
// optional per-item fields. Never saved -> today's exact public text; saved
// empty -> hidden; saved text -> shown.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  ACTIVITY_DEFAULTS,
  DEFAULT_ECOSYSTEM_CARDS,
  DEFAULT_HOME_TEXT,
  DEFAULT_TOPIC_HREF,
  HOME_TEXT_FIELDS,
  HOME_TEXT_GROUPS,
  ecosystemCardsForAdmin,
  resolveActivityCategory,
  resolveActivityDescription,
  resolveEcosystemCards,
  resolveHeroSlideCaption,
  resolveHomeLink,
  resolveHomeText,
  resolveTopicHref,
  validateHomePageText,
} from './homePageText.mjs';
import { setPageTextField } from './cmsPageText.mjs';

const read = (rel) => fs.readFileSync(new URL(rel, import.meta.url), 'utf8');
const gitHeadPage = () => read('../app/(public)/page.js');

test('never saved: every Home text equals today\'s public text exactly', () => {
  assert.deepEqual(resolveHomeText(undefined), {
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
});

test('every default field has exactly one Admin field, and every Admin field has a default', () => {
  const adminKeys = HOME_TEXT_FIELDS.map((f) => f.key).sort();
  assert.deepEqual(adminKeys, Object.keys(DEFAULT_HOME_TEXT).sort());
  assert.equal(new Set(adminKeys).size, adminKeys.length);
  assert.deepEqual(
    HOME_TEXT_GROUPS.map((g) => g.key),
    ['hero', 'impact', 'topics', 'ecosystem', 'activities', 'testimonials', 'sponsors']
  );
});

test('saved empty hides a field; saved text replaces it; other fields keep their text', () => {
  const stored = setPageTextField(undefined, DEFAULT_HOME_TEXT, 'testimonialsBadge', '');
  const text = resolveHomeText(stored);
  assert.equal(text.testimonialsBadge, '');
  assert.equal(text.heroEyebrow, DEFAULT_HOME_TEXT.heroEyebrow);
  const edited = resolveHomeText(setPageTextField(stored, DEFAULT_HOME_TEXT, 'impactHeading', '  Our Commitment in Action '));
  assert.equal(edited.impactHeading, 'Our Commitment in Action');
  assert.equal(edited.testimonialsBadge, '', 'an emptied field stays empty after another edit (no fallback)');
  assert.equal(resolveHomeText({ heroSupportLabel: '   ' }).heroSupportLabel, '');
});

test('links show only with a label and a safe destination', () => {
  assert.deepEqual(resolveHomeLink('Read full impact report', '/impact'), { label: 'Read full impact report', href: '/impact', external: false });
  assert.deepEqual(resolveHomeLink('Go', 'https://vyoma.org/x'), { label: 'Go', href: 'https://vyoma.org/x', external: true });
  assert.equal(resolveHomeLink('', '/impact'), null);
  assert.equal(resolveHomeLink('Go', ''), null);
  assert.equal(resolveHomeLink('Go', 'javascript:alert(1)'), null);
  assert.equal(resolveHomeLink('Go', '//evil.example'), null);
});

test('Digital Ecosystem: missing -> today\'s three cards exactly; [] -> none; hidden cards dropped', () => {
  const cards = resolveEcosystemCards(undefined);
  assert.deepEqual(cards, [
    {
      eyebrow: 'Course Ecosystem',
      title: 'Sanskrit From Home',
      description:
        'Over 500 structured live and self-paced courses spanning Vyakarana, Vedanta, Gita, and Stotras — completely free for learners worldwide.',
      imageUrl: '/images/hero-1.png',
      imageAlt: 'Sanskrit From Home global e-learning community',
      ctaLabel: 'Browse Course Catalog',
      href: 'https://www.sanskritfromhome.org/',
      external: true,
    },
    {
      eyebrow: 'OTT Streaming Format',
      title: 'Digital Sanskrit Platform',
      description:
        "The world's first OTT-style Sanskrit learning platform, organizing curated courses, audio-visual series, and chants for accessible daily study.",
      imageUrl: '/images/hero-2.png',
      imageAlt: 'Digital Sanskrit OTT format e-learning showcase',
      ctaLabel: 'Launch OTT Platform',
      href: 'https://digitalsanskrit.com/',
      external: true,
    },
    {
      eyebrow: 'Research & Heritage',
      title: 'Seven Schools & IKS VIKALPA',
      description:
        'Dedicated schools bridging traditional shastra scholarship with computational linguistics, AI labs, value education, and open repositories.',
      imageUrl: '/images/hero-4.png',
      imageAlt: 'IKS VIKALPA Library and Vyoma Seven Schools research',
      ctaLabel: 'Explore Seven Schools',
      href: '/our-work',
      external: false,
    },
  ]);
  assert.deepEqual(resolveEcosystemCards([]), []);
  const stored = ecosystemCardsForAdmin(undefined);
  stored[1] = { ...stored[1], active: false };
  stored[2] = { ...stored[2], eyebrow: '', description: '' };
  const out = resolveEcosystemCards(stored);
  assert.deepEqual(out.map((c) => c.title), ['Sanskrit From Home', 'Seven Schools & IKS VIKALPA']);
  assert.equal(out[1].eyebrow, '');
  assert.equal(out[1].description, '');
});

test('Digital Ecosystem: the Admin list starts as an independent copy of today\'s cards', () => {
  const a = ecosystemCardsForAdmin(undefined);
  a[0].title = 'Changed';
  assert.equal(DEFAULT_ECOSYSTEM_CARDS[0].title, 'Sanskrit From Home');
  const stored = [{ title: 'X' }];
  assert.equal(ecosystemCardsForAdmin(stored), stored);
});

test('Digital Ecosystem: an unsafe link is never rendered as a link', () => {
  const [c] = resolveEcosystemCards([{ title: 'T', link: { label: 'Go', href: 'javascript:alert(1)' }, active: true }]);
  assert.equal(c.href, '');
  assert.equal(c.external, false);
});

test('hero caption (H-03): missing -> alt text (else heading); "" -> none; text -> text', () => {
  const slide = { heading: 'Heading', image: { url: '/x.png', alt: 'Alt text' } };
  assert.equal(resolveHeroSlideCaption(slide), 'Alt text');
  assert.equal(resolveHeroSlideCaption({ heading: 'Heading', image: null }), 'Heading');
  assert.equal(resolveHeroSlideCaption({ ...slide, caption: '' }), '');
  assert.equal(resolveHeroSlideCaption({ ...slide, caption: '  New caption ' }), 'New caption');
  assert.equal(resolveHeroSlideCaption({ ...slide, caption: null }), 'Alt text');
});

test('activity category (H-12) and description (as on main): today\'s stored shape keeps the built-in text', () => {
  const today = { title: 'What SSS?', description: null, icon: null };
  assert.equal(resolveActivityCategory(today), 'Framework');
  assert.equal(resolveActivityDescription(today), ACTIVITY_DEFAULTS['What SSS?'].summary);
  assert.equal(resolveActivityCategory({ ...today, category: '' }), '');
  // Description keeps main's rule: empty -> built-in summary.
  assert.equal(resolveActivityDescription({ ...today, description: '' }), ACTIVITY_DEFAULTS['What SSS?'].summary);
  assert.equal(resolveActivityCategory({ ...today, category: ' Model ' }), 'Model');
  assert.equal(resolveActivityDescription({ ...today, description: 'Own text' }), 'Own text');
  assert.equal(resolveActivityCategory({ title: 'Other' }), '');
  assert.equal(resolveActivityDescription({ title: 'Other' }), '');
  assert.deepEqual(
    Object.entries(ACTIVITY_DEFAULTS).map(([k, v]) => [k, v.category]),
    [
      ['What SSS?', 'Framework'],
      ['Why SSS?', 'Discourses'],
      ['How SSS?', 'Learning Tracks'],
      ['Where SSS?', 'Repositories'],
    ]
  );
});

test('topic link (H-08): missing -> /our-work; "" -> plain pill; text -> that link', () => {
  assert.equal(resolveTopicHref({ label: 'Shastras' }), DEFAULT_TOPIC_HREF);
  assert.equal(DEFAULT_TOPIC_HREF, '/our-work');
  assert.equal(resolveTopicHref({ label: 'Shastras', href: '' }), '');
  assert.equal(resolveTopicHref({ label: 'Shastras', href: '/our-work/all' }), '/our-work/all');
  assert.equal(resolveTopicHref({ label: 'Shastras', href: 'javascript:x' }), '');
});

test('validation: nothing saved is valid; unsafe links, bad cards and over-long text are rejected', () => {
  assert.equal(validateHomePageText({}), null);
  assert.equal(validateHomePageText({ HOME_TEXT: { heroEyebrow: '' } }), null);
  assert.match(validateHomePageText({ HOME_TEXT: { impactLinkHref: 'javascript:alert(1)' } }), /Impact report link destination/);
  assert.match(validateHomePageText({ HOME_TEXT: { heroEyebrow: 'x'.repeat(121) } }), /at most 120/);
  assert.match(validateHomePageText({ HOME_TEXT: 'oops' }), /invalid/);
  assert.equal(validateHomePageText({ ECOSYSTEM_CARDS: [] }), null);
  assert.equal(validateHomePageText({ ECOSYSTEM_CARDS: ecosystemCardsForAdmin(undefined) }), null);
  assert.match(validateHomePageText({ ECOSYSTEM_CARDS: 'x' }), /invalid/);
  assert.match(validateHomePageText({ ECOSYSTEM_CARDS: [{ title: '', link: { href: '/x' }, active: true }] }), /title is required/);
  assert.match(validateHomePageText({ ECOSYSTEM_CARDS: [{ title: 'T', link: { href: '' }, active: true }] }), /destination is required/);
  assert.match(validateHomePageText({ ECOSYSTEM_CARDS: [{ title: 'T', link: { href: 'http://x.org', external: true }, active: true }] }), /page on this site|https/);
  assert.match(validateHomePageText({ ECOSYSTEM_CARDS: [{ title: 'T', link: { href: '/x', external: true }, active: true }] }), /external link must start with https/);
  assert.equal(validateHomePageText({ ECOSYSTEM_CARDS: [{ title: '', link: {}, active: false }] }), null, 'a hidden draft card may be incomplete');
  assert.match(validateHomePageText({ TOPICS: [{ label: 'A', href: 'javascript:x' }] }), /Topic "A"/);
  assert.equal(validateHomePageText({ TOPICS: [{ label: 'A', href: '' }, { label: 'B' }] }), null);
  // Compliance strip and CSR banner stay exactly as on main (no Phase 1 rules).
  assert.equal(validateHomePageText({ COMPLIANCE_STRIP: { items: [], ctaHref: 'data:x' } }), null);
});

test('single source: the public page no longer hardcodes the moved text', () => {
  const page = gitHeadPage();
  for (const s of ['Platforms built for global Sanskrit learning', 'Browse Course Catalog', 'Learner Voices', 'Verified Learner', 'Key Focus Areas', 'Read full impact report', "Understand the foundational 3S model"]) {
    assert.ok(!page.includes(s), `page.js still hardcodes "${s}"`);
  }
  const carousel = read('../components/sections/home/HeroCarousel.jsx');
  assert.ok(!carousel.includes('Saṃskṛta · Saṃskṛti · Saṃskāra'));
  assert.ok(!/>\s*Support Vyoma\s*</.test(carousel));
});
