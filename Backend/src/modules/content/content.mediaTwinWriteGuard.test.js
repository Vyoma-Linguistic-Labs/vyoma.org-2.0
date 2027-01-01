// Media write protection: the legacy public twin 'media' accepts admin HTTP
// writes only when they faithfully mirror the authoritative 'pages/media'
// (mediaTwinWriteGuard.js). Real core/department content routers, the IKS
// Studio router and the public route behind a stub user; throwaway in-memory
// MongoDB owned by this file.
import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { contentAdminRouter } from './content.admin.routes.js';
import { contentRouter } from './content.routes.js';
import { iksStudioRouter } from './iksStudio.routes.js';
import { ContentModel } from './content.model.js';
import { ContentRevisionModel } from './contentRevision.model.js';
import { clearPublicContentCacheForTests } from './publicContentCache.js';
import { resolvePublicContentType, buildTwinReconciliationReport } from './publicContentTwins.js';
import { MEDIA_TWIN_READ_ONLY_MESSAGE } from './mediaTwinWriteGuard.js';
import { errorHandler } from '../../middleware/errorHandler.js';

const user = (roleKey, permissions) => ({ id: String(new mongoose.Types.ObjectId()), email: `${roleKey}@example.test`, roleKey, permissions });
const USERS = {
  admin: user('admin', ['content:read', 'content:write']),
  marketing: user('marketing_admin', ['marketing:dashboard', 'cms:marketing:edit', 'cms:marketing:publish']),
  hr: user('hr_admin', ['hr:dashboard', 'cms:hr:edit', 'cms:hr:publish']),
};
const MEDIA = {
  PAST_EVENTS: [{ title: 'Event A' }],
  GALLERY_ALBUMS: [{ title: 'Album A', count: 3 }],
  PRESS_RADIO: [{ title: 'Radio A' }],
  NEWSLETTER_ARCHIVE: [{ year: 2024 }],
  RESOURCE_ROWS: [{ title: 'Resource A' }],
  MEDIA_SECTIONS: ['core-only'],
  WHAT_SANSKRIT_CATEGORIES: ['Veda'],
  WHAT_SANSKRIT_ROWS: { Veda: [{ subcategory: '', title: 'Seed Course', link: 'https://vyoma.org' }] },
};

let mem;
let server;
let baseUrl;

before(async () => {
  mem = await MongoMemoryServer.create();
  await mongoose.connect(mem.getUri());
  const app = express();
  app.use(express.json({ limit: '5mb' }));
  app.use((req, _res, next) => { const key = req.get('x-test-user'); if (key) req.user = USERS[key]; next(); });
  app.use('/api/v1/admin/content', contentAdminRouter);
  app.use('/api/v1/admin/iks-studio', iksStudioRouter);
  app.use('/api/v1/public', contentRouter);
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
  clearPublicContentCacheForTests();
  delete process.env.CMS_MEDIA_PUBLIC_SOURCE;
  await ContentModel.create({ type: 'pages/media', data: MEDIA, draftData: null, status: 'published' });
  await ContentModel.create({ type: 'media', data: MEDIA, draftData: null, status: 'published' });
});

