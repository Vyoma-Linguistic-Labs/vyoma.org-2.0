import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeImpactMetricLabel,
  formatImpactMetricItems,
  splitInputAndEvents,
} from './impactMetricsFormat.mjs';

test('normalizeImpactMetricLabel restores exact old matrix wording without dropping custom labels', () => {
  assert.equal(normalizeImpactMetricLabel('Direct Benefited organisation'), 'Direct Benefited organizations');
  assert.equal(normalizeImpactMetricLabel('Direct Benefited Organizations'), 'Direct Benefited organizations');
  assert.equal(normalizeImpactMetricLabel('e-Learning Man-Hours'), 'E-Learning Man-Hours');
  assert.equal(normalizeImpactMetricLabel('Video Recordings (hrs)'), 'Video recordings (hrs)');
  assert.equal(normalizeImpactMetricLabel('Custom New Metric'), 'Custom New Metric');
});

test('splitInputAndEvents separates Events / Talks from Input while preserving exact order', () => {
  const raw = [
    { value: '133', label: 'Dedicated Teachers & Scholars', active: true },
    { value: '77', label: 'Seva Workforce', active: true },
    { value: '208', label: 'Volunteers / Freelancers', active: true },
    { value: '51,292', label: 'Volunteering Hours', active: true },
    { value: '552,640', label: 'e-Learning Man-Hours', active: true },
    { value: '27', label: 'Release Functions', active: true },
    { value: '14', label: 'Sanskrit Camps', active: true },
    { value: '102', label: 'Talks & Lectures', active: true },
    { value: '26', label: 'Workshops', active: true },
  ];

  const { input, events } = splitInputAndEvents(raw);
  assert.deepEqual(
    input.map((m) => m.label),
    [
      'Dedicated Teachers & Scholars',
      'Seva Workforce',
      'Volunteers / Freelancers',
      'Volunteering Hours',
      'E-Learning Man-Hours',
    ]
  );
  assert.deepEqual(
    events.map((m) => m.label),
    ['Release Functions', 'Sanskrit Camps', 'Talks & Lectures', 'Workshops']
  );
});

test('formatImpactMetricItems normalizes Output Achieved and Impact card labels', () => {
  const out = formatImpactMetricItems([
    { value: '16,813', label: 'Video Recordings (hrs)' },
    { value: '22', label: 'Direct Benefited organisation' },
  ]);
  assert.deepEqual(
    out.map((m) => [m.value, m.label]),
    [
      ['16,813', 'Video recordings (hrs)'],
      ['22', 'Direct Benefited organizations'],
    ]
  );
});
