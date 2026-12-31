import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '../..');

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

test('ZoomableImageModal exposes Zoom in (+), Zoom out (-), Reset, and Close controls backed by imageZoom helpers', () => {
  const modal = read('components/common/ZoomableImageModal.jsx');
  assert.match(modal, /from '@\/lib\/imageZoom\.mjs'/);
  assert.match(modal, /aria-label="Zoom out"/);
  assert.match(modal, /aria-label="Zoom in"/);
  assert.match(modal, /aria-label="Close image preview"/);
  assert.match(modal, /Reset/);
});

test('Where Sanskrit, What Sanskrit?, Blog articles, Gallery, Awards, and IKS blocks all open ZoomableImageModal', () => {
  for (const rel of [
    'components/common/ExpandableDiagram.jsx',
    'components/sections/media/BlogArticleInteractive.jsx',
    'components/sections/media/GalleryLightbox.jsx',
    'components/sections/credibility/AwardBlocks.jsx',
    'components/sections/media/IksPageBlocks.jsx',
  ]) {
    const src = read(rel);
    assert.match(src, /ZoomableImageModal/, `${rel} must use shared ZoomableImageModal`);
  }

  const blogSlugPage = read('app/(public)/blog/[slug]/page.js');
  assert.match(blogSlugPage, /ZoomableImageTrigger/);
});
