// UI-05 — source-assertion coverage for the navbar height/spacing
// reduction. Header.jsx is a client component wired to Next.js routing and
// a modal context provider, so it isn't rendered here (no React-rendering
// harness exists in this project yet -- see Header.a11y.test.mjs's own
// header comment for the same source-assertion pattern).
import { test } from 'node:test';
// DV-prasanna (9 Dec) added shrink-0 and tighter gaps to the desktop header rows;
// the class-string checks below accept both the old and new spacing.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const source = fs.readFileSync(path.join(__dirname, 'Header.jsx'), 'utf8');

test('the desktop logo is rendered at a compact height instead of the previous oversized h-[104px]', () => {
  assert.doesNotMatch(source, /h-\[104px\]/);
  const desktopLogoLine = source.split('\n').find((l) => /Vyoma_logo\.png/.test(l) && /width=\{1552\}/.test(l));
  assert.ok(desktopLogoLine, 'expected to find the desktop header logo <Image> line');
  assert.match(desktopLogoLine, /relative -left-1 h-12 w-auto xl:-left-6 xl:h-16/);
  // Larger logo must not grow the navbar: the row keeps its fixed 74px height.
  assert.match(source, /<div className="mx-auto flex h-\[74px\] w-full max-w-\[1240px\]/);
});

test('the logo\'s real intrinsic width/height props (1552x754) are preserved on desktop', () => {
  assert.match(source, /width=\{1552\} height=\{754\}/);
});

test('the header uses standard full-width sticky positioning with utility strip and white navbar', () => {
  assert.match(source, /<header className="sticky top-0 z-40">/);
  // Solid white navbar (no backdrop-filter): keeps nav and Donate text rendered sharply.
  assert.match(source, /<nav className="border-b border-\[var\(--border-subtle\)\] bg-white">/);
});

test('desktop utility cluster, nav-links row, search box, Contact Us link and Donate button are preserved', () => {
  assert.match(source, /hidden (?:shrink-0 )?md:flex items-center gap-3 border-l border-\[var\(--border-subtle\)\] pl-(?:2\.5|3|4)/);
  assert.match(source, /hidden (?:shrink-0 )?xl:flex items-center gap-(?:5|3\.5|2) lg:gap-(?:6|5|3)/);
  assert.match(source, /<SearchBox tone="light" \/>/);
  assert.match(source, /<NavLink href=\{CONTACT_LINK\.href\}/);
  assert.match(source, /onClick=\{openDonate\}/);
});

test('the mobile nav panel\'s own logo size, dropdown positioning, and mobile menu toggle/accordion logic are untouched', () => {
  assert.match(source, /h-\[64px\]/);
  assert.match(source, /top-\[calc\(100%\+10px\)\]/);
  assert.match(source, /toggleMobileMenu/);
});

test('Donate buttons have a crisp edge: no translucent ring or blurred gold glow', () => {
  const header = fs.readFileSync(new URL('./Header.jsx', import.meta.url), 'utf8');
  const bar = fs.readFileSync(new URL('./MobileAppBar.jsx', import.meta.url), 'utf8');
  assert.doesNotMatch(header, /ring-donation-gold\/(25|40)/);
  assert.doesNotMatch(header, /rgba\(232,165,37,0\.(4|48|58)\)/);
  assert.doesNotMatch(bar, /rgba\(245,158,11,0\.55\)/);
  assert.doesNotMatch(bar, /fixed inset-x-0 bottom-0[^"]*backdrop-blur/);
});

test('navigation readability: 16px links and dropdown items; full row from xl, utility strip from lg', () => {
  const header = fs.readFileSync(new URL('./Header.jsx', import.meta.url), 'utf8');
  assert.equal((header.match(/font-sans text-nav xl:px-1/g) || []).length, 2, 'top-level links use the 16px nav token');
  assert.equal((header.match(/px-4 py-2 font-sans text-nav leading-6/g) || []).length, 2, 'dropdown items use the 16px nav token');
  assert.match(fs.readFileSync(new URL('../../app/globals.css', import.meta.url), 'utf8'), /--text-nav: 16px;/);
  assert.match(header, /<div ref=\{navRowRef\} className="hidden shrink-0 xl:flex/);
  assert.match(header, /backdrop-saturate-150 lg:block">/);
  assert.match(header, /whitespace-nowrap px-4 font-sans text-xs/);
});
