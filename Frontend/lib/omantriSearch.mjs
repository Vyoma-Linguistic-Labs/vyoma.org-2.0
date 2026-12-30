// Client-side search engine mirroring O-MANTRI (vyoma.org/where-iks/):
// IAST transliteration folding, phonetic consonant-skeleton matching,
// Levenshtein spelling tolerance, keyword catalog filtering, and match highlighting.

const TRANSLITERATION_MAP = {
  'ā': 'a',
  'ī': 'i',
  'ū': 'u',
  'ṛ': 'ri',
  'ṝ': 'ri',
  'ḷ': 'li',
  'ś': 'sh',
  'ṣ': 'sh',
  'ṅ': 'n',
  'ñ': 'ny',
  'ṭ': 't',
  'ḍ': 'd',
  'ṇ': 'n',
  'ṃ': 'm',
  'ṁ': 'm',
  'ḥ': 'h',
};

const PHONETIC_REPLACEMENTS = [
  ['chh', 'ch'],
  ['sh', 's'],
  ['kh', 'k'],
  ['gh', 'g'],
  ['jh', 'j'],
  ['th', 't'],
  ['dh', 'd'],
  ['ph', 'f'],
  ['bh', 'b'],
  ['aa', 'a'],
  ['ee', 'i'],
  ['ii', 'i'],
  ['oo', 'u'],
  ['uu', 'u'],
  ['ai', 'e'],
  ['au', 'o'],
  ['w', 'v'],
];

export function normalizeWithMap(value) {
  const text = String(value || '');
  let normalized = '';
  const positions = [];
  let offset = 0;

  for (const ch of text) {
    const lower = ch.toLowerCase();
    const mapped = TRANSLITERATION_MAP[lower] || lower;
    const plain = mapped.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    for (const nch of plain) {
      normalized += nch;
      positions.push({ start: offset, end: offset + ch.length });
    }
    offset += ch.length;
  }

  return { text, normalized, positions };
}

