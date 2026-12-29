'use client';

import { useEffect, useRef, useState } from 'react';
import { useContentEditor } from '@/lib/useContentEditor';
import { useAdminAuth } from '@/lib/AdminAuthContext';
import { RevisionSafetyNotices, restoreConfirmationMessage } from '@/components/admin/cms/RevisionSafetyNotices';
import { ConfirmDialog } from '@/components/admin/ui/ConfirmDialog';
import { LegalPageLayout } from '@/components/sections/legal/LegalPageLayout';
import { validateLegalDraft, legalShrinkWarning, legalDownloadBaseName, MIN_LEGAL_TEXT_LENGTH } from '@/lib/legalContentGuards.mjs';
import { convertLegalDocx } from '@/lib/legalDocumentImport';
import { buildLegalDocxBlob } from '@/lib/legalDocumentExport';
// The same download helper Marketing Analytics and department reports use.
import { saveBlob } from '@/lib/departmentFormat';
import { LegalRichTextEditor } from './LegalRichTextEditor';

// The copy the public page shows while no CMS record exists (the same
// built-in documents services/pageService.js falls back to). Loaded into the
// editor only when the CMS has no Privacy/Terms content at all, so the first
// Save draft / Publish stores the existing legal text unchanged instead of
// starting from a blank page. Nothing is written until an admin saves.
const BUILT_IN_LEGAL_COPY = {
  'pages/privacy': () => import('@/lib/mockData/privacy'),
  'pages/terms': () => import('@/lib/mockData/terms'),
};

const toolButton =
  'rounded-md border border-[var(--border-subtle)] bg-white px-3 py-1.5 font-sans text-xs font-semibold text-charcoal hover:border-vyoma-blue disabled:opacity-60';

