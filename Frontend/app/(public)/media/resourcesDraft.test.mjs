import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { NAV, HIDDEN_MEDIA_PATHS, isHiddenMediaPath } from '../../../lib/navConfig.js';
import { SEARCH_REGISTRY } from '../../../lib/searchRegistry.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FRONTEND_DIR = path.resolve(__dirname, '../../..');
const read = (relative) => fs.readFileSync(path.join(FRONTEND_DIR, relative), 'utf8');

test('Resources (/media/resources) is removed from all navigation menus and tracked as draft-hidden', () => {
  const allLinks = NAV.flatMap((item) => [item, ...(item.children || [])]);
  assert.equal(allLinks.some((item) => item.href === '/media/resources' || item.label === 'Resources'), false);
  assert.deepEqual(HIDDEN_MEDIA_PATHS, ['/media/resources']);
  assert.equal(isHiddenMediaPath('/media/resources'), true);
});

test('/media/resources page is draft-gated with draftMode() + notFound() and noindex robots metadata', () => {
  const source = read('app/(public)/media/resources/page.js');
  assert.match(source, /import \{ draftMode \} from 'next\/headers';/);
  assert.match(source, /import \{ notFound \} from 'next\/navigation';/);
  assert.match(source, /if \(!isDraftPreview\)\s*\{\s*notFound\(\);/);
  assert.match(source, /robots:\s*\{\s*index:\s*false,\s*follow:\s*false\s*\}/);
});

test('/media overview filters out hidden draft pages like Resources without deleting CMS data', () => {
  const source = read('app/(public)/media/page.js');
  assert.match(source, /import \{ isHiddenMediaPath \} from '@\/lib\/navConfig';/);
  assert.match(source, /!isHiddenMediaPath\(s\.href\)/);
});

test('What Sanskrit? bottom CTA and Home/sitemap/search no longer link to the draft /media/resources page', () => {
  const whatSanskrit = read('app/(public)/media/what-sanskrit/page.js');
  assert.doesNotMatch(whatSanskrit, /\/media\/resources/);
  assert.match(whatSanskrit, /href="\/media\/where-iks"/);
  const homePage = read('app/(public)/page.js');
  assert.match(homePage, /isHiddenMediaPath\(item\?\.link\?\.href\)/);
  assert.equal(SEARCH_REGISTRY.some((e) => e.path === '/media/resources'), false);
  assert.doesNotMatch(read('app/sitemap.js'), /\/media\/resources/);
});
