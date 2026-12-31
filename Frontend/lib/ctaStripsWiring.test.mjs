// Phase 1 (workstream D): the About, Our Work, Credibility and FAQ call-to-action
// strips are CMS-managed. Pins every public page to <CmsCtaStrip> with the
// type/stripId whose CTA_STRIP_DEFINITIONS entry lists that page in `usedOn`,
// that no hardcoded <CtaStrip> remains on those pages, and that each Admin
// editor exposes a CTA_STRIPS tab and validates it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CTA_STRIP_DEFINITIONS, resolveCtaStrip } from './ctaStrips.mjs';

const FRONTEND = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (...p) => fs.readFileSync(path.join(FRONTEND, ...p), 'utf8');
const pageFile = (route) => path.join('app', '(public)', ...route.split('/').filter(Boolean), 'page.js');

const TYPES = {
  'pages/about': { loader: 'getAboutContent', admin: 'about', publicPath: '/about' },
  'pages/our-work': { loader: 'getOurWorkContent', admin: 'our-work', publicPath: '/our-work' },
  'pages/credibility': { loader: 'getCredibilityContent', admin: 'credibility', publicPath: '/credibility' },
  'pages/faq': { loader: 'getFaqContent', admin: 'faq', publicPath: '/faq' },
};

const ROUTES = [];
for (const type of Object.keys(TYPES)) {
  for (const [stripId, def] of Object.entries(CTA_STRIP_DEFINITIONS[type])) {
    for (const route of def.usedOn) ROUTES.push({ route, type, stripId });
  }
}

test('workstream D covers exactly the 16 expected pages', () => {
  assert.deepEqual(ROUTES.map((r) => r.route).sort(), [
    '/about',
    '/about/our-story',
    '/about/patrons',
    '/about/roadmap',
    '/credibility',
    '/credibility/annual-reports',
    '/credibility/awards-recognition',
    '/credibility/collaterals',
    '/credibility/compliances-registrations',
    '/credibility/social-impact-report',
    '/faq',
    '/our-work',
    '/our-work/all',
    '/our-work/current',
    '/people/core-team',
    '/people/leadership',
  ]);
});

for (const { route, type, stripId } of ROUTES) {
  test(`${route} renders the CMS "${stripId}" strip of ${type} from its own content document`, () => {
    const src = read(pageFile(route));
    const uses = [...src.matchAll(/<CmsCtaStrip\s+strips=\{CTA_STRIPS\}\s+type="([^"]+)"\s+stripId="([^"]+)"\s*\/>/g)];
    assert.equal(uses.length, 1, 'exactly one CMS strip');
    assert.deepEqual([uses[0][1], uses[0][2]], [type, stripId]);
    assert.match(src, /import \{ CmsCtaStrip \} from '@\/components\/sections\/CmsCtaStrip';/);
    assert.doesNotMatch(src, /<CtaStrip\b/, 'no hardcoded strip left');
    assert.doesNotMatch(src, /components\/sections\/CtaStrip'/);
    // CTA_STRIPS comes from the page's existing (deduplicated) content loader.
    const loader = TYPES[type].loader;
    assert.match(src, new RegExp(`import \\{ ${loader} \\} from '@/services/pageService';`));
    assert.match(src, new RegExp(`\\{[^{}]*\\bCTA_STRIPS\\b[^{}]*\\}(\\s*,\\s*settings\\])?\\s*=\\s*await (Promise\\.all\\(\\[)?${loader}\\(\\)`));
    // Unused CTA button imports are not left behind.
    if (!/<(DonateCta|ContactCta)\b/.test(src)) assert.doesNotMatch(src, /CtaButtons/);
  });
}

test('never-saved settings render the exact pre-CMS strips (deploy changes nothing visible)', () => {
  const plain = (type, id) => {
    const s = resolveCtaStrip(undefined, type, id);
    return [s.badge, s.heading, s.subtext, s.actions.map((a) => [a.kind, a.label, a.subject ?? null])];
  };
  const support = [
    ['donate', 'Donate', null],
    ['contact', 'Partner with us', 'Institutional partnership'],
  ];
  assert.deepEqual(plain('pages/about', 'support'), [
    'Support our mission',
    'Help keep Sanskrit alive for the next generation.',
    'Your support brings free, authentic Sanskrit learning to people who could never otherwise access it.',
    support,
  ]);
  assert.deepEqual(plain('pages/about', 'patrons'), ['', 'Join our circle of patrons.', 'Your support keeps Sanskrit free and accessible for the next generation.', support]);
  assert.deepEqual(plain('pages/about', 'roadmap'), ['Build the future with us', 'Help us bring the Vyoma Global Virtual University to life.', '', support]);
  assert.deepEqual(plain('pages/our-work', 'schools'), [
    'Institutional & Academic Partners',
    'Interested in collaborating with one of our Schools?',
    '',
    [['contact', 'Contact our team', 'Institutional partnership']],
  ]);
  assert.deepEqual(plain('pages/our-work', 'support'), ['Support & Partnerships', 'Want to support this work?', '', support]);
  assert.deepEqual(plain('pages/credibility', 'partner'), [
    '',
    'Evaluating Vyoma as a partner?',
    'Our team can walk you through our governance, reports, and registrations, or share anything you need for due diligence.',
    [['contact', 'Contact our team', null]],
  ]);
  assert.deepEqual(plain('pages/faq', 'faq'), ['Still have questions?', "We're happy to help.", '', [['contact', 'Contact us', null]]]);
});

for (const [type, { admin, publicPath }] of Object.entries(TYPES)) {
  test(`Admin ${admin} editor has a Super Admin "Call-to-action strips" tab for ${type} and validates it`, () => {
    const src = read('app', 'admin', 'content', admin, 'page.js');
    assert.match(src, new RegExp(`const TYPE = '${type}';`));
    assert.match(src, /import \{ CtaStripsForm \} from '@\/components\/admin\/cms\/fields\/CtaStripsForm';/);
    assert.match(src, /import \{ validateCtaStrips \} from '@\/lib\/ctaStrips\.mjs';/);
    const tab = src.match(/\{\s*key: 'CTA_STRIPS',[\s\S]*?\n\s*\},/);
    assert.ok(tab, 'CTA_STRIPS section present');
    assert.match(tab[0], /label: 'Call-to-action strips'/);
    assert.match(tab[0], new RegExp(`publicPath: '${publicPath}'`));
    assert.match(tab[0], /Form: \(props\) => <CtaStripsForm \{\.\.\.props\} type=\{TYPE\} \/>/);
    const v = src.match(/<ContentEditorShell [^>]*validate=\{(\w+)\} \/>/);
    assert.ok(v, 'editor passes validate');
    const body = src.match(new RegExp(`function ${v[1]}\\([^)]*\\) \\{[\\s\\S]*?\\n\\}`));
    assert.ok(body, 'validate function defined in the editor');
    assert.match(body[0], /validateCtaStrips\(data\?\.CTA_STRIPS, TYPE\)/);
  });
}
