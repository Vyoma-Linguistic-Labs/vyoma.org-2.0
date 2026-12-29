export const BLOG_READING_MEMORY_KEY = 'vyoma_blog_reading_memory_v1';
export const BLOG_LIST_MEMORY_KEY = 'vyoma_blog_list_memory_v1';
export const BLOG_BOOKMARKS_KEY = 'vyoma_blog_bookmarks_v1';
const MAX_SAVED_ARTICLES = 15;
const MAX_BOOKMARKS = 30;

function getSafeStorage(explicitStorage) {
  if (explicitStorage) return explicitStorage;
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function readJson(key, fallback, explicitStorage) {
  const storage = getSafeStorage(explicitStorage);
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value, explicitStorage) {
  const storage = getSafeStorage(explicitStorage);
  if (!storage) return false;
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function estimateBlogReadTimeMinutes(bodyHtml) {
  if (typeof bodyHtml !== 'string' || !bodyHtml.trim()) return 1;
  const plainText = bodyHtml
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!plainText) return 1;
  const words = plainText.split(' ').length;
  return Math.max(1, Math.round(words / 190));
}

export function isResumableArticleMemory(entry) {
  if (!entry || typeof entry.slug !== 'string' || !entry.slug.trim()) return false;
  const scrollY = Number(entry.scrollY) || 0;
  const pct = Number(entry.pct) || 0;
  const hasBlockAnchor = Number.isInteger(entry.blockIndex) && entry.blockIndex >= 0;
  return (scrollY >= 60 || hasBlockAnchor) && pct >= 1 && pct < 98;
}

export function computeArticleReadMetrics({ scrollY = 0, containerTop = 0, containerHeight = 0, viewportHeight = 800 }) {
  if (containerHeight <= 0) {
    return { scrollY: Math.max(0, Math.round(scrollY)), pct: 0 };
  }
  const total = Math.max(1, containerHeight - viewportHeight * 0.5);
  const passed = Math.max(0, viewportHeight * 0.35 - containerTop);
  const pct = Math.min(100, Math.max(0, Math.round((passed / total) * 100)));
  return {
    scrollY: Math.max(0, Math.round(scrollY)),
    pct,
  };
}

export function getSavedArticleMemory(slug, explicitStorage) {
  if (!slug) return null;
  const store = readJson(BLOG_READING_MEMORY_KEY, null, explicitStorage);
  const entry = store?.articles?.[slug];
  return entry && typeof entry.slug === 'string' ? entry : null;
}

export function isArticleCompleted(slug, explicitStorage) {
  const entry = getSavedArticleMemory(slug, explicitStorage);
  return Boolean(entry && Number(entry.pct) >= 95);
}

export function getLastResumableArticle(explicitStorage) {
  const store = readJson(BLOG_READING_MEMORY_KEY, null, explicitStorage);
  const articles = store?.articles;
  if (!articles || typeof articles !== 'object') return null;

  if (store.lastSlug && isResumableArticleMemory(articles[store.lastSlug])) {
    return articles[store.lastSlug];
  }

  const candidates = Object.values(articles)
    .filter(isResumableArticleMemory)
    .sort((a, b) => (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0));
  return candidates[0] || null;
}

export function saveArticleMemory(entry, explicitStorage) {
  if (!entry || typeof entry.slug !== 'string' || !entry.slug.trim()) return null;
  const existing = readJson(BLOG_READING_MEMORY_KEY, { lastSlug: null, articles: {} }, explicitStorage);
  const articles = { ...(existing.articles || {}) };

  const normalized = {
    slug: entry.slug.trim(),
    title: typeof entry.title === 'string' ? entry.title.trim() : '',
    category: typeof entry.category === 'string' ? entry.category.trim() : '',
    scrollY: Math.max(0, Math.round(Number(entry.scrollY) || 0)),
    pct: Math.min(100, Math.max(0, Math.round(Number(entry.pct) || 0))),
    sectionTitle: typeof entry.sectionTitle === 'string' ? entry.sectionTitle.trim() : '',
    blockIndex: Number.isInteger(entry.blockIndex) ? entry.blockIndex : -1,
    blockText: typeof entry.blockText === 'string' ? entry.blockText.trim().slice(0, 80) : '',
    blockOffset: Math.min(1, Math.max(0, Number(entry.blockOffset) || 0)),
    fontScaleId: typeof entry.fontScaleId === 'string' ? entry.fontScaleId : 'default',
    updatedAt: Number(entry.updatedAt) || Date.now(),
  };

  articles[normalized.slug] = normalized;

  const trimmedEntries = Object.values(articles)
    .sort((a, b) => (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0))
    .slice(0, MAX_SAVED_ARTICLES);

  const nextArticles = {};
  for (const item of trimmedEntries) {
    nextArticles[item.slug] = item;
  }

  const nextStore = {
    lastSlug: isResumableArticleMemory(normalized)
      ? normalized.slug
      : existing.lastSlug && nextArticles[existing.lastSlug]
        ? existing.lastSlug
        : normalized.slug,
    articles: nextArticles,
  };

  writeJson(BLOG_READING_MEMORY_KEY, nextStore, explicitStorage);
  return normalized;
}

function notifyReadingMemoryChanged() {
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    window.dispatchEvent(new CustomEvent('vyoma:blog-reading-memory-changed'));
  }
}

