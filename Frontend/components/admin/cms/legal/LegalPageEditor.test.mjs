import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const editor = readFileSync(new URL('./LegalPageEditor.jsx', import.meta.url), 'utf8');
const richText = readFileSync(new URL('./LegalRichTextEditor.jsx', import.meta.url), 'utf8');
const importer = readFileSync(new URL('../../../../lib/legalDocumentImport.js', import.meta.url), 'utf8');
const exporter = readFileSync(new URL('../../../../lib/legalDocumentExport.js', import.meta.url), 'utf8');

test('a missing CMS record loads the existing public legal copy instead of a blank editor', () => {
  assert.match(editor, /'pages\/privacy': \(\) => import\('@\/lib\/mockData\/privacy'\)/);
  assert.match(editor, /'pages\/terms': \(\) => import\('@\/lib\/mockData\/terms'\)/);
  assert.match(editor, /doc\.data == null && doc\.draftData == null/);
  assert.match(editor, /Not yet stored in the CMS/);
  assert.doesNotMatch(editor, /apiFetch\('\/admin\/content', \{ method: 'PUT'/, 'loading the built-in copy never writes by itself');
});

test('draft save, publish, revision conflict handling and cache refresh stay on the shared useContentEditor', () => {
  assert.match(editor, /useContentEditor\(type\)/);
  assert.match(editor, /saveDraft\(validate\)/);
  assert.match(editor, /publish\(validate\)/);
  assert.match(editor, /RevisionSafetyNotices/);
  assert.match(editor, /validateLegalDraft/);
  assert.match(editor, /legalShrinkWarning/);
  assert.doesNotMatch(editor, /\/admin\/content\/publish/, 'never publishes outside the shared save-then-publish flow');
});

test('an uploaded DOCX is sanitized by the Backend, previewed and never saved or published automatically', () => {
  assert.match(editor, /convertLegalDocx\(file\)/);
  assert.match(editor, /apiFetch\('\/admin\/content\/legal\/sanitize'/);
  assert.match(editor, /html: sanitized\.html/);
  assert.match(editor, /data-testid="legal-import-preview"/);
  const applyImport = editor.slice(editor.indexOf('const applyImport'), editor.indexOf('const importTooShort'));
  assert.doesNotMatch(applyImport, /saveDraft|publish\(|apiFetch/);
  assert.match(editor, /disabled=\{importTooShort\}/);
});

test('DOCX file checks reject wrong types, legacy .doc, empty and oversized files', () => {
  assert.match(importer, /MAX_LEGAL_DOCX_BYTES = 5 \* 1024 \* 1024/);
  assert.match(importer, /endsWith\('\.doc'\)/);
  assert.match(importer, /endsWith\('\.docx'\)/);
  assert.match(importer, /isZip\(arrayBuffer\)/);
  assert.match(importer, /convertImage: mammoth\.images\.imgElement\(\(\) => Promise\.resolve\(\{ src: '' \}\)\)/, 'images are never embedded');
  assert.match(importer, /await import\('mammoth'\)/, 'mammoth is loaded only when a document is uploaded');
  assert.ok(
    importer.indexOf('await checkDocxArchive(arrayBuffer)') > 0 && importer.indexOf('await checkDocxArchive(arrayBuffer)') < importer.indexOf("await import('mammoth')"),
    'the archive size/decompression guard runs before mammoth reads the file'
  );
});

test('DOCX export only emits http(s)/mailto links and is loaded on demand', () => {
  assert.match(exporter, /\/\^\(https\?:\|mailto:\)\/i\.test\(href\)/);
  assert.match(exporter, /await import\('docx'\)/);
});

test('PDF download posts the editor content to the admin-only Backend endpoint', () => {
  assert.match(editor, /apiFetchBlob\('\/admin\/content\/legal\/pdf', \{\s*method: 'POST'/);
});

test('the rich-text editor follows content replaced from outside (import, reload, restore)', () => {
  assert.match(richText, /lastEmittedRef/);
  assert.match(richText, /editor\.commands\.setContent\(next, \{ emitUpdate: false \}\)/);
});

test('presentation: blank spacer paragraphs are hidden in the view only, toolbar is sticky, text is readable', () => {
  assert.match(richText, /import \{ LegalBlankParagraphs \} from '\.\/legalBlankParagraphs'/);
  assert.match(richText, /LegalBlankParagraphs,\r?\n\s*\]/);
  assert.match(richText, /\[&_\.legal-blank-paragraph\]:hidden/, 'literal class so Tailwind generates it');
  assert.match(richText, /sticky top-0 z-10/);
  assert.match(richText, /\[&_\.ProseMirror\]:px-5 \[&_\.ProseMirror\]:py-5 sm:\[&_\.ProseMirror\]:px-6/);
  assert.match(richText, /text-base leading-\[1\.8\]/);
  assert.doesNotMatch(richText, /overflow-(y-)?(auto|scroll)|max-h-/, 'the page is the only scroll area (no nested scrollbar)');
  const plugin = readFileSync(new URL('./legalBlankParagraphs.js', import.meta.url), 'utf8');
  assert.match(plugin, /Decoration\.node\(/, 'a view decoration, never a document change');
  assert.doesNotMatch(plugin, /tr\.(delete|replace|insert)|setContent|appendTransaction/);
});

test('the built-in copy is re-applied after every load that finds no record (no stuck "Loading…")', () => {
  assert.match(editor, /builtInCopyLoadingRef/);
  assert.match(editor, /if \(!needsBuiltInCopyRef\.current\) return;/);
  const effect = editor.slice(editor.indexOf('const builtInCopyLoadingRef'), editor.indexOf('// Once the CMS holds a record'));
  assert.match(effect, /\}\);\r?\n\s*$/, 'the check runs after every render (no dependency list)');
});

test('downloads use the shared saveBlob helper with fixed names and extensions', () => {
  assert.match(editor, /import \{ saveBlob \} from '@\/lib\/departmentFormat'/);
  assert.match(editor, /const baseName = legalDownloadBaseName\(type\)/);
  assert.match(editor, /saveBlob\(\{ blob, filename: `\$\{baseName\}\.docx` \}\)/);
  assert.match(editor, /saveBlob\(\{ blob, filename: `\$\{baseName\}\.pdf` \}\)/);
  assert.doesNotMatch(editor, /downloadBlob/);
  assert.match(exporter, /new Blob\(\[blob\], \{ type: DOCX_MIME \}\)/);
  assert.match(exporter, /application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document/);
});
