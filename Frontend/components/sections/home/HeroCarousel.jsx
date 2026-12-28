'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/common/Button';
import { ImagePlaceholder } from '@/components/common/ImagePlaceholder';
import { useModal } from '@/components/layout/ModalProvider';

// Phase B: slide count is now data-driven (was hardcoded `const N = 5`,
// which silently ignored any slide added/removed/reordered/hidden via the
// admin CMS). `slides` is expected pre-filtered to `active` items by the
// caller (Home page.js), same as every other section.
export function HeroCarousel({ slides }) {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const touchStartXRef = useRef(null);
  const { openDonate } = useModal();
  const n = slides.length;

  const goPrev = useCallback(() => {
    setIdx((i) => (i - 1 + n) % n);
  }, [n]);

  const goNext = useCallback(() => {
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
    <section className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-sky-tint px-4 py-4 sm:px-6 sm:py-5 lg:py-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,var(--color-sky-mist),transparent_65%)]"
      />

      <div className="relative mx-auto grid max-w-[980px] grid-cols-1 items-center gap-6 lg:grid-cols-[1fr_1.08fr] lg:gap-8">
        <div className="min-w-0">
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-vyoma-blue/15 bg-white/85 px-2.5 py-0.5 font-sans text-[11px] font-bold uppercase tracking-eyebrow text-teal shadow-xs backdrop-blur-sm">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-gold" />
            <span>Saṃskṛta · Saṃskṛti · Saṃskāra</span>
          </div>

          <h1
            key={currentIdx}
            className="break-words font-display text-2xl font-semibold leading-[1.14] tracking-tight text-vyoma-blue-deep transition-opacity duration-500 sm:text-3xl lg:text-[34px]"
          >
            {slide.heading}
          </h1>

          <div
            aria-hidden="true"
            className="mt-2.5 h-0.5 w-11 rounded-full bg-gradient-to-r from-vyoma-blue via-teal to-amber-gold"
          />

          <p className="mt-2.5 max-w-[440px] break-words font-sans text-sm leading-relaxed text-charcoal/80 sm:text-[15px]">
            {slide.body}
          </p>

          <div className="mt-4 flex flex-wrap gap-2.5">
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
            <Button
              variant="donation"
              size="lg"
              className="max-w-full whitespace-normal sm:whitespace-nowrap"
              onClick={openDonate}
            >
              Support Vyoma
            </Button>
          </div>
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
            className="relative"
          >
            {/* Main Liquid-Glass Showcase Frame */}
            <div className="group relative rounded-2xl border border-white/95 bg-white/90 p-1.5 shadow-[0_18px_42px_-12px_rgba(0,51,136,0.2),0_4px_12px_rgba(0,113,190,0.08)] ring-1 ring-vyoma-blue/12 backdrop-blur-xl">
              <div className="relative aspect-[16/9] max-h-[250px] w-full overflow-hidden rounded-xl bg-sky-mist sm:aspect-[2/1]">
                {slides.map((s, i) => {
                  const isActive = i === currentIdx;
                  return (
                    <div
                      key={i}
                      className="absolute inset-0 transition-all duration-700 ease-out motion-reduce:transition-none"
                      style={{
                        opacity: isActive ? 1 : 0,
                        transform: isActive ? 'scale(1)' : 'scale(1.04)',
                        pointerEvents: isActive ? 'auto' : 'none',
                      }}
                    >
                      <ImagePlaceholder
                        src={s.image?.url}
                        alt={s.image?.alt || s.heading}
                        caption={`Hero photo ${i + 1}`}
                        shape="rect"
                        fit="cover"
                        sizes="(max-width: 1024px) 100vw, 560px"
                      />
                    </div>
                  );
                })}

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-24 bg-gradient-to-t from-vyoma-blue-darker/80 via-vyoma-blue-darker/25 to-transparent"
                />

                {n > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Previous photo"
                      className="absolute left-2.5 top-1/2 z-[2] flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-black/45 text-base text-white shadow-card backdrop-blur-md transition-all duration-[var(--duration-fast)] hover:scale-110 hover:border-sky-accent hover:bg-vyoma-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:h-9 sm:w-9 md:opacity-85 md:group-hover:opacity-100"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m15 18-6-6 6-6" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Next photo"
                      className="absolute right-2.5 top-1/2 z-[2] flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-black/45 text-base text-white shadow-card backdrop-blur-md transition-all duration-[var(--duration-fast)] hover:scale-110 hover:border-sky-accent hover:bg-vyoma-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:h-9 sm:w-9 md:opacity-85 md:group-hover:opacity-100"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m9 18 6-6-6-6" />
                      </svg>
                    </button>
                  </>
                )}

                {/* Floating Liquid-Glass HUD Caption Bar */}
                <div className="absolute inset-x-2 bottom-2 z-[2] overflow-hidden rounded-xl border border-white/25 bg-vyoma-blue-darker/60 px-3 py-1.5 text-white shadow-card backdrop-blur-xl">
                  <div className="flex min-w-0 items-center gap-2">
                    <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-amber-gold shadow-[0_0_8px_rgba(224,153,0,0.8)]" />
                    <span className="min-w-0 truncate font-sans text-xs font-medium text-white/95 sm:text-[13px]">
                      {slide.image?.alt || slide.heading}
                    </span>
                  </div>
                </div>

                {/* Crisp hairline progress ribbon */}
                <div aria-hidden="true" className="absolute inset-x-0 bottom-0 z-[3] h-[3px] bg-white/20">
                  {!paused && !hovering && (
                    <div
                      key={currentIdx}
                      className="hero-slide-progress-bar h-full w-full bg-gradient-to-r from-sky-accent via-white to-amber-gold"
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Trendy Segmented Frosted Dock */}
            <div className="mt-2.5 flex items-center justify-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-vyoma-blue/15 bg-white/90 px-3 py-1 shadow-card ring-1 ring-white backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-vyoma-blue/10 p-0 text-[10px] text-vyoma-blue transition-all duration-[var(--duration-fast)] hover:bg-vyoma-blue hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vyoma-blue"
                >
                  {paused ? (
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M8 5.14v14l11-7-11-7z" />
                    </svg>
                  ) : (
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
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
                        onClick={() => setIdx(i)}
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
    </section>
  );
}
