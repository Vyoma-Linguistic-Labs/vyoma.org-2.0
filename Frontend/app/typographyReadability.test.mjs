// Website-wide readability floor (fix/typography-donation-button): the small
// type tiers are raised centrally in globals.css @theme, and public code uses
// the token utilities instead of arbitrary pixel sizes that bypass them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontend = path.join(__dirname, '..');
const css = fs.readFileSync(path.join(__dirname, 'globals.css'), 'utf8');
const theme = css.match(/@theme\s*\{([\s\S]*?)\n\}/)[1];

const token = (name) => {
  const m = theme.match(new RegExp(`^\\s*--${name}:\\s*([^;]+);`, 'm'));
  assert.ok(m, `expected --${name} in @theme`);
  return m[1].trim();
};

test('small type tiers and body are raised in the @theme tokens; large headings unchanged', () => {
  assert.equal(token('text-xs'), '0.875rem');
  assert.equal(token('text-xs--line-height'), 'calc(1.25 / 0.875)');
  assert.equal(token('text-sm'), '1rem');
  assert.equal(token('text-sm--line-height'), 'calc(1.5 / 1)');
  assert.equal(token('text-tiny'), '12px');
  assert.equal(token('text-mini'), '13px');
  assert.equal(token('text-caption'), '15px');
  assert.equal(token('text-eyebrow'), '13px');
  assert.equal(token('text-small'), '15px');
  assert.equal(token('text-nav'), '16px');
  assert.equal(token('text-body-size'), '17px');
  assert.equal(token('text-h3'), '20px');
  assert.equal(token('text-h2'), '34px');
  assert.equal(token('text-h1'), '48px');
});

test('no arbitrary text-[8px|10px|11px|12px|13px] sizes remain in public-facing code', () => {
  const dirs = ['app/(public)', 'components/sections', 'components/layout', 'components/common', 'components/forms'];
  const offenders = [];
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.(jsx?|tsx?)$/.test(e.name) && !/\.test\./.test(e.name)) {
        const src = fs.readFileSync(p, 'utf8');
        const hits = src.match(/text-\[(8|10|11|12|13)px\]/g);
        if (hits) offenders.push(`${path.relative(frontend, p)}: ${hits.join(', ')}`);
      }
    }
  };
  for (const d of dirs) walk(path.join(frontend, d));
  assert.deepEqual(offenders, []);
});

test('body 17px with base/lg/xl raised; Admin keeps its original text sizes', () => {
  const css = fs.readFileSync(new URL('./globals.css', import.meta.url), 'utf8');
  assert.match(css, /--text-base: 1\.0625rem;/);
  assert.match(css, /--text-lg: 1\.1875rem;/);
  assert.match(css, /--text-xl: 1\.3125rem;/);
  const admin = css.slice(css.indexOf('.admin-type-scale {'));
  for (const [k, v] of [['text-xs', '0.75rem'], ['text-sm', '0.875rem'], ['text-base', '1rem'], ['text-lg', '1.125rem'], ['text-xl', '1.25rem']]) assert.match(admin, new RegExp('--' + k + ': ' + v.replace('.', '\\.') + ';'), k);
  assert.match(admin, /font-size: 16px;/);
  assert.match(fs.readFileSync(new URL('./admin/layout.js', import.meta.url), 'utf8'), /className="admin-type-scale contents"/);
});