export function normalizeSearchValue(value) {
  return normalizeWithMap(value)
    .normalized
    .replace(/[^a-z0-9.]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function phoneticTokens(value) {
  return normalizeSearchValue(value)
    .replace(/\./g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => {
      let cur = token;
      for (const [src, dest] of PHONETIC_REPLACEMENTS) {
        cur = cur.replaceAll(src, dest);
      }
      cur = cur.replace(/(.)\1+/g, '$1');
      return cur.slice(0, 1) + cur.slice(1).replace(/[aeiouy]/g, '');
    });
}

export function phoneticQuery(value) {
  return phoneticTokens(value).join(' ');
}

export function levenshtein(left, right) {
  if (left === right) return 0;
  if (!left.length) return right.length;
  if (!right.length) return left.length;
  const previous = Array.from({ length: right.length + 1 }, (_, idx) => idx);
  const current = new Array(right.length + 1);
  for (let i = 1; i <= left.length; i += 1) {
    current[0] = i;
    for (let j = 1; j <= right.length; j += 1) {
      const cost = left[i - 1] === right[j - 1] ? 0 : 1;
      current[j] = Math.min(current[j - 1] + 1, previous[j] + 1, previous[j - 1] + cost);
    }
    for (let j = 0; j <= right.length; j += 1) {
      previous[j] = current[j];
    }
  }
  return previous[right.length];
}

export function shortenUrl(value) {
  try {
    const url = new URL(value);
    const text = url.hostname.replace(/^www\./, '') + url.pathname.replace(/\/$/, '');
    return text.length > 72 ? `${text.slice(0, 72)}...` : text;
  } catch {
    return String(value || '');
  }
}

export function highlightSegments(value, query) {
  const source = normalizeWithMap(value);
  const cleanQ = normalizeWithMap(query).normalized.trim();
  if (!cleanQ) return [{ text: source.text, match: false }];

  const idx = source.normalized.indexOf(cleanQ);
  if (idx === -1) return [{ text: source.text, match: false }];

  const start = source.positions[idx]?.start ?? 0;
  const end = source.positions[idx + cleanQ.length - 1]?.end ?? start;
  const parts = [];
  if (start > 0) parts.push({ text: source.text.slice(0, start), match: false });
  parts.push({ text: source.text.slice(start, end), match: true });
  if (end < source.text.length) parts.push({ text: source.text.slice(end), match: false });
  return parts;
}

const SKIP_KEYWORD_PATTERNS = [/^\d+\./, /^tools & links:?$/i, /^activities:?$/i, /^general cautions/i];

function isIndexableTopic(topic) {
  const t = String(topic || '').trim();
  if (!t) return false;
  return !SKIP_KEYWORD_PATTERNS.some((rx) => rx.test(t));
}

export function buildOmantriCatalog({ series = [], categories = [], rows = {} }) {
  const categoryToSeries = new Map();
  for (const s of series) {
    for (const cat of s.categories || []) {
      categoryToSeries.set(cat, s.label);
    }
  }

  const orderedCats = categories.length ? categories : Object.keys(rows || {});
  const documents = [];
  const keywordSet = new Set();

  for (const cat of orderedCats) {
    const list = rows[cat] || [];
    const seriesLabel = categoryToSeries.get(cat) || '';
    const byTopic = new Map();

    for (const item of list) {
      if (!item?.link && !item?.desc && !item?.title) continue;
      if (!item?.link && item?.title && !isIndexableTopic(item.topic || item.title)) continue;
      const topic = (item.topic || '').trim() || 'Resources';
      if (isIndexableTopic(item.topic)) keywordSet.add(item.topic.trim());

      if (!byTopic.has(topic)) {
        byTopic.set(topic, {
          id: `${cat}::${topic}`,
          series: seriesLabel,
          domain: cat,
          topic,
          resources: [],
          descriptions: [],
        });
      }
      const doc = byTopic.get(topic);
      if (item.link && !doc.resources.includes(item.link)) {
        doc.resources.push(item.link);
      }
      if (item.desc && !doc.descriptions.includes(item.desc)) {
        doc.descriptions.push(item.desc);
      }
    }

    const domainTopics = [...byTopic.keys()].filter((t) => t !== 'Resources');
    for (const doc of byTopic.values()) {
      const relatedTopics = domainTopics.filter((t) => t !== doc.topic).slice(0, 6);
      const searchableParts = [
        doc.series,
        doc.domain,
        doc.topic,
        ...doc.descriptions,
        ...doc.resources.map((u) => {
          try {
            const parsed = new URL(u);
            return `${parsed.hostname.replace(/^www\./, '')} ${parsed.pathname} ${u}`;
          } catch {
            return u;
          }
        }),
      ];
      documents.push({
        ...doc,
        relatedTopics,
        normalizedText: normalizeSearchValue(searchableParts.join(' ')),
        phoneticText: phoneticQuery(searchableParts.join(' ')),
      });
    }
  }

  const phrases = new Set();
  const tokens = new Set();
  for (const doc of documents) {
    for (const field of [doc.topic, doc.domain, doc.series]) {
      const norm = normalizeSearchValue(field);
      if (!norm) continue;
      phrases.add(norm);
      for (const t of norm.split(/\s+/)) {
        if (t.length >= 4) tokens.add(t);
      }
    }
  }

  const keywords = [...keywordSet].sort((a, b) => a.localeCompare(b));
  return { documents, keywords, phrases: [...phrases], tokens: [...tokens] };
}

function closestVocabularyTerm(value, vocabulary, allowPrefix = false) {
  const norm = normalizeSearchValue(value);
  if (norm.length < 4) return '';
  let best = '';
  let bestDist = Infinity;
  for (const candidate of vocabulary) {
    const lenDiff = Math.abs(candidate.length - norm.length);
    const threshold = Math.max(1, Math.floor(Math.max(candidate.length, norm.length) * 0.24));
    if (lenDiff > threshold && !allowPrefix) continue;
    let dist = levenshtein(norm, candidate);
    if (allowPrefix && candidate.length > norm.length && lenDiff <= 4) {
      const prefix = candidate.slice(0, norm.length);
      const pThreshold = Math.max(1, Math.ceil(norm.length * 0.28));
      const pDist = levenshtein(norm, prefix);
      if (pDist <= pThreshold) dist = Math.min(dist, pDist);
    }
    if (dist <= Math.max(threshold, 2) && dist < bestDist) {
      best = candidate;
      bestDist = dist;
    }
  }
  return best;
}

function findDirectMatches(docs, query) {
  const terms = normalizeSearchValue(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return docs;
  return docs.filter((doc) => terms.every((t) => doc.normalizedText.includes(t)));
}

export function searchOmantriCatalog(catalog, { query = '', keyword = '' } = {}) {
  const cleanQ = String(query || '').trim();
  const cleanK = String(keyword || '').trim();
  if (!cleanQ && !cleanK) {
    return { active: false, items: [], matchMode: 'none', effectiveQuery: '', phoneticLabel: '' };
  }

  const pool = cleanK
    ? catalog.documents.filter((doc) => doc.topic.toLowerCase() === cleanK.toLowerCase())
    : catalog.documents;

  if (!cleanQ) {
    return { active: true, items: pool, matchMode: 'keyword', effectiveQuery: cleanK, phoneticLabel: '' };
  }

  let items = findDirectMatches(pool, cleanQ);
  if (items.length) {
    return { active: true, items, matchMode: 'exact', effectiveQuery: cleanQ, phoneticLabel: '' };
  }

  // Spelling tolerance fallback
  const normQ = normalizeSearchValue(cleanQ);
  const correctedTokens = normQ.split(/\s+/).map((tok) => closestVocabularyTerm(tok, catalog.tokens, true) || tok);
  let corrected = correctedTokens.join(' ');
  if (corrected === normQ && normQ.includes(' ')) {
    corrected = closestVocabularyTerm(normQ, catalog.phrases) || normQ;
  }
  if (corrected && corrected !== normQ) {
    items = findDirectMatches(pool, corrected);
    if (items.length) {
      return { active: true, items, matchMode: 'spelling', effectiveQuery: corrected, phoneticLabel: '' };
    }
  }

  // Phonetic fallback
  const pQuery = phoneticQuery(cleanQ);
  const compact = pQuery.replace(/\s+/g, '');
  if (normQ.length >= 4 && compact.length >= 3) {
    const qWords = pQuery.split(/\s+/).filter(Boolean);
    items = pool.filter((doc) => {
      const docTokens = doc.phoneticText.split(/\s+/).filter(Boolean);
      return qWords.every((qw) =>
        docTokens.some((dt) => dt === qw || (qw.length >= 3 && (dt.startsWith(qw) || levenshtein(dt, qw) <= 1)))
      );
    });
    if (items.length) {
      return {
        active: true,
        items,
        matchMode: 'phonetic',
        effectiveQuery: cleanQ,
        phoneticLabel: items[0].topic || cleanQ,
      };
    }
  }

  return { active: true, items: [], matchMode: 'exact', effectiveQuery: cleanQ, phoneticLabel: '' };
}
