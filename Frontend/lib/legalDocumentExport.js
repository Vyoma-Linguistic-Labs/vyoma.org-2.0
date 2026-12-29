// Legal HTML → DOCX (Privacy Policy / Terms & Conditions), in the browser
// with the `docx` library. Covers the whole sanitizer allowlist (h1-h3, p,
// ol[start]/ul/li, strong/b, em/i, u, a, br, blockquote). The title and
// effective date use our own paragraph styles so an edited copy can be
// uploaded again (see legalDocumentImport.js).
import { LEGAL_DOCX_DATE_STYLE, LEGAL_DOCX_TITLE_STYLE } from './legalDocumentImport';

const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const TITLE_STYLE_ID = 'VyomaLegalTitle';
const DATE_STYLE_ID = 'VyomaLegalEffectiveDate';

export async function buildLegalDocxBlob({ title, effectiveDate, body }) {
  const d = await import('docx');
  const { Document, Packer, Paragraph, TextRun, ExternalHyperlink, HeadingLevel, LevelFormat, AlignmentType } = d;

  const html = new DOMParser().parseFromString(`<body>${body || ''}</body>`, 'text/html');
  const paragraphs = [];
  const numberingConfigs = [];
  const HEADINGS = { H1: HeadingLevel.HEADING_1, H2: HeadingLevel.HEADING_2, H3: HeadingLevel.HEADING_3 };

  // Inline children → TextRun / ExternalHyperlink list.
  const runsOf = (node, style = {}) => {
    const out = [];
    node.childNodes.forEach((child) => {
      if (child.nodeType === 3) {
        const text = child.textContent.replace(/[\r\n\t]+/g, ' ');
        if (text) {
          out.push(new TextRun({ text, bold: style.bold, italics: style.italic, underline: style.underline ? {} : undefined, style: style.link ? 'Hyperlink' : undefined }));
        }
        return;
      }
      if (child.nodeType !== 1) return;
      const tag = child.tagName;
      if (tag === 'BR') return out.push(new TextRun({ break: 1 }));
      if (tag === 'A') {
        const href = child.getAttribute('href') || '';
        const inner = runsOf(child, { ...style, link: true });
        if (/^(https?:|mailto:)/i.test(href) && inner.length) out.push(new ExternalHyperlink({ link: href, children: inner }));
        else out.push(...runsOf(child, style));
        return;
      }
      if (tag === 'UL' || tag === 'OL') return; // handled at block level
      out.push(
        ...runsOf(child, {
          ...style,
          bold: style.bold || tag === 'STRONG' || tag === 'B',
          italic: style.italic || tag === 'EM' || tag === 'I',
          underline: style.underline || tag === 'U',
        })
      );
    });
    return out;
  };

  const walk = (node, ctx) => {
    node.childNodes.forEach((el) => {
      if (el.nodeType === 3) {
        if (el.textContent.trim()) paragraphs.push(new Paragraph({ children: [new TextRun(el.textContent)] }));
        return;
      }
      if (el.nodeType !== 1) return;
      const tag = el.tagName;
      const indent = ctx.quote ? { left: 720 } : undefined;
      if (HEADINGS[tag]) {
        paragraphs.push(new Paragraph({ heading: HEADINGS[tag], children: runsOf(el), indent }));
      } else if (tag === 'P') {
        paragraphs.push(new Paragraph({ children: runsOf(el), indent, spacing: { after: 120 } }));
      } else if (tag === 'BLOCKQUOTE') {
        walk(el, { ...ctx, quote: true });
      } else if (tag === 'UL' || tag === 'OL') {
        let reference = null;
        if (tag === 'OL') {
          const start = parseInt(el.getAttribute('start'), 10);
          reference = `legal-ol-${numberingConfigs.length}`;
          numberingConfigs.push({
            reference,
            levels: [0, 1, 2].map((level) => ({
              level,
              format: LevelFormat.DECIMAL,
              text: `%${level + 1}.`,
              start: level === 0 && Number.isFinite(start) && start > 0 ? start : 1,
              alignment: AlignmentType.START,
              style: { paragraph: { indent: { left: 720 * (level + 1), hanging: 360 } } },
            })),
          });
        }
        const level = Math.min(ctx.depth, 2);
        el.querySelectorAll(':scope > li').forEach((li) => {
          // An <li> holds inline content and/or <p>s, plus optional nested lists.
          const inlineHolders = [...li.childNodes].filter((c) => !(c.nodeType === 1 && (c.tagName === 'UL' || c.tagName === 'OL')));
          const holder = document.createElement('span');
          inlineHolders.forEach((c) => {
            if (c.nodeType === 1 && c.tagName === 'P') {
              if (holder.childNodes.length) holder.appendChild(document.createElement('br'));
              c.childNodes.forEach((n) => holder.appendChild(n.cloneNode(true)));
            } else holder.appendChild(c.cloneNode(true));
          });
          paragraphs.push(
            new Paragraph({
              children: runsOf(holder),
              ...(reference ? { numbering: { reference, level } } : { bullet: { level } }),
            })
          );
          li.querySelectorAll(':scope > ul, :scope > ol').forEach((nested) => {
            const wrapper = document.createElement('div');
            wrapper.appendChild(nested.cloneNode(true));
            walk(wrapper, { ...ctx, depth: ctx.depth + 1 });
          });
        });
      } else {
        // Stray inline element at block level.
        const runs = runsOf({ childNodes: [el] });
        if (runs.length) paragraphs.push(new Paragraph({ children: runs, indent }));
      }
    });
  };
  walk(html.body, { depth: 0, quote: false });

  const header = [];
  if (title) header.push(new Paragraph({ style: TITLE_STYLE_ID, children: [new TextRun(title)] }));
  if (effectiveDate) header.push(new Paragraph({ style: DATE_STYLE_ID, children: [new TextRun(`Effective date: ${effectiveDate}`)] }));

  const doc = new Document({
    creator: 'Vyoma Linguistic Labs Foundation',
    title: title || 'Legal document',
    styles: {
      default: { document: { run: { font: 'Calibri', size: 22 } } },
      paragraphStyles: [
        { id: TITLE_STYLE_ID, name: LEGAL_DOCX_TITLE_STYLE, basedOn: 'Normal', next: 'Normal', run: { bold: true, size: 36, color: '1D3A6E' }, paragraph: { spacing: { after: 160 } } },
        { id: DATE_STYLE_ID, name: LEGAL_DOCX_DATE_STYLE, basedOn: 'Normal', next: 'Normal', run: { color: '555555', size: 20 }, paragraph: { spacing: { after: 240 } } },
      ],
    },
    numbering: { config: numberingConfigs },
    sections: [{ children: [...header, ...paragraphs] }],
  });
  // Explicit Word MIME type so the browser and OS recognise the file.
  const blob = await Packer.toBlob(doc);
  return new Blob([blob], { type: DOCX_MIME });
}
