// Task 7J — regression coverage for lib/navConfig.js, added alongside the
// fix that adds the previously-unlinked /credibility/audit-reports page to
// the Credibility nav dropdown (Task 7G finding). Confirms every internal
// nav link (header dropdowns + footer) still resolves to a real page.js
// under app/(public)/, that no link is accidentally duplicated, and that
// the newly-added Audit Reports entry is present exactly once.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  NAV,
  CONTACT_LINK,
  DONATE_LINK,
  FAQ_LINK,
  FOOTER_LINKS,
  PLATFORM_LINKS,
  HIDDEN_CREDIBILITY_PATHS,
  isHiddenCredibilityPath,
  HIDDEN_MEDIA_PATHS,
  isHiddenMediaPath,
} from './navConfig.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_APP_DIR = path.resolve(__dirname, '../app/(public)');

function flattenInternalHrefs() {
  const hrefs = [];
  for (const item of NAV) {
    hrefs.push(item.href);
    for (const child of item.children || []) hrefs.push(child.href);
  }
  hrefs.push(CONTACT_LINK.href, DONATE_LINK.href, FAQ_LINK.href);
  for (const item of FOOTER_LINKS) hrefs.push(item.href);
  return hrefs;
}

function pageFileForHref(href) {
  const relative = href === '/' ? '' : href.replace(/^\//, '');
  return path.join(PUBLIC_APP_DIR, relative, 'page.js');
}

test('every internal nav/footer link resolves to a real page.js file', () => {
  for (const href of flattenInternalHrefs()) {
    const pageFile = pageFileForHref(href);
    assert.ok(fs.existsSync(pageFile), `expected a page.js for "${href}" at ${pageFile}`);
  }
});

test('no internal nav/footer href is listed more than once within its own list', () => {
  const navTopLevel = NAV.map((item) => item.href);
  assert.equal(navTopLevel.length, new Set(navTopLevel).size, 'duplicate top-level NAV href found');

  for (const item of NAV) {
    if (!item.children) continue;
    const childHrefs = item.children.map((c) => c.href);
    assert.equal(childHrefs.length, new Set(childHrefs).size, `duplicate child href found under "${item.label}"`);
  }

  const footerHrefs = FOOTER_LINKS.map((l) => l.href);
  assert.equal(footerHrefs.length, new Set(footerHrefs).size, 'duplicate FOOTER_LINKS href found');
});

// Supersedes Task 7J: Audit Reports was withdrawn from the public website
// (24 Dec 2026). NAV (shared by the desktop dropdown and the mobile menu)
// must no longer list it, while every other Credibility child stays.
test('Audit Reports is not listed under Credibility; the other Credibility children remain', () => {
  const credibility = NAV.find((item) => item.label === 'Credibility');
  assert.ok(credibility, 'expected a Credibility top-level nav entry');
  assert.equal(credibility.children.some((c) => c.href === '/credibility/audit-reports' || c.label === 'Audit Reports'), false);
  assert.deepEqual(
    credibility.children.map((c) => c.href),
    ['/credibility/collaterals', '/credibility/social-impact-report', '/credibility/compliances-registrations', '/credibility/awards-recognition', '/media/newsletter']
  );
});

test('no nav or footer link points at a hidden Credibility path', () => {
  for (const href of flattenInternalHrefs()) {
    assert.equal(isHiddenCredibilityPath(href), false, `${href} is hidden from the public site but still linked`);
  }
});

test('isHiddenCredibilityPath matches only withdrawn sub-pages, tolerating trailing slash and case', () => {
  assert.deepEqual(HIDDEN_CREDIBILITY_PATHS, ['/credibility/audit-reports']);
  assert.equal(isHiddenCredibilityPath('/credibility/audit-reports'), true);
  assert.equal(isHiddenCredibilityPath('/credibility/audit-reports/'), true);
  assert.equal(isHiddenCredibilityPath('/Credibility/Audit-Reports'), true);
  for (const href of ['/credibility', '/credibility/annual-reports', '/credibility/collaterals', '/credibility/social-impact-report', '/credibility/compliances-registrations', '/credibility/awards-recognition', '', null, undefined]) {
    assert.equal(isHiddenCredibilityPath(href), false, String(href));
  }
});

test('People menu exists and owns Leadership, Core Team, and Volunteers (removed from About and Join Us)', () => {
  const people = NAV.find((item) => item.label === 'People');
  assert.ok(people, 'expected a People top-level nav entry');
  assert.deepEqual(
    people.children.map((c) => ({ label: c.label, href: c.href })),
    [
      { label: 'Leadership', href: '/people/leadership' },
      { label: 'Core Team', href: '/people/core-team' },
      { label: 'Volunteers', href: '/people/volunteers' },
    ]
  );

  const about = NAV.find((item) => item.label === 'About');
  assert.equal(about.children.some((c) => c.href === '/about/leadership' || c.href === '/about/core-team' || c.href === '/people/leadership' || c.href === '/people/core-team'), false);

  const joinUs = NAV.find((item) => item.label === 'Join Us');
  assert.equal(joinUs.children.some((c) => c.href === '/join-us/volunteer' || c.href === '/people/volunteers'), false);
});

test('Newsletter (/media/newsletter) is listed under Credibility and removed from Media', () => {
  const credibility = NAV.find((item) => item.label === 'Credibility');
  const media = NAV.find((item) => item.label === 'Media');
  assert.ok(credibility.children.some((c) => c.label === 'Newsletter' && c.href === '/media/newsletter'));
  assert.equal(media.children.some((c) => c.href === '/media/newsletter' || c.label === 'Newsletter'), false);
});

test('Stories menu owns What Sanskrit? and Where Sanskrit? (removed from Impact and Media), while Resources stays in draft', () => {
  const stories = NAV.find((item) => item.label === 'Stories');
  const impact = NAV.find((item) => item.label === 'Impact');
  const media = NAV.find((item) => item.label === 'Media');
  assert.ok(stories && Array.isArray(stories.children), 'expected Stories to have dropdown children');
  assert.deepEqual(
    stories.children.map((c) => ({ label: c.label, href: c.href })),
    [
      { label: 'What Sanskrit?', href: '/media/what-sanskrit' },
      { label: 'Where Sanskrit?', href: '/media/where-iks' },
    ]
  );
  assert.equal(Boolean(impact.children?.length), false, 'Impact must have no submenu children after move to Stories');
  for (const hiddenOrMovedHref of ['/media/resources', '/media/what-sanskrit', '/media/where-iks']) {
    assert.equal(media.children.some((c) => c.href === hiddenOrMovedHref), false, `${hiddenOrMovedHref} must not be under Media`);
  }
  assert.equal(stories.children.some((c) => c.href === '/media/resources' || c.label === 'Resources'), false);
  assert.deepEqual(HIDDEN_MEDIA_PATHS, ['/media/resources']);
  assert.equal(isHiddenMediaPath('/media/resources'), true);
  assert.equal(isHiddenMediaPath('/media/resources/'), true);
  assert.equal(isHiddenMediaPath('/media/where-iks'), false);
});

test('every PLATFORM_LINKS entry is marked external and is a real https URL, and excludes Vyoma USA', () => {
  for (const item of PLATFORM_LINKS) {
    assert.equal(item.external, true, `${item.label} must be marked external`);
    assert.match(item.href, /^https:\/\//, `${item.label} must be a real https URL`);
    assert.equal(/vyomausa/i.test(item.href), false, 'vyomausa.org must not appear in footer PLATFORM_LINKS');
  }
  assert.equal(PLATFORM_LINKS.some((item) => item.label === 'Vyoma USA'), false);
});
