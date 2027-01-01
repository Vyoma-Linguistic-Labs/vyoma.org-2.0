import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseEventDate, classifyEvents, todayInIndia } from './eventDates.mjs';

const iso = (n) => new Date(n * 86400000).toISOString().slice(0, 10);
const span = (t) => {
  const r = parseEventDate(t);
  return r && `${iso(r.start)}..${iso(r.end)} ${r.precision}`;
};
// 29 Dec 2026, 11:30 IST
const NOW = new Date('2026-12-29T06:00:00Z');

test('parses every date format used by the migrated events, without inventing dates', () => {
  assert.equal(span('23 May 2024 – 16 Jul 2024'), '2024-05-23..2024-07-16 day');
  assert.equal(span('08-Feb-2024'), '2024-02-08..2024-02-08 day');
  assert.equal(span('01-Oct-2014'), '2014-10-01..2014-10-01 day');
  assert.equal(span('21 Mar 2026 – 29 Mar 2026'), '2026-03-21..2026-03-29 day');
  assert.equal(span('30 Mar 2026'), '2026-03-30..2026-03-30 day');
  assert.equal(span('Feb 2026'), '2026-02-01..2026-02-28 month');
  assert.equal(span('Sept 2025'), '2025-09-01..2025-09-30 month');
  assert.equal(span('2023'), '2023-01-01..2023-12-31 year');
});

test('parses common admin formats and rejects invalid or empty dates', () => {
  assert.equal(span('16–18 Jul 2026'), '2026-07-16..2026-07-18 day');
  assert.equal(span('16-18 Jul 2026'), '2026-07-16..2026-07-18 day');
  assert.equal(span('16 Jul – 18 Jul 2026'), '2026-07-16..2026-07-18 day');
  assert.equal(span('Jul 16, 2026'), '2026-07-16..2026-07-16 day');
  assert.equal(span('16th July 2026'), '2026-07-16..2026-07-16 day');
  assert.equal(span('2026-07-16'), '2026-07-16..2026-07-16 day');
  for (const bad of ['', '   ', 'Navaratri', '31 Feb 2026', '18 Jul 2026 – 16 Jul 2026', null, undefined, 42]) {
    assert.equal(parseEventDate(bad), null, String(bad));
  }
});

test('today is the India calendar day', () => {
  assert.equal(iso(todayInIndia(new Date('2026-12-29T20:00:00Z'))), '2026-12-30', '01:30 IST is already the next day');
  assert.equal(iso(todayInIndia(NOW)), '2026-12-29');
});

test('reported issues: no artificial upcoming events, past events most recent first, undated last', () => {
  const past = [
    { title: 'Rama Seva Yatra', date: '23 May 2024 – 16 Jul 2024' },
    { title: 'Navaha Parayana', date: '21 Mar 2026 – 29 Mar 2026' },
    { title: 'Swami visit', date: 'Feb 2026' },
    { title: 'Website release', date: '' },
    { title: 'Samarpanam', date: '' },
    { title: 'Conference', date: 'Feb 2023' },
  ];
  const r = classifyEvents({ upcoming: [], past }, NOW);
  assert.deepEqual(r.upcoming, []);
  assert.deepEqual(r.past.map((e) => e.title), ['Navaha Parayana', 'Swami visit', 'Rama Seva Yatra', 'Conference', 'Website release', 'Samarpanam']);
});

test('upcoming events are nearest first; ended events move to past; ongoing multi-day events stay upcoming', () => {
  const r = classifyEvents(
    {
      upcoming: [
        { title: 'Later', date: '10 Mar 2027' },
        { title: 'Already over', date: '1 Dec 2026' },
        { title: 'Sooner', date: 'Jan 2027' },
      ],
      past: [
        { title: 'Ongoing festival', date: '25 Dec 2026 – 2 Jan 2027' },
        { title: 'Ends today', date: '29 Dec 2026' },
        { title: 'Wrongly listed future event', date: '5 Feb 2027' },
      ],
    },
    NOW
  );
  assert.deepEqual(r.upcoming.map((e) => e.title), ['Ongoing festival', 'Ends today', 'Sooner', 'Wrongly listed future event', 'Later']);
  assert.deepEqual(r.past.map((e) => e.title), ['Already over']);
});

test('month/year-only dates that include today stay where the editor listed them', () => {
  const r = classifyEvents({ upcoming: [{ title: 'Up this month', date: 'Dec 2026' }], past: [{ title: 'Earlier this month', date: 'Dec 2026' }] }, NOW);
  assert.deepEqual(r.upcoming.map((e) => e.title), ['Up this month']);
  assert.deepEqual(r.past.map((e) => e.title), ['Earlier this month']);
});

test('undated events never switch lists and stay after dated events in their original order', () => {
  const r = classifyEvents(
    { upcoming: [{ title: 'TBA 1', date: '' }, { title: 'Next', date: '3 Jan 2027' }, { title: 'TBA 2', date: 'soon' }], past: [{ title: 'Old undated', date: '' }] },
    NOW
  );
  assert.deepEqual(r.upcoming.map((e) => e.title), ['Next', 'TBA 1', 'TBA 2']);
  assert.deepEqual(r.past.map((e) => e.title), ['Old undated']);
});

