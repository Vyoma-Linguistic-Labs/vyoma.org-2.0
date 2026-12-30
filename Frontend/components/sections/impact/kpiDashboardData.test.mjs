// Regression tests for the Impact dashboard's CMS data mapping -- every
// figure comes from INPUT/IMPACT, labels and target from IMPACT_OVERVIEW.
// The resolution rules themselves are covered in lib/impactOverview.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getDashboardMetrics } from './kpiDashboardData.mjs';

const INPUT = [
  { value: '133+', label: 'Dedicated Teachers & Scholars', active: true },
  { value: '78', label: 'Seva Workforce', active: true },
  { value: '195', label: 'Volunteers / Freelancers', active: true },
  { value: '50,768', label: 'Volunteering Hours', active: true },
  { value: '524,560', label: 'e-Learning Man-Hours', active: true },
  { value: '25', label: 'Release Functions', active: true },
  { value: '14', label: 'Sanskrit Camps', active: true },
  { value: '102', label: 'Talks & Lectures', active: true },
  { value: '26', label: 'Workshops', active: true },
];

const IMPACT = [
  { value: '132,291', label: 'Transformed Individuals', active: true },
  { value: '22', label: 'Direct Benefited Organizations', active: true },
  { value: '20,280,585', label: 'Touch-Prints', active: true },
];

test('maps the 5 bars, gauge and both stats with the original labels and formatting', () => {
  const m = getDashboardMetrics(INPUT, IMPACT);
  assert.equal(m.heading, 'The people & work behind Vyoma');
  assert.deepEqual(m.bars.map((b) => [b.label, b.display, b.number]), [
    ['Teachers', '133+', 133],
    ['Seva', '78', 78],
    ['Volunteers', '195', 195],
    ['Workshops', '26', 26],
    ['Camps', '14', 14],
  ]);
  assert.equal(m.progress.display, '132,291');
  assert.equal(m.progress.caption, '13% toward our goal of 1 million by 2032');
  assert.deepEqual(m.stats.map((s) => [s.label, s.display]), [['E-Learning Man-Hours', '524,560'], ['Touch-Prints reached', '20,280,585']]);
});

test('Teachers "133+" and the lower-case "e-Learning Man-Hours" label no longer show 0', () => {
  const m = getDashboardMetrics(INPUT, IMPACT);
  assert.equal(m.bars[0].number, 133);
  assert.equal(m.stats[0].ok, true);
  assert.notEqual(m.stats[0].display, '0');
});

test('a metric that cannot be found is left out (ok: false), never shown as 0', () => {
  const m = getDashboardMetrics(INPUT.filter((i) => i.label !== 'Sanskrit Camps'), IMPACT);
  assert.equal(m.bars.find((b) => b.slot === 'camps').ok, false);
  assert.equal(m.bars.filter((b) => b.ok).length, 4);
});

test('tolerates missing input/impact arrays entirely (e.g. a CMS fetch failure upstream)', () => {
  const m = getDashboardMetrics(undefined, undefined);
  assert.equal(m.bars.every((b) => !b.ok), true);
  assert.equal(m.progress.ok, false);
  assert.equal(m.stats.every((s) => !s.ok), true);
  assert.equal(m.heading, 'The people & work behind Vyoma');
});

test('uses the saved overview: heading, labels, target and caption', () => {
  const m = getDashboardMetrics(INPUT, IMPACT, {
    heading: 'Our people & work',
    bars: [{ slot: 'seva', label: 'Seva team' }],
    progress: { targetCount: 2000000, targetYear: 2035, caption: '{percent}% of {target} by {year}' },
    stats: [{ slot: 'touchPrints', label: 'Touch-prints' }],
  });
  assert.equal(m.heading, 'Our people & work');
  assert.equal(m.bars[1].label, 'Seva team');
  assert.equal(m.progress.caption, '7% of 2 million by 2035');
  assert.equal(m.stats[1].label, 'Touch-prints');
});
