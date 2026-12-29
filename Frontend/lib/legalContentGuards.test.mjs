import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  validateLegalDraft,
  legalShrinkWarning,
  legalBodyText,
  legalDownloadBaseName,
  MIN_LEGAL_TEXT_LENGTH,
} from './legalContentGuards.mjs';
import * as privacy from './mockData/privacy.js';
import * as terms from './mockData/terms.js';

const long = `<p>${'a'.repeat(MIN_LEGAL_TEXT_LENGTH)}</p>`;

test('the existing Privacy Policy and Terms & Conditions pass the editor guard', () => {
  assert.equal(validateLegalDraft({ TITLE: privacy.TITLE, BODY: privacy.BODY }), null);
  assert.equal(validateLegalDraft({ TITLE: terms.TITLE, BODY: terms.BODY }), null);
});

test('blank, near-empty and untitled documents are refused before any request', () => {
  assert.match(validateLegalDraft(null), /not loaded/);
  assert.equal(validateLegalDraft({ BODY: long }), 'Title is required.');
  assert.equal(validateLegalDraft({ TITLE: '  ', BODY: long }), 'Title is required.');
  assert.match(validateLegalDraft({ TITLE: 'x'.repeat(201), BODY: long }), /at most 200/);
  assert.match(validateLegalDraft({ TITLE: 'T', BODY: long, EFFECTIVE_DATE: 'x'.repeat(61) }), /at most 60/);
  for (const BODY of [undefined, '', '<p></p>', '<p>&nbsp;</p><p> </p>', `<p>${'a'.repeat(MIN_LEGAL_TEXT_LENGTH - 1)}</p>`]) {
    assert.match(validateLegalDraft({ TITLE: 'Privacy Policy', BODY }), /empty or too short/);
  }
  assert.equal(validateLegalDraft({ TITLE: 'T', BODY: long }), null);
});

test('publishing much less text than the published policy asks for confirmation', () => {
  const published = { BODY: privacy.BODY };
  assert.equal(legalShrinkWarning({ BODY: privacy.BODY }, published), null);
  assert.equal(legalShrinkWarning({ BODY: long }, null), null, 'no published version: nothing to compare');
  const w = legalShrinkWarning({ BODY: long }, published);
  assert.ok(w && w.ratio < 0.5 && w.published > 10000 && w.current === MIN_LEGAL_TEXT_LENGTH);
});

test('legalBodyText and file names', () => {
  assert.equal(legalBodyText('<p>A &amp; B&nbsp;C</p>\n<p>&#8220;q&#x201D;</p>'), 'A & B C \u201Cq\u201D');
  assert.equal(legalDownloadBaseName('pages/privacy'), 'privacy-policy');
  assert.equal(legalDownloadBaseName('pages/terms'), 'terms-and-conditions');
  assert.equal(legalDownloadBaseName('pages/other'), 'legal-document');
});
