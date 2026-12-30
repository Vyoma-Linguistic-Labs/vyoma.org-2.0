import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getSchema } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import { blankParagraphRanges, LEGAL_BLANK_PARAGRAPH_CLASS } from './legalBlankParagraphs.js';

const schema = getSchema([StarterKit]);
const p = (text) => ({ type: 'paragraph', content: text ? [{ type: 'text', text }] : undefined });
const doc = (...nodes) => schema.nodeFromJSON({ type: 'doc', content: nodes });

// The source starts like the real Privacy Policy: <p></p><p></p><p> </p><p>Effective date…</p>
const legal = doc(p(), p(), p(' '), p('Effective date: 01/01/2023'), p(), { type: 'bulletList', content: [{ type: 'listItem', content: [p('Item')] }] }, p(' '), p('Last'));

test('every top-level blank paragraph is found (leading and between sections), content never', () => {
  const ranges = blankParagraphRanges(legal);
  assert.equal(ranges.length, 5);
  for (const [from, to] of ranges) {
    const node = legal.nodeAt(from);
    assert.equal(node.type.name, 'paragraph');
    assert.equal(node.textContent.trim(), '');
    assert.equal(from + node.nodeSize, to);
  }
  const texts = [];
  legal.forEach((node, offset) => {
    if (!ranges.some(([from]) => from === offset)) texts.push(node.textContent);
  });
  assert.deepEqual(texts, ['Effective date: 01/01/2023', 'Item', 'Last'], 'all text and the list stay visible');
});

test('the blank paragraph holding the cursor stays visible so typing is never hidden', () => {
  const [first] = blankParagraphRanges(legal);
  const inside = first[0] + 1;
  const ranges = blankParagraphRanges(legal, inside);
  assert.equal(ranges.length, 4);
  assert.ok(!ranges.some(([from, to]) => inside > from && inside < to));
});

test('a document without blank paragraphs gets no decorations', () => {
  assert.deepEqual(blankParagraphRanges(doc(p('One'), p('Two'))), []);
  assert.equal(LEGAL_BLANK_PARAGRAPH_CLASS, 'legal-blank-paragraph');
});