// Batch 2 (Privacy/Terms): a single-document editor, not the multi-section
// ContentEditorShell pattern (Home/Donate/Media/etc.) — these two pages are
// one cohesive legal document each, not several independently-toggled
// fields, so there is nothing to usefully split into tabs. Reuses
// useContentEditor directly for its draft/publish/unpublish/revision-
// history logic (save-before-publish, revision conflict protection, public
// cache refresh, audit log), just with a flat form instead of
// ContentEditorShell's section/tab abstraction.
export function LegalPageEditor({ pageLabel, type, publicPath }) {
  const {
    doc,
    draftValue,
    setSectionValue,
    revisions,
    loading,
    error,
    busy,
    saveDraft,
    publish,
    unpublish,
    restore,
    conflict,
    reloadLatest,
    keepEditsAgainstLatest,
    pendingDepartmentDrafts,
  } = useContentEditor(type);
  const { apiFetch, apiFetchBlob } = useAdminAuth();
  const [confirmUnpublish, setConfirmUnpublish] = useState(false);
  const [confirmRestore, setConfirmRestore] = useState(null);
  const [confirmShrink, setConfirmShrink] = useState(null);
  const [usingBuiltInCopy, setUsingBuiltInCopy] = useState(false);
  const [builtInError, setBuiltInError] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [fileBusy, setFileBusy] = useState(null);
  const [fileMessage, setFileMessage] = useState(null);
  const [importPreview, setImportPreview] = useState(null);
  const fileInputRef = useRef(null);
  const setSectionValueRef = useRef(setSectionValue);
  setSectionValueRef.current = setSectionValue;

  const recordMissing = !loading && !error && doc != null && doc.data == null && doc.draftData == null;
  const needsBuiltInCopy = recordMissing && draftValue == null;

  // No CMS record yet: start from the built-in copy the public page shows.
  // Checked after EVERY render (no dependency list): useContentEditor can
  // load twice on first open, and the second, empty result (often a 304
  // that returns the same cached document object) can land in the same
  // render as the copy and clear it, with no dependency changing. Re-checking
  // each render re-applies the copy whenever the record is missing and the
  // editor is empty; one load runs at a time, and a copy that arrives after a
  // real record has loaded is discarded.
  const needsBuiltInCopyRef = useRef(needsBuiltInCopy);
  needsBuiltInCopyRef.current = needsBuiltInCopy;
  const builtInCopyLoadingRef = useRef(false);
  useEffect(() => {
    if (!needsBuiltInCopy || builtInCopyLoadingRef.current) return;
    const loader = BUILT_IN_LEGAL_COPY[type];
    if (!loader) return;
    builtInCopyLoadingRef.current = true;
    loader()
      .then((m) => {
        builtInCopyLoadingRef.current = false;
        if (!needsBuiltInCopyRef.current) return;
        const set = setSectionValueRef.current;
        set('TITLE', m.TITLE || pageLabel);
        set('EFFECTIVE_DATE', m.EFFECTIVE_DATE ?? null);
        set('BODY', m.BODY || '');
        set('SEO', m.SEO || { title: m.TITLE || pageLabel, description: null, canonical: publicPath, ogImage: null });
        setUsingBuiltInCopy(true);
      })
      .catch(() => {
        builtInCopyLoadingRef.current = false;
        setBuiltInError('The existing legal text could not be loaded into the editor. Reload the page.');
      });
  });

  // Once the CMS holds a record (after the first save/publish) the notice goes.
  useEffect(() => {
    if (doc && (doc.data != null || doc.draftData != null)) setUsingBuiltInCopy(false);
  }, [doc]);

  const validate = (data) => validateLegalDraft(data);

  const handlePublish = () => {
    if (validateLegalDraft(draftValue)) return publish(validate);
    const shrink = legalShrinkWarning(draftValue, doc?.data);
    if (shrink) return setConfirmShrink(shrink);
    return publish(validate);
  };

  const baseName = legalDownloadBaseName(type);

  const downloadDocx = async () => {
    setFileBusy('docx');
    setFileMessage(null);
    try {
      const blob = await buildLegalDocxBlob({ title: draftValue?.TITLE, effectiveDate: draftValue?.EFFECTIVE_DATE, body: draftValue?.BODY });
      saveBlob({ blob, filename: `${baseName}.docx` });
    } catch {
      setFileMessage({ tone: 'error', text: 'The Word document could not be created. Please try again.' });
    } finally {
      setFileBusy(null);
    }
  };

  const downloadPdf = async () => {
    setFileBusy('pdf');
    setFileMessage(null);
    try {
      const { blob } = await apiFetchBlob('/admin/content/legal/pdf', {
        method: 'POST',
        body: { type, title: draftValue?.TITLE || '', effectiveDate: draftValue?.EFFECTIVE_DATE || '', html: draftValue?.BODY || '' },
      });
      // Fixed name chosen here, like the DOCX (the Backend sends the same name in
      // Content-Disposition, but the download never depends on reading it).
      saveBlob({ blob, filename: `${baseName}.pdf` });
    } catch (err) {
      setFileMessage({ tone: 'error', text: err?.message || 'The PDF could not be created. Please try again.' });
    } finally {
      setFileBusy(null);
    }
  };

  const onFileChosen = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setFileBusy('upload');
    setFileMessage(null);
    try {
      const converted = await convertLegalDocx(file);
      const sanitized = await apiFetch('/admin/content/legal/sanitize', { method: 'POST', body: { type, html: converted.body } });
      setImportPreview({
        fileName: file.name,
        title: converted.title,
        effectiveDate: converted.effectiveDate,
        html: sanitized.html,
        textLength: sanitized.textLength,
        warnings: converted.warnings,
      });
    } catch (err) {
      setFileMessage({ tone: 'error', text: err?.message || 'The document could not be imported.' });
    } finally {
      setFileBusy(null);
    }
  };

  const applyImport = () => {
    if (!importPreview) return;
    setSectionValue('BODY', importPreview.html);
    if (importPreview.title) setSectionValue('TITLE', importPreview.title);
    if (importPreview.effectiveDate) setSectionValue('EFFECTIVE_DATE', importPreview.effectiveDate);
    setFileMessage({
      tone: 'info',
      text: `Imported "${importPreview.fileName}" into the editor. Nothing is saved or published yet: review it, then Save draft or Publish.`,
    });
    setImportPreview(null);
  };

  const importTooShort = importPreview && importPreview.textLength < MIN_LEGAL_TEXT_LENGTH;

  return (
    <div className="mx-auto mt-8 max-w-[900px] px-4 pb-16">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-sans text-h2 font-bold text-vyoma-blue">{pageLabel}</h1>
          {doc && (
            <p className="font-sans text-sm text-charcoal/60">
              Status: <strong>{usingBuiltInCopy ? 'Not yet stored in CMS' : doc.status}</strong>
              {doc.draftData != null && ' · unpublished draft changes pending'}
              {' · '}
              <a href={publicPath} target="_blank" rel="noopener noreferrer" className="text-vyoma-blue underline">
                View public page
              </a>
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy === 'draft' || !draftValue}
            onClick={() => saveDraft(validate)}
            className="rounded-md bg-vyoma-blue px-4 py-2 font-sans text-sm font-semibold text-white disabled:opacity-60"
          >
            {busy === 'draft' ? 'Saving…' : 'Save draft'}
          </button>
          <button
            type="button"
            disabled={busy === 'publish' || !draftValue}
            onClick={handlePublish}
            className="rounded-md border border-green-700 px-4 py-2 font-sans text-sm font-semibold text-green-700 disabled:opacity-60"
          >
            {busy === 'publish' ? 'Publishing…' : 'Publish'}
          </button>
          <button
            type="button"
            disabled={busy === 'unpublish' || doc?.status !== 'published'}
            onClick={() => setConfirmUnpublish(true)}
            className="rounded-md border border-red-400 px-4 py-2 font-sans text-sm font-semibold text-red-600 disabled:opacity-60"
          >
            {busy === 'unpublish' ? 'Unpublishing…' : 'Unpublish'}
          </button>
        </div>
      </div>

      {loading && <p className="font-sans text-sm text-charcoal/60">Loading…</p>}
      {error && <p className="font-sans text-sm text-red-600">{error}</p>}
      {builtInError && <p className="font-sans text-sm text-red-600">{builtInError}</p>}
      <RevisionSafetyNotices
        pendingDepartmentDrafts={pendingDepartmentDrafts}
        conflict={conflict}
        busy={busy}
        onReloadLatest={reloadLatest}
        onKeepEdits={keepEditsAgainstLatest}
      />

      {usingBuiltInCopy && (
        <div role="status" className="mb-4 rounded-md border border-amber-300 bg-amber-50 p-3 font-sans text-sm text-charcoal">
          <strong>Not yet stored in the CMS.</strong> The editor shows the existing {pageLabel} exactly as the public page displays it today.
          Save draft stores it for review without changing the public page; Publish makes the CMS copy live.
        </div>
      )}

      {!loading && !error && !draftValue && !builtInError && (
        <p className="font-sans text-sm text-charcoal/60">Loading the existing {pageLabel}…</p>
      )}

      {!loading && draftValue && (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-sky-mist/30 p-3">
            <span className="mr-1 font-sans text-xs font-bold text-charcoal/60">Document</span>
            <button type="button" className={toolButton} disabled={!!fileBusy} onClick={downloadDocx}>
              {fileBusy === 'docx' ? 'Preparing…' : 'Download DOCX'}
            </button>
            <button type="button" className={toolButton} disabled={!!fileBusy} onClick={downloadPdf}>
              {fileBusy === 'pdf' ? 'Preparing…' : 'Download PDF'}
            </button>
            <button type="button" className={toolButton} disabled={!!fileBusy} onClick={() => fileInputRef.current?.click()}>
              {fileBusy === 'upload' ? 'Reading document…' : 'Upload DOCX'}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className="hidden"
              aria-label={`Upload a replacement ${pageLabel} (.docx)`}
              onChange={onFileChosen}
            />
            <button type="button" className={toolButton} onClick={() => setShowPreview((v) => !v)} aria-pressed={showPreview}>
              {showPreview ? 'Back to editor' : 'Preview'}
            </button>
            <span className="font-sans text-xs text-charcoal/60">Downloads use the content currently in the editor, including unsaved changes.</span>
          </div>
          {fileMessage && (
            <p
              role={fileMessage.tone === 'error' ? 'alert' : 'status'}
              className={`mb-4 font-sans text-sm ${fileMessage.tone === 'error' ? 'text-red-600' : 'text-green-800'}`}
            >
              {fileMessage.text}
            </p>
          )}

          {showPreview ? (
            <div className="mb-8 overflow-hidden rounded-md border border-[var(--border-subtle)]" data-testid="legal-preview">
              <p className="border-b border-[var(--border-subtle)] bg-sky-mist/40 px-3 py-2 font-sans text-xs font-semibold text-charcoal/70">
                Preview of the editor content as it will appear on {publicPath} (not saved or published)
              </p>
              <LegalPageLayout title={draftValue.TITLE} effectiveDate={draftValue.EFFECTIVE_DATE} body={draftValue.BODY || ''} />
            </div>
          ) : (
            <>
              <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor={`${type}-title`} className="mb-1 block font-sans text-xs font-bold text-charcoal/60">
                    Title
                  </label>
                  <input
                    id={`${type}-title`}
                    type="text"
                    maxLength={200}
                    value={draftValue.TITLE || ''}
                    onChange={(e) => setSectionValue('TITLE', e.target.value)}
                    className="w-full rounded-md border border-[var(--border-subtle)] px-3 py-2 font-sans text-sm text-charcoal"
                  />
                </div>
                <div>
                  <label htmlFor={`${type}-effective-date`} className="mb-1 block font-sans text-xs font-bold text-charcoal/60">
                    Effective date (optional)
                  </label>
                  <input
                    id={`${type}-effective-date`}
                    type="text"
                    maxLength={60}
                    value={draftValue.EFFECTIVE_DATE || ''}
                    onChange={(e) => setSectionValue('EFFECTIVE_DATE', e.target.value || null)}
                    placeholder="e.g. 01 Jan 2023"
                    className="w-full rounded-md border border-[var(--border-subtle)] px-3 py-2 font-sans text-sm text-charcoal"
                  />
                  <p className="mt-1 font-sans text-xs text-charcoal/60">Shown above the policy text. Leave blank if the body already states the date.</p>
                </div>
              </div>

              <div className="mb-8">
                <LegalRichTextEditor value={draftValue.BODY} onChange={(v) => setSectionValue('BODY', v)} />
              </div>
            </>
          )}

          <div className="mb-8 rounded-md border border-[var(--border-subtle)] p-4">
            <h2 className="mb-3 font-sans text-sm font-bold text-charcoal">SEO</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-sans text-xs font-bold text-charcoal/60">Meta title</label>
                <input
                  type="text"
                  value={draftValue.SEO?.title || ''}
                  onChange={(e) => setSectionValue('SEO', { ...draftValue.SEO, title: e.target.value })}
                  className="w-full rounded-md border border-[var(--border-subtle)] px-3 py-2 font-sans text-sm text-charcoal"
                />
              </div>
              <div>
                <label className="mb-1 block font-sans text-xs font-bold text-charcoal/60">Meta description</label>
                <input
                  type="text"
                  value={draftValue.SEO?.description || ''}
                  onChange={(e) => setSectionValue('SEO', { ...draftValue.SEO, description: e.target.value })}
                  className="w-full rounded-md border border-[var(--border-subtle)] px-3 py-2 font-sans text-sm text-charcoal"
                />
              </div>
            </div>
          </div>

          <div className="rounded-md border border-[var(--border-subtle)] p-4">
            <h2 className="mb-3 font-sans text-sm font-bold text-charcoal">Revision history</h2>
            {!revisions.length && <p className="font-sans text-sm text-charcoal/60">No revisions yet — publish once to create the first one.</p>}
            <ul className="flex flex-col gap-2">
              {revisions.map((r) => (
                <li key={r._id} className="flex items-center justify-between rounded-md border border-[var(--border-subtle)] px-3 py-2">
                  <span className="font-sans text-sm text-charcoal">
                    v{r.version} · {r.action} · {new Date(r.createdAt).toLocaleString()} · {r.publishedByEmail}
                  </span>
                  <button
                    type="button"
                    disabled={busy === r._id}
                    onClick={() => setConfirmRestore({ ...r, reviewedToken: pendingDepartmentDrafts?.confirmationToken })}
                    className="font-sans text-xs font-semibold text-vyoma-blue disabled:opacity-60"
                  >
                    {busy === r._id ? 'Restoring…' : 'Restore'}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}

      {importPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-labelledby="legal-import-title">
          <div className="flex max-h-[90vh] w-full max-w-[960px] flex-col overflow-hidden rounded-lg bg-white shadow-xl">
            <div className="border-b border-[var(--border-subtle)] p-4">
              <h2 id="legal-import-title" className="font-sans text-lg font-bold text-vyoma-blue">
                Review imported document
              </h2>
              <p className="font-sans text-sm text-charcoal/70">
                {importPreview.fileName} · {importPreview.textLength.toLocaleString()} characters of text. This is exactly what will be placed in the
                editor. Nothing is saved or published until you choose to.
              </p>
              {importPreview.warnings.length > 0 && (
                <ul className="mt-2 list-disc pl-5 font-sans text-sm text-amber-800">
                  {importPreview.warnings.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
              )}
              {importTooShort && (
                <p role="alert" className="mt-2 font-sans text-sm font-semibold text-red-600">
                  The document is empty or too short (at least {MIN_LEGAL_TEXT_LENGTH} characters of text are required) and cannot be imported.
                </p>
              )}
            </div>
            <div className="overflow-y-auto" data-testid="legal-import-preview">
              <LegalPageLayout
                title={importPreview.title || draftValue?.TITLE}
                effectiveDate={importPreview.effectiveDate || draftValue?.EFFECTIVE_DATE}
                body={importPreview.html}
              />
            </div>
            <div className="flex flex-wrap justify-end gap-2 border-t border-[var(--border-subtle)] p-4">
              <button
                type="button"
                onClick={() => setImportPreview(null)}
                className="rounded-md border border-[var(--border-subtle)] px-4 py-2 font-sans text-sm font-semibold text-charcoal"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={importTooShort}
                onClick={applyImport}
                className="rounded-md bg-vyoma-blue px-4 py-2 font-sans text-sm font-semibold text-white disabled:opacity-60"
              >
                Replace editor content
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!confirmShrink}
        title={`Publish a much shorter ${pageLabel}?`}
        message={
          confirmShrink
            ? `The new text is ${confirmShrink.current.toLocaleString()} characters; the published version is ${confirmShrink.published.toLocaleString()}. Check that nothing was lost (for example, a partial document upload) before publishing.`
            : ''
        }
        confirmLabel="Publish anyway"
        onConfirm={() => {
          setConfirmShrink(null);
          publish(validate);
        }}
        onCancel={() => setConfirmShrink(null)}
      />
      <ConfirmDialog
        open={confirmUnpublish}
        title={`Unpublish ${pageLabel}?`}
        message="It will stop appearing on the public site immediately. Its content is kept and can be republished later."
        confirmLabel="Unpublish"
        onConfirm={() => {
          setConfirmUnpublish(false);
          unpublish();
        }}
        onCancel={() => setConfirmUnpublish(false)}
      />
      <ConfirmDialog
        open={!!confirmRestore}
        title={confirmRestore ? `Restore version ${confirmRestore.version}?` : ''}
        message={restoreConfirmationMessage(pendingDepartmentDrafts)}
        confirmLabel="Restore"
        onConfirm={() => {
          restore(confirmRestore, confirmRestore.reviewedToken);
          setConfirmRestore(null);
        }}
        onCancel={() => setConfirmRestore(null)}
      />
    </div>
  );
}
