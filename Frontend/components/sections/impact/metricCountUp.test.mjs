// Regression tests: Impact page metric cards must show the exact CMS text
// (Indian or international commas, "+", decimals, units), whatever the
// visitor's browser locale. The count-up frames keep the CMS format too.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countUpFrame, groupDigits, parseCountUp } from './metricCountUp.mjs';
import { parseMetricNumber, resolveImpactOverview } from '../../../lib/impactOverview.mjs';

const frames = (value) => {
  const parsed = parseCountUp(value);
  return [0, 0.1, 0.25, 0.5, 0.75, 0.9, 0.999].map((p) => countUpFrame(parsed, p));
};

test('final frame is exactly the CMS text for every format', () => {
  for (const value of ['26,40,566', '2,640,566', '133+', '552,640', '5,52,640', '22.3M+', '137,678+', '1.2 lakh', '~ 77', '₹ 12,34,567', '2640566', 14]) {
    const parsed = parseCountUp(value);
    assert.ok(parsed, `animatable: ${value}`);
    assert.equal(countUpFrame(parsed, 1), String(value));
    assert.equal(countUpFrame(parsed, 1.5), String(value));
  }
});

test('Indian grouping is kept in every intermediate frame', () => {
  const parsed = parseCountUp('26,40,566');
  assert.equal(parsed.grouping, 'indian');
  assert.equal(parsed.target, 2640566);
  assert.equal(countUpFrame(parsed, 0.5), '23,10,495');
  for (const f of frames('26,40,566')) assert.match(f, /^(\d{1,3}|\d{1,2}(,\d{2})*,\d{3})$/, f);
});

test('international grouping is kept in every intermediate frame', () => {
  const parsed = parseCountUp('2,640,566');
  assert.equal(parsed.grouping, 'international');
  assert.equal(countUpFrame(parsed, 0.5), '2,310,495');
  for (const f of frames('2,640,566')) assert.match(f, /^\d{1,3}(,\d{3})*$/, f);
});

test('ungrouped, plus, decimals and units keep their form', () => {
  for (const f of frames('2640566')) assert.match(f, /^\d+$/, f);
  for (const f of frames('133+')) assert.match(f, /^\d+\+$/, f);
  for (const f of frames('22.3M+')) assert.match(f, /^\d+\.\dM\+$/, f);
  assert.equal(countUpFrame(parseCountUp('22.3M+'), 0), '0.0M+');
  for (const f of frames('1.2 lakh')) assert.match(f, /^\d+\.\d lakh$/, f);
  assert.equal(countUpFrame(parseCountUp('₹ 12,34,567'), 0.5), '₹ 10,80,246');
});

test('frames do not depend on the runtime locale', () => {
  const original = Number.prototype.toLocaleString;
  // Simulate an en-IN browser: any locale-based formatting would show up.
  Number.prototype.toLocaleString = function () { return original.call(this, 'en-IN'); };
  try {
    assert.deepEqual(frames('2,640,566').at(-1), countUpFrame(parseCountUp('2,640,566'), 0.999));
    assert.equal(countUpFrame(parseCountUp('2,640,566'), 0.5), '2,310,495');
    assert.equal(countUpFrame(parseCountUp('2,640,566'), 1), '2,640,566');
  } finally {
    Number.prototype.toLocaleString = original;
  }
});

test('values that are not animatable are left as written', () => {
  assert.equal(parseCountUp('N/A'), null);
  assert.equal(parseCountUp(''), null);
  assert.equal(parseCountUp(null), null);
  assert.equal(parseCountUp('1,23,4567'), null);
});

test('groupDigits', () => {
  assert.equal(groupDigits('2640566', 'indian'), '26,40,566');
  assert.equal(groupDigits('2640566', 'international'), '2,640,566');
  assert.equal(groupDigits('566', 'indian'), '566');
  assert.equal(groupDigits('1000', 'indian'), '1,000');
  assert.equal(groupDigits('2640566', 'none'), '2640566');
});

// The Impact Overview shows the CMS text as-is and parses it separately for
// bars and the progress percentage. All eight metrics, both comma styles.
test('Impact Overview: all eight metrics keep CMS text and parse both comma styles', () => {
  const build = (touch, learning, transformed) => ({
    INPUT: [
      { value: '133+', label: 'Dedicated Teachers & Scholars', active: true },
      { value: '77', label: 'Seva Workforce', active: true },
      { value: '208', label: 'Volunteers / Freelancers', active: true },
      { value: learning, label: 'e-Learning Man-Hours', active: true },
      { value: '14', label: 'Sanskrit Camps', active: true },
      { value: '26', label: 'Workshops', active: true },
    ],
    IMPACT: [
      { value: transformed, label: 'Transformed Individuals', active: true },
      { value: touch, label: 'Touch-Prints', active: true },
    ],
  });
  for (const [touch, learning, transformed] of [['26,40,566', '5,52,640', '1,37,678+'], ['2,640,566', '552,640', '137,678+'], ['22.3M+', '552640', '1.4 lakh']]) {
    const r = resolveImpactOverview(build(touch, learning, transformed));
    const shown = [...r.bars, ...r.stats].filter((s) => s.ok).map((s) => s.display);
    assert.deepEqual(shown.sort(), ['133+', '77', '208', '26', '14', learning, touch].sort());
    assert.equal(r.progress.ok, true);
    assert.equal(r.progress.display, transformed);
    assert.equal(r.progress.percent, Math.round((parseMetricNumber(transformed) / 1e6) * 100));
  }
  assert.equal(parseMetricNumber('26,40,566'), 2640566);
  assert.equal(parseMetricNumber('2,640,566'), 2640566);
});
