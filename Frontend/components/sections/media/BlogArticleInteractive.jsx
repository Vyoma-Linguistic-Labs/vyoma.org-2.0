'use client';

import { useEffect, useRef, useState } from 'react';
import { BlogBookmarkButton } from './BlogReadingMemory';
import {
  clearArticleMemory,
  computeArticleReadMetrics,
  getSavedArticleMemory,
  isResumableArticleMemory,
  saveArticleMemory,
} from '@/lib/blogReadingMemory.mjs';

const FONT_SCALES = [
  { id: 'compact', label: 'A-', scale: 0.88, px: '15px', title: 'Smaller reading text' },
  { id: 'default', label: 'A', scale: 1, px: '17px', title: 'Default reading text' },
  { id: 'large', label: 'A+', scale: 1.2, px: '20.4px', title: 'Larger reading text' },
];

const BLOCK_SELECTOR = 'h1, h2, h3, h4, p, blockquote, li, figure, table';

function normalizeBlockText(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim();
}

function getReadableBlocks(proseRoot) {
  if (!proseRoot) return [];
  const raw = Array.from(proseRoot.querySelectorAll(BLOCK_SELECTOR));
  return raw.filter((el) => {
    if (el.tagName === 'P' && el.closest('li')) return false;
    if (el.tagName === 'FIGURE' || el.tagName === 'TABLE') return true;
    return normalizeBlockText(el.textContent).length > 0;
  });
}

function captureReadingAnchor(proseRoot) {
  const blocks = getReadableBlocks(proseRoot);
  if (blocks.length === 0) return { blockIndex: -1, blockText: '', blockOffset: 0 };

  const eyeY = 128;
  let chosenIdx = -1;
  for (let i = 0; i < blocks.length; i += 1) {
    const r = blocks[i].getBoundingClientRect();
    if (r.bottom > 105 && r.top <= eyeY + 48) {
      chosenIdx = i;
      break;
    }
    if (r.top >= 100) {
      chosenIdx = i;
      break;
    }
  }
  if (chosenIdx === -1) chosenIdx = blocks.length - 1;

  const target = blocks[chosenIdx];
  const rect = target.getBoundingClientRect();
  const rawOffset = (eyeY - rect.top) / Math.max(24, rect.height);
  const blockOffset = Math.min(1, Math.max(0, Number(rawOffset.toFixed(3))));
  const blockText = normalizeBlockText(target.textContent).slice(0, 64);

  return { blockIndex: chosenIdx, blockText, blockOffset };
}

function resolveAnchorTarget(proseRoot, saved) {
  const blocks = getReadableBlocks(proseRoot);
  let targetEl = null;

  if (blocks.length > 0 && Number.isInteger(saved?.blockIndex) && saved.blockIndex >= 0) {
    const candidate = blocks[saved.blockIndex];
    if (candidate) {
      const candText = normalizeBlockText(candidate.textContent);
      if (!saved.blockText || candText.startsWith(saved.blockText.slice(0, 28))) {
        targetEl = candidate;
      }
    }
  }

  if (!targetEl && blocks.length > 0 && saved?.blockText) {
    const prefix = saved.blockText.slice(0, 28);
    targetEl = blocks.find((el) => normalizeBlockText(el.textContent).startsWith(prefix)) || null;
  }

  if (targetEl) {
    const rect = targetEl.getBoundingClientRect();
    const extra = Math.max(0, rect.height * (Number(saved.blockOffset) || 0));
    const targetY = Math.max(0, Math.round(window.scrollY + rect.top - 122 + extra));
    return { targetY, targetEl };
  }

  return { targetY: Math.max(0, Number(saved?.scrollY) || 0), targetEl: null };
}

function pulseRestoredBlock(el) {
  if (!el || typeof el.style === 'undefined') return;
  const prevBg = el.style.backgroundColor;
  const prevShadow = el.style.boxShadow;
  const prevRadius = el.style.borderRadius;
  const prevTransition = el.style.transition;
  el.style.transition = 'background-color 0.4s ease, box-shadow 0.4s ease';
  el.style.backgroundColor = 'rgba(232, 244, 255, 0.85)';
  el.style.boxShadow = '0 0 0 4px rgba(15, 98, 179, 0.16)';
  el.style.borderRadius = '8px';
  window.setTimeout(() => {
    el.style.backgroundColor = prevBg;
    el.style.boxShadow = prevShadow;
    el.style.borderRadius = prevRadius;
    window.setTimeout(() => {
      el.style.transition = prevTransition;
    }, 450);
  }, 1800);
}

