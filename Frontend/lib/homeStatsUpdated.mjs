// Pure helpers for the homepage "Transforming Sanskrit access at scale"
// monthly update label ("Updated on ...").

export const DEFAULT_STATS_UPDATED_ON = 'December 2026';

export function formatStatsUpdatedLabel(rawValue) {
  if (rawValue === undefined) return `Updated on ${DEFAULT_STATS_UPDATED_ON}`;
  if (rawValue === null) return null;
  const trimmed = String(rawValue).trim();
  if (!trimmed) return null;
  if (/^updated\b/i.test(trimmed)) return trimmed;
  return `Updated on ${trimmed}`;
}

export function currentMonthYearLabel(date = new Date()) {
  try {
    return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(date);
  } catch {
    return DEFAULT_STATS_UPDATED_ON;
  }
}

export function currentFullDateLabel(date = new Date()) {
  try {
    return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
  } catch {
    return DEFAULT_STATS_UPDATED_ON;
  }
}
