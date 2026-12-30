const AUTHOR_TITLE_HINT_RE =
  /\b(?:Vyoma|Foundation|Officer|CEO|COO|Founder|Co-founder|Director|Professor|Acharya|Scholar|Linguist|Teacher|Author|Research|M\.?A\.?|Ph\.?D)\b/i;
const AUTHOR_NAME_PREFIX_RE = /^(?:Dr\.?|Prof\.?|Sri|Smt\.?|Shri|Vid\.?|Vidwan)\s+/i;
const AUTHOR_IMAGE_HINT_RE = /(?:Vishwanathan|SKR|Venkat-sir|author\.|avatar|portrait|headshot)/i;
const DEVANAGARI_OR_DANDA_RE = /[\u0900-\u097F।॥]/;
const COURSE_LINK_RE = /<a\b[^>]*\bhref="(https?:\/\/(?:www\.)?sanskritfromhome\.org\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;

function decodeBasicEntities(text) {
  return String(text || '')
    .replace(/&nbsp;|\u00a0/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
}

function stripTags(html) {
  return decodeBasicEntities(String(html || '').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function slugifyHeading(text, index, seenIds) {
  const base =
    String(text || '')
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || `section-${index + 1}`;
  let candidate = base;
  let counter = 2;
  while (seenIds.has(candidate)) {
    candidate = `${base}-${counter}`;
    counter += 1;
  }
  seenIds.add(candidate);
  return candidate;
}

function deriveCourseTitleFromUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    const segments = parsed.pathname.split('/').filter(Boolean);
    const last = segments[segments.length - 1] || '';
    const cleaned = last
      .replace(/-\d+$/, '')
      .replace(/[_-]+/g, ' ')
      .trim();
    if (cleaned && cleaned.length >= 4 && !/^global search$/i.test(cleaned)) {
      return cleaned.replace(/\b\w/g, (c) => c.toUpperCase());
    }
    const q = parsed.searchParams.get('Search');
    if (q) return decodeURIComponent(q).replace(/\b\w/g, (c) => c.toUpperCase());
  } catch {
    // Fallback below
  }
  return 'Explore Course on Sanskrit From Home';
}

function extractReferencedCourses(html) {
  const courses = [];
  const seenUrls = new Set();
  const re = new RegExp(COURSE_LINK_RE.source, 'gi');
  let m;
  while ((m = re.exec(html)) !== null) {
    const url = String(m[1] || '').trim();
    if (!url) continue;
    const norm = url.replace(/\/+$/, '').toLowerCase();
    if (seenUrls.has(norm)) continue;
    seenUrls.add(norm);

    const anchorText = stripTags(m[2]);
    const isRawUrlText = !anchorText || /^https?:\/\//i.test(anchorText);
    const title = isRawUrlText ? deriveCourseTitleFromUrl(url) : anchorText;
    courses.push({ url, title });
    if (courses.length >= 6) break;
  }
  return courses;
}

function injectTocAnchors(html) {
  const tocItems = [];
  const seenIds = new Set();

  // Pass 1: Real <h2> and <h3> headings
  let headingCount = 0;
  let updated = html.replace(/<(h[23])([^>]*)>([\s\S]*?)<\/\1>/gi, (full, tag, attrs, inner) => {
    const text = stripTags(inner);
    if (!text || text.length > 140) return full;
    headingCount += 1;
    const existingIdMatch = attrs.match(/\bid="([^"]+)"/i);
    const id = existingIdMatch ? existingIdMatch[1] : slugifyHeading(text, tocItems.length, seenIds);
    if (existingIdMatch) seenIds.add(id);
    tocItems.push({ id, text, level: tag.toLowerCase() === 'h3' ? 3 : 2 });
    if (existingIdMatch) return full;
    return `<${tag}${attrs} id="${id}" class="blog-toc-target">${inner}</${tag}>`;
  });

  // Pass 2: Many migrated WordPress posts use standalone `<p><strong>1. Section Title</strong></p>` instead of <h2>
  if (headingCount < 2) {
    const fallbackItems = [];
    const fallbackSeenIds = new Set(seenIds);
    const candidateHtml = updated.replace(
      /<p([^>]*)>\s*(?:<mark[^>]*>\s*)?<strong>([^<]{4,110})<\/strong>(?:\s*<\/mark>)?\s*<\/p>/gi,
      (full, attrs, innerText) => {
        if (/\b(?:note|reference|references|connect with us)\b/i.test(innerText)) return full;
        if (/[:.?!]$/.test(innerText.trim()) && !/^\d+\.\s/.test(innerText.trim())) return full;
        const text = stripTags(innerText);
        if (!text || text.split(/\s+/).length > 14) return full;
        if (!/^\d+\.\s/.test(text) && text.length > 72) return full;
        const existingIdMatch = attrs.match(/\bid="([^"]+)"/i);
        const id = existingIdMatch ? existingIdMatch[1] : slugifyHeading(text, fallbackItems.length, fallbackSeenIds);
        fallbackItems.push({ id, text, level: 2 });
        if (existingIdMatch) return full;
        return `<p${attrs} id="${id}" class="blog-toc-target">${full.slice(full.indexOf('>') + 1, -4)}</p>`;
      }
    );
    if (fallbackItems.length >= 2) {
      updated = candidateHtml;
      tocItems.push(...fallbackItems);
    }
  }

  return { html: updated, tocItems };
}

