import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  SPONSOR_BOX_MAX_WIDTH,
  SPONSOR_BOX_MAX_HEIGHT,
  computeAutoSponsorBox,
  resolveSponsorDisplayFrame,
} from './sponsorLogoSizing.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

test('computeAutoSponsorBox scales wide, square, and tall logos proportionally inside 200x76', () => {
  assert.deepEqual(computeAutoSponsorBox(800, 200), { width: 200, height: 50 });
  assert.deepEqual(computeAutoSponsorBox(500, 500), { width: 76, height: 76 });
  assert.deepEqual(computeAutoSponsorBox(300, 600), { width: 64, height: 76 });
  assert.deepEqual(computeAutoSponsorBox(0, 0), { width: SPONSOR_BOX_MAX_WIDTH, height: SPONSOR_BOX_MAX_HEIGHT });
});

test('resolveSponsorDisplayFrame caps oversized legacy dimensions safely and supplies defaults', () => {
  assert.deepEqual(resolveSponsorDisplayFrame({ width: 220, height: 100, bg: '#0b3a4a' }), {
    maxWidth: 200,
    maxHeight: 76,
    bg: '#0b3a4a',
  });
  assert.deepEqual(resolveSponsorDisplayFrame({}), {
    maxWidth: 200,
    maxHeight: 76,
    bg: '#fff',
  });
});

test('SponsorsForm and homepage SponsorLogo wire automatic sizing and draft toggle', () => {
  const form = fs.readFileSync(path.join(root, 'components/admin/cms/home/SponsorsForm.jsx'), 'utf8');
  assert.match(form, /computeAutoSponsorBox/);
  assert.match(form, /resolveSponsorDisplayFrame/);
  assert.match(form, /Draft \(Hidden\)/);
  assert.match(form, /Live \(On Site\)/);

  const homePage = fs.readFileSync(path.join(root, 'app/(public)/page.js'), 'utf8');
  assert.match(homePage, /resolveSponsorDisplayFrame\(s\)/);
});