export function clearArticleMemory(slug, explicitStorage) {
  if (!slug) return false;
  const existing = readJson(BLOG_READING_MEMORY_KEY, null, explicitStorage);
  if (!existing?.articles) return false;

  const nextArticles = { ...existing.articles };
  delete nextArticles[slug];

  const remaining = Object.values(nextArticles)
    .filter(isResumableArticleMemory)
    .sort((a, b) => (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0));

  const nextStore = {
    lastSlug: remaining[0]?.slug || null,
    articles: nextArticles,
  };
  const ok = writeJson(BLOG_READING_MEMORY_KEY, nextStore, explicitStorage);
  if (!explicitStorage) notifyReadingMemoryChanged();
  return ok;
}

export function clearAllArticleMemory(explicitStorage) {
  const storage = getSafeStorage(explicitStorage);
  if (!storage) return false;
  try {
    storage.removeItem(BLOG_READING_MEMORY_KEY);
    return true;
  } catch {
    return false;
  }
}

export function saveBlogListMemory(entry, explicitStorage) {
  if (!entry || typeof entry.href !== 'string') return null;
  const normalized = {
    href: entry.href,
    category: typeof entry.category === 'string' ? entry.category : '',
    tag: typeof entry.tag === 'string' ? entry.tag : '',
    query: typeof entry.query === 'string' ? entry.query : '',
    page: Math.max(1, Number(entry.page) || 1),
    scrollY: Math.max(0, Math.round(Number(entry.scrollY) || 0)),
    updatedAt: Number(entry.updatedAt) || Date.now(),
  };
  writeJson(BLOG_LIST_MEMORY_KEY, normalized, explicitStorage);
  return normalized;
}

export function getSavedBlogListMemory(explicitStorage) {
  const entry = readJson(BLOG_LIST_MEMORY_KEY, null, explicitStorage);
  if (!entry || typeof entry.href !== 'string') return null;
  const hasPosition = Number(entry.scrollY) >= 220;
  const hasFilteredView = Boolean(entry.category || entry.tag || entry.query || (entry.page && entry.page > 1));
  if (!hasPosition && !hasFilteredView) return null;
  return entry;
}

export function clearBlogListMemory(explicitStorage) {
  const storage = getSafeStorage(explicitStorage);
  if (!storage) return false;
  try {
    storage.removeItem(BLOG_LIST_MEMORY_KEY);
    return true;
  } catch {
    return false;
  }
}

export function getSavedBookmarks(explicitStorage) {
  const store = readJson(BLOG_BOOKMARKS_KEY, null, explicitStorage);
  if (!Array.isArray(store?.items)) return [];
  return store.items.filter((item) => item && typeof item.slug === 'string' && item.slug.trim());
}

export function isArticleBookmarked(slug, explicitStorage) {
  if (!slug) return false;
  return getSavedBookmarks(explicitStorage).some((item) => item.slug === slug);
}

function notifyBookmarksChanged(items) {
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    window.dispatchEvent(new CustomEvent('vyoma:blog-bookmarks-changed', { detail: { items } }));
  }
}

export function toggleArticleBookmark(article, explicitStorage) {
  if (!article || typeof article.slug !== 'string' || !article.slug.trim()) {
    return { saved: false, items: getSavedBookmarks(explicitStorage) };
  }
  const slug = article.slug.trim();
  const current = getSavedBookmarks(explicitStorage);
  const exists = current.some((item) => item.slug === slug);

  let nextItems;
  let saved;
  if (exists) {
    nextItems = current.filter((item) => item.slug !== slug);
    saved = false;
  } else {
    const normalized = {
      slug,
      title: typeof article.title === 'string' ? article.title.trim() : slug,
      category: typeof article.category === 'string' ? article.category.trim() : '',
      excerpt: typeof article.excerpt === 'string' ? article.excerpt.trim() : '',
      savedAt: Number(article.savedAt) || Date.now(),
    };
    nextItems = [normalized, ...current].slice(0, MAX_BOOKMARKS);
    saved = true;
  }

  writeJson(BLOG_BOOKMARKS_KEY, { items: nextItems }, explicitStorage);
  if (!explicitStorage) notifyBookmarksChanged(nextItems);
  return { saved, items: nextItems };
}

export function removeArticleBookmark(slug, explicitStorage) {
  if (!slug) return getSavedBookmarks(explicitStorage);
  const nextItems = getSavedBookmarks(explicitStorage).filter((item) => item.slug !== slug);
  writeJson(BLOG_BOOKMARKS_KEY, { items: nextItems }, explicitStorage);
  if (!explicitStorage) notifyBookmarksChanged(nextItems);
  return nextItems;
}