function highlightSanskritVerses(html) {
  return html.replace(/<p\b([^>]*class="[^"]*has-text-align-center[^"]*"[^>]*)>([\s\S]*?)<\/p>/gi, (full, attrs, inner) => {
    const plain = stripTags(inner);
    if (!plain || plain.length > 260 || !DEVANAGARI_OR_DANDA_RE.test(plain)) return full;
    if (/blog-verse-line/.test(attrs)) return full;
    const updatedAttrs = attrs.replace(/class="([^"]*)"/i, 'class="$1 blog-verse-line"');
    return `<p${updatedAttrs}>${inner}</p>`;
  });
}

function parseSingleAuthorCardHtml(cardHtml) {
  const avatarMatch = cardHtml.match(/<img\b[^>]*\bsrc="([^"]+)"[^>]*>/i);
  const altMatch = cardHtml.match(/<img\b[^>]*\balt="([^"]*)"[^>]*>/i);
  const nameMatch = cardHtml.match(/<strong[^>]*class="[^"]*blog-author-name[^"]*"[^>]*>([\s\S]*?)<\/strong>/i);
  const roleMatch = cardHtml.match(/<span[^>]*class="[^"]*blog-author-role[^"]*"[^>]*>([\s\S]*?)<\/span>/i);

  const name = stripTags(nameMatch ? nameMatch[1] : altMatch ? altMatch[1] : '');
  if (!name) return null;

  return {
    name,
    role: stripTags(roleMatch ? roleMatch[1] : ''),
    avatarUrl: avatarMatch ? avatarMatch[1] : null,
    avatarAlt: stripTags(altMatch ? altMatch[1] : '') || name,
  };
}

function extractMatchingBalancedDivs(html, className) {
  const found = [];
  let out = '';
  let cursor = 0;
  const openRe = new RegExp(`<div\\b[^>]*class="[^"]*\\b${className}\\b[^"]*"[^>]*>`, 'gi');

  while (cursor < html.length) {
    openRe.lastIndex = cursor;
    const match = openRe.exec(html);
    if (!match) {
      out += html.slice(cursor);
      break;
    }

    const start = match.index;
    out += html.slice(cursor, start);

    const tagRe = /<\/?div\b[^>]*>/gi;
    tagRe.lastIndex = start;
    let depth = 0;
    let end = html.length;
    let t;
    while ((t = tagRe.exec(html)) !== null) {
      if (t[0].startsWith('</')) {
        depth -= 1;
        if (depth === 0) {
          end = tagRe.lastIndex;
          break;
        }
      } else {
        depth += 1;
      }
    }

    found.push(html.slice(start, end));
    cursor = end;
  }

  return { html: out, blocks: found };
}

function normalizeUrlForCompare(url) {
  return String(url || '')
    .trim()
    .replace(/^https?:\/\/(?:www\.)?/i, '')
    .toLowerCase();
}

