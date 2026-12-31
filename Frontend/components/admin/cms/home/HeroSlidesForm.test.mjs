import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '../../../..');

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

test('HeroSlidesForm supports adding slides, ordering/deleting via RepeatableList, ImageField, and Video URLs', () => {
  const form = read('components/admin/cms/home/HeroSlidesForm.jsx');
  assert.match(form, /<RepeatableList/);
  assert.match(form, /addLabel="slide"/);
  assert.match(form, /Slide \$\{i \+ 1\}/);
  assert.match(form, /<ImageField/);
  assert.match(form, /resolveHeroSlideMedia/);
  assert.match(form, /Video \(YouTube \/ Vimeo \/ MP4\)/);
  assert.match(form, /item\.videoUrl/);
});

test('HeroCarousel renders image, embed, and direct video slides cleanly via resolveHeroSlideMedia', () => {
  const carousel = read('components/sections/home/HeroCarousel.jsx');
  assert.match(carousel, /resolveHeroSlideMedia/);
  assert.match(carousel, /media\.kind === 'embed'/);
  assert.match(carousel, /media\.kind === 'video'/);
});
