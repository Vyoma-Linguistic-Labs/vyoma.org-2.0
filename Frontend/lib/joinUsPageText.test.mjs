// Join Us CMS page text (Phase 1, workstream A): defaults equal today's text,
// empty hides, per-role work mode / location note rules, validation and the
// public/admin wiring (source inspection for JSX, as elsewhere in this repo).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  CAREERS_TEXT_DEFAULTS,
  CORPUS_FUND_PILLARS_DEFAULT,
  CSR_FLAGSHIP_DEFAULTS,
  INTERNSHIP_TEXT_DEFAULTS,
  VOLUNTEER_HIGHLIGHTS_DEFAULT,
  labelled,
  resolveCareersText,
  resolveCorpusPillars,
  resolveCorpusSchemesLink,
  resolveCorpusFundText,
  resolveCsrFlagship,
  resolveInternshipText,
  resolveJoinUsText,
  resolveRoleWorkplace,
  resolveVolunteerHighlights,
  resolveVolunteerText,
  roleWorkplaceChoice,
  setRoleWorkplace,
  smGridCols,
  validateCareerRoleWorkplace,
  validateJoinUsPageSettings,
} from './joinUsPageText.mjs';
import { setPageTextField } from './cmsPageText.mjs';

const read = (rel) => fs.readFileSync(new URL(rel, import.meta.url), 'utf8');
const careersPage = read('../app/(public)/join-us/careers/page.js');
const careersBoard = read('../components/sections/joinUs/CareersBoard.jsx');
const adminPage = read('../app/admin/content/join-us/page.js');

// --- Careers (JU-01..05) ------------------------------------------------------

test('never saved: Careers text equals the text the page showed before', () => {
  const t = resolveCareersText(undefined);
  assert.equal(t.workplaceNoteLabel, 'Workplace note:');
  assert.equal(t.workplaceNote, 'Most roles are based on-site at our Bengaluru campus; work-from-home is not available.');
  assert.equal(t.hiringEyebrow, 'Candidate Journey');
  assert.equal(t.hiringHeading, 'How we hire');
  assert.equal(t.hiringSubtitle, 'A transparent, personal hiring process focused on craft, mission alignment, and team fit.');
  assert.equal(t.campusEyebrow, 'Campus');
  assert.equal(t.campusLabel, 'Bengaluru On-site');
  assert.equal(t.rolesEyebrow, 'Open Positions');
  assert.equal(t.rolesHeading, 'Explore open roles');
  assert.equal(t.noRolesTitle, 'No open roles right now');
  assert.equal(t.noDescriptionText, 'For further information about this position, please contact our recruitment team.');
  assert.equal(t.applyLabel, 'Apply now');
  assert.equal(t.detailsLabel, 'Details');
});

test('Workplace note: edited text shows, empty hides (default never returns), restoring brings it back', () => {
  const edited = setPageTextField(undefined, CAREERS_TEXT_DEFAULTS, 'workplaceNote', 'Hybrid roles available.');
  assert.equal(resolveCareersText(edited).workplaceNote, 'Hybrid roles available.');
  assert.equal(resolveCareersText(edited).hiringHeading, 'How we hire', 'other fields keep their live text');
  const removed = setPageTextField(edited, CAREERS_TEXT_DEFAULTS, 'workplaceNote', '');
  assert.equal(resolveCareersText(removed).workplaceNote, '');
  assert.equal(resolveCareersText({ workplaceNote: '   ' }).workplaceNote, '');
  const restored = setPageTextField(removed, CAREERS_TEXT_DEFAULTS, 'workplaceNote', CAREERS_TEXT_DEFAULTS.workplaceNote);
  assert.equal(resolveCareersText(restored).workplaceNote, CAREERS_TEXT_DEFAULTS.workplaceNote);
});

