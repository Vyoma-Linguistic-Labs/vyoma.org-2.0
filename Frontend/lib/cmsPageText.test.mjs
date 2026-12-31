import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  isSafeLink,
  pageTextFieldValue,
  resolveList,
  resolvePageText,
  resolveTextField,
  setPageTextField,
  validatePageText,
} from './cmsPageText.mjs';

const DEFAULTS = { heading: 'Original heading', note: 'Original note' };

test('never saved: built-in text is shown (no change on deploy)', () => {
  assert.deepEqual(resolvePageText(undefined, DEFAULTS), DEFAULTS);
  assert.deepEqual(resolvePageText({}, DEFAULTS), DEFAULTS);
  assert.equal(resolveTextField({ other: 'x' }, 'note', 'Original note'), 'Original note');
});

test('saved empty stays empty (hidden), saved text is trimmed', () => {
  assert.equal(resolveTextField({ note: '' }, 'note', 'Original note'), '');
  assert.equal(resolveTextField({ note: '   ' }, 'note', 'Original note'), '');
  assert.equal(resolveTextField({ note: null }, 'note', 'Original note'), '');
  assert.equal(resolveTextField({ note: '  New  ' }, 'note', 'Original note'), 'New');
});

test('malformed values fall back instead of breaking the page', () => {
  assert.equal(resolveTextField({ note: 5 }, 'note', 'Original note'), 'Original note');
  assert.equal(resolveTextField('oops', 'note', 'Original note'), 'Original note');
  assert.equal(resolveTextField([], 'note', 'Original note'), 'Original note');
});

test('first edit writes every field explicitly and keeps unknown stored fields', () => {
  const next = setPageTextField(undefined, DEFAULTS, 'note', '');
  assert.deepEqual(next, { heading: 'Original heading', note: '' });
  assert.equal(pageTextFieldValue(next, 'note', 'Original note'), '');
  const again = setPageTextField({ ...next, extra: 'kept' }, DEFAULTS, 'heading', 'Renamed');
  assert.deepEqual(again, { heading: 'Renamed', note: '', extra: 'kept' });
});

test('admin value shows the live text when never saved', () => {
  assert.equal(pageTextFieldValue(undefined, 'heading', 'Original heading'), 'Original heading');
  assert.equal(pageTextFieldValue({ heading: null }, 'heading', 'Original heading'), '');
});

test('lists: missing -> default, [] -> none, inactive items dropped', () => {
  const def = [{ t: 'a' }, { t: 'b' }];
  assert.deepEqual(resolveList(undefined, def), def);
  assert.deepEqual(resolveList([], def), []);
  assert.deepEqual(resolveList([{ t: 'x', active: false }, { t: 'y' }], def), [{ t: 'y' }]);
});

test('validation', () => {
  const fields = [{ key: 'heading', label: 'Heading', required: true, maxLength: 10 }, { key: 'note', label: 'Note' }];
  assert.equal(validatePageText(undefined, fields, 'X'), null);
  assert.equal(validatePageText({ note: '' }, fields, 'X'), null);
  assert.match(validatePageText({ heading: '' }, fields, 'X'), /"Heading" is required/);
  assert.match(validatePageText({ heading: 'x'.repeat(11) }, fields, 'X'), /at most 10/);
  assert.match(validatePageText({ note: 3 }, fields, 'X'), /must be text/);
  assert.match(validatePageText('bad', fields, 'X'), /invalid/);
});

test('safe links: internal paths, anchors, https and mailto only', () => {
  for (const ok of ['', '/our-work', '#impact', 'https://sanskritfromhome.org', 'mailto:support@example.org']) assert.ok(isSafeLink(ok), ok);
  for (const bad of ['javascript:alert(1)', 'http://x.org', '//evil.com', 'data:text/html,x', 'ftp://x']) assert.ok(!isSafeLink(bad), bad);
});
