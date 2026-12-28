'use client';

import { useState } from 'react';
import { Button } from '@/components/common/Button';

/**
 * Interactive expandable grid for the homepage "What People Are Saying" section.
 * Accepts pre-rendered server card elements so all metadata, initials, and
 * ChildConsentNotice semantics stay intact on the server component.
 */
export function HomeTestimonialsGrid({ cards = [], initialCount = 3, step = 3 }) {
  const total = cards.length;
  const [visibleCount, setVisibleCount] = useState(() => Math.min(initialCount, total));

  const clampedVisible = Math.min(visibleCount, total);
  const visibleCards = cards.slice(0, clampedVisible);
  const remaining = Math.max(0, total - clampedVisible);
  const isExpanded = clampedVisible > initialCount;

  const handleShowMore = () => {
    setVisibleCount((prev) => Math.min(prev + step, total));
  };

  const handleShowLess = () => {
    setVisibleCount(Math.min(initialCount, total));
  };

  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{visibleCards}</div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        {remaining > 0 && (
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={handleShowMore}
            aria-label={`See ${Math.min(step, remaining)} more testimonials (${remaining} remaining)`}
            className="gap-2 bg-sky-tint/50 font-semibold text-vyoma-blue-deep hover:bg-sky-mist"
          >
            <span>See More</span>
            <span className="rounded-full bg-vyoma-blue/10 px-2 py-0.5 text-xs font-bold text-vyoma-blue">
              +{remaining}
            </span>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </Button>
        )}

        {isExpanded && (
          <button
            type="button"
            onClick={handleShowLess}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-white px-4 py-2 font-sans text-xs font-semibold text-charcoal/75 transition-colors hover:border-vyoma-blue/35 hover:text-vyoma-blue-deep"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="18 15 12 9 6 15" />
            </svg>
            <span>Show less</span>
          </button>
        )}

        {remaining === 0 && (
          <Button href="/media/testimonials" variant="outline" size="md">
            View all testimonials →
          </Button>
        )}
      </div>
    </>
  );
}
