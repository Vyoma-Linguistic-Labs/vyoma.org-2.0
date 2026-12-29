import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateLegalContent, legalBodyText, tokenizeLegalHtml, decodeHtmlEntities, MIN_LEGAL_TEXT_LENGTH } from './legalContent.js';
import { legalHtmlToBlocks, renderLegalPdf } from './legalPdf.js';
import { sanitizeLegalBody } from './sanitizeLegalBody.js';
import * as privacy from '../../../scripts/seedData/privacy.js';
import * as terms from '../../../scripts/seedData/terms.js';

const squash = (s) => s.replace(/[\s\u00a0]+/g, '');

test('the real Privacy Policy and Terms & Conditions pass legal validation unchanged', () => {
  for (const doc of [privacy, terms]) {
    assert.equal(validateLegalContent({ TITLE: doc.TITLE, EFFECTIVE_DATE: doc.EFFECTIVE_DATE, BODY: doc.BODY, SEO: doc.SEO }), null);
    assert.equal(sanitizeLegalBody(doc.BODY), doc.BODY, 'sanitizer round-trips the real documents unchanged');
  }
});

test('blank, whitespace-only and near-empty legal bodies are rejected', () => {
  for (const BODY of ['', '<p></p>', '<p> </p><p>&nbsp;</p>', '<script>' + 'x'.repeat(500) + '</script>', `<p>${'a'.repeat(MIN_LEGAL_TEXT_LENGTH - 1)}</p>`]) {
    assert.match(validateLegalContent({ TITLE: 'Privacy Policy', BODY }), /empty or too short/, `rejects ${BODY.slice(0, 30)}`);
  }
  assert.equal(validateLegalContent({ TITLE: 'Privacy Policy', BODY: `<p>${'a'.repeat(MIN_LEGAL_TEXT_LENGTH)}</p>` }), null);
});

test('title, effective date and payload shape are validated', () => {
  const BODY = `<p>${'a'.repeat(300)}</p>`;
  assert.equal(validateLegalContent(null), 'Legal page content is malformed.');
  assert.equal(validateLegalContent([]), 'Legal page content is malformed.');
  assert.equal(validateLegalContent({ BODY }), 'Title is required.');
  assert.equal(validateLegalContent({ TITLE: '   ', BODY }), 'Title is required.');
  assert.match(validateLegalContent({ TITLE: 'x'.repeat(201), BODY }), /at most 200/);
  assert.match(validateLegalContent({ TITLE: 'T', BODY, EFFECTIVE_DATE: 5 }), /must be text/);
  assert.match(validateLegalContent({ TITLE: 'T', BODY, EFFECTIVE_DATE: 'x'.repeat(61) }), /at most 60/);
  assert.equal(validateLegalContent({ TITLE: 'T', BODY, EFFECTIVE_DATE: null }), null);
  assert.equal(validateLegalContent({ TITLE: 'T' }), 'Body is required.');
});

test('legalBodyText decodes entities and collapses whitespace', () => {
  assert.equal(legalBodyText('<p>A &amp; B&nbsp;&lt;c&gt; &#8220;q&#x201D;</p>\n<p> x </p>'), 'A & B <c> \u201Cq\u201D x');
  assert.equal(decodeHtmlEntities('&unknown; &#0;'), '&unknown; ');
});

test('tokenizer reads sanitized legal HTML including ol start and link attributes', () => {
  const tokens = tokenizeLegalHtml('<ol start="3"><li><a href="https://vyoma.org/" target="_blank" rel="noopener noreferrer">x &amp; y</a></li></ol><br />');
  assert.deepEqual(tokens[0], { kind: 'open', tag: 'ol', attrs: { start: '3' }, selfClosing: false });
  assert.equal(tokens[2].attrs.href, 'https://vyoma.org/');
  assert.deepEqual(tokens[3], { kind: 'text', text: 'x & y' });
  assert.equal(tokens.at(-1).tag, 'br');
});

test('PDF blocks keep every word of both real documents, list numbering and formatting', () => {
  for (const doc of [privacy, terms]) {
    const blocks = legalHtmlToBlocks(doc.BODY);
    const text = blocks.map((b) => b.runs.map((r) => r.text).join('')).join(' ');
    assert.equal(squash(text), squash(legalBodyText(doc.BODY)));
  }
  const blocks = legalHtmlToBlocks('<ol start="4"><li><p><strong>Bold</strong> <u>under</u> <a href="javascript:alert(1)">bad</a></p></li></ol><ul><li>dot</li></ul><h2>Head</h2><p> </p>');
  assert.equal(blocks[0].marker, '4.');
  assert.equal(blocks[0].runs[0].bold, true);
  assert.equal(blocks[0].runs.find((r) => r.text === 'under').underline, true);
  assert.equal(blocks[0].runs.find((r) => r.text === 'bad').link, null, 'unsafe link scheme never becomes a PDF link');
  assert.equal(blocks[1].marker, '\u2022');
  assert.equal(blocks[2].kind, 'h2');
  assert.equal(blocks.length, 3, 'blank paragraphs are skipped');
});

test('renderLegalPdf produces a PDF for both real documents', async () => {
  for (const doc of [privacy, terms]) {
    const pdf = await renderLegalPdf({ title: doc.TITLE, effectiveDate: '01 Jan 2023', body: doc.BODY });
    assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
    assert.ok(pdf.length > 5000);
  }
});
