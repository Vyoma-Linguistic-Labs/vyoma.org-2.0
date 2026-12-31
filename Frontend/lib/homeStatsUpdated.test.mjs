import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DEFAULT_STATS_UPDATED_ON,
  formatStatsUpdatedLabel,
  currentMonthYearLabel,
  currentFullDateLabel,
} from './homeStatsUpdated.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

test('formatStatsUpdatedLabel prefixes "Updated on" cleanly without double-prefixing', () => {
  assert.equal(formatStatsUpdatedLabel(undefined), `Updated on ${DEFAULT_STATS_UPDATED_ON}`);
  assert.equal(formatStatsUpdatedLabel('January 2027'), 'Updated on January 2027');
  assert.equal(formatStatsUpdatedLabel('31 Dec 2026'), 'Updated on 31 Dec 2026');
  assert.equal(formatStatsUpdatedLabel('Updated on Feb 2027'), 'Updated on Feb 2027');
  assert.equal(formatStatsUpdatedLabel('updated Jan 2027'), 'updated Jan 2027');
  assert.equal(formatStatsUpdatedLabel('   '), null);
  assert.equal(formatStatsUpdatedLabel(''), null);
  assert.equal(formatStatsUpdatedLabel(null), null);
});

test('currentMonthYearLabel and currentFullDateLabel format valid non-empty labels', () => {
  const sample = new Date('2026-12-31T05:00:00Z');
  assert.match(currentMonthYearLabel(sample), /2026/);
  assert.match(currentFullDateLabel(sample), /2026/);
});

test('Homepage and StatsForm wire STATS_UPDATED_ON cleanly', () => {
  const homePage = fs.readFileSync(path.join(root, 'app/(public)/page.js'), 'utf8');
  assert.match(homePage, /formatStatsUpdatedLabel\(STATS_UPDATED_ON\)/);
  assert.match(homePage, /statsUpdatedLabel/);

  const statsForm = fs.readFileSync(path.join(root, 'components/admin/cms/home/StatsForm.jsx'), 'utf8');
  assert.match(statsForm, /onSectionChange\?\.\('STATS_UPDATED_ON'/);
  assert.match(statsForm, /Set Current Month/);
});
