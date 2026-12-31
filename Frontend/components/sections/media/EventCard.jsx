'use client';

import { useState } from 'react';
import { ImagePlaceholder } from '@/components/common/ImagePlaceholder';
import { SmartImage } from '@/components/common/SmartImage';
import { ZoomableImageModal } from '@/components/common/ZoomableImageModal';

// `imageUrl`/`link` are optional — absent is safe and intentional (e.g. a
// migrated legacy event whose original link is now dead): the placeholder
// photo and no "More Details" action are shown respectively, never a dead
// "#" link. Clicking a real photo opens ZoomableImageModal (with prev/next
// navigation across all photos if an event carries multiple images).
export function EventCard({ event }) {
  const [zoomIndex, setZoomIndex] = useState(null);
  const allImages = Array.isArray(event.images) && event.images.length
    ? event.images.map((url, idx) => ({
        url,
        caption: event.title,
        subtitle: event.images.length > 1 ? `Photo ${idx + 1} of ${event.images.length}${event.date ? ` · ${event.date}` : ''}` : event.date || '',
      }))
    : event.imageUrl
      ? [{ url: event.imageUrl, caption: event.title, subtitle: event.date || '' }]
      : [];

  return (
    <div className="overflow-hidden rounded-md border border-[var(--border-subtle)] bg-white transition-all duration-[var(--duration-normal)] ease-[var(--ease-standard)] hover:-translate-y-1 hover:border-vyoma-blue hover:shadow-hover motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <div className="relative h-[190px] border-b-[3px] border-b-amber-gold">
        {event.imageUrl ? (
          <button
            type="button"
            onClick={() => setZoomIndex(0)}
            aria-label={`Zoom image for ${event.title}`}
            className="group relative block h-full w-full cursor-zoom-in text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vyoma-blue"
          >
            <SmartImage src={event.imageUrl} alt={event.title} />
            {allImages.length > 1 && (
              <span className="absolute bottom-2 right-2 z-20 rounded-full bg-vyoma-blue-deep/85 px-2.5 py-0.5 font-sans text-[11px] font-bold text-white shadow-sm">
                +{allImages.length - 1} photos
              </span>
            )}
          </button>
        ) : (
          <ImagePlaceholder shape="rect" caption="Photo" />
        )}
      </div>
      <div className="p-5">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-block rounded-sm bg-sky-mist px-2.5 py-1 font-sans text-xs font-bold uppercase text-charcoal">
            {event.type}
          </span>
          <span className="font-sans text-[13px] text-charcoal/70">{event.date}</span>
        </div>
        <h3 className="mt-3 font-sans text-lg font-bold text-vyoma-blue">{event.title}</h3>
        {event.note && <p className="mt-2 font-sans text-[15px] text-charcoal">{event.note}</p>}
        {event.link && (
          <a href={event.link} target="_blank" rel="noopener noreferrer" className="link-underline mt-3 inline-block font-sans text-[15px] font-bold text-vyoma-blue">
            More Details →
          </a>
        )}
      </div>

      {zoomIndex !== null && allImages[zoomIndex]?.url && (
        <ZoomableImageModal
          open
          src={allImages[zoomIndex].url}
          alt={allImages[zoomIndex].caption || event.title}
          caption={allImages[zoomIndex].subtitle ? `${allImages[zoomIndex].caption} (${allImages[zoomIndex].subtitle})` : allImages[zoomIndex].caption}
          counterLabel={allImages.length > 1 ? `${zoomIndex + 1} / ${allImages.length}` : ''}
          onPrev={allImages.length > 1 ? () => setZoomIndex((idx) => (idx - 1 + allImages.length) % allImages.length) : null}
          onNext={allImages.length > 1 ? () => setZoomIndex((idx) => (idx + 1) % allImages.length) : null}
          onClose={() => setZoomIndex(null)}
        />
      )}
    </div>
  );
}