async function call(who, method, path, body) {
  const headers = who ? { 'x-test-user': who } : {};
  if (body !== undefined) headers['content-type'] = 'application/json';
  const res = await fetch(`${baseUrl}${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  return { status: res.status, body: await res.json().catch(() => null) };
}
const getDoc = async (type) => (await call('admin', 'GET', `/admin/content?type=${encodeURIComponent(type)}`)).body.data;
const raw = (type) => ContentModel.findOne({ type }).lean();
const publicMedia = async () => { clearPublicContentCacheForTests(); return (await call(null, 'GET', '/public/media')).body.data; };

// Exactly the request sequence of Frontend/lib/useContentEditor.js with
// TYPE = ['pages/media', 'media'] (the dedicated Media editors).
async function editorSaveDraft(loaded, data) {
  const primary = await call('admin', 'PUT', '/admin/content', { type: 'pages/media', data, baseRevision: loaded.revision });
  if (primary.status !== 200) return { primary };
  const mirror = await call('admin', 'PUT', '/admin/content', { type: 'media', data });
  return { primary, mirror };
}
async function editorPublish(loaded, data) {
  const primary = await call('admin', 'PUT', '/admin/content', { type: 'pages/media', data, baseRevision: loaded.revision });
  assert.equal(primary.status, 200, JSON.stringify(primary.body));
  assert.equal((await call('admin', 'PUT', '/admin/content', { type: 'media', data })).status, 200, 'mirror draft');
  const publish = await call('admin', 'POST', '/admin/content/publish', { type: 'pages/media', baseRevision: primary.body.data.revision });
  assert.equal(publish.status, 200, JSON.stringify(publish.body));
  return call('admin', 'POST', '/admin/content/publish', { type: 'media' });
}
async function departmentEdit(who, changes) {
  const view = (await call(who, 'GET', '/admin/content?type=pages/media')).body.data;
  const save = await call(who, 'PUT', '/admin/content', { type: 'pages/media', data: changes, baseRevision: view.baseRevision });
  assert.equal(save.status, 200, JSON.stringify(save.body));
}
function assertReadOnly(res, label) {
  assert.equal(res.status, 409, `${label}: ${JSON.stringify(res.body)}`);
  assert.equal(res.body.code, 'MEDIA_TWIN_READ_ONLY', label);
  assert.equal(res.body.message, MEDIA_TWIN_READ_ONLY_MESSAGE, label);
}

// --- Legitimate mirrors -----------------------------------------------------

test('Save draft from a dedicated editor: the mirror draft PUT is accepted and both drafts match', async () => {
  const loaded = await getDoc('pages/media');
  const next = { ...loaded.data, PAST_EVENTS: [{ title: 'Event B' }] };
  const { primary, mirror } = await editorSaveDraft(loaded, next);
  assert.equal(primary.status, 200);
  assert.equal(mirror.status, 200, JSON.stringify(mirror.body));
  assert.deepEqual((await raw('media')).draftData, (await raw('pages/media')).draftData);
  assert.deepEqual((await publicMedia()).PAST_EVENTS, [{ title: 'Event A' }], 'a draft is never public');
});

test('Publish from a dedicated editor: the twin publish is accepted and the public page shows it', async () => {
  const loaded = await getDoc('pages/media');
  const res = await editorPublish(loaded, { ...loaded.data, GALLERY_ALBUMS: [{ title: 'Album B', count: 1 }] });
  assert.equal(res.status, 200, JSON.stringify(res.body));
  assert.deepEqual((await raw('media')).data, (await raw('pages/media')).data);
  assert.equal((await resolvePublicContentType('media')).state, 'in-sync');
  assert.deepEqual((await publicMedia()).GALLERY_ALBUMS, [{ title: 'Album B', count: 1 }]);
});

test('Revision restore from a dedicated editor: restore primary, mirror its data, publish the twin', async () => {
  const first = await getDoc('pages/media');
  assert.equal((await editorPublish(first, { ...first.data, PRESS_RADIO: [{ title: 'v2' }] })).status, 200);
  const second = await getDoc('pages/media');
  assert.equal((await editorPublish(second, { ...second.data, PRESS_RADIO: [{ title: 'v3' }] })).status, 200);
  const revisions = (await call('admin', 'GET', '/admin/content/revisions?type=pages/media')).body.data;
  const v2 = revisions.find((r) => r.data.PRESS_RADIO[0].title === 'v2');
  const current = await getDoc('pages/media');
  assert.equal((await call('admin', 'POST', '/admin/content/revisions/restore', { type: 'pages/media', revisionId: String(v2._id), baseRevision: current.revision })).status, 200);
  const primaryDoc = await getDoc('pages/media');
  assert.equal((await call('admin', 'PUT', '/admin/content', { type: 'media', data: primaryDoc.data })).status, 200, 'restore mirror draft');
  const twinPublish = await call('admin', 'POST', '/admin/content/publish', { type: 'media' });
  assert.equal(twinPublish.status, 200, JSON.stringify(twinPublish.body));
  assert.deepEqual((await publicMedia()).PRESS_RADIO, [{ title: 'v2' }]);
  assert.equal((await resolvePublicContentType('media')).state, 'in-sync');
});

test('Unpublish: the twin follows an unpublish of pages/media and is refused before it', async () => {
  assertReadOnly(await call('admin', 'POST', '/admin/content/unpublish', { type: 'media' }), 'twin unpublish while pages/media is published');
  assert.equal((await raw('media')).status, 'published');
  assert.equal((await call('admin', 'POST', '/admin/content/unpublish', { type: 'pages/media' })).status, 200);
  assert.equal((await call('admin', 'POST', '/admin/content/unpublish', { type: 'media' })).status, 200);
  assert.equal((await raw('media')).status, 'draft');
  assert.deepEqual((await raw('media')).data, MEDIA, 'unpublish never discards data');
});

// --- Ordering and concurrency -------------------------------------------------

test('a department draft save landing between the primary save and its mirror does not reject the mirror', async () => {
  const loaded = await getDoc('pages/media');
  const next = { ...loaded.data, PAST_EVENTS: [{ title: 'Core edit' }] };
  assert.equal((await call('admin', 'PUT', '/admin/content', { type: 'pages/media', data: next, baseRevision: loaded.revision })).status, 200);
  await departmentEdit('marketing', { PRESS_RADIO: [{ title: 'Dept draft' }] });
  assert.equal((await call('admin', 'PUT', '/admin/content', { type: 'media', data: next })).status, 200, 'mirror accepted');
  assert.deepEqual((await raw('pages/media')).draftData.PRESS_RADIO, [{ title: 'Dept draft' }], 'department draft untouched');
});

test('a department publish landing between the primary publish and the twin publish does not reject the twin publish', async () => {
  const loaded = await getDoc('pages/media');
  const next = { ...loaded.data, PAST_EVENTS: [{ title: 'Core v2' }] };
  const primary = await call('admin', 'PUT', '/admin/content', { type: 'pages/media', data: next, baseRevision: loaded.revision });
  assert.equal((await call('admin', 'PUT', '/admin/content', { type: 'media', data: next })).status, 200);
  assert.equal((await call('admin', 'POST', '/admin/content/publish', { type: 'pages/media', baseRevision: primary.body.data.revision })).status, 200);
  await departmentEdit('marketing', { PRESS_RADIO: [{ title: 'Dept live' }] });
  assert.equal((await call('marketing', 'POST', '/admin/content/publish', { type: 'pages/media' })).status, 200);
  const twin = await call('admin', 'POST', '/admin/content/publish', { type: 'media' });
  assert.equal(twin.status, 200, JSON.stringify(twin.body));
  // The twin is an old mirror of a committed version: the public page follows pages/media.
  assert.equal((await resolvePublicContentType('media')).state, 'source-newer');
  const served = await publicMedia();
  assert.deepEqual(served.PAST_EVENTS, [{ title: 'Core v2' }]);
  assert.deepEqual(served.PRESS_RADIO, [{ title: 'Dept live' }]);
});

test('two tabs saving concurrently: the stale tab is refused on pages/media before it mirrors; the winner mirrors', async () => {
  const tabA = await getDoc('pages/media');
  const tabB = await getDoc('pages/media');
  const dataA = { ...tabA.data, PAST_EVENTS: [{ title: 'Tab A' }] };
  const dataB = { ...tabB.data, PAST_EVENTS: [{ title: 'Tab B' }] };
  const [a, b] = await Promise.all([editorSaveDraft(tabA, dataA), editorSaveDraft(tabB, dataB)]);
  const results = [a, b];
  const winners = results.filter((r) => r.primary.status === 200);
  const losers = results.filter((r) => r.primary.status !== 200);
  assert.equal(winners.length, 1, 'exactly one primary save wins');
  assert.equal(losers[0].primary.status, 409);
  assert.equal(losers[0].primary.body.code, 'CONTENT_CONFLICT');
  assert.equal(losers[0].mirror, undefined, 'the loser never mirrors');
  assert.equal(winners[0].mirror.status, 200, JSON.stringify(winners[0].mirror.body));
  assert.deepEqual((await raw('media')).draftData, (await raw('pages/media')).draftData);
});

test('two tabs publishing concurrently: one flow completes, the other is refused at pages/media, and the twin stays a faithful mirror', async () => {
  const tabA = await getDoc('pages/media');
  const tabB = await getDoc('pages/media');
  const flow = async (loaded, data) => {
    const primary = await call('admin', 'PUT', '/admin/content', { type: 'pages/media', data, baseRevision: loaded.revision });
    if (primary.status !== 200) return { primary };
    const mirror = await call('admin', 'PUT', '/admin/content', { type: 'media', data });
    const publish = await call('admin', 'POST', '/admin/content/publish', { type: 'pages/media', baseRevision: primary.body.data.revision });
    if (publish.status !== 200) return { primary, mirror, publish };
    return { primary, mirror, publish, twin: await call('admin', 'POST', '/admin/content/publish', { type: 'media' }) };
  };
  const results = await Promise.all([flow(tabA, { ...tabA.data, PAST_EVENTS: [{ title: 'A' }] }), flow(tabB, { ...tabB.data, PAST_EVENTS: [{ title: 'B' }] })]);
  const complete = results.filter((r) => r.twin);
  assert.equal(complete.length, 1);
  assert.equal(complete[0].twin.status, 200, JSON.stringify(complete[0].twin.body));
  for (const r of results.filter((x) => !x.twin)) assert.equal(r.primary.status === 200 ? r.publish.status : r.primary.status, 409);
  assert.deepEqual((await raw('media')).data, (await raw('pages/media')).data);
});

// --- Independent legacy edits are refused -------------------------------------

test('a divergent direct draft PUT to media is refused with 409 and changes nothing', async () => {
  const before = await raw('media');
  assertReadOnly(await call('admin', 'PUT', '/admin/content', { type: 'media', data: { ...MEDIA, PRESS_RADIO: [{ title: 'Legacy-only edit' }] } }), 'divergent draft');
  assertReadOnly(await call('admin', 'PUT', '/admin/content', { type: 'media', data: {} }), 'empty object');
  assert.deepEqual(await raw('media'), before);
});

test('a divergent publish of media is refused with 409 and changes nothing', async () => {
  // A divergent draft that predates this guard (written directly).
  await ContentModel.updateOne({ type: 'media' }, { $set: { draftData: { ...MEDIA, PRESS_RADIO: [{ title: 'Old legacy draft' }] } } });
  const before = await raw('media');
  const revisionsBefore = await ContentRevisionModel.countDocuments();
  assertReadOnly(await call('admin', 'POST', '/admin/content/publish', { type: 'media' }), 'divergent publish');
  assert.deepEqual(await raw('media'), before);
  assert.equal(await ContentRevisionModel.countDocuments(), revisionsBefore, 'no revision row left behind');
});

test('the twin can never publish pages/media\'s unpublished draft', async () => {
  const loaded = await getDoc('pages/media');
  const next = { ...loaded.data, PAST_EVENTS: [{ title: 'Unpublished draft' }] };
  const { mirror } = await editorSaveDraft(loaded, next);
  assert.equal(mirror.status, 200);
  assertReadOnly(await call('admin', 'POST', '/admin/content/publish', { type: 'media' }), 'publishing a draft through the twin');
  assert.deepEqual((await publicMedia()).PAST_EVENTS, [{ title: 'Event A' }]);
  assert.deepEqual((await raw('media')).data, MEDIA);
});

test('a direct restore of a divergent media revision is refused with 409', async () => {
  const rev = await ContentRevisionModel.create({ contentType: 'media', version: 1, data: { ...MEDIA, PRESS_RADIO: [{ title: 'Old legacy revision' }] }, action: 'publish', state: 'committed' });
  const before = await raw('media');
  assertReadOnly(await call('admin', 'POST', '/admin/content/revisions/restore', { type: 'media', revisionId: String(rev._id) }), 'divergent restore');
  assert.deepEqual(await raw('media'), before);
});

test('a media mirror is refused when pages/media does not exist (nothing to mirror)', async () => {
  await ContentModel.deleteOne({ type: 'pages/media' });
  assertReadOnly(await call('admin', 'PUT', '/admin/content', { type: 'media', data: MEDIA }), 'no authoritative record');
});

test('validation still runs first for media (422 is unchanged), and other types are unaffected', async () => {
  const invalid = await call('admin', 'PUT', '/admin/content', { type: 'media', data: { TESTIMONIALS_ALL: [{ type: 'video' }] } });
  assert.equal(invalid.status, 422);
  const about = await call('admin', 'PUT', '/admin/content', { type: 'pages/about', data: { HERO: 'x' } });
  assert.equal(about.status, 200);
  assert.equal((await call('admin', 'POST', '/admin/content/publish', { type: 'pages/about' })).status, 200);
});

test('department roles still cannot target media at all (unchanged)', async () => {
  const res = await call('marketing', 'PUT', '/admin/content', { type: 'media', data: MEDIA, baseRevision: 'x' });
  assert.equal(res.status, 403);
});

// --- Existing divergence is reported, never overwritten -----------------------

test('an existing independent legacy edit is never overwritten: the twin publish reports MEDIA_TWIN_DIVERGED and the record is untouched', async () => {
  await ContentModel.updateOne({ type: 'media' }, { $set: { 'data.PRESS_RADIO': [{ title: 'Independent legacy value' }] } });
  assert.equal((await resolvePublicContentType('media')).state, 'conflict');
  const loaded = await getDoc('pages/media');
  const next = { ...loaded.data, PAST_EVENTS: [{ title: 'Editor change' }] };
  const res = await editorPublish(loaded, next);
  assert.equal(res.status, 409, JSON.stringify(res.body));
  assert.equal(res.body.code, 'MEDIA_TWIN_DIVERGED');
  assert.deepEqual((await raw('pages/media')).data, next, 'the authoritative record is published');
  const twin = await raw('media');
  assert.deepEqual(twin.data.PRESS_RADIO, [{ title: 'Independent legacy value' }], 'the legacy value is preserved');
  assert.deepEqual(twin.draftData, next, 'the draft mirror (never public) still follows the editor');
  assert.equal((await resolvePublicContentType('media')).state, 'conflict', 'still reported as a conflict');
  assert.deepEqual((await publicMedia()).PRESS_RADIO, [{ title: 'Independent legacy value' }], 'and still served as before (CMS-006)');
  const report = await buildTwinReconciliationReport('media');
  assert.ok(report.sections.some((s) => s.section === 'PRESS_RADIO' && s.recommendation === 'manual-review'));
});

test('keeping the legacy value: re-entering it in pages/media through the editor makes the twin publish a no-op that resolves the conflict', async () => {
  const legacyData = { ...MEDIA, PRESS_RADIO: [{ title: 'Independent legacy value' }] };
  await ContentModel.updateOne({ type: 'media' }, { $set: { data: legacyData } });
  const loaded = await getDoc('pages/media');
  const res = await editorPublish(loaded, legacyData);
  assert.equal(res.status, 200, JSON.stringify(res.body));
  assert.equal((await resolvePublicContentType('media')).state, 'in-sync');
});

// --- Server-internal writers are unaffected -----------------------------------

test('IKS Studio publish still syncs its keys into media', async () => {
  const res = await call('admin', 'POST', '/admin/iks-studio/what-sanskrit/publish', {
    meta: { eyebrow: 'IKS Studio', title: 'What Sanskrit? Updated', body: ['Intro line'] },
    blocks: [],
    categories: ['Veda', 'Nyaya'],
    rows: {
      Veda: [{ subcategory: '', title: 'Seed Course', link: 'https://vyoma.org' }],
      Nyaya: [{ subcategory: 'Tarka', title: 'Nyaya Intro', link: 'https://www.sanskritfromhome.org/nyaya' }],
    },
  });
  assert.equal(res.status, 200, JSON.stringify(res.body));
  assert.deepEqual((await raw('media')).data.WHAT_SANSKRIT_CATEGORIES, ['Veda', 'Nyaya']);
  assert.deepEqual((await raw('pages/media')).data.WHAT_SANSKRIT_CATEGORIES, ['Veda', 'Nyaya']);
  assert.deepEqual((await raw('media')).data.PAST_EVENTS, MEDIA.PAST_EVENTS, 'other sections untouched');
  assert.notEqual((await resolvePublicContentType('media')).state, 'conflict');
  // A later dedicated-editor publish still mirrors normally.
  const loaded = await getDoc('pages/media');
  assert.equal((await editorPublish(loaded, { ...loaded.data, PAST_EVENTS: [{ title: 'After IKS' }] })).status, 200);
});

test('department section publish of pages/media is unaffected and reaches the public media page', async () => {
  await departmentEdit('hr', { RESOURCE_ROWS: [{ title: 'Resource B' }] });
  assert.equal((await call('hr', 'POST', '/admin/content/publish', { type: 'pages/media' })).status, 200);
  assert.deepEqual((await publicMedia()).RESOURCE_ROWS, [{ title: 'Resource B' }]);
  assert.deepEqual((await raw('media')).data, MEDIA, 'the legacy record is not written by department publishing');
});