export function ReadingProgressBar({ targetId = 'blog-article-container' }) {
  const [progress, setProgress] = useState(4);

  useEffect(() => {
    let frame = null;

    const update = () => {
      frame = null;
      const el = document.getElementById(targetId);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setProgress(100);
        return;
      }
      const total = Math.max(1, el.offsetHeight - window.innerHeight * 0.5);
      const passed = Math.max(0, window.innerHeight * 0.35 - rect.top);
      const pct = Math.min(100, Math.max(4, (passed / total) * 100));
      setProgress(pct);
    };

    const onScroll = () => {
      if (frame !== null) return;
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, [targetId]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-50 h-1 bg-vyoma-blue/15">
      <div
        className="h-full bg-gradient-to-r from-vyoma-blue via-sky-accent to-amber-gold transition-[width] duration-100 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

function legacyCopyToClipboard(text) {
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function BlogShareBar({ title, canonicalPath, compact = false }) {
  const [copied, setCopied] = useState(false);

  const getShareUrl = () => {
    if (typeof window !== 'undefined' && window.location?.href) {
      return window.location.href;
    }
    return `https://vyoma.org${canonicalPath || ''}`;
  };

  const handleCopy = async () => {
    const url = getShareUrl();
    let ok = false;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      ok = legacyCopyToClipboard(url);
    }
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  const openShareWindow = (platform) => {
    const url = encodeURIComponent(getShareUrl());
    const text = encodeURIComponent(title || 'Vyoma Blog');
    const targets = {
      whatsapp: `https://wa.me/?text=${text}%20${url}`,
      x: `https://twitter.com/intent/tweet?text=${text}&url=${url}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      email: `mailto:?subject=${text}&body=${url}`,
    };
    const dest = targets[platform];
    if (!dest) return;
    if (platform === 'email') {
      window.location.href = dest;
    } else {
      window.open(dest, '_blank', 'noopener,noreferrer');
    }
  };

  if (compact) {
    return (
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-vyoma-blue/20 bg-white px-3 py-1 font-sans text-xs font-semibold text-vyoma-blue-deep transition-colors hover:border-vyoma-blue/40 hover:bg-sky-tint"
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
        </svg>
        <span>{copied ? 'Link Copied!' : 'Copy Link'}</span>
      </button>
    );
  }

  return (
    <div className="mt-7 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-sky-tint/55 px-4 py-3.5 sm:px-5">
      <div className="flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-eyebrow text-vyoma-blue-deep">
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-teal" />
        <span>Share this article</span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => openShareWindow('whatsapp')}
          className="cursor-pointer rounded-full border border-vyoma-blue/15 bg-white px-3 py-1.5 font-sans text-xs font-semibold text-vyoma-blue-deep transition-colors hover:border-vyoma-blue hover:bg-vyoma-blue hover:text-white"
        >
          WhatsApp
        </button>
        <button
          type="button"
          onClick={() => openShareWindow('linkedin')}
          className="cursor-pointer rounded-full border border-vyoma-blue/15 bg-white px-3 py-1.5 font-sans text-xs font-semibold text-vyoma-blue-deep transition-colors hover:border-vyoma-blue hover:bg-vyoma-blue hover:text-white"
        >
          LinkedIn
        </button>
        <button
          type="button"
          onClick={() => openShareWindow('x')}
          className="cursor-pointer rounded-full border border-vyoma-blue/15 bg-white px-3 py-1.5 font-sans text-xs font-semibold text-vyoma-blue-deep transition-colors hover:border-vyoma-blue hover:bg-vyoma-blue hover:text-white"
        >
          X
        </button>
        <button
          type="button"
          onClick={() => openShareWindow('email')}
          className="cursor-pointer rounded-full border border-vyoma-blue/15 bg-white px-3 py-1.5 font-sans text-xs font-semibold text-vyoma-blue-deep transition-colors hover:border-vyoma-blue hover:bg-vyoma-blue hover:text-white"
        >
          Email
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className="cursor-pointer rounded-full border border-amber-gold/50 bg-white px-3.5 py-1.5 font-sans text-xs font-bold text-vyoma-blue-deep transition-colors hover:bg-amber-gold/15"
        >
          {copied ? '✓ Copied!' : 'Copy Link'}
        </button>
      </div>
    </div>
  );
}

export function BlogReaderExperience({
  slug = '',
  category = '',
  tocItems = [],
  coverImage = null,
  title,
  canonicalPath,
  children,
}) {
  const effectiveSlug = slug || (canonicalPath || '').replace(/^\/blog\//, '');
  const [fontScaleId, setFontScaleId] = useState('default');
  const [activeId, setActiveId] = useState(tocItems[0]?.id || null);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const [resumePrompt, setResumePrompt] = useState(null);
  const [resumedPct, setResumedPct] = useState(null);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const bodyWrapRef = useRef(null);
  const latestStateRef = useRef({ activeId: null, fontScaleId: 'default' });
  const clearedRef = useRef(false);
  const restoringRef = useRef(false);
  latestStateRef.current = { activeId, fontScaleId };

  const currentOpt = FONT_SCALES.find((f) => f.id === fontScaleId) || FONT_SCALES[1];
  const hasToc = tocItems.length >= 2;

  const restoreToSavedPosition = (savedEntry) => {
    restoringRef.current = true;
    const align = (behavior) => {
      const prose = bodyWrapRef.current || document.getElementById('blog-article-prose');
      const { targetY, targetEl } = resolveAnchorTarget(prose, savedEntry);
      window.scrollTo({ top: targetY, behavior });
      return { targetY, targetEl };
    };

    window.setTimeout(() => {
      const first = align('auto');
      if (first.targetEl) pulseRestoredBlock(first.targetEl);
      window.setTimeout(() => {
        const prose = bodyWrapRef.current || document.getElementById('blog-article-prose');
        const check = resolveAnchorTarget(prose, savedEntry);
        if (Math.abs((window.scrollY || 0) - check.targetY) > 35) {
          window.scrollTo({ top: check.targetY, behavior: 'auto' });
        }
        restoringRef.current = false;
      }, 550);
    }, 80);
  };

  useEffect(() => {
    if (!effectiveSlug) return undefined;
    clearedRef.current = false;

    const params = new URLSearchParams(window.location.search);
    const shouldAutoResume = params.get('resume') === '1';
    const shouldStartFresh = params.get('fresh') === '1';

    if (shouldStartFresh) {
      clearedRef.current = true;
      clearArticleMemory(effectiveSlug);
      params.delete('fresh');
      const cleaned = params.toString();
      window.history.replaceState(null, '', cleaned ? `${window.location.pathname}?${cleaned}` : window.location.pathname);
      window.scrollTo({ top: 0, behavior: 'auto' });
      return undefined;
    }

    const saved = getSavedArticleMemory(effectiveSlug);
    if (saved && isResumableArticleMemory(saved)) {
      if (shouldAutoResume) {
        if (saved.fontScaleId && FONT_SCALES.some((f) => f.id === saved.fontScaleId)) {
          setFontScaleId(saved.fontScaleId);
        }
        setResumedPct(saved.pct);
        params.delete('resume');
        const cleaned = params.toString();
        window.history.replaceState(null, '', cleaned ? `${window.location.pathname}?${cleaned}` : window.location.pathname);
        restoreToSavedPosition(saved);
      } else {
        setResumePrompt(saved);
      }
    } else if (shouldAutoResume) {
      params.delete('resume');
      const cleaned = params.toString();
      window.history.replaceState(null, '', cleaned ? `${window.location.pathname}?${cleaned}` : window.location.pathname);
    }

    let saveTimer = null;
    const persistProgress = () => {
      saveTimer = null;
      if (clearedRef.current || restoringRef.current) return;
      const container = document.getElementById('blog-article-container');
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const { scrollY, pct } = computeArticleReadMetrics({
        scrollY: window.scrollY || 0,
        containerTop: rect.top,
        containerHeight: container.offsetHeight,
        viewportHeight: window.innerHeight,
      });
      if (scrollY < 60 || pct < 1) return;

      const prose = bodyWrapRef.current || document.getElementById('blog-article-prose');
      const anchor = captureReadingAnchor(prose);
      const activeSection = tocItems.find((item) => item.id === latestStateRef.current.activeId)?.text || '';
      saveArticleMemory({
        slug: effectiveSlug,
        title: title || '',
        category: category || '',
        scrollY,
        pct,
        sectionTitle: activeSection,
        blockIndex: anchor.blockIndex,
        blockText: anchor.blockText,
        blockOffset: anchor.blockOffset,
        fontScaleId: latestStateRef.current.fontScaleId,
      });
    };

    const onScroll = () => {
      setShowBackToTop((window.scrollY || 0) > 520);
      if (restoringRef.current) return;
      if (clearedRef.current && (window.scrollY || 0) >= 60) {
        clearedRef.current = false;
      }
      if (saveTimer) window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(persistProgress, 180);
    };

    const onVisibilityOrPageHide = () => {
      if (document.visibilityState === 'hidden') {
        persistProgress();
      }
    };

    setShowBackToTop((window.scrollY || 0) > 520);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', persistProgress);
    document.addEventListener('visibilitychange', onVisibilityOrPageHide);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', persistProgress);
      document.removeEventListener('visibilitychange', onVisibilityOrPageHide);
      if (saveTimer) window.clearTimeout(saveTimer);
      persistProgress();
    };
  }, [effectiveSlug, title, category, tocItems]);

  const handleResumeArticle = () => {
    if (!resumePrompt) return;
    if (resumePrompt.fontScaleId && FONT_SCALES.some((f) => f.id === resumePrompt.fontScaleId)) {
      setFontScaleId(resumePrompt.fontScaleId);
    }
    const targetEntry = resumePrompt;
    setResumePrompt(null);
    setResumedPct(targetEntry.pct);
    restoreToSavedPosition(targetEntry);
  };

  const handleStartFreshArticle = () => {
    clearedRef.current = true;
    restoringRef.current = false;
    if (effectiveSlug) clearArticleMemory(effectiveSlug);
    setFontScaleId('default');
    setResumePrompt(null);
    setResumedPct(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    if (!hasToc) return undefined;
    const targets = tocItems
      .map((item) => document.getElementById(item.id))
      .filter(Boolean);
    if (targets.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible?.target?.id) setActiveId(visible.target.id);
      },
      { rootMargin: '-110px 0px -65% 0px', threshold: 0.05 }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [hasToc, tocItems]);

  useEffect(() => {
    if (!lightbox) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setLightbox(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [lightbox]);

  const handleProseClick = (e) => {
    const img = e.target.closest?.('img');
    const anchor = e.target.closest?.('a');
    if (img && !img.classList.contains('blog-author-avatar')) {
      if (anchor) e.preventDefault();
      const targetSrc = anchor?.getAttribute('href') && /\.(?:png|jpe?g|webp|gif)(?:\?|$)/i.test(anchor.getAttribute('href'))
        ? anchor.getAttribute('href')
        : img.getAttribute('src');
      if (targetSrc) {
        setLightbox({ src: targetSrc, alt: img.getAttribute('alt') || title || 'Article image' });
      }
      return;
    }

    // Intercept "Click to enlarge" heading inside table image cells
    if (e.target.closest?.('h6') && e.target.closest('td')) {
      const cellImg = e.target.closest('td').querySelector('img');
      if (cellImg) {
        e.preventDefault();
        setLightbox({ src: cellImg.getAttribute('src'), alt: cellImg.getAttribute('alt') || title || 'Leaf detail' });
      }
    }
  };

  const scrollToHeading = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    setActiveId(id);
    setMobileTocOpen(false);
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div>
      {resumePrompt && (
        <div
          role="region"
          aria-label="Resume reading"
          className="mb-5 flex flex-col gap-3 rounded-2xl border border-vyoma-blue/20 bg-sky-tint px-4 py-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 font-sans text-[11px] font-bold uppercase tracking-eyebrow text-vyoma-blue-deep">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-gold" />
                <span>Saved reading position</span>
              </span>
              <span className="rounded-full bg-white px-2 py-0.5 font-sans text-[11px] font-semibold text-teal tabular-nums">
                {resumePrompt.pct}% read
              </span>
            </div>
            <p className="mt-1 truncate font-sans text-xs text-charcoal/80">
              {resumePrompt.sectionTitle
                ? `Last near section: "${resumePrompt.sectionTitle}"`
                : resumePrompt.blockText
                  ? `Last near: "${resumePrompt.blockText}…"`
                  : 'Pick up right where you stopped reading this article.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
            <button
              type="button"
              onClick={handleResumeArticle}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-vyoma-blue px-4 py-1.5 font-sans text-xs font-semibold text-white shadow-xs transition-colors hover:bg-vyoma-blue-deep"
            >
              <span>Resume where you left ({resumePrompt.pct}%)</span>
            </button>
            <button
              type="button"
              onClick={handleStartFreshArticle}
              className="inline-flex cursor-pointer items-center rounded-full border border-vyoma-blue/25 bg-white px-3.5 py-1.5 font-sans text-xs font-semibold text-vyoma-blue-deep transition-colors hover:bg-sky-mist"
            >
              Start from new
            </button>
          </div>
        </div>
      )}

      {!resumePrompt && resumedPct !== null && (
        <div
          role="status"
          className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-teal/25 bg-sky-tint/80 px-3.5 py-2 font-sans text-xs text-vyoma-blue-deep"
        >
          <span className="font-medium">
            Resumed where you left off ({resumedPct}% read)
          </span>
          <button
            type="button"
            onClick={handleStartFreshArticle}
            className="cursor-pointer font-semibold text-vyoma-blue underline underline-offset-2 hover:text-vyoma-blue-deep"
          >
            Start from new
          </button>
        </div>
      )}

      {/* Minimal editorial reader bar (Font size + Save + Print + Zoom Cover + Copy Link) */}
      <div className="blog-no-print mb-6 flex flex-wrap items-center justify-between gap-3 border-y border-[var(--border-subtle)] py-2.5">
        <div className="flex items-center gap-2.5 font-sans text-xs text-charcoal/70">
          <span className="font-semibold text-vyoma-blue-deep">Text size</span>
          <div className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-sky-tint/60 p-0.5" role="group" aria-label="Adjust reading text size">
            {FONT_SCALES.map((opt) => (
              <button
                key={opt.id}
                type="button"
                title={opt.title}
                aria-pressed={fontScaleId === opt.id}
                onClick={() => setFontScaleId(opt.id)}
                className={`cursor-pointer rounded-full px-2.5 py-0.5 font-sans text-xs font-semibold transition-colors ${
                  fontScaleId === opt.id
                    ? 'bg-vyoma-blue text-white shadow-xs'
                    : 'text-vyoma-blue-deep hover:bg-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <BlogBookmarkButton
            slug={effectiveSlug}
            title={title}
            category={category}
            variant="toolbar"
          />
          <button
            type="button"
            onClick={() => window.print()}
            title="Print or save article as PDF"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-white px-3 py-1 font-sans text-xs font-medium text-charcoal/80 transition-colors hover:border-vyoma-blue/35 hover:text-vyoma-blue-deep"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="6 9 6 2 18 2 18 9" />
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
              <rect x="6" y="14" width="12" height="8" />
            </svg>
            <span>Print</span>
          </button>
          {coverImage?.url && (
            <button
              type="button"
              onClick={() => setLightbox({ src: coverImage.url, alt: coverImage.alt || title || 'Cover photo' })}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-white px-3 py-1 font-sans text-xs font-medium text-charcoal/75 transition-colors hover:border-vyoma-blue/35 hover:text-vyoma-blue-deep"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
                <line x1="11" y1="8" x2="11" y2="14" />
                <line x1="8" y1="11" x2="14" y2="11" />
              </svg>
              <span>Zoom cover</span>
            </button>
          )}
          <BlogShareBar title={title} canonicalPath={canonicalPath} compact />
        </div>
      </div>

      {/* Mobile Collapsible Table of Contents */}
      {hasToc && (
        <div className="mb-5 rounded-xl border border-vyoma-blue/15 bg-sky-tint/55 p-3.5 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileTocOpen((o) => !o)}
            aria-expanded={mobileTocOpen}
            className="flex w-full cursor-pointer items-center justify-between gap-2 font-sans text-xs font-bold uppercase tracking-eyebrow text-vyoma-blue-deep"
          >
            <span className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-gold" />
              In This Article ({tocItems.length})
            </span>
            <span>{mobileTocOpen ? 'Hide −' : 'Jump to section +'}</span>
          </button>
          {mobileTocOpen && (
            <nav aria-label="Article sections" className="mt-3 border-t border-vyoma-blue/10 pt-2.5">
              <ul className="space-y-1.5">
                {tocItems.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => scrollToHeading(item.id)}
                      className={`w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-left font-sans text-xs transition-colors ${
                        item.level === 3 ? 'pl-5' : ''
                      } ${
                        activeId === item.id
                          ? 'bg-vyoma-blue/10 font-bold text-vyoma-blue'
                          : 'text-charcoal/80 hover:bg-white'
                      }`}
                    >
                      {item.text}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      )}

      <div className={hasToc ? 'lg:grid lg:grid-cols-[230px_minmax(0,1fr)] lg:items-start lg:gap-8' : ''}>
        {/* Desktop Sticky Table of Contents */}
        {hasToc && (
          <aside className="hidden lg:sticky lg:top-[122px] lg:block">
            <div className="rounded-2xl border border-vyoma-blue/12 bg-sky-tint/50 p-4 shadow-xs">
              <div className="mb-2.5 flex items-center gap-2 border-b border-vyoma-blue/10 pb-2 font-sans text-[11px] font-bold uppercase tracking-eyebrow text-teal">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-gold" />
                <span>In This Article</span>
              </div>
              <nav aria-label="Table of contents" className="dropdown-scroll max-h-[60vh] overflow-y-auto pr-1">
                <ul className="space-y-1">
                  {tocItems.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => scrollToHeading(item.id)}
                        className={`w-full cursor-pointer rounded-lg border-l-2 px-2.5 py-1.5 text-left font-sans text-xs leading-snug transition-colors ${
                          item.level === 3 ? 'pl-4 text-[11.5px]' : ''
                        } ${
                          activeId === item.id
                            ? 'border-l-vyoma-blue bg-white font-bold text-vyoma-blue-deep shadow-xs'
                            : 'border-l-transparent text-charcoal/75 hover:bg-white/75 hover:text-vyoma-blue'
                        }`}
                      >
                        {item.text}
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </aside>
        )}

        {/* Interactive Body Wrapper (font-scale + image lightbox click handler) */}
        <div
          id="blog-article-prose"
          ref={bodyWrapRef}
          onClick={handleProseClick}
          data-font-scale={currentOpt.id}
          className={`blog-reader-surface min-w-0 ${hasToc ? '' : 'mx-auto max-w-[780px]'}`}
          style={{ '--blog-font-scale': currentOpt.scale }}
        >
          {children}
        </div>
      </div>

      {/* Click-to-Enlarge Lightbox Modal */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged article image"
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-vyoma-blue-darker/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl border border-white/20 bg-white p-3 shadow-hover sm:p-4"
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close image preview"
              className="absolute right-3 top-3 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-vyoma-blue/20 bg-white font-sans text-lg font-bold text-vyoma-blue-deep shadow-sm hover:bg-sky-mist"
            >
              ×
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightbox.src}
              alt={lightbox.alt}
              className="max-h-[76vh] w-auto max-w-full rounded-xl object-contain"
            />
            {lightbox.alt && (
              <p className="mt-2.5 text-center font-sans text-xs font-medium text-charcoal/80">
                {lightbox.alt}
              </p>
            )}
          </div>
        </div>
      )}

      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll back to top"
          className="blog-no-print fixed bottom-[84px] left-4 z-30 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-vyoma-blue/25 bg-white/95 px-3.5 py-2 font-sans text-xs font-bold text-vyoma-blue-deep shadow-card backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:border-vyoma-blue hover:bg-sky-tint md:bottom-6 md:left-6"
        >
          <span aria-hidden="true">↑</span>
          <span>Top</span>
        </button>
      )}
    </div>
  );
}
