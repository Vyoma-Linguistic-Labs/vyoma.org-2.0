import PDFDocument from 'pdfkit';
import { tokenizeLegalHtml } from './legalContent.js';

// Renders a SANITIZED Privacy/Terms body (sanitizeLegalBody output) to a PDF
// with pdfkit's built-in fonts. The legal text is entirely within the
// built-in fonts' character set (verified for both documents). Supports the
// sanitizer's whole allowlist: h1-h3, p, ol(start)/ul/li, strong/b, em/i, u,
// a, br, blockquote.
const FONTS = {
  regular: 'Helvetica',
  bold: 'Helvetica-Bold',
  italic: 'Helvetica-Oblique',
  boldItalic: 'Helvetica-BoldOblique',
};
const HEADING_SIZES = { h1: 16, h2: 14, h3: 12.5 };
const BODY_SIZE = 10.5;
const BLOCK_TAGS = new Set(['p', 'h1', 'h2', 'h3', 'li', 'blockquote']);

function fontFor(style) {
  if (style.bold && style.italic) return FONTS.boldItalic;
  if (style.bold) return FONTS.bold;
  if (style.italic) return FONTS.italic;
  return FONTS.regular;
}

// Turns the token stream into blocks: { kind, runs: [{ text, bold, italic,
// underline, link }], marker, depth }.
export function legalHtmlToBlocks(html) {
  const blocks = [];
  const lists = [];
  const inline = { bold: 0, italic: 0, underline: 0, link: [] };
  let current = null;
  let quoteDepth = 0;

  const startBlock = (kind) => {
    current = { kind, runs: [], marker: null, depth: Math.max(0, lists.length - 1), quote: quoteDepth > 0 };
    blocks.push(current);
  };
  const ensureBlock = () => {
    if (!current) startBlock('p');
  };

  for (const token of tokenizeLegalHtml(html)) {
    if (token.kind === 'text') {
      if (!current && !token.text.trim()) continue;
      ensureBlock();
      current.runs.push({
        text: token.text.replace(/[\r\n\t]+/g, ' '),
        bold: inline.bold > 0 || /^h[1-3]$/.test(current.kind),
        italic: inline.italic > 0,
        underline: inline.underline > 0,
        link: inline.link[inline.link.length - 1] || null,
      });
      continue;
    }
    const { tag } = token;
    if (token.kind === 'open') {
      if (tag === 'ol' || tag === 'ul') {
        const start = parseInt(token.attrs?.start, 10);
        lists.push({ ordered: tag === 'ol', next: Number.isFinite(start) ? start : 1 });
        current = null;
      } else if (tag === 'li') {
        startBlock('li');
        const list = lists[lists.length - 1];
        current.marker = list ? (list.ordered ? `${list.next++}.` : '\u2022') : '\u2022';
      } else if (tag === 'blockquote') {
        quoteDepth += 1;
        current = null;
      } else if (BLOCK_TAGS.has(tag)) {
        // A <p> directly inside an <li> continues that list item.
        if (!(tag === 'p' && current?.kind === 'li' && !current.runs.length)) startBlock(tag);
      } else if (tag === 'strong' || tag === 'b') inline.bold += 1;
      else if (tag === 'em' || tag === 'i') inline.italic += 1;
      else if (tag === 'u') inline.underline += 1;
      else if (tag === 'a') inline.link.push(/^(https?:|mailto:)/i.test(token.attrs?.href || '') ? token.attrs.href : null);
      else if (tag === 'br') {
        ensureBlock();
        current.runs.push({ text: '\n', bold: false, italic: false, underline: false, link: null });
      }
    } else {
      if (tag === 'ol' || tag === 'ul') {
        lists.pop();
        current = null;
      } else if (tag === 'blockquote') {
        quoteDepth = Math.max(0, quoteDepth - 1);
        current = null;
      } else if (BLOCK_TAGS.has(tag)) current = tag === 'p' && current?.kind === 'li' ? current : null;
      else if (tag === 'strong' || tag === 'b') inline.bold = Math.max(0, inline.bold - 1);
      else if (tag === 'em' || tag === 'i') inline.italic = Math.max(0, inline.italic - 1);
      else if (tag === 'u') inline.underline = Math.max(0, inline.underline - 1);
      else if (tag === 'a') inline.link.pop();
    }
  }
  // Blank paragraphs (the source has several "<p> </p>" spacers) add nothing.
  return blocks.filter((b) => b.runs.some((r) => r.text.trim()));
}