export function prepareBlogArticleContent(bodyHtml, { coverUrl = null, fallbackAuthor = '' } = {}) {
  let working = typeof bodyHtml === 'string' ? bodyHtml : '';
  const authors = [];

  // 1. Extract multi-author grids produced by blogPresentation.js
  const multi = extractMatchingBalancedDivs(working, 'blog-authors-grid');
  working = multi.html;
  for (const gridHtml of multi.blocks) {
    const cards = extractMatchingBalancedDivs(gridHtml, 'blog-author-card');
    for (const cardHtml of cards.blocks) {
      const parsed = parseSingleAuthorCardHtml(cardHtml);
      if (parsed) authors.push(parsed);
    }
  }

  // 2. Extract standalone normalized single-author cards
  const single = extractMatchingBalancedDivs(working, 'blog-author-card');
  working = single.html;
  for (const cardHtml of single.blocks) {
    const parsed = parseSingleAuthorCardHtml(cardHtml);
    if (parsed) authors.push(parsed);
  }

  // 3. Fallback extraction for un-normalized WordPress author blocks (e.g. mock mode or custom admin portraits)
  working = working.replace(
    /<figure[^>]*>\s*<img\b[^>]*\bsrc="([^"]+)"[^>]*?(?:\balt="([^"]*)")?[^>]*>\s*<\/figure>(?:\s*<p[^>]*>\s*(?:&nbsp;|\u00a0|\s)*<\/p>)*\s*<p[^>]*>\s*<strong>([\s\S]{1,120}?)<\/strong>\s*<\/p>(?:\s*<p[^>]*>\s*(?:&nbsp;|\u00a0|\s)*<\/p>)*\s*<p[^>]*>\s*([\s\S]{1,180}?)\s*<\/p>/gi,
    (fullMatch, src, alt, nameHtml, roleHtml) => {
      const cleanName = stripTags(nameHtml);
      const cleanRole = stripTags(roleHtml);
      const looksLikeAuthor =
        AUTHOR_IMAGE_HINT_RE.test(src) ||
        AUTHOR_NAME_PREFIX_RE.test(cleanName) ||
        AUTHOR_TITLE_HINT_RE.test(cleanRole);
      if (!looksLikeAuthor || !cleanName || cleanName.length > 80) {
        return fullMatch;
      }
      authors.push({
        name: cleanName,
        role: cleanRole,
        avatarUrl: src,
        avatarAlt: stripTags(alt) || cleanName,
      });
      return '';
    }
  );

  // 4. Fallback for split author blocks (Name before <figure>, Designation/Qualification after)
  working = working.replace(
    /<p[^>]*>\s*<strong>\s*Name\s*<\/strong>\s*[–-]\s*([\s\S]*?)<\/p>(?:\s*<p[^>]*>\s*(?:&nbsp;|\u00a0|\s)*<\/p>)*\s*<figure[^>]*>\s*<img\b[^>]*\bsrc="([^"]+)"[^>]*>\s*<\/figure>(?:\s*<p[^>]*>\s*(?:&nbsp;|\u00a0|\s)*<\/p>)*\s*<p[^>]*>\s*<strong>\s*Designation\s*<\/strong>\s*[–-]\s*([\s\S]*?)<\/p>(?:\s*<p[^>]*>\s*(?:&nbsp;|\u00a0|\s)*<\/p>)*\s*<p[^>]*>\s*<strong>\s*Qualification(?:\s+and\s+Specialization)?\s*<\/strong>\s*[–-]\s*([\s\S]*?)<\/p>/gi,
    (_, nameHtml, src, roleHtml, qualHtml) => {
      const cleanName = stripTags(nameHtml);
      const cleanRole = [stripTags(roleHtml), stripTags(qualHtml)].filter(Boolean).join(' · ');
      if (cleanName) {
        authors.push({
          name: cleanName,
          role: cleanRole,
          avatarUrl: src,
          avatarAlt: cleanName,
        });
      }
      return '';
    }
  );

  // 5. Research & Guidance text credit block (e.g. Dhanurveda)
  working = working.replace(
    /<p[^>]*>\s*<strong>\s*Research\s*<\/strong>\s*[–-]\s*([\s\S]*?)<br\s*\/?>\s*<strong>\s*Guidance\s*<\/strong>\s*[–-]\s*([\s\S]*?)<\/p>/gi,
    (_, researchHtml, guidanceHtml) => {
      const researcher = stripTags(researchHtml);
      const guidance = stripTags(guidanceHtml);
      if (researcher) {
        authors.push({ name: researcher, role: 'Research Author', avatarUrl: null, avatarAlt: researcher });
      }
      if (guidance) {
        authors.push({ name: guidance, role: 'Editorial Guidance', avatarUrl: null, avatarAlt: guidance });
      }
      return '';
    }
  );

  // 6. Clean empty headings, empty div shells, and empty paragraphs from WordPress imports
  working = working
    .replace(/<div>\s*(<figure[^>]*>[\s\S]*?<\/figure>)\s*<div>(?:\s*<h[1-6][^>]*>\s*<\/h[1-6]>|\s*<p[^>]*>\s*(?:&nbsp;|\u00a0|\s)*<\/p>)*\s*<\/div>\s*<\/div>/gi, '$1')
    .replace(/<h[1-6][^>]*>\s*(?:&nbsp;|\u00a0|\s)*<\/h[1-6]>/gi, '')
    .replace(/<p[^>]*>\s*(?:&nbsp;|\u00a0|\s)*<\/p>/gi, '')
    .replace(/<figure[^>]*>\s*<\/figure>/gi, '')
    .trim();

  // 7. If an inline body image is acting as the hero fallback cover, avoid repeating the exact same image immediately below
  if (coverUrl) {
    const targetNorm = normalizeUrlForCompare(coverUrl);
    working = working.replace(
      /^\s*<figure[^>]*>\s*<img\b[^>]*\bsrc="([^"]+)"[^>]*>\s*(?:<figcaption[^>]*>[\s\S]*?<\/figcaption>)?\s*<\/figure>\s*/i,
      (leadMatch, leadSrc) => (normalizeUrlForCompare(leadSrc) === targetNorm ? '' : leadMatch)
    );
  }

  // 8. Inject Table of Contents anchors, highlight Sanskrit verse blocks, and extract course links
  const tocResult = injectTocAnchors(working);
  working = highlightSanskritVerses(tocResult.html);
  const referencedCourses = extractReferencedCourses(working);

  // Deduplicate authors by normalized name while keeping order
  const dedupedAuthors = [];
  const seenNames = new Set();
  for (const a of authors) {
    const cleanAuthorName = /^prasanna\.vyoma@gmail\.com$/i.test(a.name) ? 'Vyoma team' : a.name;
    const key = cleanAuthorName.toLowerCase();
    if (seenNames.has(key)) continue;
    seenNames.add(key);
    dedupedAuthors.push({ ...a, name: cleanAuthorName });
  }

  if (dedupedAuthors.length === 0 && fallbackAuthor) {
    const normalizedAuthor = String(fallbackAuthor).trim();
    if (normalizedAuthor) {
      const displayName = /^vyoma$/i.test(normalizedAuthor)
        ? 'Vyoma Editorial Team'
        : /^prasanna\.vyoma@gmail\.com$/i.test(normalizedAuthor)
          ? 'Vyoma team'
          : normalizedAuthor;
      dedupedAuthors.push({
        name: displayName,
        role: 'Vyoma Linguistic Labs Foundation',
        avatarUrl: null,
        avatarAlt: displayName,
      });
    }
  }

  const plainText = stripTags(working);
  const wordCount = plainText ? plainText.split(/\s+/).length : 0;
  const readTimeMinutes = Math.max(1, Math.round(wordCount / 200));

  return {
    body: working,
    authors: dedupedAuthors,
    readTimeMinutes,
    tocItems: tocResult.tocItems,
    referencedCourses,
  };
}

