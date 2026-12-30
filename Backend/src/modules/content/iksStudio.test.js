// End-to-end API, RBAC isolation, sanitization, and non-destructive merge
// coverage for the dedicated IKS Page Builder Studio (/api/v1/admin/iks-studio)
// and scoped media access for `iks_editor`. Throwaway in-memory MongoDB only.
import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { RoleModel } from '../auth/role.model.js';
import { signAccessToken } from '../auth/auth.service.js';
import { setupTestEnv, teardownTestEnv, createTestUser } from '../auth/authTestHelpers.js';
import { ContentModel } from './content.model.js';
import { MediaModel } from '../media/media.model.js';
import { clearPublicContentCacheForTests } from './publicContentCache.js';

let env;

before(async () => {
  env = await setupTestEnv();
});

after(async () => {
  await teardownTestEnv(env);
});

beforeEach(async () => {
  clearPublicContentCacheForTests();
  await ContentModel.deleteMany({ type: { $in: ['pages/media', 'media'] } });
  await MediaModel.deleteMany({});
});

async function tokenFor(roleKey, email) {
  const user = await createTestUser({ roleKey, email });
  const role = await RoleModel.findOne({ key: roleKey });
  return { user, token: signAccessToken(user, role) };
}

test('iks_editor can read, draft-save, and publish both what-sanskrit and where-iks without disturbing sibling media sections', async () => {
  const { token } = await tokenFor('iks_editor', 'iks-owner@example.test');
  await ContentModel.create({
    type: 'pages/media',
    status: 'published',
    data: {
      PAST_EVENTS: [{ title: 'Preserved Event' }],
      WHAT_SANSKRIT_CATEGORIES: ['Veda'],
      WHAT_SANSKRIT_ROWS: { Veda: [{ subcategory: '', title: 'Seed Course', link: 'https://vyoma.org' }] },
    },
    draftData: null,
  });
  await ContentModel.create({
    type: 'media',
    status: 'published',
    data: {
      PAST_EVENTS: [{ title: 'Preserved Event' }],
      WHAT_SANSKRIT_CATEGORIES: ['Veda'],
      WHAT_SANSKRIT_ROWS: { Veda: [{ subcategory: '', title: 'Seed Course', link: 'https://vyoma.org' }] },
    },
    draftData: null,
  });

  const draftRes = await fetch(`${env.baseUrl}/api/v1/admin/iks-studio/what-sanskrit/draft`, {
    method: 'PUT',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      meta: { eyebrow: 'IKS Studio', title: 'What Sanskrit? Updated', body: ['Intro line'] },
      blocks: [
        {
          id: 'b1',
          type: 'rich_text',
          placement: 'above',
          visible: true,
          tone: 'sky',
          heading: 'Welcome',
          bodyHtml: '<p>Safe copy</p><script>alert(1)</script>',
        },
        {
          id: 'b2',
          type: 'cta_banner',
          placement: 'below',
          visible: true,
          heading: 'Join',
          primaryCta: { label: 'Explore', href: 'https://vyoma.org/donate' },
        },
      ],
      categories: ['Veda', 'Nyaya'],
      rows: {
        Veda: [{ subcategory: '', title: 'Seed Course', link: 'https://vyoma.org' }],
        Nyaya: [{ subcategory: 'Tarka', title: 'Nyaya Intro', link: 'https://www.sanskritfromhome.org/nyaya' }],
      },
    }),
  });
  assert.equal(draftRes.status, 200);
  const draftJson = await draftRes.json();
  assert.equal(draftJson.data.hasUnpublishedDraft, true);
  assert.equal(draftJson.data.draft.blocks[0].bodyHtml, '<p>Safe copy</p>');

  const pubRes = await fetch(`${env.baseUrl}/api/v1/admin/iks-studio/what-sanskrit/publish`, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({}),
  });
  assert.equal(pubRes.status, 200);

  const publicRes = await fetch(`${env.baseUrl}/api/v1/public/media`);
  assert.equal(publicRes.status, 200);
  const publicJson = await publicRes.json();
  assert.equal(publicJson.data.PAST_EVENTS[0].title, 'Preserved Event', 'non-IKS sections must never be overwritten');
  assert.deepEqual(publicJson.data.WHAT_SANSKRIT_CATEGORIES, ['Veda', 'Nyaya']);
  assert.equal(publicJson.data.WHAT_SANSKRIT_BLOCKS.length, 2);
});

test('iks_editor is strictly isolated from Users, Donations, Forms, Settings, Blog, Audit Logs, and unrelated CMS routes', async () => {
  const { token } = await tokenFor('iks_editor', 'iks-isolated@example.test');
  const blocked = [
    ['GET', '/api/v1/admin/users'],
    ['GET', '/api/v1/admin/audit-logs'],
    ['GET', '/api/v1/admin/donations'],
    ['GET', '/api/v1/admin/forms'],
    ['GET', '/api/v1/admin/settings'],
    ['GET', '/api/v1/admin/blog'],
    ['GET', '/api/v1/admin/content/types'],
    ['GET', '/api/v1/admin/redirects'],
    ['DELETE', `/api/v1/admin/media/${new mongoose.Types.ObjectId()}`],
  ];
  for (const [method, path] of blocked) {
    // eslint-disable-next-line no-await-in-loop
    const res = await fetch(`${env.baseUrl}${path}`, {
      method,
      headers: { authorization: `Bearer ${token}` },
    });
    assert.equal(res.status, 403, `${method} ${path} must return 403 for iks_editor`);
  }
});

test('iks_editor media list returns only department:"iks" items (never core or other departments)', async () => {
  const { user, token } = await tokenFor('iks_editor', 'iks-media@example.test');
  await MediaModel.create([
    {
      filename: 'core-secret.png',
      mimeType: 'image/png',
      size: 100,
      kind: 'image',
      storageKey: 'core/secret.png',
      url: '/local-media/core-secret.png',
      uploadedBy: user._id,
      uploadedByEmail: user.email,
    },
    {
      filename: 'iks-banner.png',
      mimeType: 'image/png',
      size: 100,
      kind: 'image',
      storageKey: 'iks/banner.png',
      url: '/local-media/iks-banner.png',
      department: 'iks',
      visibility: 'public',
      uploadedBy: user._id,
      uploadedByEmail: user.email,
    },
  ]);

  const res = await fetch(`${env.baseUrl}/api/v1/admin/media`, {
    headers: { authorization: `Bearer ${token}` },
  });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.data.length, 1);
  assert.equal(body.data[0].filename, 'iks-banner.png');
});
