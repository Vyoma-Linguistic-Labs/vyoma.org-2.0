'use client';

import { useEffect, useState } from 'react';

export function ExpandableDiagram({
  src,
  alt,
  caption = 'Click/Tap on the image to expand.',
  maxWidthClass = 'max-w-[780px]',
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!src) return null;

  return (
    <>
      <div className={`mx-auto w-full ${maxWidthClass}`}>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Expand diagram: ${alt || 'illustration'}`}
          className="group block w-full overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-white p-2 shadow-card transition-all duration-[var(--duration-fast)] hover:border-vyoma-blue/40 hover:shadow-hover"
        >
          <img
            src={src}
            alt={alt || ''}
            className="mx-auto h-auto w-full rounded-lg object-contain"
          />
          <span className="mt-2 inline-flex items-center justify-center gap-1.5 pb-1 font-sans text-xs font-medium text-charcoal/70 group-hover:text-vyoma-blue">
            <span>{caption}</span>
            <span aria-hidden="true">↗</span>
          </span>
        </button>
      </div>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={alt || 'Expanded diagram'}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] max-w-[94vw] overflow-auto rounded-xl bg-white p-3 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="sticky top-2 float-right mb-2 rounded-lg bg-vyoma-blue-deep px-3 py-1.5 font-sans text-xs font-semibold text-white hover:bg-vyoma-blue"
            >
              Close ×
            </button>
            <img src={src} alt={alt || ''} className="h-auto max-h-[82vh] w-auto max-w-full rounded-lg object-contain" />
          </div>
        </div>
      )}
    </>
  );
}