export function selectRelatedBlogPosts(currentPost, allPosts = [], limit = 3) {
  if (!currentPost || !Array.isArray(allPosts)) return [];
  const curCats = new Set((currentPost.categories || []).map((c) => String(c).toLowerCase()));
  const curTags = new Set((currentPost.tags || []).map((t) => String(t).toLowerCase()));

  return allPosts
    .filter((p) => p && p.slug && p.slug !== currentPost.slug)
    .map((p, idx) => {
      let score = 0;
      for (const c of p.categories || []) {
        if (curCats.has(String(c).toLowerCase())) score += 3;
      }
      for (const t of p.tags || []) {
        if (curTags.has(String(t).toLowerCase())) score += 1;
      }
      return { post: p, score, idx };
    })
    .sort((a, b) => b.score - a.score || a.idx - b.idx)
    .slice(0, limit)
    .map((entry) => entry.post);
}

export function getAdjacentBlogPosts(currentSlug, allPosts = []) {
  if (!currentSlug || !Array.isArray(allPosts)) return { prevPost: null, nextPost: null };
  const idx = allPosts.findIndex((p) => p?.slug === currentSlug);
  if (idx === -1) return { prevPost: null, nextPost: null };
  return {
    nextPost: idx > 0 ? allPosts[idx - 1] : null,
    prevPost: idx + 1 < allPosts.length ? allPosts[idx + 1] : null,
  };
}
