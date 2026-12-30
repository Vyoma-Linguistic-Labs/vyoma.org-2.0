import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  IKS_BLOCK_CATALOG,
  createDefaultBlock,
  moveArrayItem,
  duplicateBlock,
  parseVideoEmbedUrl,
  splitBlocksByPlacement,
} from './iksPageBlocks.mjs';

test('block catalog defines 8 distinct visual block templates', () => {
  assert.equal(IKS_BLOCK_CATALOG.length, 8);
  for (const entry of IKS_BLOCK_CATALOG) {
    const blk = createDefaultBlock(entry.type, 'below');
    assert.equal(blk.type, entry.type);
    assert.equal(blk.placement, 'below');
    assert.equal(blk.visible, true);
    assert.ok(blk.id.startsWith('blk_'));
  }
});

test('moveArrayItem and duplicateBlock preserve order cleanly without mutating inputs', () => {
  const original = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  const moved = moveArrayItem(original, 0, 1);
  assert.deepEqual(moved.map((x) => x.id), ['b', 'a', 'c']);
  assert.deepEqual(original.map((x) => x.id), ['a', 'b', 'c']);

  const src = createDefaultBlock('cards_grid');
  src.heading = 'Shastra Highlights';
  const copy = duplicateBlock(src);
  assert.notEqual(copy.id, src.id);
  assert.notEqual(copy.items[0].id, src.items[0].id);
  assert.equal(copy.heading, 'Shastra Highlights (Copy)');
});

test('parseVideoEmbedUrl converts YouTube and Vimeo URLs safely and rejects unsafe URLs', () => {
  assert.equal(
    parseVideoEmbedUrl('https://www.youtube.com/watch?v=w7vgmJ-fVw4'),
    'https://www.youtube-nocookie.com/embed/w7vgmJ-fVw4'
  );
  assert.equal(
    parseVideoEmbedUrl('https://youtu.be/UwjsgBRjzhI?t=12'),
    'https://www.youtube-nocookie.com/embed/UwjsgBRjzhI'
  );
  assert.equal(
    parseVideoEmbedUrl('https://vimeo.com/123456789'),
    'https://player.vimeo.com/video/123456789'
  );
  assert.equal(parseVideoEmbedUrl('javascript:alert(1)'), null);
  assert.equal(parseVideoEmbedUrl('not a url'), null);
});

test('splitBlocksByPlacement hides invisible blocks and separates above vs below', () => {
  const blocks = [
    { id: '1', placement: 'above', visible: true },
    { id: '2', placement: 'above', visible: false },
    { id: '3', placement: 'below', visible: true },
  ];
  const { above, below } = splitBlocksByPlacement(blocks);
  assert.deepEqual(above.map((b) => b.id), ['1']);
  assert.deepEqual(below.map((b) => b.id), ['3']);
});
