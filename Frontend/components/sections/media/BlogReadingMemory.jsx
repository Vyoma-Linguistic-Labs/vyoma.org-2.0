'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  clearArticleMemory,
  clearBlogListMemory,
  getLastResumableArticle,
  getSavedArticleMemory,
  getSavedBlogListMemory,
  getSavedBookmarks,
  isArticleBookmarked,
  removeArticleBookmark,
  saveBlogListMemory,
  toggleArticleBookmark,
} from '@/lib/blogReadingMemory.mjs';

function buildCurrentHref({ category, tag, query, sort, page }) {
  const params = new URLSearchParams();
  if (category) params.set('category', category);
  if (tag) params.set('tag', tag);
  if (query) params.set('q', query);
  if (sort && sort !== 'newest') params.set('sort', sort);
  if (page && page > 1) params.set('page', String(page));
  const qs = params.toString();
  return qs ? `/blog?${qs}` : '/blog';
}

function BookmarkIcon({ filled = false, className = 'h-3.5 w-3.5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
    </svg>
  );
}

export function BlogBookmarkButton({
  slug,
  title = '',
  category = '',
  excerpt = '',
  variant = 'card',
}) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!slug) return undefined;
    setSaved(isArticleBookmarked(slug));
    const onSync = () => setSaved(isArticleBookmarked(slug));
    window.addEventListener('vyoma:blog-bookmarks-changed', onSync);
    return () => window.removeEventListener('vyoma:blog-bookmarks-changed', onSync);
  }, [slug]);

  if (!slug) return null;

  const handleToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const res = toggleArticleBookmark({ slug, title, category, excerpt });
    setSaved(res.saved);
  };

  if (variant === 'toolbar') {
    return (
      <button
        type="button"
        onClick={handleToggle}
        aria-pressed={saved}
        aria-label={saved ? 'Remove bookmark' : 'Save article for later'}
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 font-sans text-xs font-semibold transition-colors ${
          saved
            ? 'border-amber-gold bg-amber-gold/15 text-vyoma-blue-deep'
            : 'border-[var(--border-subtle)] bg-white text-charcoal/80 hover:border-vyoma-blue/35 hover:text-vyoma-blue-deep'
        }`}
      >
        <BookmarkIcon filled={saved} className="h-3.5 w-3.5 text-vyoma-blue" />
        <span>{saved ? 'Saved' : 'Save'}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${title} from saved articles` : `Save ${title} for later`}
      title={saved ? 'Saved to your reading list' : 'Save article to read later'}
      className={`absolute right-3 top-3 z-20 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border shadow-sm backdrop-blur-sm transition-all ${
        saved
          ? 'border-amber-gold bg-amber-gold text-vyoma-blue-deep'
          : 'border-white/40 bg-white/90 text-vyoma-blue-deep hover:border-vyoma-blue hover:bg-white'
      }`}
    >
      <BookmarkIcon filled={saved} className="h-4 w-4" />
    </button>
  );
}

export function BlogCardStatusBadge({ slug }) {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    if (!slug) return undefined;
    const sync = () => {
      const saved = getSavedArticleMemory(slug);
      setPct(Number(saved?.pct) || 0);
    };
    sync();
    window.addEventListener('vyoma:blog-reading-memory-changed', sync);
    return () => window.removeEventListener('vyoma:blog-reading-memory-changed', sync);
  }, [slug]);

  if (pct >= 95) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-teal/10 px-2.5 py-0.5 font-sans text-[11px] font-bold text-teal">
        <span aria-hidden="true">✓</span>
        <span>Read</span>
      </span>
    );
  }
  if (pct >= 10) {
    return (
      <span className="inline-flex items-center rounded-full bg-sky-tint px-2.5 py-0.5 font-sans text-[11px] font-semibold text-vyoma-blue tabular-nums">
        {pct}% read
      </span>
    );
  }
  return null;
}

export function BlogSavedShelf() {
  const [bookmarks, setBookmarks] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setBookmarks(getSavedBookmarks());
    const onSync = () => setBookmarks(getSavedBookmarks());
    window.addEventListener('vyoma:blog-bookmarks-changed', onSync);
    return () => window.removeEventListener('vyoma:blog-bookmarks-changed', onSync);
  }, []);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 font-sans text-xs font-semibold transition-colors ${
          open || bookmarks.length > 0
            ? 'border-vyoma-blue/25 bg-white text-vyoma-blue-deep hover:border-vyoma-blue hover:bg-sky-tint'
            : 'border-[var(--border-subtle)] bg-white text-charcoal/65 hover:text-vyoma-blue-deep'
        }`}
      >
        <BookmarkIcon filled={bookmarks.length > 0} className="h-3.5 w-3.5 text-amber-gold" />
        <span>Saved ({bookmarks.length})</span>
      </button>

      {open && (
        <div
          role="region"
          aria-label="Saved reading list"
          className="absolute right-0 top-[calc(100%+8px)] z-40 w-[min(calc(100vw-2rem),340px)] overflow-hidden rounded-2xl border border-vyoma-blue/20 bg-white shadow-[0_18px_40px_-12px_rgba(0,30,86,0.28)]"
        >
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-sky-tint/70 px-4 py-2.5">
            <span className="font-display text-sm font-semibold text-vyoma-blue-deep">
              Saved Articles ({bookmarks.length})
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close saved articles list"
              className="cursor-pointer rounded-full px-2 py-0.5 font-sans text-xs font-bold text-charcoal/65 hover:bg-white hover:text-vyoma-blue-deep"
            >
              ×
            </button>
          </div>

          {bookmarks.length > 0 ? (
            <ul className="max-h-[300px] divide-y divide-[var(--border-subtle)] overflow-y-auto">
              {bookmarks.map((item) => (
                <li key={item.slug} className="flex items-start justify-between gap-2 px-4 py-3 hover:bg-sky-tint/40">
                  <div className="min-w-0 flex-1">
                    {item.category && (
                      <span className="font-sans text-[10px] font-bold uppercase tracking-wide text-teal">
                        {item.category}
                      </span>
                    )}
                    <Link
                      href={`/blog/${item.slug}`}
                      prefetch={false}
                      onClick={() => setOpen(false)}
                      className="block truncate font-display text-sm font-semibold text-vyoma-blue-deep hover:text-vyoma-blue"
                    >
                      {item.title}
                    </Link>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeArticleBookmark(item.slug)}
                    aria-label={`Remove ${item.title}`}
                    className="shrink-0 cursor-pointer rounded-full px-2 py-0.5 font-sans text-xs font-semibold text-charcoal/55 hover:bg-sky-mist hover:text-vyoma-blue-deep"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-4 py-6 text-center font-sans text-xs text-charcoal/70">
              Tap the bookmark icon on any article card to save it here for later.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function BlogListMemoryBanner({
  activeCategory = '',
  activeTag = '',
  activeQuery = '',
  activeSort = 'newest',
  currentPage = 1,
}) {
  const router = useRouter();
  const [articleMemory, setArticleMemory] = useState(null);
  const [listMemory, setListMemory] = useState(null);
  const [dismissed, setDismissed] = useState(false);

  const currentHref = buildCurrentHref({
    category: activeCategory,
    tag: activeTag,
    query: activeQuery,
    sort: activeSort,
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
                {(articleMemory.sectionTitle || articleMemory.blockText) && (
                  <span className="truncate font-sans text-xs text-charcoal/70">
                    {articleMemory.sectionTitle
                      ? `Section: ${articleMemory.sectionTitle}`
                      : `Stopped at: "${articleMemory.blockText}…"`}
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
