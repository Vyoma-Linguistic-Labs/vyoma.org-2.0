import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { setupTestEnv, teardownTestEnv, createTestUser } from '../auth/authTestHelpers.js';
import { signAccessToken } from '../auth/auth.service.js';
import { RoleModel } from '../auth/role.model.js';
import { ContentModel } from './content.model.js';
import { ContentRevisionModel } from './contentRevision.model.js';
import * as privacy from '../../../scripts/seedData/privacy.js';

// Privacy Policy / Terms & Conditions CMS: blank/invalid content can never
// replace a published policy (draft save, publish, restore), and the editor's
// sanitize/PDF helpers are admin-only and read-only.
let env;
let adminRole;
let noPermsRole;
let readOnlyRole;

before(async () => {
  env = await setupTestEnv();
  adminRole = await RoleModel.findOne({ key: 'admin' });
  readOnlyRole = await RoleModel.create({ key: 'legal_read_only_role', name: 'Legal Read Only', permissions: ['content:read'], mfaRequired: false });
  noPermsRole = await RoleModel.create({ key: 'legal_no_perms_role', name: 'Legal No Perms', permissions: ['forms:read'], mfaRequired: false });
});

after(async () => {
  await teardownTestEnv(env);
});

const LONG = `<p>${'Real policy wording. '.repeat(20)}</p>`;
const PRIVACY_DATA = { TITLE: privacy.TITLE, EFFECTIVE_DATE: privacy.EFFECTIVE_DATE, BODY: privacy.BODY, SEO: privacy.SEO };

async function tokenFor(role, suffix) {
  const user = await createTestUser({ email: `legal-${suffix}@example.test`, roleKey: role.key });
  return signAccessToken(user, role);
}

