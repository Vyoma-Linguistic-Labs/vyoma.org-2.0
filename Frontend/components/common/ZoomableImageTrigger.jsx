'use client';

import { useState } from 'react';
import { ZoomableImageModal } from './ZoomableImageModal';

export function ZoomableImageTrigger({ src, alt, caption = '', className = '', children }) {
  const [open, setOpen] = useState(false);
  if (!src) return children;

  return (
    <>
      <div className={`group/zoom relative ${className}`}>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Open and zoom image: ${alt || 'image'}`}
          className="block h-full w-full cursor-zoom-in text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vyoma-blue"
        >
          {children}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-vyoma-blue-darker/80 px-2.5 py-1 font-sans text-[11px] font-semibold text-white opacity-90 shadow-sm backdrop-blur-xs transition-opacity group-hover/zoom:opacity-100"
          >
            <span>+ Zoom</span>
          </span>
        </button>
      </div>
      <ZoomableImageModal open={open} src={src} alt={alt} caption={caption} onClose={() => setOpen(false)} />
    </>
  );
}