export function renderLegalPdf({ title, effectiveDate, body }) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margins: { top: 56, bottom: 56, left: 60, right: 60 },
      info: { Title: title || 'Legal document', Author: 'Vyoma Linguistic Labs Foundation' },
    });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const left = doc.page.margins.left;
    const width = doc.page.width - left - doc.page.margins.right;

    if (title) {
      doc.font(FONTS.bold).fontSize(20).fillColor('#1d3a6e').text(title, left, doc.y, { width });
      doc.moveDown(0.4);
    }
    if (effectiveDate) {
      doc.font(FONTS.regular).fontSize(10).fillColor('#555555').text(`Effective date: ${effectiveDate}`, left, doc.y, { width });
      doc.moveDown(0.6);
    }

    for (const block of legalHtmlToBlocks(body)) {
      const size = HEADING_SIZES[block.kind] || BODY_SIZE;
      const indent = (block.kind === 'li' ? 16 + block.depth * 16 : 0) + (block.quote ? 18 : 0);
      if (HEADING_SIZES[block.kind]) doc.moveDown(0.3);
      // Keep a heading-like line (a heading, or a short numbered section
      // title such as "16. Donations Policy") with the text that follows it
      // instead of leaving it alone at the foot of a page.
      const lineText = block.runs.map((r) => r.text).join('').trim();
      const allBold = block.runs.every((r) => r.bold || !r.text.trim());
      const shortTitle = lineText.length <= 80 && ((block.marker && block.marker !== '\u2022') || (block.kind === 'p' && allBold));
      const pageBottom = doc.page.height - doc.page.margins.bottom;
      if ((HEADING_SIZES[block.kind] || shortTitle) && doc.y > pageBottom - 72) doc.addPage();
      // Room for at least one full line, so a list marker is never left on
      // one page while its text starts on the next.
      else if (doc.y + doc.font(FONTS.regular).fontSize(size).currentLineHeight(true) + 2 > pageBottom) doc.addPage();
      const y = doc.y;
      if (block.marker) {
        doc.font(FONTS.regular).fontSize(size).fillColor('#222222').text(block.marker, left + indent - 16, y, { width: 16, lineBreak: false });
      }
      // One continued text call per word (spacing kept with each word):
      // pdfkit over-advances after a multi-word continued segment, which
      // showed as a stray space after bold phrases (e.g. “our” ) instead of
      // “our”)). Single-word segments are positioned exactly.
      const runs = block.runs
        .filter((r) => r.text.length)
        .flatMap((r) => (r.text.match(/\S+\s*|\s+/g) || []).map((text) => ({ ...r, text })));
      runs.forEach((run, i) => {
        doc.font(fontFor(run)).fontSize(size).fillColor(run.link ? '#1d4ed8' : '#222222');
        const options = {
          continued: i < runs.length - 1,
          underline: run.underline || Boolean(run.link),
          link: run.link || undefined,
          lineGap: 2,
        };
        // Position and width only on a paragraph's first run. A continued
        // run must omit x/y entirely: passing them (even as undefined) makes
        // pdfkit start a new line after every bold/link segment.
        if (i === 0) doc.text(run.text, left + indent, y, { ...options, width: width - indent });
        else doc.text(run.text, options);
      });
      doc.moveDown(block.kind === 'li' ? 0.25 : 0.55);
    }
    doc.end();
  });
}