async function api(token, method, path, body) {
  const res = await fetch(`${env.baseUrl}/api/v1${path}`, {
    method,
    headers: { ...(token ? { authorization: `Bearer ${token}` } : {}), ...(body ? { 'content-type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const type = res.headers.get('content-type') || '';
  return { res, body: type.includes('json') ? await res.json() : Buffer.from(await res.arrayBuffer()) };
}

test('a missing legal record loads as an empty placeholder and the existing document saves and publishes unchanged', async () => {
  await ContentModel.deleteMany({ type: 'pages/privacy' });
  const token = await tokenFor(adminRole, 'first-publish');
  const empty = await api(token, 'GET', '/admin/content?type=pages%2Fprivacy');
  assert.equal(empty.body.data.exists, false);
  assert.equal(empty.body.data.data, null);
  assert.equal((await api(null, 'GET', '/public/pages/privacy')).res.status, 404);

  const saved = await api(token, 'PUT', '/admin/content', { type: 'pages/privacy', data: PRIVACY_DATA, baseRevision: empty.body.data.revision });
  assert.equal(saved.res.status, 200);
  assert.equal(saved.body.data.draftData.BODY, privacy.BODY, 'stored byte-for-byte');
  assert.equal((await api(null, 'GET', '/public/pages/privacy')).res.status, 404, 'a draft never reaches the public page');

  const published = await api(token, 'POST', '/admin/content/publish', { type: 'pages/privacy', baseRevision: saved.body.data.revision });
  assert.equal(published.res.status, 200);
  const pub = await api(null, 'GET', '/public/pages/privacy');
  assert.equal(pub.body.data.BODY, privacy.BODY);
  assert.equal(pub.body.data.TITLE, privacy.TITLE);
});

test('a blank or untitled legal draft is refused and the published policy is untouched', async () => {
  const token = await tokenFor(adminRole, 'blank-draft');
  for (const data of [{ TITLE: 'Privacy Policy', BODY: '<p> </p>' }, { TITLE: 'Privacy Policy', BODY: '<p>too short</p>' }, { TITLE: '', BODY: LONG }, { TITLE: 'Privacy Policy' }]) {
    const r = await api(token, 'PUT', '/admin/content', { type: 'pages/privacy', data });
    assert.equal(r.res.status, 422, JSON.stringify(data).slice(0, 60));
    assert.equal(r.body.code, 'VALIDATION_ERROR');
  }
  const pub = await api(null, 'GET', '/public/pages/privacy');
  assert.equal(pub.body.data.BODY, privacy.BODY);
});

test('publish refuses a blank legal draft that was stored before validation existed', async () => {
  const token = await tokenFor(adminRole, 'legacy-blank');
  await ContentModel.updateOne({ type: 'pages/privacy' }, { $set: { draftData: { TITLE: 'Privacy Policy', BODY: '<p></p>' } } });
  const r = await api(token, 'POST', '/admin/content/publish', { type: 'pages/privacy' });
  assert.equal(r.res.status, 422);
  assert.match(r.body.message, /empty or too short/);
  assert.equal((await api(null, 'GET', '/public/pages/privacy')).body.data.BODY, privacy.BODY);
  await ContentModel.updateOne({ type: 'pages/privacy' }, { $set: { draftData: null } });
});

test('restoring a blank legal revision is refused', async () => {
  const token = await tokenFor(adminRole, 'blank-restore');
  const blankRev = await ContentRevisionModel.create({ contentType: 'pages/privacy', version: 999, data: { TITLE: 'Privacy Policy', BODY: '' }, action: 'publish' });
  const r = await api(token, 'POST', '/admin/content/revisions/restore', { type: 'pages/privacy', revisionId: String(blankRev._id) });
  assert.equal(r.res.status, 422);
  assert.equal((await api(null, 'GET', '/public/pages/privacy')).body.data.BODY, privacy.BODY);
  await ContentRevisionModel.deleteOne({ _id: blankRev._id });
});

test('legal validation does not affect any other content type', async () => {
  const token = await tokenFor(adminRole, 'other-types');
  const r = await api(token, 'PUT', '/admin/content', { type: 'pages/legal-scope-other-test', data: { BODY: '' } });
  assert.equal(r.res.status, 200);
});

test('POST /admin/content/legal/sanitize returns exactly what a draft save would store', async () => {
  const token = await tokenFor(adminRole, 'sanitize');
  const dirty = '<p onclick="x()">Hi<script>alert(1)</script> <a href="javascript:alert(1)">bad</a> <a href="https://vyoma.org/" target="_blank">ok</a></p><img src="x" onerror="alert(1)">';
  const r = await api(token, 'POST', '/admin/content/legal/sanitize', { type: 'pages/privacy', html: dirty });
  assert.equal(r.res.status, 200);
  assert.doesNotMatch(r.body.data.html, /script|onclick|onerror|javascript:|<img/i);
  assert.match(r.body.data.html, /<a href="https:\/\/vyoma.org\/" target="_blank" rel="noopener noreferrer">ok<\/a>/);
  assert.equal(r.body.data.changed, true);
  const real = await api(token, 'POST', '/admin/content/legal/sanitize', { type: 'pages/terms', html: privacy.BODY });
  assert.equal(real.body.data.changed, false);
  assert.ok(real.body.data.textLength > 10000);
});

test('legal helpers reject other content types, missing html and oversized documents', async () => {
  const token = await tokenFor(adminRole, 'helpers-validation');
  for (const path of ['/admin/content/legal/sanitize', '/admin/content/legal/pdf']) {
    assert.equal((await api(token, 'POST', path, { type: 'pages/home', html: LONG })).res.status, 422);
    assert.equal((await api(token, 'POST', path, { type: 'pages/privacy' })).res.status, 422);
    assert.equal((await api(token, 'POST', path, { type: 'pages/privacy', html: 'a'.repeat(500_001) })).res.status, 413);
  }
});

test('legal helpers require authentication and the core content permission', async () => {
  const none = await tokenFor(noPermsRole, 'helpers-noperm');
  const reader = await tokenFor(readOnlyRole, 'helpers-reader');
  for (const path of ['/admin/content/legal/sanitize', '/admin/content/legal/pdf']) {
    assert.equal((await api(null, 'POST', path, { type: 'pages/privacy', html: LONG })).res.status, 401);
    assert.equal((await api(none, 'POST', path, { type: 'pages/privacy', html: LONG })).res.status, 403);
    assert.equal((await api(reader, 'POST', path, { type: 'pages/privacy', html: LONG })).res.status, 200);
  }
});

test('POST /admin/content/legal/pdf returns a downloadable PDF of the supplied content without writing anything', async () => {
  const token = await tokenFor(adminRole, 'pdf');
  const before = await ContentModel.findOne({ type: 'pages/privacy' }).lean();
  const r = await api(token, 'POST', '/admin/content/legal/pdf', { type: 'pages/privacy', title: 'Privacy Policy', effectiveDate: '01 Jan 2023', html: privacy.BODY });
  assert.equal(r.res.status, 200);
  assert.equal(r.res.headers.get('content-type'), 'application/pdf');
  assert.equal(r.res.headers.get('content-disposition'), 'attachment; filename="privacy-policy.pdf"');
  assert.equal(r.res.headers.get('cache-control'), 'no-store');
  const terms = await api(token, 'POST', '/admin/content/legal/pdf', { type: 'pages/terms', title: 'Renamed by an admin', html: privacy.BODY });
  assert.equal(terms.res.headers.get('content-disposition'), 'attachment; filename="terms-and-conditions.pdf"', 'fixed name, not the editable title');
  assert.equal(r.body.subarray(0, 5).toString(), '%PDF-');
  const afterDoc = await ContentModel.findOne({ type: 'pages/privacy' }).lean();
  assert.deepEqual(afterDoc.data, before.data);
  assert.deepEqual(afterDoc.draftData, before.draftData);
});

test('legal saves and publishes use revision conflict protection and are audited', async () => {
  const { AuditLogModel } = await import('../audit/auditLog.model.js');
  const token = await tokenFor(adminRole, 'conflict-audit');
  const loaded = (await api(token, 'GET', '/admin/content?type=pages%2Fprivacy')).body.data;
  const first = await api(token, 'PUT', '/admin/content', { type: 'pages/privacy', data: { ...loaded.data, TITLE: 'Privacy Policy (edited)' }, baseRevision: loaded.revision });
  assert.equal(first.res.status, 200);
  const stale = await api(token, 'PUT', '/admin/content', { type: 'pages/privacy', data: { ...loaded.data, TITLE: 'Stale edit' }, baseRevision: loaded.revision });
  assert.equal(stale.res.status, 409);
  assert.equal(stale.body.code, 'CONTENT_CONFLICT');
  const stalePublish = await api(token, 'POST', '/admin/content/publish', { type: 'pages/privacy', baseRevision: loaded.revision });
  assert.equal(stalePublish.res.status, 409, 'publishing from an outdated screen is refused');
  const published = await api(token, 'POST', '/admin/content/publish', { type: 'pages/privacy', baseRevision: first.body.data.revision });
  assert.equal(published.res.status, 200);
  assert.equal((await api(null, 'GET', '/public/pages/privacy')).body.data.TITLE, 'Privacy Policy (edited)');
  for (const action of ['content.draft_saved', 'content.published']) {
    assert.ok(await AuditLogModel.exists({ action, targetId: 'pages/privacy' }), `${action} audited`);
  }
});
