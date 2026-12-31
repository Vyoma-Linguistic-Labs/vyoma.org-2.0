// Pure helpers for /impact metric presentation:
// 1. Normalizes known casing/spelling drifts in live DB or seed items
//    (e.g. "Direct Benefited organisation" -> "Direct Benefited organizations",
//    "e-Learning Man-Hours" -> "E-Learning Man-Hours",
//    "Video Recordings (hrs)" -> "Video recordings (hrs)") back to the exact
//    wording from vyoma.org/metrics/ without mutating stored values.
// 2. Separates Events / Talks metrics (Release Functions, Sanskrit Camps,
//    Talks & Lectures, Workshops) into their own section while keeping INPUT
//    intact for KpiDashboard (which looks up Workshops and Camps in INPUT).

const MATRIX_LABEL_MAP = new Map([
  ['dedicated teachers & scholars', 'Dedicated Teachers & Scholars'],
  ['seva workforce', 'Seva Workforce'],
  ['volunteers / freelancers', 'Volunteers / Freelancers'],
  ['volunteering hours', 'Volunteering Hours'],
  ['e-learning man-hours', 'E-Learning Man-Hours'],
  ['release functions', 'Release Functions'],
  ['sanskrit camps', 'Sanskrit Camps'],
  ['talks & lectures', 'Talks & Lectures'],
  ['workshops', 'Workshops'],
  ['mobile apps', 'Mobile Apps'],
  ['free courses', 'Free Courses'],
  ['paid courses', 'Paid Courses'],
  ['lessons', 'Lessons'],
  ['multimedia products', 'Multimedia Products'],
  ['books published', 'Books Published'],
  ['flipbooks', 'Flipbooks'],
  ['kindle', 'Kindle'],
  ['video recordings (hrs)', 'Video recordings (hrs)'],
  ['courses', 'Courses'],
  ['papers published', 'Papers Published'],
  ['transformed individuals', 'Transformed Individuals'],
  ['direct benefited organisation', 'Direct Benefited organizations'],
  ['direct benefited organisations', 'Direct Benefited organizations'],
  ['direct benefited organization', 'Direct Benefited organizations'],
  ['direct benefited organizations', 'Direct Benefited organizations'],
  ['touch-prints', 'Touch-Prints'],
]);

const EVENT_METRIC_KEYS = new Set([
  'release functions',
  'sanskrit camps',
  'talks & lectures',
  'workshops',
]);

function normalizeKey(label) {
  return String(label ?? '')
    .normalize('NFKC')
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function normalizeImpactMetricLabel(label) {
  if (typeof label !== 'string') return '';
  const cleaned = label.replace(/\s+/g, ' ').trim();
  return MATRIX_LABEL_MAP.get(normalizeKey(cleaned)) || cleaned;
}

export function formatImpactMetricItems(items) {
  if (!Array.isArray(items)) return [];
  return items.map((item) => ({
    ...item,
    label: normalizeImpactMetricLabel(item?.label),
  }));
}

export function splitInputAndEvents(inputItems) {
  const normalized = formatImpactMetricItems(inputItems);
  const input = [];
  const events = [];
  for (const item of normalized) {
    if (EVENT_METRIC_KEYS.has(normalizeKey(item.label))) {
      events.push(item);
    } else {
      input.push(item);
    }
  }
  return { input, events };
}
