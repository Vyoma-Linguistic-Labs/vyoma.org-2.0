import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { newsletterArchiveView } from './newsletterArchive.mjs';

const issue = (label, url) => ({ label, title: `Newsletter ${label}`, url });
// Same shape as production: the June 2026 latest issue also sits in the archive.
const latest = issue('Jun 2026 · Vol. 9, Issue 1', 'https://cdn.example/flipbook/2026/index.html');
const archive = [
  { year: '2026', issues: [latest] },
  { year: '2025', issues: [issue('Dec 2025', 'https://cdn.example/2025-12/index.html'), issue('Jun 2025', 'https://cdn.example/2025-06.pdf')] },
  { year: '2024', issues: [issue('Dec 2024', 'https://cdn.example/2024.pdf')] },
  { year: '2022', issues: [issue('Dec 2022', 'https://cdn.example/2022.pdf')] },
  { year: '2020', issues: [issue('Sep 2020', 'https://cdn.example/2020.pdf')] },
  { year: '2018', issues: [issue('Jun 2018', 'https://cdn.example/2018.pdf')] },
  { year: '2017', issues: [issue('Dec 2017', 'https://cdn.example/2017.pdf')] },
  { year: '2015', issues: [issue('Oct 2015', 'https://cdn.example/2015.pdf')] },
  { year: '2011', issues: [{ label: 'Dec 2011 · Vol. 1, Issue 1', title: 'Newsletter - DEC 2011', cover: { url: 'https://cdn.example/cover.jpg' } }] },
];

test('the archive count and range exclude the featured latest issue (reported: 10 including a 2026 issue)', () => {
  const view = newsletterArchiveView({ latest, archive });
  assert.equal(view.count, 9);
  assert.equal(view.range, '2011–2025');
  assert.deepEqual(view.groups.map((g) => g.year), ['2025', '2024', '2022', '2020', '2018', '2017', '2015', '2011']);
  assert.ok(view.groups.find((g) => g.year === '2011').issues.length === 1, 'an issue without a link still counts and is listed');
});

test('when a newer issue becomes the latest, the previous one moves into the archive automatically', () => {
  const next = issue('Dec 2026 · Vol. 9, Issue 2', 'https://cdn.example/2026-12.pdf');
  const view = newsletterArchiveView({ latest: next, archive: [{ year: '2026', issues: [next, latest] }, ...archive.slice(1)] });
  assert.equal(view.count, 10);
  assert.equal(view.range, '2011–2026');
});

test('an issue without a URL is matched by label and title; empty or missing data is safe', () => {
  const noUrl = { label: 'Dec 2011 · Vol. 1, Issue 1', title: 'Newsletter - DEC 2011' };
  assert.equal(newsletterArchiveView({ latest: noUrl, archive }).count, 9, 'only the matching issue is excluded');
  assert.deepEqual(newsletterArchiveView({}), { groups: [], count: 0, firstYear: null, lastYear: null, range: '' });
  assert.equal(newsletterArchiveView({ latest: {}, archive: [{ year: '2020', issues: [issue('a', 'u')] }] }).range, '2020');
});

test('the newsletter page uses the derived archive (no hardcoded count or year range)', () => {
  const page = readFileSync(new URL('../app/(public)/media/newsletter/page.js', import.meta.url), 'utf8');
  assert.match(page, /newsletterArchiveView\(\{ latest, archive \}\)/);
  assert.match(page, /<NewsletterArchiveClient archive=\{archiveView\.groups\}/);
  assert.doesNotMatch(page, /2011–2025|2011 – 2025/);
  const row = readFileSync(new URL('../components/sections/media/IssueRow.jsx', import.meta.url), 'utf8');
  assert.match(row, /Digital copy not available online/);
});

test('Download offers the optional pdfUrl for flipbook issues, the url when it is a PDF, otherwise nothing', async () => {
  const { issueDownloadPdf } = await import('./newsletterArchive.mjs');
  const flipbook = 'https://vyomalabs-lms.b-cdn.net/Newsletter_2025/Newsletter_Dec2025/index.html';
  assert.equal(issueDownloadPdf({ url: flipbook, pdfUrl: 'https://vyoma.org/wp-content/uploads/2026/02/Dec-2025-3.pdf' }), 'https://vyoma.org/wp-content/uploads/2026/02/Dec-2025-3.pdf');
  assert.equal(issueDownloadPdf({ url: 'https://cdn.example/2024.pdf' }), 'https://cdn.example/2024.pdf');
  assert.equal(issueDownloadPdf({ url: flipbook }), null, 'flipbook-only: no Download');
  assert.equal(issueDownloadPdf({ url: 'https://cdn.example/Vol01_Dec2011.jpg' }), null, 'an image issue is Read online only');
  assert.equal(issueDownloadPdf({ url: flipbook, pdfUrl: 'https://cdn.example/not-a-pdf.html' }), null, 'a non-PDF pdfUrl is ignored');
  assert.equal(issueDownloadPdf(null), null);
  const row = readFileSync(new URL('../components/sections/media/IssueRow.jsx', import.meta.url), 'utf8');
  assert.match(row, /const downloadPdf = issueDownloadPdf\(\{ url, pdfUrl \}\)/);
  assert.match(row, /href=\{downloadUrlFor\(downloadPdf\)\}/);
  const page = readFileSync(new URL('../app/(public)/media/newsletter/page.js', import.meta.url), 'utf8');
  assert.match(page, /downloadUrlFor\(issueDownloadPdf\(latest\)\)/);
  const form = readFileSync(new URL('../components/admin/cms/media/NewsletterArchiveForm.jsx', import.meta.url), 'utf8');
  assert.match(form, /pdfUrl: e\.target\.value/);
});
