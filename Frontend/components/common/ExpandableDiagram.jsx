'use client';

import { useState } from 'react';
import { ZoomableImageModal } from './ZoomableImageModal';

export function ExpandableDiagram({
  src,
  alt,
  caption = 'Click/Tap on the image to expand.',
  maxWidthClass = 'max-w-[780px]',
}) {
  const [open, setOpen] = useState(false);

  if (!src) return null;

  return (
    <>
      <div className={`mx-auto w-full ${maxWidthClass}`}>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Expand diagram: ${alt || 'illustration'}`}
          className="group block w-full cursor-zoom-in overflow-hidden rounded-2xl border border-vyoma-blue/15 bg-gradient-to-b from-sky-mist/55 to-white p-3 shadow-card transition-all duration-[var(--duration-fast)] hover:-translate-y-0.5 hover:border-vyoma-blue/40 hover:shadow-hover sm:p-4"
        >
          <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-white p-1.5">
            <img
              src={src}
              alt={alt || ''}
              className="mx-auto h-auto w-full rounded-lg object-contain transition-transform duration-300 group-hover:scale-[1.01]"
            />
          </div>
          <div className="mt-3 flex items-center justify-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-vyoma-blue/20 bg-sky-tint/80 px-3.5 py-1 font-sans text-xs font-semibold text-vyoma-blue-deep transition-colors group-hover:bg-vyoma-blue group-hover:text-white">
              <span>{caption}</span>
              <span aria-hidden="true">↗</span>
            </span>
          </div>
        </button>
      </div>

      <ZoomableImageModal open={open} src={src} alt={alt || 'Expanded diagram'} onClose={() => setOpen(false)} />
    </>
  );
}
