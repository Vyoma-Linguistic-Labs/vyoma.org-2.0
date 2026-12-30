// Source-assertion coverage for the dedicated Press editor (this project has
// no React-rendering harness; same convention as the Home/Join Us page
// tests). The validation rules themselves run for real in
// lib/pressCms.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..', '..', '..', '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const page = read('app/admin/content/press/page.js');

test('edits both media twins, like the Events and Newsletter editors', () => {
  assert.match(page, /const TYPE = \['pages\/media', 'media'\];/);
});

test('has exactly the three Press sections the public page reads', () => {
  const keys = [...page.matchAll(/key: '([A-Z_]+)'/g)].map((m) => m[1]);
  assert.deepEqual(keys, ['PRESS_PUBLICATIONS', 'PRESS_CLIPPING_SECTIONS', 'PRESS_RADIO']);
  const service = read('services/mediaService.js');
  for (const key of keys) assert.match(service, new RegExp(`m\\.${key}`), `${key} is read by getPressCoverage`);
  assert.match(page, /publicPath: '\/media\/press'/);
});

test('runs the shared Press validation on Save Draft and Publish through the shell, behind admin auth', () => {
  assert.match(page, /import \{ validatePressContent \} from '@\/lib\/pressCms\.mjs';/);
  assert.match(page, /<ContentEditorShell pageLabel="Press" type=\{TYPE\} sections=\{SECTIONS\} validate=\{validatePressContent\} \/>/);
  assert.match(page, /<RequireAdminAuth>\s*<PressCmsContent \/>\s*<\/RequireAdminAuth>/);
  assert.doesNotMatch(page, /\/admin\/content\/publish/);
});

test('Press is listed under Website Content right after Blog, matching the public Media menu order', () => {
  const shell = read('components/admin/AdminShell.jsx');
  assert.match(shell, /\{ href: '\/admin\/content\/blog', label: 'Blog' \},\s*\{ href: '\/admin\/content\/press', label: 'Press' \},/);
});

test('the forms keep fields they do not edit (object spread) and use the shared Media picker', () => {
  const clippings = read('components/admin/cms/media/PressClippingSectionsForm.jsx');
  assert.match(clippings, /onSectionChange\(\{ \.\.\.section, heading:/);
  assert.match(clippings, /onItemChange\(\{ \.\.\.item, title:/);
  assert.match(clippings, /accept="image"/);
  const radio = read('components/admin/cms/media/PressRadioForm.jsx');
  assert.match(radio, /onItemChange\(\{ \.\.\.item, url \}\)/);
  assert.match(radio, /accept="audio"/);
  const pubs = read('components/admin/cms/media/PressPublicationsForm.jsx');
  assert.match(pubs, /\{ \.\.\.row\.original, name: row\.name \}/);
});

test('Marketing department editing reuses the same three Press forms', () => {
  const registry = read('components/admin/departments/sectionFormRegistry.js');
  for (const [key, form] of [['PRESS_PUBLICATIONS', 'PressPublicationsForm'], ['PRESS_CLIPPING_SECTIONS', 'PressClippingSectionsForm'], ['PRESS_RADIO', 'PressRadioForm']]) {
    assert.match(registry, new RegExp(`import \\{ ${form} \\} from '@/components/admin/cms/media/${form}';`), form);
    assert.match(registry, new RegExp(`${key}: entry\\('Press: [^']+', ${form}\\),`), key);
  }
});
