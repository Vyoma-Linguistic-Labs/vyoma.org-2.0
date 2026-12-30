import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  saveArticleMemory,
  getSavedArticleMemory,
  getLastResumableArticle,
  clearArticleMemory,
  saveBlogListMemory,
  getSavedBlogListMemory,
  clearBlogListMemory,
  computeArticleReadMetrics,
  estimateBlogReadTimeMinutes,
  isArticleCompleted,
  toggleArticleBookmark,
  isArticleBookmarked,
  getSavedBookmarks,
  removeArticleBookmark,
} from './blogReadingMemory.mjs';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

test('saves, retrieves, and clears per-article reading memory cleanly', () => {
  const storage = createMemoryStorage();
  saveArticleMemory(
    {
      slug: 'how-samskrtam',
      title: 'How Saṃskṛtam?',
      category: 'Sanskrit',
      scrollY: 640,
      pct: 44,
      sectionTitle: 'Living Tradition',
      fontScaleId: 'large',
      updatedAt: 1000,
    },
    storage
  );

  const loaded = getSavedArticleMemory('how-samskrtam', storage);
  assert.equal(loaded.scrollY, 640);
  assert.equal(loaded.pct, 44);
  assert.equal(loaded.sectionTitle, 'Living Tradition');
  assert.equal(loaded.fontScaleId, 'large');

  const last = getLastResumableArticle(storage);
  assert.equal(last.slug, 'how-samskrtam');

  clearArticleMemory('how-samskrtam', storage);
  assert.equal(getSavedArticleMemory('how-samskrtam', storage), null);
  assert.equal(getLastResumableArticle(storage), null);
});

test('ignores barely-started or finished articles when choosing last resumable article and detects completion', () => {
  const storage = createMemoryStorage();
  saveArticleMemory({ slug: 'a', title: 'A', scrollY: 420, pct: 35, blockIndex: 4, blockText: 'Living language', blockOffset: 0.25, updatedAt: 1000 }, storage);
  saveArticleMemory({ slug: 'b', title: 'B', scrollY: 20, pct: 0, updatedAt: 2000 }, storage);
  saveArticleMemory({ slug: 'c', title: 'C', scrollY: 3200, pct: 99, updatedAt: 3000 }, storage);

  const last = getLastResumableArticle(storage);
  assert.equal(last.slug, 'a');
  assert.equal(last.blockIndex, 4);
  assert.equal(last.blockText, 'Living language');
  assert.equal(last.blockOffset, 0.25);
  assert.equal(isArticleCompleted('c', storage), true);
  assert.equal(isArticleCompleted('a', storage), false);
});

test('persists and clears blog list browse memory only when scrolled or filtered', () => {
  const storage = createMemoryStorage();
  saveBlogListMemory({ href: '/blog', scrollY: 80, page: 1 }, storage);
  assert.equal(getSavedBlogListMemory(storage), null);

  saveBlogListMemory({ href: '/blog?category=Events&page=2', category: 'Events', page: 2, scrollY: 520 }, storage);
  const loaded = getSavedBlogListMemory(storage);
  assert.equal(loaded.href, '/blog?category=Events&page=2');
  assert.equal(loaded.scrollY, 520);

  clearBlogListMemory(storage);
  assert.equal(getSavedBlogListMemory(storage), null);
});

test('computeArticleReadMetrics and estimateBlogReadTimeMinutes compute bounded values', () => {
  assert.deepEqual(
    computeArticleReadMetrics({ scrollY: -15, containerTop: 300, containerHeight: 0, viewportHeight: 800 }),
    { scrollY: 0, pct: 0 }
  );
  const mid = computeArticleReadMetrics({
    scrollY: 720,
    containerTop: -400,
    containerHeight: 2000,
    viewportHeight: 800,
  });
  assert.ok(mid.pct > 20 && mid.pct < 80);
  assert.equal(mid.scrollY, 720);

  assert.equal(estimateBlogReadTimeMinutes('<p>Hello world</p>'), 1);
  assert.equal(estimateBlogReadTimeMinutes(`<p>${'word '.repeat(380)}</p>`), 2);
});

test('bookmarks toggle, list, and remove cleanly', () => {
  const storage = createMemoryStorage();
  const res1 = toggleArticleBookmark({ slug: 's1', title: 'First', category: 'Yoga' }, storage);
  assert.equal(res1.saved, true);
  assert.equal(isArticleBookmarked('s1', storage), true);
  assert.equal(getSavedBookmarks(storage).length, 1);

  const res2 = toggleArticleBookmark({ slug: 's1', title: 'First' }, storage);
  assert.equal(res2.saved, false);
  assert.equal(isArticleBookmarked('s1', storage), false);

  toggleArticleBookmark({ slug: 's2', title: 'Second' }, storage);
  assert.equal(removeArticleBookmark('s2', storage).length, 0);
});
