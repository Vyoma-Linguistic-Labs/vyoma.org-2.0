// Server-side validation of Careers per-role work mode and location note
// (pages/join-us CAREER_ROLES[i].workMode / .locationNote), through the real
// admin and department routers: Super Admin draft, publish and revision
// restore; HR department draft and publish. Existing records without the
// fields stay valid. In-memory MongoDB only.
import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { contentAdminRouter } from './content.admin.routes.js';
import { ContentModel } from './content.model.js';
import { ContentRevisionModel } from './contentRevision.model.js';
import { clearPublicContentCacheForTests } from './publicContentCache.js';
import { errorHandler } from '../../middleware/errorHandler.js';
import { LOCATION_NOTE_MAX_LENGTH, WORK_MODES, validateCareerRoleWorkplace } from './validateCareerRoleWorkplace.js';
import { validateJoinUsContent } from './content.admin.controller.js';

const user = (roleKey, permissions) => ({ id: String(new mongoose.Types.ObjectId()), email: `${roleKey}@example.test`, roleKey, permissions });
const USERS = {
  super: user('super_admin', ['*']),
  hr: user('hr_admin', ['hr:dashboard', 'cms:hr:edit', 'cms:hr:publish']),
};
const TYPE = 'pages/join-us';
// An existing record: roles saved before workMode/locationNote existed.
const LEGACY_ROLES = [
  { title: 'Executive Assistant to the CEO', dept: 'Operations', type: 'Full-time', loc: 'Bengaluru', desc: 'Support the CEO.', active: true },
  { title: 'Sanskrit Content Writer', dept: 'Content', type: 'Full-time', loc: 'Bengaluru', active: true },
];
const SEED = { CAREER_ROLES: LEGACY_ROLES, INTERNSHIP_OPENINGS: [{ role: 'Intern', skill: 'Sanskrit' }], VOLUNTEER_APPLY_URL: null, SEO: {} };

// Home: HR already owns HERO_SLIDES, HOME_ACTIVITIES and TOPICS (departmentScopes);
// HOME_TEXT and ECOSYSTEM_CARDS are new Super Admin settings.
const HOME_SEED = { HERO_SLIDES: [{ heading: 'Slide', image: { url: '/a.jpg', alt: 'Alt' }, active: true }], HOME_ACTIVITIES: [{ title: 'What Sanskrit?', description: null }], TOPICS: [{ label: 'Veda' }], STATS: [{ value: '1', label: 'x' }], SEO: {} };

let mem;
let baseUrl;
let server;

before(async () => {
  mem = await MongoMemoryServer.create();
  await mongoose.connect(mem.getUri());
  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => {
    const key = req.get('x-test-user');
    if (key) req.user = USERS[key];
    next();
  });
  app.use('/api/v1/admin/content', contentAdminRouter);
  app.use(errorHandler);
  server = await new Promise((resolve) => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
  baseUrl = `http://127.0.0.1:${server.address().port}/api/v1`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await mongoose.disconnect();
  await mem.stop();
});

beforeEach(async () => {
  assert.equal(mongoose.connection.host, new URL(mem.getUri()).hostname);
  await mongoose.connection.dropDatabase();
  await ContentModel.createIndexes();
  clearPublicContentCacheForTests();
  await ContentModel.create({ type: TYPE, data: SEED, draftData: null, status: 'published' });
  await ContentModel.create({ type: 'pages/home', data: HOME_SEED, draftData: null, status: 'published' });
});

