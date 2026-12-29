// DOCX → editable legal HTML (Privacy Policy / Terms & Conditions).
//
// Runs in the admin's browser with mammoth. The converted HTML is never used
// directly: the editor sends it to the Backend sanitizer
// (POST /admin/content/legal/sanitize), and the preview shows exactly what a
// draft save would store. Nothing is saved or published by an import.
// Before mammoth reads it, the archive is inspected and every part's real
// expanded size is measured against fixed caps (docxArchiveGuard.mjs).
import { checkDocxArchive, DocxArchiveError } from './docxArchiveGuard.mjs';

export const MAX_LEGAL_DOCX_BYTES = 5 * 1024 * 1024;
const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

// Our own DOCX export writes the title and effective date as these two
// paragraph styles, so a downloaded-and-edited document round-trips into the
// Title / Effective date fields instead of duplicating them in the body.
export const LEGAL_DOCX_TITLE_STYLE = 'Vyoma Legal Title';
export const LEGAL_DOCX_DATE_STYLE = 'Vyoma Legal Effective Date';

const STYLE_MAP = [
  `p[style-name='${LEGAL_DOCX_TITLE_STYLE}'] => p.vyoma-legal-title:fresh`,
  `p[style-name='${LEGAL_DOCX_DATE_STYLE}'] => p.vyoma-legal-date:fresh`,
  "p[style-name='Title'] => h1:fresh",
  "p[style-name='Subtitle'] => h2:fresh",
  "p[style-name='Heading 4'] => h3:fresh",
  "p[style-name='Heading 5'] => h3:fresh",
  "p[style-name='Heading 6'] => h3:fresh",
  'u => u',
];

// File checks before any parsing. Returns an error message or null.
export function checkLegalDocxFile(file) {
  if (!file) return 'Choose a .docx file.';
  const name = String(file.name || '').toLowerCase();
  if (name.endsWith('.doc')) return 'Older Word (.doc) files are not supported. Save the document as .docx and upload it again.';
  if (!name.endsWith('.docx')) return 'Only Word .docx files can be uploaded.';
  if (file.type && file.type !== DOCX_MIME && file.type !== 'application/octet-stream') return 'This file is not a Word .docx document.';
  if (!file.size) return 'The file is empty.';
  if (file.size > MAX_LEGAL_DOCX_BYTES) return 'The file is larger than 5 MB.';
  return null;
}

function isZip(buffer) {
  const b = new Uint8Array(buffer, 0, Math.min(4, buffer.byteLength));
  return b.length === 4 && b[0] === 0x50 && b[1] === 0x4b && b[2] === 0x03 && b[3] === 0x04;
}

// Pulls our own title/date paragraphs out of mammoth's HTML and reports
// content the legal format cannot hold (it is dropped by the sanitizer).
export function splitImportedLegalHtml(html) {
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html');
  const take = (selector) => {
    const el = doc.body.querySelector(selector);
    if (!el) return null;
    const text = el.textContent.replace(/\s+/g, ' ').trim();
    doc.body.querySelectorAll(selector).forEach((n) => n.remove());
    return text || null;
  };
  const title = take('p.vyoma-legal-title');
  let effectiveDate = take('p.vyoma-legal-date');
  if (effectiveDate) effectiveDate = effectiveDate.replace(/^effective date:\s*/i, '').trim() || null;
  const warnings = [];
  const images = doc.body.querySelectorAll('img').length;
  if (images) warnings.push(`${images} image${images === 1 ? '' : 's'} will not be imported (legal pages are text only).`);
  if (doc.body.querySelector('table')) warnings.push('Tables are not supported; their text is kept as plain paragraphs. Check the preview.');
  doc.body.querySelectorAll('img').forEach((n) => n.remove());
  return { title, effectiveDate, body: doc.body.innerHTML, warnings };
}

export async function convertLegalDocx(file) {
  const fileError = checkLegalDocxFile(file);
  if (fileError) throw new Error(fileError);
  const arrayBuffer = await file.arrayBuffer();
  if (!isZip(arrayBuffer)) throw new Error('This file is not a valid .docx document (it may be damaged or renamed).');
  try {
    await checkDocxArchive(arrayBuffer);
  } catch (err) {
    throw new Error(err instanceof DocxArchiveError ? err.message : 'This .docx file could not be read.');
  }
  const mammoth = (await import('mammoth')).default;
  let result;
  try {
    result = await mammoth.convertToHtml(
      { arrayBuffer },
      {
        styleMap: STYLE_MAP,
        includeDefaultStyleMap: true,
        // Images are not part of legal pages: never embed them (no data URIs).
        convertImage: mammoth.images.imgElement(() => Promise.resolve({ src: '' })),
      }
    );
  } catch {
    throw new Error('This .docx file could not be read. Open it in Word, save it again as .docx and retry.');
  }
  const split = splitImportedLegalHtml(result.value || '');
  const ignoredStyles = (result.messages || []).filter((m) => m.type === 'warning').length;
  if (ignoredStyles) split.warnings.push(`${ignoredStyles} Word formatting note${ignoredStyles === 1 ? '' : 's'}: some styles were converted to plain text.`);
  return split;
}
