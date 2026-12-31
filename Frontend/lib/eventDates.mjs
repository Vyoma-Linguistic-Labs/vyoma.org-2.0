// Event date handling for /media/events. CMS event dates are free text
// (migrated as written on the source posters/captions), e.g.
//   "23 May 2024 – 16 Jul 2024", "16–18 Jul 2026", "Feb 2026", "2023",
//   "30 Mar 2026", or "" (no date in the source).
// This module parses them into a date span without inventing anything: a
// month-only date spans that month, a year-only date spans that year, and an
// unparseable or empty date stays undated. Classification and sorting use
// the India calendar day (Asia/Kolkata), the organisation's timezone.

const MONTHS = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, sept: 8, oct: 9, nov: 10, dec: 11 };
const MONTH_RE = '(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?';

const monthIndex = (name) => MONTHS[name.toLowerCase().slice(0, name.toLowerCase().startsWith('sept') ? 4 : 3)];
const dayNumber = (y, m, d) => Date.UTC(y, m, d) / 86400000; // whole days since epoch
const lastDayOfMonth = (y, m) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
const valid = (y, m, d) => m != null && d >= 1 && d <= lastDayOfMonth(y, m);

// One date expression -> { start, end } in day numbers, or null.
function parseSingle(text) {
  const t = text
    .trim()
    .replace(/(\d{1,2})(?:st|nd|rd|th)?-([a-z])/gi, '$1 $2')
    .replace(/([a-z])\.?-(\d{4})/gi, '$1 $2')
    .replace(/,/g, ' ')
    .replace(/\s+/g, ' ');
  let m;
  // 16 Jul 2026
  if ((m = t.match(new RegExp(`^(\\d{1,2})(?:st|nd|rd|th)? ${MONTH_RE} (\\d{4})$`, 'i')))) {
    const [y, mo, d] = [Number(m[3]), monthIndex(m[2]), Number(m[1])];
    return valid(y, mo, d) ? { start: dayNumber(y, mo, d), end: dayNumber(y, mo, d), precision: 'day' } : null;
  }
  // Jul 16 2026
  if ((m = t.match(new RegExp(`^${MONTH_RE} (\\d{1,2})(?:st|nd|rd|th)? (\\d{4})$`, 'i')))) {
    const [y, mo, d] = [Number(m[3]), monthIndex(m[1]), Number(m[2])];
    return valid(y, mo, d) ? { start: dayNumber(y, mo, d), end: dayNumber(y, mo, d), precision: 'day' } : null;
  }
  // Jul 2026 (the whole month)
  if ((m = t.match(new RegExp(`^${MONTH_RE} (\\d{4})$`, 'i')))) {
    const [y, mo] = [Number(m[2]), monthIndex(m[1])];
    return { start: dayNumber(y, mo, 1), end: dayNumber(y, mo, lastDayOfMonth(y, mo)), precision: 'month' };
  }
  // 2026 (the whole year)
  if ((m = t.match(/^(\d{4})$/))) {
    const y = Number(m[1]);
    return { start: dayNumber(y, 0, 1), end: dayNumber(y, 11, 31), precision: 'year' };
  }
  // ISO 2026-07-16
  if ((m = t.match(/^(\d{4})-(\d{2})-(\d{2})$/))) {
    const [y, mo, d] = [Number(m[1]), Number(m[2]) - 1, Number(m[3])];
    return valid(y, mo, d) ? { start: dayNumber(y, mo, d), end: dayNumber(y, mo, d), precision: 'day' } : null;
  }
  return null;
}

// Free-text event date -> { start, end, precision } (day numbers, end >= start;
// precision 'day' | 'month' | 'year') or null.
export function parseEventDate(text) {
  if (typeof text !== 'string' || !text.trim()) return null;
  const t = text.trim().replace(/\s+/g, ' ');
  const parts = t.split(/\s*(?:–|—|\bto\b|\s-\s)\s*/i).filter(Boolean);
  if (parts.length === 1) {
    // "16-18 Jul 2026" / "16–18 Jul 2026" (day range within one month)
    const m = t.match(new RegExp(`^(\\d{1,2})\\s*[-–]\\s*(\\d{1,2}) ${MONTH_RE},? (\\d{4})$`, 'i'));
    if (m) {
      const [y, mo] = [Number(m[4]), monthIndex(m[3])];
      const [a, b] = [Number(m[1]), Number(m[2])];
      if (valid(y, mo, a) && valid(y, mo, b) && b >= a) return { start: dayNumber(y, mo, a), end: dayNumber(y, mo, b), precision: 'day' };
      return null;
    }
    return parseSingle(t);
  }
  if (parts.length !== 2) return null;
  let [from, to] = parts;
  const end = parseSingle(to);
  if (!end) return null;
  // "16 Jul – 18 Jul 2026" / "Jul – Aug 2026": borrow the missing year (and month) from the end.
  let start = parseSingle(from);
  if (!start) {
    const year = to.match(/(\d{4})$/)?.[1];
    const month = to.match(new RegExp(MONTH_RE, 'i'))?.[0];
    if (year && /^\d{1,2}$/.test(from.trim()) && month) start = parseSingle(`${from} ${month} ${year}`);
    else if (year) start = parseSingle(`${from} ${year}`);
  }
  if (!start || start.start > end.end) return null;
  return { start: start.start, end: end.end, precision: start.precision === 'day' && end.precision === 'day' ? 'day' : 'month' };
}

// Today's calendar day in India as a day number.
export function todayInIndia(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
  const [y, m, d] = parts.split('-').map(Number);
  return dayNumber(y, m - 1, d);
}

// Splits CMS events into genuinely upcoming and past events, sorted:
// - an event is upcoming when it has not ended yet (multi-day events stay
//   upcoming until their last day) — except that a month/year-only date in
//   the current month/year stays where the editor put it, since its exact
//   day is unknown;
// - upcoming: nearest first; past: most recent first;
// - undated events never move between lists and are listed after the dated
//   ones, in their original order;
// - inactive events (active === false) are not shown.
export function classifyEvents({ upcoming = [], past = [] } = {}, now = new Date()) {
  const today = todayInIndia(now);
  const items = [
    ...(Array.isArray(upcoming) ? upcoming : []).map((e, i) => ({ e, from: 'upcoming', i })),
    ...(Array.isArray(past) ? past : []).map((e, i) => ({ e, from: 'past', i: 100000 + i })),
  ].filter(({ e }) => e && typeof e === 'object' && e.active !== false);

  const up = [];
  const done = [];
  for (const item of items) {
    const span = parseEventDate(item.e.date);
    item.span = span;
    if (!span) (item.from === 'upcoming' ? up : done).push(item);
    else if (span.start > today) up.push(item);
    else if (span.end < today) done.push(item);
    // Happening today: exact (day-precision) dates are upcoming until their
    // last day; a month/year-only date that includes today stays where the
    // editor listed it, since its exact day is unknown.
    else if (span.precision === 'day' || item.from === 'upcoming') up.push(item);
    else done.push(item);
  }
  // Dated events first (undated keep their original order at the end).
  const order = (a, b, compareDated) => {
    if (a.span && b.span) return compareDated(a.span, b.span) || a.i - b.i;
    if (a.span || b.span) return a.span ? -1 : 1;
    return a.i - b.i;
  };
  up.sort((a, b) => order(a, b, (x, y) => x.start - y.start || x.end - y.end));
  done.sort((a, b) => order(a, b, (x, y) => y.end - x.end || y.start - x.start));
  return { upcoming: up.map((x) => x.e), past: done.map((x) => x.e) };
}
