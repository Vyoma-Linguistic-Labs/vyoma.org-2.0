import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  classifySectionPreviewKind,
  extractPreviewItemSummary,
  extractNestedGroupItems,
} from './contentLivePreview.mjs';

test('classifySectionPreviewKind maps known CMS section keys accurately', () => {
  assert.equal(classifySectionPreviewKind('HERO_SLIDES', []), 'hero_slides');
  assert.equal(classifySectionPreviewKind('STATS', []), 'stats');
  assert.equal(classifySectionPreviewKind('SPONSORS', []), 'sponsors');
  assert.equal(classifySectionPreviewKind('TOPICS', []), 'pills');
  assert.equal(classifySectionPreviewKind('COMPLIANCE_STRIP', {}), 'compliance');
  assert.equal(classifySectionPreviewKind('SEO', {}), 'seo');
  assert.equal(classifySectionPreviewKind('CSR', {}), 'banner');
  assert.equal(
    classifySectionPreviewKind('FAQ_GROUPS', [{ group: 'General', items: [{ q: 'Q1', a: 'A1' }] }]),
    'grouped_cards'
  );
  assert.equal(classifySectionPreviewKind('BOARD', [{ name: 'Dr. X', role: 'Chair' }]), 'card_grid');
  assert.equal(classifySectionPreviewKind('NEWSLETTER_LATEST', { title: 'Jun 2026' }), 'key_value_card');
});

test('extractPreviewItemSummary handles strings, people, FAQ, docs, awards, and hidden draft flags', () => {
  assert.deepEqual(extractPreviewItemSummary('Veda'), {
    title: 'Veda',
    subtitle: '',
    body: '',
    badge: '',
    imageUrl: null,
    href: '',
    active: true,
  });

  const person = extractPreviewItemSummary({
    name: 'Dr. A',
    role: 'Director',
    bio: 'Scholar',
    photo: { url: '/images/a.png' },
    active: false,
  });
  assert.equal(person.title, 'Dr. A');
  assert.equal(person.subtitle, 'Director');
  assert.equal(person.imageUrl, '/images/a.png');
  assert.equal(person.active, false);

  const faq = extractPreviewItemSummary({ q: 'How to donate?', a: 'Online via Donate page.' });
  assert.equal(faq.title, 'How to donate?');
  assert.equal(faq.body, 'Online via Donate page.');

  assert.equal(extractNestedGroupItems({ group: 'G', items: [1, 2] }).length, 2);
});
