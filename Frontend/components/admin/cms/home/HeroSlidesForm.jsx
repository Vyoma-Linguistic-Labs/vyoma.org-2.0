'use client';

import { RepeatableList } from '@/components/admin/ui/RepeatableList';
import { ImageField } from '@/components/admin/ui/ImageField';
import { LinkField } from '@/components/admin/ui/LinkField';
import { resolveHeroSlideMedia } from '@/lib/heroSlideMedia.mjs';
import { heroSlideCaptionFallback } from '@/lib/homePageText.mjs';

// Optional per-slide `caption` (H-03): missing -> the public caption bar keeps
// showing the photo alt text (else heading); '' -> no caption; text -> text.
const hasOwnCaption = (item) => typeof item?.caption === 'string';
const heroSlideCaptionFieldValue = (item) => (hasOwnCaption(item) ? item.caption : heroSlideCaptionFallback(item));

const inputClass =
  'w-full rounded-md border border-[var(--border-subtle)] px-2.5 py-1.5 font-sans text-sm text-charcoal';

const NEW_SLIDE = {
  heading: '',
  body: '',
  mediaType: 'image',
  image: null,
  videoUrl: '',
  cta: { label: '', href: '', external: false },
  active: true,
};

function effectiveMediaType(item) {
  if (item?.mediaType === 'video' || (!item?.mediaType && item?.videoUrl)) return 'video';
  return 'image';
}

export function HeroSlidesForm({ value, onChange }) {
  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-vyoma-blue/20 bg-sky-tint/50 px-3.5 py-2.5 font-sans text-xs text-charcoal/80">
        <strong className="text-vyoma-blue-deep">Slider Manager:</strong> Add images or videos using{' '}
        <strong>+ Add slide</strong>, set display order with <strong>↑ / ↓</strong>, hide/show slides with{' '}
        <strong>Visible</strong>, or remove a slide with <strong>Delete</strong>.
      </div>

      <RepeatableList
        items={value}
        onChange={onChange}
        newItemTemplate={NEW_SLIDE}
        addLabel="slide"
        itemLabel={(item, i) =>
          `Slide ${i + 1}: ${item.heading || (effectiveMediaType(item) === 'video' ? 'Video slide' : 'New slide')}`
        }
        renderItem={(item, onItemChange) => {
          const mediaType = effectiveMediaType(item);
          const resolved = resolveHeroSlideMedia({ ...item, mediaType });

          return (
            <div className="space-y-3">
              <div>
                <label className="mb-1 block font-sans text-xs font-bold text-charcoal/65">Slide Media Type</label>
                <div className="inline-flex rounded-md border border-[var(--border-subtle)] bg-sky-tint/50 p-0.5">
                  {[
                    { key: 'image', label: 'Image / Photo' },
                    { key: 'video', label: 'Video (YouTube / Vimeo / MP4)' },
                  ].map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => onItemChange({ ...item, mediaType: opt.key })}
                      className={`rounded px-3 py-1 font-sans text-xs font-semibold transition-colors ${
                        mediaType === opt.key ? 'bg-vyoma-blue text-white' : 'text-charcoal hover:text-vyoma-blue'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <input
                type="text"
                value={item.heading || ''}
                onChange={(e) => onItemChange({ ...item, heading: e.target.value })}
                placeholder="Heading"
                className={inputClass}
              />
              <textarea
                value={item.body || ''}
                onChange={(e) => onItemChange({ ...item, body: e.target.value })}
                placeholder="Subheading / body"
                rows={2}
                className={inputClass}
              />

              {mediaType === 'video' ? (
                <div className="space-y-2.5 rounded-lg border border-vyoma-blue/20 bg-sky-tint/35 p-3">
                  <div>
                    <label className="mb-1 block font-sans text-xs font-bold text-charcoal/70">
                      Video URL (YouTube, Vimeo, or direct .mp4 / .webm)
                    </label>
                    <input
                      type="url"
                      value={item.videoUrl || ''}
                      onChange={(e) => onItemChange({ ...item, mediaType: 'video', videoUrl: e.target.value })}
                      placeholder="https://www.youtube.com/watch?v=... or https://.../video.mp4"
                      className={`${inputClass} bg-white`}
                    />
                    {item.videoUrl?.trim() && (
                      <p
                        className={`mt-1 font-sans text-xs font-semibold ${
                          resolved.kind === 'invalid' ? 'text-red-600' : 'text-teal'
                        }`}
                      >
                        {resolved.kind === 'embed' && '✓ Valid YouTube / Vimeo embed detected'}
                        {resolved.kind === 'video' && '✓ Valid direct MP4 / WebM video detected'}
                        {resolved.kind === 'invalid' &&
                          'Enter a valid YouTube, Vimeo, or direct .mp4 / .webm video URL.'}
                      </p>
                    )}
                  </div>
                  <ImageField
                    label="Optional Video Cover / Poster Photo"
                    value={item.image}
                    onChange={(image) => onItemChange({ ...item, image })}
                  />
                </div>
              ) : (
                <ImageField
                  label="Slide Photo"
                  value={item.image}
                  onChange={(image) => onItemChange({ ...item, image })}
                />
              )}

              <div>
                <label className="mb-1 block font-sans text-xs font-bold text-charcoal/60">
                  Caption shown under the photo (optional)
                </label>
                <input
                  type="text"
                  value={heroSlideCaptionFieldValue(item)}
                  onChange={(e) => onItemChange({ ...item, caption: e.target.value })}
                  placeholder="Empty = no caption on the website"
                  maxLength={200}
                  className={inputClass}
                />
                <span className="mt-1 block font-sans text-xs text-charcoal/55">
                  {hasOwnCaption(item)
                    ? 'The alt text above stays the description for screen readers.'
                    : 'Not set: the website shows the photo alt text (or the heading) here.'}
                  {hasOwnCaption(item) && (
                    <>
                      {' '}
                      <button
                        type="button"
                        onClick={() => {
                          const rest = { ...item };
                          delete rest.caption;
                          onItemChange(rest);
                        }}
                        className="font-semibold text-vyoma-blue underline"
                      >
                        Use the photo alt text instead
                      </button>
                    </>
                  )}
                </span>
              </div>

              <div>
                <label className="mb-1 block font-sans text-xs font-bold text-charcoal/60">Call to action</label>
                <LinkField value={item.cta} onChange={(cta) => onItemChange({ ...item, cta })} />
              </div>
            </div>
          );
        }}
      />
    </div>
  );
}
