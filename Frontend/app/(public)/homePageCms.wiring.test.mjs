// Phase 1 CMS (workstream B) — source-inspection coverage for the Home page
// and its Admin editor (JSX files cannot be imported by node --test).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8');
const page = read('app', '(public)', 'page.js');
const carousel = read('components', 'sections', 'home', 'HeroCarousel.jsx');
const admin = read('app', 'admin', 'content', 'home', 'page.js');

test('public Home reads HOME_TEXT and ECOSYSTEM_CARDS through lib/homePageText.mjs', () => {
  assert.match(page, /HOME_TEXT, ECOSYSTEM_CARDS \} =\s*await getHomeContent\(\)/);
  assert.match(page, /const text = resolveHomeText\(HOME_TEXT\);/);
  assert.match(page, /const ecosystemCards = resolveEcosystemCards\(ECOSYSTEM_CARDS\);/);
  assert.match(page, /eyebrow=\{text\.heroEyebrow\} supportLabel=\{text\.heroSupportLabel\}/);
  // Home canonical stays exactly as on main (always '/'); out of Phase 1 scope.
  assert.match(page, /pageMetadata\(\{ path: '\/',/);
});

test('every optional element is conditionally rendered (empty -> no element, no blank container)', () => {
  for (const field of [
    'impactEyebrow',
    'impactHeading',
    'topicsEyebrow',
    'ecosystemEyebrow',
    'ecosystemHeading',
    'activitiesEyebrow',
    'activitiesHeading',
    'activitiesIntro',
    'testimonialsPill',
    'testimonialsHeading',
    'testimonialsIntro',
    'testimonialsBadge',
    'sponsorsHeading',
  ]) {
    assert.match(page, new RegExp(`\\{text\\.${field} && \\(`), `${field} must be hidden when empty`);
  }
  assert.match(page, /\{showImpactHeader && \(/);
  assert.match(page, /\{showEcosystemHeader && \(/);
  assert.match(page, /\{showActivitiesHeader && \(/);
  assert.match(page, /\{showTestimonialsHeader && \(/);
  assert.match(page, /\{impactLink && \(/);
  assert.match(page, /\{ecosystemLink && \(/);
  assert.match(page, /\{testimonialsLink && \(/);
});

test('new CMS lists hide only after an admin empties them; existing sections render exactly as on main', () => {
  assert.match(page, /\{ecosystemCards\.length > 0 && \(/, 'all ecosystem cards removed -> no section');
  // Compliance strip, CSR banner and Co-Sponsors section: unchanged from main.
  assert.match(page, /\{COMPLIANCE_STRIP\.items\.map\(\(item\) => \(/);
  assert.match(page, /href="\/credibility\/compliances-registrations"/);
  assert.match(page, /<Badge tone="inverse">\{CSR\.badge\}<\/Badge>/);
  assert.match(page, /<ContactCta subject=\{CSR\.ctaSubject\}>\{CSR\.ctaLabel\}<\/ContactCta>/);
  assert.doesNotMatch(page, /\{sponsors\.length > 0 && \(\s*<section/, 'Co-Sponsors section is not auto-hidden');
  // Section links never gain new-tab behaviour.
  assert.doesNotMatch(page, /(impactLink|ecosystemLink|testimonialsLink)\.external/);
});

test('topics, activities and links use the per-item rules', () => {
  assert.match(page, /<TopicPill key=\{t\.label\} href=\{resolveTopicHref\(t\) \|\| undefined\}>/);
  assert.match(page, /const category = resolveActivityCategory\(a\);/);
  assert.match(page, /const description = resolveActivityDescription\(a\);/);
  assert.match(page, /\{ecosystemLink\.label\} →/);
  assert.match(page, /\{testimonialsLink\.label\} →/);
});

test('HeroCarousel: eyebrow, support button and caption are CMS-driven; the donate action is unchanged', () => {
  assert.match(carousel, /eyebrow = DEFAULT_HOME_TEXT\.heroEyebrow, supportLabel = DEFAULT_HOME_TEXT\.heroSupportLabel/);
  assert.match(carousel, /\{eyebrow && \(/);
  assert.match(carousel, /\{supportLabel && \(/);
  assert.match(carousel, /onClick=\{openDonate\}/);
  assert.match(carousel, /const caption = resolveHeroSlideCaption\(slide\);/);
  // Caption row removed only when an admin saved an empty caption.
  assert.match(carousel, /const showCaption = Boolean\(caption\) \|\| typeof slide\?\.caption !== 'string';/);
  assert.match(carousel, /\{showCaption && \(/);
  assert.match(carousel, /showCaption \? 'sm:justify-between' : 'sm:justify-end'/);
  assert.match(carousel, /alt=\{s\.image\?\.alt \|\| s\.heading\}/, 'alt text stays the accessibility text');
});

test('Admin: Digital Ecosystem and Page text tabs exist and validation is composed with the existing one', () => {
  assert.match(admin, /key: 'ECOSYSTEM_CARDS', label: 'Digital Ecosystem', Form: EcosystemCardsForm/);
  assert.match(admin, /key: 'HOME_TEXT', label: 'Page text', Form: HomeTextForm/);
  assert.match(admin, /const testimonialsError = validateHomeTestimonialsContent\(data, baselineData\);[\s\S]*const pageTextError = validateHomePageText\(data\);/);
  // Existing behaviour preserved.
  assert.match(admin, /validateHeroSlideMedia\(slide, i\)/);
  assert.match(admin, /key: 'SPONSORS', label: 'Co-Sponsors'/);
});

test('Admin forms: Our Impact texts in Statistics; per-item fields on existing lists', () => {
  const stats = read('components', 'admin', 'cms', 'home', 'StatsForm.jsx');
  assert.match(stats, /onSectionChange\?\.\('HOME_TEXT', next\)\} groups=\{\['impact'\]\}/);
  assert.match(stats, /onSectionChange\?\.\('STATS_UPDATED_ON', nextVal\)/, 'STATS_UPDATED_ON editing unchanged');
  const eco = read('components', 'admin', 'cms', 'home', 'EcosystemCardsForm.jsx');
  assert.match(eco, /ecosystemCardsForAdmin\(value\)/);
  assert.match(eco, /groups=\{\['ecosystem'\]\}/);
  const hero = read('components', 'admin', 'cms', 'home', 'HeroSlidesForm.jsx');
  assert.match(hero, /onItemChange\(\{ \.\.\.item, caption: e\.target\.value \}\)/);
  assert.match(hero, /delete rest\.caption/, 'caption can be restored to the alt-text default');
  assert.match(hero, /mediaType: 'video'/, 'video slides unchanged');
  const acts = read('components', 'admin', 'cms', 'home', 'ActivitiesForm.jsx');
  assert.match(acts, /description: e\.target\.value \|\| null/, 'description editing exactly as on main');
  assert.match(acts, /category: e\.target\.value/);
  assert.match(read('components', 'admin', 'cms', 'home', 'TopicsForm.jsx'), /href: e\.target\.value/);
  assert.doesNotMatch(read('components', 'admin', 'cms', 'home', 'ComplianceStripForm.jsx'), /ctaHref/);
  assert.doesNotMatch(read('components', 'admin', 'cms', 'home', 'CsrForm.jsx'), /active:/);
  assert.match(read('components', 'admin', 'cms', 'home', 'SeoForm.jsx'), /<NotShownNote>/, 'canonical has no effect on the Home page (as on main)');
});
