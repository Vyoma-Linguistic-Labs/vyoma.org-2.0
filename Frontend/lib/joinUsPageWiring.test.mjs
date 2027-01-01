// Join Us public pages and HR editor wiring for the Phase 1 CMS settings
// (source inspection: no React-rendering harness in this project).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CTA_STRIP_DEFINITIONS } from './ctaStrips.mjs';
import { LIST_ITEM_EXTRA_FIELDS, listItemExtraFields, newListItem, emptyLike, missingRequired } from './sectionFields.js';

const read = (rel) => fs.readFileSync(new URL(rel, import.meta.url), 'utf8');
const pages = {
  landing: read('../app/(public)/join-us/page.js'),
  careers: read('../app/(public)/join-us/careers/page.js'),
  corpusFund: read('../app/(public)/join-us/corpus-fund/page.js'),
  csrProjects: read('../app/(public)/join-us/csr-projects/page.js'),
  internship: read('../app/(public)/join-us/internship/page.js'),
  // /join-us/volunteer now redirects to /people/volunteers (PR #117).
  volunteer: read('../app/(public)/people/volunteers/page.js'),
};

test('all six Join Us CTA strips are CMS-managed and no hardcoded <CtaStrip> remains', () => {
  assert.deepEqual(Object.keys(CTA_STRIP_DEFINITIONS['pages/join-us']).sort(), Object.keys(pages).sort());
  for (const [id, src] of Object.entries(pages)) {
    assert.doesNotMatch(src, /<CtaStrip\b/, `${id}: no hardcoded strip`);
    // The volunteer page keeps PR #117's per-requirement contact fallback
    // ("Apply to volunteer" when no Apply URL is set); it is not a CTA strip.
    if (id !== 'volunteer') assert.doesNotMatch(src, /<ContactCta\b/, `${id}: no hardcoded contact button`);
    const extra = id === 'volunteer' ? ' volunteerApplyUrl=\\{VOLUNTEER_APPLY_URL\\}' : '';
    assert.match(src, new RegExp(`<CmsCtaStrip strips=\\{CTA_STRIPS\\} type="pages/join-us" stripId="${id}"${extra} />`), id);
  }
});

test('every Join Us page reads its settings at request time', () => {
  for (const [id, src] of Object.entries(pages)) assert.match(src, /export const dynamic = 'force-dynamic';/, id);
});

test('landing: hidden H1 and "Explore pathway" label from JOIN_US_TEXT; empty label removes the link row', () => {
  assert.match(pages.landing, /title=\{text\.pageTitle\}/);
  assert.match(pages.landing, /\{text\.exploreLabel && \(/);
});

test('Corpus Fund: text, pillars (auto-numbered), safe link; donation widget untouched', () => {
  const src = pages.corpusFund;
  assert.doesNotMatch(src, /const CORPUS_PILLARS/);
  assert.match(src, /\{pillars\.length > 0 && \(/);
  assert.match(src, /String\(index \+ 1\)\.padStart\(2, '0'\)/);
  assert.match(src, /href=\{schemesLink\.href\}/);
  // PR #117's live DanaMojo widget is kept exactly (see page.danamojo.test.mjs).
  assert.match(src, /<DanamojoWidget\b/);
  assert.doesNotMatch(src, /CorpusDonateWidget/);
  assert.match(src, /href=\{danamojoHref\('corpus'\)\}/);
});

test('CSR: header texts, mandates banner, flagship and labels; form validation and submission untouched', () => {
  assert.match(pages.csrProjects, /\{showMandates && \(/);
  assert.match(pages.csrProjects, /<CSRProjectsBoard projects=\{CSR_PROJECTS\} flagship=\{flagship\} text=\{text\} \/>/);
  const board = read('../components/sections/joinUs/CSRProjectsBoard.jsx');
  assert.doesNotMatch(board, /FLAGSHIP_NAME/);
  assert.match(board, /\{flagship && <option>\{flagship\.name\}<\/option>\}/, 'enquiry option derived from the flagship name');
  assert.match(board, /onClick=\{\(\) => pick\(flagship\.name\)\}/);
  assert.match(board, /await submitForm\('csr-enquiry'/);
  assert.match(board, /\{status === 'submitting' \? 'Sending…' : text\.submitLabel\}/);
});

test('Volunteer (/people/volunteers): summary cards, Seva Call, requirements, why-volunteer, headings, highlights and spotlight badge', () => {
  const src = pages.volunteer;
  assert.match(src, /title=\{text\.pageTitle\}/);
  assert.match(src, /\{sevaCallAction\} ↗/);
  assert.match(src, /\{text\.requirementApplyLabel\}/);
  assert.match(src, /labelled\(text\.requirementEffortLabel, req\.effortHours\)/);
  assert.match(src, /<VolunteerPhotoShowcase stories=\{VOLUNTEER_STORIES\} directory=\{VOLUNTEER_DIRECTORY\} text=\{text\} \/>/);
  // PR #117's CMS-driven stats and requirements stay as they are (no second source).
  assert.match(src, /VOLUNTEER_STATS\.map\(/);
  assert.match(src, /VOLUNTEER_OPENINGS\.map\(/);
  assert.match(src, /\{showSevaCall && \(/);
  assert.match(src, /\{highlights\.length > 0 && \(/);
  assert.match(src, /\{\(v\.role \|\| text\.spotlightBadge\) && \(/, 'badge hidden when role and fallback are both empty');
  assert.doesNotMatch(src, /'Volunteer Spotlight'|Sanskrit Expertise Not Required|Areas of Seva|Open Seva Tasks|You Learn while you Serve|Seva Call<|ways to contribute/);
  const showcase = read('../components/sections/joinUs/VolunteerPhotoShowcase.jsx');
  assert.match(showcase, /text = VOLUNTEER_TEXT_DEFAULTS/);
  assert.match(showcase, /\{tab === 'All' \? text\.directoryAllTab : tab\}/);
});

test('HR department editor: CAREER_ROLES items get the work mode / location note controls, other lists unchanged', () => {
  assert.deepEqual([...LIST_ITEM_EXTRA_FIELDS.CAREER_ROLES], ['workMode', 'locationNote']);
  assert.deepEqual(listItemExtraFields('BOARD'), []);
  assert.deepEqual(listItemExtraFields(undefined), []);
  const role = { title: 'Editor', dept: 'Content', workMode: 'Hybrid', locationNote: 'x', active: true };
  assert.deepEqual(newListItem(role, 'CAREER_ROLES'), { title: '', dept: '', active: true }, 'a new role follows the page defaults');
  assert.deepEqual(newListItem(role, 'OTHER'), emptyLike(role), 'other lists keep the previous behaviour');
  assert.deepEqual(missingRequired([{ title: 'A', workMode: '' }], 'CAREER_ROLES'), [], 'the new fields are not required');
  const editor = read('../components/admin/departments/GenericValueEditor.jsx');
  assert.match(editor, /const ITEM_EXTRA_EDITORS = \{ CAREER_ROLES: RoleWorkplaceFields \};/);
  assert.match(editor, /\{ExtraEditor && <ExtraEditor role=\{value\} onChange=\{onChange\} readOnly=\{readOnly\} \/>\}/);
  assert.match(editor, /newListItem\(value\[0\], fieldKey\)/);
});