test('Careers page: workplace pill renders only with note text; summary cards hide when both texts are empty', () => {
  assert.match(careersPage, /\{text\.workplaceNote && \(/);
  assert.doesNotMatch(careersPage, /Most roles are based on-site/, 'no hardcoded note text left');
  assert.match(careersPage, /const showCampus = Boolean\(text\.campusEyebrow \|\| text\.campusLabel\);/);
  assert.match(careersPage, /\{cardCount > 0 \? \(/);
  assert.match(careersPage, /<CareersBoard roles=\{CAREER_ROLES\} text=\{text\} \/>/);
  assert.doesNotMatch(careersPage, /Bengaluru On-site|How we hire<|Candidate Journey/);
  assert.equal(smGridCols(4, 4), 'sm:grid-cols-4');
  assert.equal(smGridCols(3, 4), 'sm:grid-cols-3');
});

test('per-role work mode: missing -> page default (today "(On-site)"), set -> that label, empty -> none', () => {
  assert.equal(resolveRoleWorkplace({ title: 'A' }).modeLabel, 'On-site');
  assert.equal(resolveRoleWorkplace({ title: 'A' }).explicitMode, false);
  assert.equal(resolveRoleWorkplace({ workMode: 'Hybrid' }).modeLabel, 'Hybrid');
  assert.equal(resolveRoleWorkplace({ workMode: 'Remote' }).explicitMode, true);
  assert.equal(resolveRoleWorkplace({ workMode: '' }).modeLabel, '');
  assert.equal(resolveRoleWorkplace({ workMode: null }).modeLabel, 'On-site', 'null counts as not set');
  const t = resolveCareersText({ defaultWorkModeLabel: '' });
  assert.equal(resolveRoleWorkplace({}, t).modeLabel, '', 'Super Admin can remove the page default label');
});

test('per-role location note: missing -> page default, text -> that text, empty -> hidden', () => {
  assert.equal(resolveRoleWorkplace({}).locationNote, CAREERS_TEXT_DEFAULTS.defaultLocationNote);
  assert.equal(
    CAREERS_TEXT_DEFAULTS.defaultLocationNote,
    'This role is based on-site at our Bengaluru campus to collaborate closely with faculty and production teams.',
  );
  assert.equal(resolveRoleWorkplace({ locationNote: ' Remote within India. ' }).locationNote, 'Remote within India.');
  assert.equal(resolveRoleWorkplace({ locationNote: '' }).locationNote, '');
  assert.equal(labelled('Location note:', 'X'), 'Location note: X');
  assert.equal(labelled('', 'X'), 'X');
});

test('role details modal keeps "Bengaluru (On-site)" and the location note by default, and never hardcodes them', () => {
  assert.doesNotMatch(careersBoard, /\(On-site\)/);
  assert.doesNotMatch(careersBoard, /Location note: This role/);
  assert.match(careersBoard, /\{viewWorkplace\.modeLabel \? ` \(\$\{viewWorkplace\.modeLabel\}\)` : ''\}/);
  assert.match(careersBoard, /\{viewWorkplace\.locationNote && \(/);
  assert.match(careersBoard, /labelled\(text\.locationNoteLabel, viewWorkplace\.locationNote\)/);
  assert.match(careersBoard, /export const ROLE_NO_DESCRIPTION_MESSAGE = CAREERS_TEXT_DEFAULTS\.noDescriptionText;/);
  assert.match(careersBoard, /openContact\(`Careers: \$\{role\.title\}`\)/, 'apply routing unchanged');
});

test('admin per-role controls: "Use page default" removes the field; other fields untouched', () => {
  const role = { title: 'Editor', loc: 'Bengaluru', extra: 1 };
  assert.deepEqual(roleWorkplaceChoice(role), { workMode: '__default', noteMode: 'default' });
  const hybrid = setRoleWorkplace(role, { workMode: 'Hybrid' });
  assert.equal(hybrid.workMode, 'Hybrid');
  assert.equal(hybrid.extra, 1);
  assert.equal(setRoleWorkplace(hybrid, { workMode: '' }).workMode, '');
  assert.ok(!('workMode' in setRoleWorkplace(hybrid, { workMode: '__default' })));
  const custom = setRoleWorkplace(role, { noteMode: 'custom' });
  assert.equal(custom.locationNote, CAREERS_TEXT_DEFAULTS.defaultLocationNote);
  assert.equal(roleWorkplaceChoice(custom).noteMode, 'custom');
  assert.equal(setRoleWorkplace(role, { noteMode: 'none' }).locationNote, '');
  assert.equal(roleWorkplaceChoice({ locationNote: '' }).noteMode, 'none');
  assert.ok(!('locationNote' in setRoleWorkplace(custom, { noteMode: 'default' })));
});

test('validation: work mode values, location note type/length', () => {
  assert.equal(validateCareerRoleWorkplace([{ title: 'A' }, { title: 'B', workMode: 'Remote' }, { workMode: '' }]), null);
  assert.match(validateCareerRoleWorkplace([{ title: 'A', workMode: 'Office' }]), /Work mode for "A"/);
  assert.match(validateCareerRoleWorkplace([{ title: 'A', locationNote: 5 }]), /must be text/);
  assert.match(validateCareerRoleWorkplace([{ title: 'A', locationNote: 'x'.repeat(301) }]), /at most 300/);
  assert.equal(validateJoinUsPageSettings({}), null);
  assert.match(validateJoinUsPageSettings({ CAREERS_TEXT: { applyLabel: '' } }), /"Apply now" button text" is required/);
  assert.match(validateJoinUsPageSettings({ CAREERS_TEXT: { pageTitle: '' } }), /required/);
  assert.equal(validateJoinUsPageSettings({ CAREERS_TEXT: { workplaceNote: '' } }), null, 'removing the note is allowed');
  assert.match(validateJoinUsPageSettings({ CAREER_ROLES: [{ title: 'A', workMode: 'x' }] }), /Work mode/);
});

test('admin editor: Careers page text tab, hiring heading in the Hiring steps tab, roles form, CTA tab, composed validate', () => {
  assert.match(adminPage, /key: 'CAREERS_TEXT', label: 'Careers: Page text'/);
  assert.match(adminPage, /key: 'CAREER_STEPS', label: 'Careers: Hiring steps'.*Form: CareerStepsWithHeadingForm/);
  assert.match(adminPage, /key: 'CAREER_ROLES'.*Form: CareerRolesForm/);
  assert.match(adminPage, /import \{ CareerRolesForm \} from '@\/components\/admin\/cms\/joinUs\/CareerRolesForm';/);
  assert.match(adminPage, /key: 'CTA_STRIPS', label: 'Call-to-action strips'/);
  assert.match(adminPage, /validateJoinUs\(data\) \|\| validateJoinUsPageSettings\(data\) \|\| validateCtaStrips\(data\?\.CTA_STRIPS, TYPE\)/);
  assert.match(adminPage, /validate=\{validateJoinUsAll\}/);
  const rolesForm = read('../components/admin/cms/joinUs/CareerRolesForm.jsx');
  assert.match(rolesForm, /<RoleWorkplaceFields role=\{item\} onChange=\{onItemChange\} \/>/);
  assert.doesNotMatch(rolesForm, /workMode/, 'new roles get no work-mode field, so they follow the page default');
});

test('Careers CTA strip comes from CMS_STRIPS "careers" (same text and "Careers" routing subject)', () => {
  assert.match(careersPage, /<CmsCtaStrip strips=\{CTA_STRIPS\} type="pages\/join-us" stripId="careers" \/>/);
  assert.doesNotMatch(careersPage, /<CtaStrip\b/);
});

// --- Other Join Us pages -------------------------------------------------------

test('never saved: other Join Us defaults equal today\'s text', () => {
  assert.equal(resolveJoinUsText(undefined).exploreLabel, 'Explore pathway');
  assert.equal(resolveJoinUsText(undefined).pageTitle, 'Careers, internships, and volunteering — one mission.');
  const i = resolveInternshipText(undefined);
  assert.equal(i.emptyStateText, 'Vyoma welcomes internship applications throughout the year. We encourage interested candidates to apply. Our team will review your application based on suitable opportunities.');
  assert.equal(i.skillLabel, 'Skill required:');
  assert.equal(i.applyLabel, 'Apply →');
  assert.equal(INTERNSHIP_TEXT_DEFAULTS.reasonsHeading, 'Why intern at Vyoma?');
  const v = resolveVolunteerText(undefined);
  assert.equal(v.sevaCallBadge, 'Seva Call');
  assert.equal(v.areasEyebrow, 'Areas of Seva');
  assert.equal(v.featuredEyebrow, 'Volunteers of the Ayanam & Spotlights');
  // /people/volunteers text as rendered by main after PR #117.
  assert.equal(v.areasHeading, 'How You Can Help Us?');
  assert.equal(v.sevaCallText, "To accomplish our vision, we need more volunteers who can join hands with us and make a difference in other people's lives.");
  assert.equal(v.sevaCallApplyLabel, 'Become a Volunteer');
  assert.equal(v.sevaCallLink, 'Explore roles');
  assert.equal(v.openingsEyebrow, 'Openings');
  assert.equal(v.waysLabel, 'Streams');
  assert.equal(v.spotlightsLabel, 'Community');
  assert.equal(v.requirementsHeading, 'Current Volunteer Requirements');
  assert.equal(v.requirementEffortLabel, 'Est.');
  assert.equal(v.requirementApplyLabel, 'Apply to volunteer');
  assert.equal(v.whyHeading, 'Why volunteer at Vyoma? You Learn while you Serve!');
  assert.equal(v.whyStep3, 'You end up learning and gaining knowledge with sense of fulfillment');
  assert.equal(v.areaCountMany, 'ways to contribute');
  assert.deepEqual(VOLUNTEER_HIGHLIGHTS_DEFAULT.map((c) => c.title), ['Sanskrit Expertise Not Required', 'Students Are Also Welcome', 'Your Seva, Your Time']);
  assert.equal(v.spotlightBadge, 'Volunteer Spotlight');
  assert.equal(v.formatLabel, 'Remote · Office');
  assert.equal(resolveCorpusFundText(undefined).heading, 'Sustaining free Sanskrit for generations');
  assert.equal(CSR_FLAGSHIP_DEFAULTS.name, 'SSS Experience Center – Vyoma HQ');
});

test('lists: missing -> default cards, [] -> none, hidden and blank items dropped', () => {
  assert.deepEqual(resolveVolunteerHighlights(undefined).map((c) => c.title), VOLUNTEER_HIGHLIGHTS_DEFAULT.map((c) => c.title));
  assert.deepEqual(resolveVolunteerHighlights([]), []);
  assert.deepEqual(resolveVolunteerHighlights([{ title: 'A', body: '', active: false }, { title: ' B ', body: 'x' }, { title: '', body: '' }]), [{ title: 'B', body: 'x' }]);
  assert.equal(resolveCorpusPillars(undefined).length, CORPUS_FUND_PILLARS_DEFAULT.length);
  assert.equal(resolveCorpusPillars(undefined)[2].title, 'Audited 80G & FCRA Governance');
  assert.match(validateJoinUsPageSettings({ VOLUNTEER_HIGHLIGHTS: [{ title: '' }] }), /Title" is required/);
  assert.match(validateJoinUsPageSettings({ CORPUS_FUND_PILLARS: 'x' }), /invalid/);
});

test('CSR flagship: default shown; off or nameless -> hidden; image optional', () => {
  assert.equal(resolveCsrFlagship(undefined).name, CSR_FLAGSHIP_DEFAULTS.name);
  assert.equal(resolveCsrFlagship(undefined).image, null);
  assert.equal(resolveCsrFlagship({ visible: false }), null);
  assert.equal(resolveCsrFlagship({ name: '' }), null);
  assert.equal(resolveCsrFlagship({ image: { url: '/x.jpg' } }).image.url, '/x.jpg');
  assert.match(validateJoinUsPageSettings({ CSR_FLAGSHIP: { name: '' } }), /Project name" is required/);
  assert.equal(validateJoinUsPageSettings({ CSR_FLAGSHIP: { visible: false, name: '' } }), null);
  assert.match(validateJoinUsPageSettings({ CSR_FLAGSHIP: { visible: 'yes' } }), /on or off/);
});

test('Corpus Fund link: needs text and a safe address', () => {
  const t = resolveCorpusFundText(undefined);
  assert.deepEqual(resolveCorpusSchemesLink(t), { label: 'Explore active schemes', href: '/donate' });
  assert.equal(resolveCorpusSchemesLink({ ...t, schemesLinkLabel: '' }), null);
  assert.equal(resolveCorpusSchemesLink({ ...t, schemesLinkHref: 'javascript:alert(1)' }), null);
  assert.match(validateJoinUsPageSettings({ CORPUS_FUND_TEXT: { schemesLinkHref: 'javascript:alert(1)' } }), /link address/);
  assert.equal(validateJoinUsPageSettings({ CORPUS_FUND_TEXT: { schemesLinkHref: 'https://vyoma.org/donate' } }), null);
});
