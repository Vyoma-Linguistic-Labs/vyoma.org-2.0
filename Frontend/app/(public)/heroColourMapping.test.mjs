// UI-07A — verifies the ACTUAL public page hero colour mapping (section
// background + heading colour + description colour), not merely that
// approved colour tokens appear somewhere in the file. UI-07 wrongly
// classified these pages as compliant because they used existing brand
// tokens -- but the shared PageHero component, and four pages with a
// custom hero section, were still solid Vyoma Blue with white text, the
// exact "old colour combination" the operator found still live on /our-work
// and across every About sub-page. This file locks in the corrected
// mapping: bg-sky-mist / text-vyoma-blue heading / text-charcoal
// description, everywhere a public page hero exists.
//
// No React-rendering harness exists in this project (see
// Header.a11y.test.mjs's own header comment); this asserts the real
// source text of each file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendRoot = path.resolve(__dirname, '..', '..');
const read = (...parts) => fs.readFileSync(path.join(frontendRoot, ...parts), 'utf8');

test('shared PageHero component removes the centered banner while keeping light sky-tint background on embedded child strips and sr-only heading', () => {
  const src = read('components', 'sections', 'PageHero.jsx');
  assert.match(src, /bg-sky-tint/);
  assert.match(src, /sr-only/);
  assert.doesNotMatch(src, /<section className="bg-vyoma-blue/);
  assert.doesNotMatch(src, /text-h1 font-bold leading-tight text-white/);
});

test('/our-work (Seven Schools) -- the page the operator specifically found still solid Vyoma Blue -- inherits the corrected mapping via PageHero, with no page-local override', () => {
  const src = read('app', '(public)', 'our-work', 'page.js');
  assert.doesNotMatch(src, /bg-vyoma-blue|text-white|text-\[var\(--text-inverse-muted\)\]/);
  assert.match(src, /<PageHero/);
});

test('every About sub-page (the second site reported by the operator) inherits the corrected mapping via PageHero, with no page-local override', () => {
  for (const relPath of [
    ['about', 'page.js'],
    ['people', 'leadership', 'page.js'],
    ['people', 'core-team', 'page.js'],
    ['about', 'patrons', 'page.js'],
    ['about', 'roadmap', 'page.js'],
    ['about', 'our-story', 'page.js'],
  ]) {
    const src = read('app', '(public)', ...relPath);
    assert.doesNotMatch(src, /bg-vyoma-blue|text-white"|text-\[var\(--text-inverse-muted\)\]/, `${relPath.join('/')} must not keep a page-local solid-blue hero override`);
    assert.match(src, /<PageHero/, `${relPath.join('/')} must use the shared PageHero`);
  }
});

test('/impact custom hero (embeds a DonateCta button, so it cannot use PageHero): uses sky-tint / vyoma-blue-deep / charcoal with light-background solid CTA', () => {
  const src = read('app', '(public)', 'impact', 'page.js');
  assert.match(src, /<section className="relative overflow-hidden border-b border-\[var\(--border-subtle\)\] bg-sky-tint px-6 py-6 text-center .*sm:px-8 sm:py-7">/);
  assert.match(src, /font-display text-2xl font-semibold leading-\[1\.12\] tracking-tight text-vyoma-blue-deep/);
  assert.match(src, /max-w-\[660px\] font-sans text-sm leading-relaxed text-charcoal\/80/);
  assert.match(src, /tracking-eyebrow text-teal/);
  // Phase 1 CMS: the label is editable (IMPACT_PAGE_TEXT.donateLabel); the
  // default stays "Support this work" and the CTA stays the solid variant.
  assert.match(src, /<DonateCta variant="solid">\{text\.donateLabel\}<\/DonateCta>/);
  assert.match(read('lib', 'impactPageText.mjs'), /donateLabel: 'Support this work'/);
});

test('/donate custom hero: uses sky-tint / vyoma-blue-deep / charcoal with subscription/schemes CTA and donation gold button', () => {
  const src = read('app', '(public)', 'donate', 'page.js');
  assert.match(src, /<section className="relative overflow-hidden border-b border-\[var\(--border-subtle\)\] bg-sky-tint px-6 py-7 text-center sm:px-8 sm:py-8">/);
  assert.match(src, /text-vyoma-blue-deep sm:text-\[28px\] lg:text-\[30px\]">\s*\n\s*\{HERO\.title\}/);
  assert.match(src, /text-vyoma-blue-deep sm:text-\[15px\]">\{HERO\.verse\}/);
  assert.match(src, /tracking-eyebrow text-teal">\{HERO\.citation\}/);
  assert.match(src, /<Button[\s\S]*?variant="donation"[\s\S]*?href=\{heroHref\}/);
});

test('/join-us/csr-projects custom hero (embeds a Badge below the body): uses sky-tint / vyoma-blue-deep / charcoal and teal badge', () => {
  const src = read('app', '(public)', 'join-us', 'csr-projects', 'page.js');
  assert.match(src, /<section className="relative overflow-hidden border-b border-\[var\(--border-subtle\)\] bg-sky-tint px-4 py-4 text-center sm:px-6 sm:py-5">/);
  // Phase 1 CMS: heading and badge text come from CSR_TEXT (defaults "CSR Projects"
  // and "CSR-registered with MCA · ..." in lib/joinUsPageText.mjs); colours unchanged.
  assert.match(src, /text-vyoma-blue-deep sm:text-\[26px\]">\{text\.pageTitle\}<\/h1>/);
  assert.match(src, /font-sans text-xs leading-snug text-charcoal\/80 sm:text-\[13px\]">/);
  assert.match(src, /<Badge tone="teal">\{text\.registrationBadge\}<\/Badge>/);
  const defaults = read('lib', 'joinUsPageText.mjs');
  assert.match(defaults, /pageTitle: 'CSR Projects',/);
  assert.match(defaults, /registrationBadge: 'CSR-registered with MCA/);
});

test('/search custom hero: corrected to Sky Mist/Vyoma Blue/Charcoal', () => {
  const src = read('app', '(public)', 'search', 'page.js');
  assert.match(src, /<section className="border-b border-\[var\(--border-subtle\)\] bg-sky-mist px-4 py-5 text-center sm:px-8 sm:py-6">/);
  assert.match(src, /text-2xl font-bold text-vyoma-blue sm:text-\[28px\]">Search<\/h1>/);
  assert.match(src, /max-w-\[620px\] font-sans text-sm text-charcoal sm:text-base/);
});

test('protected sections keep their Vyoma Blue Deep + white text CTA treatment', () => {
  const ctaStripSrc = read('components', 'sections', 'CtaStrip.jsx');
  assert.match(ctaStripSrc, /bg-vyoma-blue-deep/);
  assert.match(ctaStripSrc, /text-white/);

  const donateSrc = read('app', '(public)', 'donate', 'page.js');
  assert.match(donateSrc, /<section className="bg-vyoma-blue-deep px-6 py-6 sm:px-8">/, 'the compliance/donation-information strip keeps deep navy');

  const currentWorkSrc = read('components', 'sections', 'ourWork', 'CurrentWorkStage.jsx');
  assert.match(currentWorkSrc, /<section className="bg-sky-mist px-8 pb-10 pt-14">/, 'Current Work was already corrected in UI-07 and must not change again');

  const homeSrc = read('app', '(public)', 'page.js');
  assert.match(homeSrc, /<HeroCarousel slides=\{active\(HERO_SLIDES\)\}[^>]*\/>/);
});

test('ContactCta\'s own shared default variant (outline-inverse, used by every CtaStrip call site on a dark background) is unchanged -- only the two specific light-background call sites above pass an explicit override', () => {
  const ctaButtonsSrc = read('components', 'sections', 'CtaButtons.jsx');
  assert.match(ctaButtonsSrc, /variant = 'outline-inverse'/);
});

test('UI-10: DonateCta\'s own default variant is now \'donation\' (the approved gold treatment), a deliberate visual change from its previous outline-inverse default -- every CtaStrip call site (bg-vyoma-blue, a dark background gold reads well against) picks this up automatically; only openDonate() wiring/behaviour is required to stay unchanged, not the button\'s colour', () => {
  const ctaButtonsSrc = read('components', 'sections', 'CtaButtons.jsx');
  assert.match(ctaButtonsSrc, /export function DonateCta\(\{ children = 'Donate', variant = 'donation'/);
  assert.match(ctaButtonsSrc, /onClick=\{openDonate\}/);
});
