import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildOmantriCatalog,
  searchOmantriCatalog,
  highlightSegments,
  shortenUrl,
} from './omantriSearch.mjs';

const SAMPLE_SERIES = [
  { key: 'A', label: 'A - Series: Universal', categories: ['A1 - Kośa'] },
  { key: 'B', label: 'B - Series: Domain Specific', categories: ['B 7 - Medical and Health sciences'] },
];

const SAMPLE_CATEGORIES = ['A1 - Kośa', 'B 7 - Medical and Health sciences'];

const SAMPLE_ROWS = {
  'A1 - Kośa': [
    { topic: 'Aggregators', title: 'https://kosha.sanskrit.today/', desc: 'Dictionary portal', link: 'https://kosha.sanskrit.today/' },
    { topic: 'Aggregators', title: 'https://sanskritkosha.com/', desc: 'Unified search', link: 'https://sanskritkosha.com/' },
    { topic: 'Amarakośa', title: 'https://example.org/amarakosha', desc: 'Classical lexicon', link: 'https://example.org/amarakosha' },
  ],
  'B 7 - Medical and Health sciences': [
    { topic: 'Āyurveda', title: 'https://example.org/ayurveda-1', desc: 'Caraka Saṃhitā', link: 'https://example.org/ayurveda-1' },
    { topic: 'Āyurveda', title: 'https://example.org/ayurveda-2', desc: 'Suśruta Saṃhitā', link: 'https://example.org/ayurveda-2' },
    { topic: 'Yoga', title: 'https://example.org/yoga', desc: 'Patañjali', link: 'https://example.org/yoga' },
  ],
};

test('buildOmantriCatalog groups resources by domain + topic and exposes sorted keywords + related topics', () => {
  const catalog = buildOmantriCatalog({
    series: SAMPLE_SERIES,
    categories: SAMPLE_CATEGORIES,
    rows: SAMPLE_ROWS,
  });
  assert.deepEqual(catalog.keywords, ['Aggregators', 'Amarakośa', 'Āyurveda', 'Yoga']);
  const ayurveda = catalog.documents.find((d) => d.topic === 'Āyurveda');
  assert.equal(ayurveda.resources.length, 2);
  assert.deepEqual(ayurveda.relatedTopics, ['Yoga']);
});

test('searchOmantriCatalog folds IAST diacritics and handles spelling + phonetic queries', () => {
  const catalog = buildOmantriCatalog({
    series: SAMPLE_SERIES,
    categories: SAMPLE_CATEGORIES,
    rows: SAMPLE_ROWS,
  });

  // Plain ASCII matches IAST Āyurveda & Amarakośa
  const exactAscii = searchOmantriCatalog(catalog, { query: 'Ayurveda' });
  assert.equal(exactAscii.matchMode, 'exact');
  assert.equal(exactAscii.items.length, 1);
  assert.equal(exactAscii.items[0].topic, 'Āyurveda');

  // Spelling typo tolerance
  const typo = searchOmantriCatalog(catalog, { query: 'Amaraksha' });
  assert.ok(typo.items.length >= 1);

  // Keyword filter alone
  const kw = searchOmantriCatalog(catalog, { keyword: 'Aggregators' });
  assert.equal(kw.items.length, 1);
  assert.equal(kw.items[0].resources.length, 2);
});

test('highlightSegments and shortenUrl format displays accurately', () => {
  const parts = highlightSegments('Āyurveda Portal', 'ayurveda');
  assert.equal(parts[0].text, 'Āyurveda');
  assert.equal(parts[0].match, true);
  assert.equal(shortenUrl('https://www.wisdomlib.org/hinduism/'), 'wisdomlib.org/hinduism');
});
