import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { setupTestEnv, teardownTestEnv, createTestUser } from '../auth/authTestHelpers.js';
import { signAccessToken } from '../auth/auth.service.js';
import { RoleModel } from '../auth/role.model.js';
import { ContentModel } from './content.model.js';
import { env as appEnv } from '../../config/env.js';

// Newsletter PDF download links (NEWSLETTER_LATEST.pdfUrl and archive issue
// pdfUrl) through Save draft, Preview draft, Publish and reload. Preview
// draft only reveals draftData when the shared preview secret is configured
// (Backend PREVIEW_SECRET = Frontend DRAFT_MODE_SECRET).
let env;
let token;
const SECRET = 'test-newsletter-preview-secret';
const FLIPBOOK = 'https://digitalsanskrit.b-cdn.net/Flipbooks/Main/Updated_Newsletter_11_09_2026/index.html';
const PDF = 'https://d212p1v4mp4t9l.cloudfront.net/media/june-2026.pdf';
const ARCHIVE_PDF = 'https://vyoma.org/wp-content/uploads/2026/02/Dec-2025-3.pdf';
const LATEST = { label: 'Jun 2026 · Vol. 9, Issue 1', title: 'Newsletter - June 2026', summary: '', url: FLIPBOOK };
const ARCHIVE = [
  { year: '2026', issues: [{ label: LATEST.label, title: LATEST.title, url: FLIPBOOK }] },
  { year: '2025', issues: [{ label: 'Dec 2025 · Vol. 8, Issue 2', title: 'Newsletter - Dec 2025', url: 'https://vyomalabs-lms.b-cdn.net/Newsletter_2025/Newsletter_Dec2025/index.html' }] },
];

before(async () => {
  env = await setupTestEnv();
  const adminRole = await RoleModel.findOne({ key: 'admin' });
  const user = await createTestUser({ email: 'newsletter-pdf-preview@example.test', roleKey: 'admin' });
  token = signAccessToken(user, adminRole);
  for (const type of ['pages/media', 'media']) {
    await ContentModel.deleteMany({ type });
    await ContentModel.create({ type, data: { NEWSLETTER_LATEST: LATEST, NEWSLETTER_ARCHIVE: ARCHIVE }, draftData: null, status: 'published' });
  }
});

after(async () => {
  await teardownTestEnv(env);
});

async function api(method, path, body, auth = true) {
  const res = await fetch(`${env.baseUrl}/api/v1${path}`, {
    method,
    headers: { ...(auth ? { authorization: `Bearer ${token}` } : {}), ...(body ? { 'content-type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, body: await res.json().catch(() => null) };
}

const withPdfs = (data) => ({
  ...data,
  NEWSLETTER_LATEST: { ...data.NEWSLETTER_LATEST, pdfUrl: PDF },
  NEWSLETTER_ARCHIVE: data.NEWSLETTER_ARCHIVE.map((g) => ({ ...g, issues: g.issues.map((i) => (i.label.startsWith('Dec 2025') ? { ...i, pdfUrl: ARCHIVE_PDF } : i)) })),
});
const decIssue = (data) => data.NEWSLETTER_ARCHIVE.flatMap((g) => g.issues).find((i) => i.label.startsWith('Dec 2025'));

test('newsletter PDF links: Save draft, Preview draft, Publish and reload (both media copies)', async () => {
  const previous = appEnv.previewSecret;
  appEnv.previewSecret = SECRET;
  try {
    // Save draft (the admin editor saves the primary and mirrors to the secondary copy)
    for (const type of ['pages/media', 'media']) {
      const loaded = (await api('GET', `/admin/content?type=${encodeURIComponent(type)}`)).body.data;
      const saved = await api('PUT', '/admin/content', { type, data: withPdfs(loaded.data), baseRevision: loaded.revision });
      assert.equal(saved.status, 200, `${type} draft save`);
    }
    for (const type of ['pages/media', 'media']) {
      // Reload in admin: the draft keeps both links
      const draft = (await api('GET', `/admin/content?type=${encodeURIComponent(type)}`)).body.data.draftData;
      assert.equal(draft.NEWSLETTER_LATEST.pdfUrl, PDF, `${type} draft keeps the Latest pdfUrl`);
      assert.equal(draft.NEWSLETTER_LATEST.url, FLIPBOOK, `${type} draft keeps the flipbook url`);
      assert.equal(decIssue(draft).pdfUrl, ARCHIVE_PDF);
      // Public visitors still see the published content
      const live = (await api('GET', `/public/${type}`, null, false)).body.data;
      assert.equal(live.NEWSLETTER_LATEST.pdfUrl, undefined, `${type}: draft not public before Publish`);
      // Preview draft (the frontend adds the shared secret in Draft Mode) shows the draft
      const preview = (await api('GET', `/public/${type}?previewSecret=${SECRET}`, null, false)).body.data;
      assert.equal(preview.NEWSLETTER_LATEST.pdfUrl, PDF, `${type}: Preview draft returns the Latest pdfUrl`);
      assert.equal(preview.NEWSLETTER_LATEST.url, FLIPBOOK, `${type}: Preview draft keeps the flipbook`);
      assert.equal(decIssue(preview).pdfUrl, ARCHIVE_PDF, `${type}: Preview draft returns the archive pdfUrl`);
      // A wrong secret never reveals the draft
      const wrong = (await api('GET', `/public/${type}?previewSecret=wrong`, null, false)).body.data;
      assert.equal(wrong.NEWSLETTER_LATEST.pdfUrl, undefined);
    }
    // Publish both copies
    for (const type of ['pages/media', 'media']) {
      const doc = (await api('GET', `/admin/content?type=${encodeURIComponent(type)}`)).body.data;
      assert.equal((await api('POST', '/admin/content/publish', { type, baseRevision: doc.revision })).status, 200, `${type} publish`);
    }
    // Reload after Publish: public and admin both keep the links
    for (const type of ['pages/media', 'media']) {
      const live = (await api('GET', `/public/${type}`, null, false)).body.data;
      assert.equal(live.NEWSLETTER_LATEST.pdfUrl, PDF, `${type}: published Latest pdfUrl`);
      assert.equal(live.NEWSLETTER_LATEST.url, FLIPBOOK, `${type}: published flipbook kept`);
      assert.equal(decIssue(live).pdfUrl, ARCHIVE_PDF, `${type}: published archive pdfUrl`);
      const admin = (await api('GET', `/admin/content?type=${encodeURIComponent(type)}`)).body.data;
      assert.equal(admin.data.NEWSLETTER_LATEST.pdfUrl, PDF, `${type}: admin reload after Publish`);
    }
  } finally {
    appEnv.previewSecret = previous;
  }
});

test('without a configured preview secret, Preview draft cannot reveal drafts (published content is served)', async () => {
  const previous = appEnv.previewSecret;
  appEnv.previewSecret = null;
  try {
    const loaded = (await api('GET', '/admin/content?type=pages%2Fmedia')).body.data;
    const next = { ...loaded.data, NEWSLETTER_LATEST: { ...loaded.data.NEWSLETTER_LATEST, pdfUrl: 'https://d212p1v4mp4t9l.cloudfront.net/media/draft-only.pdf' } };
    assert.equal((await api('PUT', '/admin/content', { type: 'pages/media', data: next, baseRevision: loaded.revision })).status, 200);
    const res = (await api('GET', '/public/pages/media?previewSecret=anything', null, false)).body.data;
    assert.equal(res.NEWSLETTER_LATEST.pdfUrl, PDF, 'the published value is shown, not the draft');
  } finally {
    appEnv.previewSecret = previous;
  }
});
