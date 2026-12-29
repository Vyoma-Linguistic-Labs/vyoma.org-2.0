// Builds the "Browse the Archive" view for /media/newsletter from CMS data.
// The latest issue is featured in its own section above the archive, so it
// is left out of the archive list, its count and its year range (it moves
// into the archive automatically once a newer issue becomes the latest).
// Counts and the year range are always derived from the remaining issues,
// never hardcoded.
const sameIssue = (a, b) =>
  !!a && !!b && ((a.url && b.url && a.url === b.url) || (!!a.label && a.label === b.label && (a.title || '') === (b.title || '')));

export function newsletterArchiveView({ latest, archive } = {}) {
  const groups = (Array.isArray(archive) ? archive : [])
    .map((g) => ({ ...g, issues: (Array.isArray(g?.issues) ? g.issues : []).filter((issue) => issue && !sameIssue(issue, latest)) }))
    .filter((g) => g.issues.length > 0);
  const count = groups.reduce((sum, g) => sum + g.issues.length, 0);
  const years = groups.map((g) => Number.parseInt(g.year, 10)).filter(Number.isFinite);
  const firstYear = years.length ? Math.min(...years) : null;
  const lastYear = years.length ? Math.max(...years) : null;
  const range = firstYear == null ? '' : firstYear === lastYear ? String(firstYear) : `${firstYear}–${lastYear}`;
  return { groups, count, firstYear, lastYear, range };
}

const PDF_RE = /\.pdf($|\?)/i;
// The PDF to offer as "Download" for an issue: its optional `pdfUrl` (used
// when the main `url` is a flipbook, e.g. Dec 2025), otherwise `url` itself
// when that is a PDF. null when no PDF exists (e.g. flipbook-only issues).
export function issueDownloadPdf(issue) {
  if (!issue) return null;
  if (typeof issue.pdfUrl === 'string' && PDF_RE.test(issue.pdfUrl)) return issue.pdfUrl;
  if (typeof issue.url === 'string' && PDF_RE.test(issue.url)) return issue.url;
  return null;
}