test('inactive and malformed entries are not shown; missing lists are safe', () => {
  const r = classifyEvents({ upcoming: [{ title: 'Hidden', date: '3 Jan 2027', active: false }, null, 'x'], past: undefined }, NOW);
  assert.deepEqual(r, { upcoming: [], past: [] });
  assert.deepEqual(classifyEvents(undefined, NOW), { upcoming: [], past: [] });
});

test('ties keep a stable order (same end date: later start first, then original order)', () => {
  const r = classifyEvents({ past: [{ title: 'A', date: 'Mar 2026' }, { title: 'B', date: '30 Mar 2026' }, { title: 'C', date: '31 Mar 2026' }, { title: 'D', date: 'Mar 2026' }] }, NOW);
  assert.deepEqual(r.past.map((e) => e.title), ['C', 'A', 'D', 'B']);
});

test('the events page and admin form use the shared date logic and CMS categories', async () => {
  const { readFileSync } = await import('node:fs');
  const service = readFileSync(new URL('../services/mediaService.js', import.meta.url), 'utf8');
  assert.match(service, /classifyEvents\(\{ upcoming: m\.UPCOMING_EVENTS, past: m\.PAST_EVENTS \}, now\)/);
  assert.match(service, /m\.EVENT_CATEGORIES/);
  const page = readFileSync(new URL('../app/(public)/media/events/page.js', import.meta.url), 'utf8');
  assert.match(page, /const \{ upcoming, past, categories \} = await getEvents\(\)/);
  assert.doesNotMatch(page, /mockData\/media/);
  assert.match(page, /Subscribe to newsletter/, 'the empty upcoming state keeps the newsletter subscription link');
  const form = readFileSync(new URL('../components/admin/cms/media/EventListForm.jsx', import.meta.url), 'utf8');
  assert.match(form, /parseEventDate\(item\.date\)/);
  assert.match(form, /Date not recognised/);
  const careers = readFileSync(new URL('../components/sections/joinUs/CareersBoard.jsx', import.meta.url), 'utf8');
  assert.match(careers, /whitespace-pre-line font-sans text-\[15px\][^"]*">\{viewRole\.desc\}/, 'multi-paragraph job descriptions keep their line breaks');
});

test('careers pop-up shows the approved message only when a role has no description', async () => {
  const { readFileSync } = await import('node:fs');
  const careers = readFileSync(new URL('../components/sections/joinUs/CareersBoard.jsx', import.meta.url), 'utf8');
  // Phase 1 CMS: the approved wording is the CAREERS_TEXT default in
  // lib/joinUsPageText.mjs (editable by Super Admin); CareersBoard re-exports it.
  const { CAREERS_TEXT_DEFAULTS } = await import('./joinUsPageText.mjs');
  assert.equal(CAREERS_TEXT_DEFAULTS.noDescriptionText, 'For further information about this position, please contact our recruitment team.');
  assert.match(careers, /ROLE_NO_DESCRIPTION_MESSAGE = CAREERS_TEXT_DEFAULTS\.noDescriptionText;/);
  assert.match(careers, /\{viewRole\.desc \? \([\s\S]*?\) : text\.noDescriptionText \? \([\s\S]*?\{text\.noDescriptionText\}[\s\S]*?\) : null\}/, 'shown only when the role has no description');
  assert.match(careers, /\.filter\(\(r\) => r\.active !== false\)/, 'inactive roles are never listed');
  assert.match(careers, /<ApplyButton role=\{viewRole\} label=\{text\.applyLabel\} \/>/, 'Apply now is unchanged (label default "Apply now")');
  assert.equal(CAREERS_TEXT_DEFAULTS.applyLabel, 'Apply now');
});

test('year boundaries, leap years and ambiguous ranges', () => {
  assert.equal(span('28 Dec 2025 – 3 Jan 2026'), '2025-12-28..2026-01-03 day');
  assert.equal(span('Dec 2025 – Jan 2026'), '2025-12-01..2026-01-31 month');
  assert.equal(span('Feb 2024'), '2024-02-01..2024-02-29 month');
  assert.equal(span('29 Feb 2024'), '2024-02-29..2024-02-29 day');
  assert.equal(parseEventDate('29 Feb 2025'), null, 'not a leap year');
  assert.equal(parseEventDate('Jan 2026 – Dec 2025'), null, 'reversed range is not guessed');
  // Spanning New Year: still upcoming on 31 Dec, past once it has ended.
  const festival = [{ title: 'New Year retreat', date: '30 Dec 2026 – 2 Jan 2027' }];
  assert.equal(classifyEvents({ past: festival }, new Date('2026-12-31T06:00:00Z')).upcoming.length, 1);
  assert.equal(classifyEvents({ past: festival }, new Date('2027-01-03T06:00:00Z')).past.length, 1);
});
