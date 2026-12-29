// Source-assertion coverage for the generic content editor's publish path
// (same JSX-page limitation as home/page.testimonialsValidation.test.mjs).
// Publish promotes only the draft stored on the server, so the editor must
// save exactly what is on screen first; otherwise unsaved edits were dropped
// and an older or another administrator's draft was published instead.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const source = fs.readFileSync(path.join(__dirname, 'page.js'), 'utf8');
const publishBody = source.slice(source.indexOf('const handlePublish'), source.indexOf('const handleUnpublish'));

test('publish saves the on-screen draft before calling the publish endpoint', () => {
  const save = publishBody.indexOf('await saveOnScreenDraft()');
  const publish = publishBody.indexOf("'/admin/content/publish'");
  assert.ok(save > -1, 'publish must save the on-screen draft');
  assert.ok(publish > save, 'the save must happen before the publish call');
});

test('publish sends the revision token returned by that save', () => {
  assert.match(publishBody, /const saved = await saveOnScreenDraft\(\);/);
  assert.match(publishBody, /withRevision\(\{ type \}, saved\?\.revision\)/);
});

test('draft saves carry the revision token so concurrent edits are refused, not overwritten', () => {
  assert.match(source, /const saveOnScreenDraft = \(\) => apiFetch\('\/admin\/content', \{ method: 'PUT', body: withRevision\(\{ type, data: draftValue \}\) \}\);/);
});

test('publish, unpublish and restore refresh the public pages', () => {
  const count = source.split('await refreshPublicPages();').length - 1;
  assert.equal(count, 3);
  assert.match(source, /const \{ apiFetch, syncFrontendCache \} = useAdminAuth\(\);/);
});
