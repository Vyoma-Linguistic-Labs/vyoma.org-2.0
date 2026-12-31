// Count-up animation frames for a CMS metric on the public Impact page.
//
// The CMS text is the source of truth for how a figure is written. The last
// frame is always that exact text, and every earlier frame uses the same
// digit grouping (Indian "26,40,566" or international "2,640,566") and the
// same number of decimal places -- never the visitor's browser locale.
// Parsing the number (to animate towards it) is kept separate from
// displaying it.

const NUMBER_TOKEN = /\d[\d,]*(?:\.\d+)?/;
const INTERNATIONAL = /^\d{1,3}(?:,\d{3})+$/;
const INDIAN = /^\d{1,2}(?:,\d{2})*,\d{3}$/;

function groupingOf(integerPart) {
  if (!integerPart.includes(',')) return 'none';
  if (INTERNATIONAL.test(integerPart)) return 'international';
  if (INDIAN.test(integerPart)) return 'indian';
  return null; // irregular commas: not animated, shown exactly as written
}

export function groupDigits(digits, grouping) {
  if (grouping === 'international') return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  if (grouping === 'indian') {
    if (digits.length <= 3) return digits;
    const rest = digits.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    return `${rest},${digits.slice(-3)}`;
  }
  return digits;
}

// The animatable parts of a metric value, or null when it should simply be
// shown as written (no number in it, or commas in an unrecognised pattern).
export function parseCountUp(value) {
  const text = value == null ? '' : String(value);
  const match = NUMBER_TOKEN.exec(text);
  if (!match) return null;
  const token = match[0];
  const [integerPart, fraction = ''] = token.split('.');
  const grouping = groupingOf(integerPart);
  if (!grouping) return null;
  const target = Number(`${integerPart.replace(/,/g, '')}${fraction ? `.${fraction}` : ''}`);
  if (!Number.isFinite(target)) return null;
  return {
    text,
    prefix: text.slice(0, match.index),
    suffix: text.slice(match.index + token.length),
    target,
    decimals: fraction.length,
    grouping,
  };
}

// The text to show at animation progress p (0..1, ease-out cubic).
export function countUpFrame(parsed, p) {
  if (p >= 1) return parsed.text;
  const progress = Math.max(0, p);
  const eased = 1 - Math.pow(1 - progress, 3);
  const [whole, fraction] = (parsed.target * eased).toFixed(parsed.decimals).split('.');
  return `${parsed.prefix}${groupDigits(whole, parsed.grouping)}${fraction ? `.${fraction}` : ''}${parsed.suffix}`;
}
