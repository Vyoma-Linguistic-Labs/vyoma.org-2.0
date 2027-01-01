// Media write protection: the legacy generic editor hides the read-only
// 'media' twin and shows a notice (not a form) on a direct visit, while
// 'pages/media' (hub cards, no other editor) stays editable there.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { legacyEditorTypes, isReadOnlyLegacyType, MEDIA_DEDICATED_EDITORS, STRUCTURED_EDITOR_TYPES } from './legacyContentTypes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const listSource = fs.readFileSync(path.join(__dirname, '../app/admin/content/page.js'), 'utf8');
const editorSource = fs.readFileSync(path.join(__dirname, '../app/admin/content/[...type]/page.js'), 'utf8');

test('the legacy list hides media and every type with a structured editor, and keeps pages/media', () => {
  const all = ['media', 'pages/media', 'pages/home', 'pages/terms', 'pages/blog-index', 'site/footer'];
  assert.deepEqual(legacyEditorTypes(all), ['pages/media', 'pages/blog-index', 'site/footer']);
  for (const t of STRUCTURED_EDITOR_TYPES) assert.deepEqual(legacyEditorTypes([t]), [], t);
  assert.deepEqual(legacyEditorTypes(undefined), []);
});

test('only media is read-only in the generic editor', () => {
  assert.equal(isReadOnlyLegacyType('media'), true);
  assert.equal(isReadOnlyLegacyType('pages/media'), false);
  assert.equal(isReadOnlyLegacyType('pages/home'), false);
});

test('the notice links to every dedicated Media editor route that exists', () => {
  assert.deepEqual(MEDIA_DEDICATED_EDITORS.map((e) => e.label), ['Events', 'Gallery', 'Newsletter', 'Press', 'Testimonials', 'What Sanskrit?', 'Where IKS']);
  for (const { href } of MEDIA_DEDICATED_EDITORS) {
    const dir = path.join(__dirname, '../app', href.replace(/^\//, ''));
    assert.ok(fs.existsSync(path.join(dir, 'page.js')), `${href} exists`);
  }
});

test('the list page filters through legacyEditorTypes', () => {
  assert.match(listSource, /import \{ legacyEditorTypes \} from '@\/lib\/legacyContentTypes';/);
  assert.match(listSource, /types: legacyEditorTypes\(types\)/);
});

test('a direct visit to the media type renders the read-only notice instead of the editor', () => {
  assert.match(editorSource, /if \(isReadOnlyLegacyType\(type\)\) return <ReadOnlyLegacyTypeNotice type=\{type\} \/>;/);
  assert.match(editorSource, /<RequireAdminAuth>\s*<ContentTypeRoute \/>\s*<\/RequireAdminAuth>/);
  const notice = editorSource.slice(editorSource.indexOf('function ReadOnlyLegacyTypeNotice'), editorSource.indexOf('function ContentTypeRoute'));
  assert.ok(notice.length > 0);
  assert.doesNotMatch(notice, /apiFetch|ContentEditor|Save draft|Publish/, 'no editing or API calls in the notice');
});
