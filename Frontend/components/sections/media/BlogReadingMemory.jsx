'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  clearArticleMemory,
  clearBlogListMemory,
  getLastResumableArticle,
  getSavedBlogListMemory,
  saveBlogListMemory,
} from '@/lib/blogReadingMemory.mjs';

function buildCurrentHref({ category, tag, query, page }) {
  const params = new URLSearchParams();
  if (category) params.set('category', category);
  if (tag) params.set('tag', tag);
  if (query) params.set('q', query);
  if (page && page > 1) params.set('page', String(page));
  const qs = params.toString();
  return qs ? `/blog?${qs}` : '/blog';
}

export function BlogListMemoryBanner({ activeCategory = '', activeTag = '', activeQuery = '', currentPage = 1 }) {
  const router = useRouter();
  const [articleMemory, setArticleMemory] = useState(null);
  const [listMemory, setListMemory] = useState(null);
  const [dismissed, setDismissed] = useState(false);

  const currentHref = buildCurrentHref({
    category: activeCategory,
    tag: activeTag,
    query: activeQuery,
    page: currentPage,
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shouldResumeList = params.get('resumeList') === '1';

    if (shouldResumeList) {
      const savedList = getSavedBlogListMemory();
      if (savedList?.scrollY >= 120) {
        window.setTimeout(() => {
          window.scrollTo({ top: savedList.scrollY, behavior: 'smooth' });
        }, 120);
      }
      params.delete('resumeList');
      const cleaned = params.toString();
      window.history.replaceState(null, '', cleaned ? `${window.location.pathname}?${cleaned}` : window.location.pathname);
    }

    const lastArticle = getLastResumableArticle();
    const savedList = getSavedBlogListMemory();

    setArticleMemory(lastArticle);

    const hasDistinctBrowseState =
      savedList &&
      (savedList.href !== currentHref || (!shouldResumeList && savedList.scrollY >= 240));
    setListMemory(hasDistinctBrowseState ? savedList : null);
  }, [currentHref]);

  useEffect(() => {
    let timer = null;
    const persistBrowseState = () => {
      timer = null;
      const y = window.scrollY || 0;
      const hasFilters = Boolean(activeCategory || activeTag || activeQuery || currentPage > 1);
      if (y >= 220 || hasFilters) {
        saveBlogListMemory({
          href: currentHref,
          category: activeCategory,
          tag: activeTag,
          query: activeQuery,
          page: currentPage,
          scrollY: y,
        });
      }
    };

    const onScroll = () => {
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(persistBrowseState, 250);
    };

    persistBrowseState();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (timer) window.clearTimeout(timer);
    };
  }, [currentHref, activeCategory, activeTag, activeQuery, currentPage]);

  if (dismissed) return null;

  const hasArticle = Boolean(articleMemory);
  const hasList = Boolean(listMemory);
  if (!hasArticle && !hasList) return null;

  function handleResumeList() {
    if (!listMemory) return;
    setDismissed(true);
    if (listMemory.href === currentHref) {
      window.scrollTo({ top: listMemory.scrollY, behavior: 'smooth' });
      return;
    }
    const joiner = listMemory.href.includes('?') ? '&' : '?';
    router.push(`${listMemory.href}${joiner}resumeList=1`);
  }

  function handleStartFresh() {
    if (articleMemory?.slug) {
      clearArticleMemory(articleMemory.slug);
    }
    clearBlogListMemory();
    setArticleMemory(null);
    setListMemory(null);
    setDismissed(true);
    if (currentHref !== '/blog') {
      router.push('/blog');
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  const browseSummary = listMemory
    ? [
        listMemory.category ? `Category: ${listMemory.category}` : null,
        listMemory.query ? `Search: "${listMemory.query}"` : null,
        listMemory.page > 1 ? `Page ${listMemory.page}` : null,
      ]
        .filter(Boolean)
        .join(' · ') || 'Previous scroll position on All Posts'
    : '';

  return (
    <aside
      aria-label="Reading memory"
      className="mb-6 overflow-hidden rounded-2xl border border-vyoma-blue/20 bg-white shadow-sm"
    >
      <div aria-hidden="true" className="h-1 w-full bg-gradient-to-r from-vyoma-blue via-teal to-amber-gold" />
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-mist px-2.5 py-0.5 font-sans text-[10px] font-bold uppercase tracking-eyebrow text-vyoma-blue-deep">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-gold" />
              <span>Pick up where you left off</span>
            </span>
            {hasArticle && (
              <span className="rounded-full bg-sky-tint px-2 py-0.5 font-sans text-[11px] font-semibold text-teal tabular-nums">
                {articleMemory.pct}% read
              </span>
            )}
          </div>

          {hasArticle ? (
            <>
              <p className="mt-1.5 truncate font-display text-base font-semibold text-vyoma-blue-deep sm:text-[17px]">
                {articleMemory.title || 'Saved article'}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-3">
                <div className="h-1.5 w-32 overflow-hidden rounded-full bg-sky-mist">
                  <div
                    className="h-full rounded-full bg-vyoma-blue"
                    style={{ width: `${Math.max(6, articleMemory.pct)}%` }}
                  />
                </div>
                {articleMemory.sectionTitle && (
                  <span className="truncate font-sans text-xs text-charcoal/70">
                    Section: {articleMemory.sectionTitle}
                  </span>
                )}
              </div>
            </>
          ) : (
            <p className="mt-1.5 font-sans text-sm font-medium text-vyoma-blue-deep">
              Continue browsing: <span className="font-semibold">{browseSummary}</span>
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
          {hasArticle ? (
            <Link
              href={`/blog/${articleMemory.slug}?resume=1`}
              prefetch={false}
              className="inline-flex items-center gap-1.5 rounded-full bg-vyoma-blue px-4 py-2 font-sans text-xs font-semibold text-white shadow-xs transition-colors hover:bg-vyoma-blue-deep"
            >
              <span>Resume where you left</span>
              <span aria-hidden="true">→</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleResumeList}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-vyoma-blue px-4 py-2 font-sans text-xs font-semibold text-white shadow-xs transition-colors hover:bg-vyoma-blue-deep"
            >
              <span>Resume where you left</span>
              <span aria-hidden="true">→</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleStartFresh}
            className="inline-flex cursor-pointer items-center rounded-full border border-vyoma-blue/25 bg-sky-tint px-3.5 py-2 font-sans text-xs font-semibold text-vyoma-blue-deep transition-colors hover:bg-sky-mist"
          >
            Start from new
          </button>
        </div>
      </div>
    </aside>
  );
}
