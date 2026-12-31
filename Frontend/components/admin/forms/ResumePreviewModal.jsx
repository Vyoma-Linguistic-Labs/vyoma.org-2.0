'use client';

import { useEffect } from 'react';
import { saveBlob } from '@/lib/departmentFormat';

/** Inline modal for previewing an applicant's PDF resume without relying on async window.open popups. */
export function ResumePreviewModal({ preview, onClose }) {
  useEffect(() => {
    if (!preview?.url) return undefined;
    return () => {
      URL.revokeObjectURL(preview.url);
    };
  }, [preview]);

  if (!preview) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Resume preview: ${preview.filename}`}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/55 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-white shadow-xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-sky-tint/40 px-4 py-3">
          <div className="min-w-0">
            <h3 className="truncate font-sans text-sm font-bold text-vyoma-blue-deep">{preview.filename}</h3>
            {preview.applicantName && (
              <p className="font-sans text-xs text-charcoal/70">Applicant: {preview.applicantName}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <a
              href={preview.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md border border-vyoma-blue/30 bg-white px-3 py-1.5 font-sans text-xs font-semibold text-vyoma-blue hover:bg-sky-tint"
            >
              Open Tab
            </a>
            <button
              type="button"
              onClick={() => saveBlob({ blob: preview.blob, filename: preview.filename })}
              className="cursor-pointer rounded-md bg-vyoma-blue px-3 py-1.5 font-sans text-xs font-semibold text-white hover:bg-vyoma-blue-deep"
            >
              Download
            </button>
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-md border border-[var(--border-subtle)] bg-white px-3 py-1.5 font-sans text-xs font-semibold text-charcoal hover:bg-sky-mist"
            >
              Close
            </button>
          </div>
        </div>
        <iframe title={preview.filename} src={preview.url} className="h-full w-full flex-1 border-0 bg-neutral-100" />
      </div>
    </div>
  );
}