async function call(who, method, path, body) {
  const headers = { 'x-test-user': who };
  if (body !== undefined) headers['content-type'] = 'application/json';
  const res = await fetch(`${baseUrl}${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  let json = null;
  try { json = await res.json(); } catch { /* none */ }
  return { status: res.status, body: json };
}
const get = (who) => call(who, 'GET', `/admin/content?type=${encodeURIComponent(TYPE)}`);
const put = (who, data) => call(who, 'PUT', '/admin/content', { type: TYPE, data });
const putHr = async (data) => call('hr', 'PUT', '/admin/content', { type: TYPE, data, baseRevision: (await get('hr')).body.data.baseRevision });
const publish = (who) => call(who, 'POST', '/admin/content/publish', { type: TYPE });
const raw = () => mongoose.connection.collection('contents').findOne({ type: TYPE });
const withRole0 = (fields) => ({ ...SEED, CAREER_ROLES: [{ ...LEGACY_ROLES[0], ...fields }, LEGACY_ROLES[1]] });

// --- Pure validator -----------------------------------------------------------------

test('accepts existing records without the fields, page default (absent/null) and none ("")', () => {
  assert.equal(validateCareerRoleWorkplace(LEGACY_ROLES), null);
  assert.equal(validateCareerRoleWorkplace(undefined), null);
  assert.equal(validateCareerRoleWorkplace([{ title: 'A', workMode: null, locationNote: null }]), null);
  assert.equal(validateCareerRoleWorkplace([{ title: 'A', workMode: '', locationNote: '' }]), null);
  for (const m of WORK_MODES) assert.equal(validateCareerRoleWorkplace([{ title: 'A', workMode: m }]), null, m);
  assert.equal(validateCareerRoleWorkplace([{ title: 'A', workMode: ' Hybrid ' }]), null, 'surrounding spaces are tolerated, as in the editor');
  assert.equal(validateCareerRoleWorkplace([{ title: 'A', locationNote: 'Two days a week at the Bengaluru campus.' }]), null);
  assert.equal(validateCareerRoleWorkplace([{ title: 'A', locationNote: 'x'.repeat(LOCATION_NOTE_MAX_LENGTH) }]), null);
});

test('rejects unsupported work modes and invalid location notes with a clear message', () => {
  for (const bad of ['Onsite', 'remote', 'Work from home', 'On-site,Remote', 5, true, {}, []]) {
    assert.match(validateCareerRoleWorkplace([{ title: 'Writer', workMode: bad }]) || '', /Careers role "Writer": work mode/, String(bad));
  }
  assert.match(validateCareerRoleWorkplace([{ title: 'Writer', locationNote: 42 }]), /location note must be text/);
  assert.match(validateCareerRoleWorkplace([{ title: 'Writer', locationNote: 'x'.repeat(LOCATION_NOTE_MAX_LENGTH + 1) }]), /at most 300 characters/);
  assert.match(validateCareerRoleWorkplace([{ title: 'Writer', locationNote: 'Hi\u0000there' }]), /not allowed/);
  assert.match(validateCareerRoleWorkplace([{ workMode: 'Anywhere' }]), /Careers role 1: work mode/);
});

test('validateJoinUsContent runs the role check before the existing internship check', () => {
  assert.match(validateJoinUsContent(withRole0({ workMode: 'Anywhere' })), /work mode/);
  assert.equal(validateJoinUsContent(withRole0({ workMode: 'Remote', locationNote: 'Fully remote within India.' })), null);
  assert.match(validateJoinUsContent({ ...SEED, INTERNSHIP_OPENINGS: [{ role: '', skill: '' }] }), /Internship opening 1/);
});

// --- Super Admin: draft, publish, revision restore ---------------------------------

test('Super Admin: invalid draft is rejected (422) and nothing is stored', async () => {
  const before = await raw();
  for (const fields of [{ workMode: 'Anywhere' }, { locationNote: 'x'.repeat(301) }, { workMode: 3 }]) {
    const res = await put('super', withRole0(fields));
    assert.equal(res.status, 422, JSON.stringify(fields));
    assert.equal(res.body.code, 'VALIDATION_ERROR');
  }
  const after = await raw();
  assert.deepEqual(after.data, before.data);
  assert.equal(after.draftData, null);
});

test('Super Admin: valid values save, publish and survive; restoring an older revision without the fields works', async () => {
  // v1: publish the legacy record as-is (fields absent -> still valid).
  assert.equal((await put('super', SEED)).status, 200);
  assert.equal((await publish('super')).status, 200);
  // v2: set Hybrid + custom note, and "none" on the second role.
  const next = { ...SEED, CAREER_ROLES: [{ ...LEGACY_ROLES[0], workMode: 'Hybrid', locationNote: 'Two days a week at the Bengaluru campus.' }, { ...LEGACY_ROLES[1], workMode: '', locationNote: '' }] };
  assert.equal((await put('super', next)).status, 200);
  assert.equal((await publish('super')).status, 200);
  let doc = await raw();
  assert.equal(doc.data.CAREER_ROLES[0].workMode, 'Hybrid');
  assert.equal(doc.data.CAREER_ROLES[1].workMode, '');
  assert.equal(doc.data.CAREER_ROLES[1].locationNote, '');
  // Restore v1 (no fields) -> accepted, fields gone again (page defaults).
  const revisions = await ContentRevisionModel.find({ contentType: TYPE }).sort({ version: 1 }).lean();
  const v1 = revisions[0];
  const res = await call('super', 'POST', '/admin/content/revisions/restore', { type: TYPE, revisionId: String(v1._id) });
  assert.equal(res.status, 200, JSON.stringify(res.body));
  doc = await raw();
  assert.ok(!('workMode' in doc.data.CAREER_ROLES[0]));
  assert.deepEqual(doc.data.CAREER_ROLES, LEGACY_ROLES);
});

test('Super Admin: restoring a revision that holds an invalid value is refused and live data is kept', async () => {
  const bad = await ContentRevisionModel.create({
    contentType: TYPE, version: 99, data: withRole0({ workMode: 'Anywhere' }), action: 'publish',
    publishedBy: new mongoose.Types.ObjectId(), publishedByEmail: 'legacy@example.test',
  });
  const before = await raw();
  const res = await call('super', 'POST', '/admin/content/revisions/restore', { type: TYPE, revisionId: String(bad._id) });
  assert.equal(res.status, 422);
  assert.deepEqual((await raw()).data, before.data);
});

test('Super Admin: publishing a draft that bypassed validation is refused', async () => {
  await mongoose.connection.collection('contents').updateOne({ type: TYPE }, { $set: { draftData: withRole0({ workMode: 'Anywhere' }) } });
  const before = await raw();
  const res = await publish('super');
  assert.equal(res.status, 422);
  assert.deepEqual((await raw()).data, before.data);
});

// --- HR department: draft and publish of CAREER_ROLES ------------------------------

test('HR: may set supported work mode and note on roles it owns; invalid values rejected', async () => {
  const bad = await putHr({ CAREER_ROLES: [{ ...LEGACY_ROLES[0], workMode: 'Anywhere' }, LEGACY_ROLES[1]] });
  assert.equal(bad.status, 422, JSON.stringify(bad.body));
  const badNote = await putHr({ CAREER_ROLES: [{ ...LEGACY_ROLES[0], locationNote: 'x'.repeat(301) }, LEGACY_ROLES[1]] });
  assert.equal(badNote.status, 422);
  const ok = await putHr({ CAREER_ROLES: [{ ...LEGACY_ROLES[0], workMode: 'Remote', locationNote: 'Fully remote within India.' }, LEGACY_ROLES[1]] });
  assert.equal(ok.status, 200, JSON.stringify(ok.body));
  const pub = await publish('hr');
  assert.equal(pub.status, 200, JSON.stringify(pub.body));
  const doc = await raw();
  assert.equal(doc.data.CAREER_ROLES[0].workMode, 'Remote');
  assert.equal(doc.data.CAREER_ROLES[0].locationNote, 'Fully remote within India.');
  assert.deepEqual(doc.data.CAREER_ROLES[1], LEGACY_ROLES[1], 'other roles untouched');
});

test('HR: cannot write the Super Admin page-text settings (permissions not expanded)', async () => {
  const res = await putHr({ CAREERS_TEXT: { workplaceNote: '' }, CAREER_ROLES: LEGACY_ROLES });
  const doc = await raw();
  assert.ok(!(doc.draftData && 'CAREERS_TEXT' in doc.draftData), `CAREERS_TEXT must not be stored by HR (status ${res.status})`);
});

// --- Decision 1: HR and the three new optional Home fields ---------------------------

test('HR: can set hero caption, activity category and topic link only inside the Home lists it already owns', async () => {
  const token = (await call('hr', 'GET', '/admin/content?type=pages%2Fhome')).body.data.baseRevision;
  const res = await call('hr', 'PUT', '/admin/content', {
    type: 'pages/home',
    baseRevision: token,
    data: {
      HERO_SLIDES: [{ ...HOME_SEED.HERO_SLIDES[0], caption: 'New caption' }],
      HOME_ACTIVITIES: [{ ...HOME_SEED.HOME_ACTIVITIES[0], category: 'Framework' }],
      TOPICS: [{ label: 'Veda', href: '/our-work' }],
    },
  });
  assert.equal(res.status, 200, JSON.stringify(res.body));
  const doc = await mongoose.connection.collection('contents').findOne({ type: 'pages/home' });
  assert.equal(doc.draftData.HERO_SLIDES[0].caption, 'New caption');
  assert.equal(doc.draftData.HOME_ACTIVITIES[0].category, 'Framework');
  assert.equal(doc.draftData.TOPICS[0].href, '/our-work');
  assert.deepEqual(doc.draftData.STATS, HOME_SEED.STATS, 'core-only sections untouched');
});

test('HR: cannot write the new Super Admin Home settings or other core-only Home sections', async () => {
  const token = (await call('hr', 'GET', '/admin/content?type=pages%2Fhome')).body.data.baseRevision;
  await call('hr', 'PUT', '/admin/content', {
    type: 'pages/home',
    baseRevision: token,
    data: { HOME_TEXT: { heroEyebrow: '' }, ECOSYSTEM_CARDS: [], STATS: [], HERO_SLIDES: HOME_SEED.HERO_SLIDES },
  });
  const doc = await mongoose.connection.collection('contents').findOne({ type: 'pages/home' });
  const draft = doc.draftData || {};
  assert.ok(!('HOME_TEXT' in draft) && !('ECOSYSTEM_CARDS' in draft), 'new Super Admin settings not stored by HR');
  assert.deepEqual(draft.STATS ?? doc.data.STATS, HOME_SEED.STATS, 'STATS unchanged');
});
