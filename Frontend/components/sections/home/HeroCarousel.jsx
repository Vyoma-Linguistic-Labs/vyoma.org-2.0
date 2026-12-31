'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/common/Button';
import { ImagePlaceholder } from '@/components/common/ImagePlaceholder';
import { useModal } from '@/components/layout/ModalProvider';
import { resolveHeroSlideMedia } from '@/lib/heroSlideMedia.mjs';
import { DEFAULT_HOME_TEXT, resolveHeroSlideCaption } from '@/lib/homePageText.mjs';

// Phase B: slide count is now data-driven (was hardcoded `const N = 5`,
// which silently ignored any slide added/removed/reordered/hidden via the
// admin CMS). `slides` is expected pre-filtered to `active` items by the
// caller (Home page.js), same as every other section.
// `eyebrow` / `supportLabel` come from the CMS HOME_TEXT setting (resolved by
// the Home page): undefined -> today's text, '' -> that element is hidden.
export function HeroCarousel({ slides, eyebrow = DEFAULT_HOME_TEXT.heroEyebrow, supportLabel = DEFAULT_HOME_TEXT.heroSupportLabel }) {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [playingSlide, setPlayingSlide] = useState(null);
  const touchStartXRef = useRef(null);
  const { openDonate } = useModal();
  const n = slides.length;

  const goPrev = useCallback(() => {
    setPlayingSlide(null);
    setIdx((i) => (i - 1 + n) % n);
  }, [n]);

  const goNext = useCallback(() => {
    setPlayingSlide(null);
    setIdx((i) => (i + 1) % n);
  }, [n]);

  useEffect(() => {
    if (paused || hovering || n === 0) return;
    if (n === 1) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % n), 7000);
    return () => clearInterval(t);
  }, [paused, hovering, n]);

  if (n === 0) return null;
  const currentIdx = idx % n;
  const slide = slides[currentIdx];
  const caption = resolveHeroSlideCaption(slide);
  // The caption row is removed only when an admin saved an empty caption;
  // otherwise it renders exactly as on main (even if alt/heading are empty).
  const showCaption = Boolean(caption) || typeof slide?.caption !== 'string';

  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    const startX = touchStartXRef.current;
    const endX = e.changedTouches?.[0]?.clientX ?? null;
    touchStartXRef.current = null;
    if (startX === null || endX === null || n <= 1) return;
    const delta = endX - startX;
    if (Math.abs(delta) < 40) return;
    if (delta > 0) goPrev();
    else goNext();
  };

  return (
    <section className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-sky-tint px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,var(--color-sky-mist),transparent_65%)]"
      />

      <div className="relative mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-7 lg:grid-cols-[0.95fr_1.15fr] lg:gap-10">
        <div className="min-w-0">
          {eyebrow && (
            <div className="mb-2.5 inline-flex items-center gap-2 rounded-full border border-vyoma-blue/15 bg-white/90 px-3 py-0.5 font-sans text-[11px] font-bold uppercase tracking-eyebrow text-teal shadow-xs backdrop-blur-sm">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-gold" />
              <span>{eyebrow}</span>
            </div>
          )}

          <h1
            key={currentIdx}
            className="break-words font-display text-2xl font-semibold leading-[1.14] tracking-tight text-vyoma-blue-deep transition-opacity duration-500 sm:text-3xl lg:text-[38px]"
          >
            {slide.heading}
          </h1>

          <div
            aria-hidden="true"
            className="mt-3 h-1 w-14 rounded-full bg-gradient-to-r from-vyoma-blue via-teal to-amber-gold"
          />

          <p className="mt-3 max-w-[490px] break-words font-sans text-[15px] leading-relaxed text-charcoal/80 sm:text-base">
            {slide.body}
          </p>

          {(slide.cta?.label || supportLabel) && (
            <div className="mt-5 flex flex-wrap gap-3">
              {slide.cta?.label && (
                <Button
                  href={slide.cta.href}
                  target={slide.cta.external ? '_blank' : undefined}
                  rel={slide.cta.external ? 'noopener noreferrer' : undefined}
                  variant="solid"
                  size="lg"
                  className="max-w-full whitespace-normal sm:whitespace-nowrap"
                >
                  {slide.cta.label}
                </Button>
              )}
              {supportLabel && (
                <Button
                  variant="donation"
                  size="lg"
                  className="max-w-full whitespace-normal sm:whitespace-nowrap"
                  onClick={openDonate}
                >
                  {supportLabel}
                </Button>
              )}
            </div>
          )}
        </div>

        <div className="min-w-0">
          <div
            onMouseEnter={() => setHovering(true)}
            onMouseLeave={() => setHovering(false)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') goPrev();
              else if (e.key === 'ArrowRight') goNext();
            }}
            className="group overflow-hidden rounded-2xl border border-vyoma-blue/15 bg-white shadow-[0_18px_45px_-12px_rgba(0,51,136,0.18)]"
          >
            {/* Clean Unobstructed Photo Stage */}
            <div className="relative aspect-[16/9] max-h-[320px] w-full overflow-hidden bg-sky-mist">
              {slides.map((s, i) => {
                const isActive = i === currentIdx;
                const media = resolveHeroSlideMedia(s);
                const isPlayingEmbed = media.kind === 'embed' && isActive && (playingSlide === i || !media.posterUrl);
                return (
                  <div
                    key={i}
                    className="absolute inset-0 transition-all duration-700 ease-out motion-reduce:transition-none"
                    style={{
                      opacity: isActive ? 1 : 0,
                      transform: isActive ? 'scale(1)' : 'scale(1.03)',
                      pointerEvents: isActive ? 'auto' : 'none',
                    }}
                  >
                    {media.kind === 'embed' ? (
                      isPlayingEmbed ? (
                        <iframe
                          src={`${media.embedUrl}${playingSlide === i ? '?autoplay=1&rel=0' : '?rel=0'}`}
                          title={media.alt || `Hero video ${i + 1}`}
                          className="h-full w-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : (
                        <div className="relative h-full w-full">
                          <ImagePlaceholder
                            src={media.posterUrl}
                            alt={media.alt || s.heading}
                            caption={`Hero video ${i + 1}`}
                            shape="rect"
                            fit="cover"
                            sizes="(max-width: 1024px) 100vw, 660px"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setPaused(true);
                              setPlayingSlide(i);
                            }}
                            aria-label={`Play hero video: ${s.heading || `Slide ${i + 1}`}`}
                            className="absolute inset-0 flex cursor-pointer items-center justify-center bg-black/25 transition-colors hover:bg-black/40"
                          >
                            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/95 text-vyoma-blue shadow-lg transition-transform hover:scale-110">
                              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                <path d="M8 5.14v14l11-7-11-7z" />
                              </svg>
                            </span>
                          </button>
                        </div>
                      )
                    ) : media.kind === 'video' ? (
                      isActive ? (
                        <video
                          controls
                          playsInline
                          muted
                          poster={media.posterUrl || undefined}
                          src={media.src}
                          onPlay={() => setPaused(true)}
                          className="h-full w-full bg-black object-cover"
                        />
                      ) : (
                        <ImagePlaceholder
                          src={media.posterUrl}
                          alt={media.alt || s.heading}
                          caption={`Hero video ${i + 1}`}
                          shape="rect"
                          fit="cover"
                          sizes="(max-width: 1024px) 100vw, 660px"
                        />
                      )
                    ) : (
                      <ImagePlaceholder
                        src={s.image?.url}
                        alt={s.image?.alt || s.heading}
                        caption={`Hero photo ${i + 1}`}
                        shape="rect"
                        fit="cover"
                        sizes="(max-width: 1024px) 100vw, 660px"
                      />
                    )}
                  </div>
                );
              })}

              {n > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous photo"
                    className="hidden sm:flex absolute left-3 top-1/2 z-[2] h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-black/45 text-base text-white shadow-card backdrop-blur-md transition-all duration-[var(--duration-fast)] hover:scale-110 hover:border-sky-accent hover:bg-vyoma-blue focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:opacity-0 md:group-hover:opacity-100"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m15 18-6-6 6-6" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next photo"
                    className="hidden sm:flex absolute right-3 top-1/2 z-[2] h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-black/45 text-base text-white shadow-card backdrop-blur-md transition-all duration-[var(--duration-fast)] hover:scale-110 hover:border-sky-accent hover:bg-vyoma-blue focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:opacity-0 md:group-hover:opacity-100"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m9 18 6-6-6-6" />
                    </svg>
                  </button>
                </>
              )}
            </div>

            {/* Seam Progress Bar */}
            <div aria-hidden="true" className="h-[3px] w-full bg-sky-tint">
              {!paused && !hovering && (
                <div
                  key={currentIdx}
                  className="hero-slide-progress-bar h-full w-full bg-gradient-to-r from-vyoma-blue via-teal to-amber-gold"
                />
              )}
            </div>

            {/* Integrated Caption + Controls Bar */}
            {/* Caption: the slide's own caption when set in Admin; never set ->
                the photo alt text (else heading), as before; saved empty ->
                no caption (the controls stay). */}
            <div
              className={`flex flex-col gap-2.5 bg-white px-3.5 py-2.5 sm:flex-row sm:items-center sm:gap-3 sm:px-4 ${
                showCaption ? 'sm:justify-between' : 'sm:justify-end'
              }`}
            >
              {showCaption && (
                <div className="flex min-w-0 items-start gap-2 sm:items-center">
                  <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-amber-gold sm:mt-0" />
                  <span className="min-w-0 font-sans text-xs font-semibold leading-snug text-vyoma-blue-deep sm:truncate sm:text-[13px]">
                    {caption}
                  </span>
                </div>
              )}

              <div className="flex shrink-0 items-center justify-between gap-2 sm:justify-end">
                {n > 1 && (
                  <div className="flex items-center gap-1.5 sm:hidden">
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Previous slide"
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-vyoma-blue/20 bg-sky-mist/60 text-vyoma-blue transition-colors hover:bg-vyoma-blue hover:text-white"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m15 18-6-6 6-6" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Next slide"
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-vyoma-blue/20 bg-sky-mist/60 text-vyoma-blue transition-colors hover:bg-vyoma-blue hover:text-white"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m9 18 6-6-6-6" />
                      </svg>
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPaused((p) => !p)}
                    aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
                    className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-vyoma-blue/10 p-0 text-[10px] text-vyoma-blue transition-all duration-[var(--duration-fast)] hover:bg-vyoma-blue hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vyoma-blue"
                  >
                    {paused ? (
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M8 5.14v14l11-7-11-7z" />
                      </svg>
                    ) : (
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <rect x="6" y="4" width="4" height="16" rx="1" />
                        <rect x="14" y="4" width="4" height="16" rx="1" />
                      </svg>
                    )}
                  </button>

                  <div className="h-3.5 w-px bg-[var(--border-subtle)]" aria-hidden="true" />

                  <div className="flex items-center gap-1.5">
                    {slides.map((s, i) => {
                      const active = i === currentIdx;
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => {
                            setPlayingSlide(null);
                            setIdx(i);
                          }}
                          aria-label={`Show photo ${i + 1}`}
                          title={s.heading}
                          aria-current={active ? 'true' : undefined}
                          className={`relative h-2 cursor-pointer overflow-hidden rounded-full transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vyoma-blue ${
                            i === idx ? 'w-5 bg-vyoma-blue' : 'w-2 bg-vyoma-blue/30 hover:bg-vyoma-blue/55'
                          }`}
                        >
                          {active && (
                            <span
                              className={`block h-full w-full rounded-full bg-gradient-to-r from-vyoma-blue to-teal ${
                                !paused && !hovering ? 'hero-slide-progress-bar' : ''
                              }`}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
