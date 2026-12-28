import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  prepareBlogArticleContent,
  selectRelatedBlogPosts,
  getAdjacentBlogPosts,
} from './blogArticleLayout.mjs';

test('extracts normalized multi-author grid out of body into structured authors list', () => {
  const html =
    '<div class="blog-authors-grid">' +
    '<div class="blog-author-card blog-author-card--stacked"><img src="https://vyoma.org/SKR.png" alt="Dr. Sowmya" class="blog-author-avatar" /><div class="blog-author-meta"><strong class="blog-author-name">Dr. Sowmya</strong><span class="blog-author-role">CLO</span></div></div>' +
    '<div class="blog-author-card blog-author-card--stacked"><img src="https://vyoma.org/Venkat-sir.png" alt="Dr. Venkat" class="blog-author-avatar" /><div class="blog-author-meta"><strong class="blog-author-name">Dr. Venkat</strong><span class="blog-author-role">COO</span></div></div>' +
    '</div><p>Article paragraph text.</p>';

  const result = prepareBlogArticleContent(html, { fallbackAuthor: 'Vyoma' });
  assert.equal(result.authors.length, 2);
  assert.deepEqual(result.authors[0], {
    name: 'Dr. Sowmya',
    role: 'CLO',
    avatarUrl: 'https://vyoma.org/SKR.png',
    avatarAlt: 'Dr. Sowmya',
  });
  assert.equal(result.body, '<p>Article paragraph text.</p>');
});

test('extracts arbitrary admin-uploaded portrait author block even when filename is generic', () => {
  const html =
    '<figure><img src="https://cdn.example.com/team-photo-final.jpg" alt="Prof. Sharma" /></figure>' +
    '<p><strong>Prof. R. Sharma</strong></p>' +
    '<p><em>Sanskrit Scholar, Vyoma Linguistic Labs Foundation</em></p>' +
    '<p>Body starts here.</p>';

  const result = prepareBlogArticleContent(html);
  assert.equal(result.authors.length, 1);
  assert.equal(result.authors[0].name, 'Prof. R. Sharma');
  assert.equal(result.authors[0].avatarUrl, 'https://cdn.example.com/team-photo-final.jpg');
  assert.equal(result.body, '<p>Body starts here.</p>');
});

test('extracts Research and Guidance credits when no portrait image exists', () => {
  const html =
    '<p>Closing paragraph.</p>' +
    '<p><strong>Research</strong> – Dr. Leena R. Doshi<br /><strong>Guidance</strong> – Dr. Sowmya Krishnapur</p>';

  const result = prepareBlogArticleContent(html);
  assert.equal(result.authors.length, 2);
  assert.equal(result.authors[0].name, 'Dr. Leena R. Doshi');
  assert.equal(result.authors[0].role, 'Research Author');
  assert.equal(result.authors[1].name, 'Dr. Sowmya Krishnapur');
  assert.equal(result.body, '<p>Closing paragraph.</p>');
});

test('removes duplicate leading figure when inline image serves as hero cover and calculates reading time', () => {
  const html =
    '<div><figure><img src="https://vyoma.org/wp-content/uploads/2023/09/Ganesha.png" alt="" /></figure><div><h1></h1><p></p></div></div>' +
    '<p>' +
    'word '.repeat(390) +
    '</p>';

  const result = prepareBlogArticleContent(html, {
    coverUrl: 'https://vyoma.org/wp-content/uploads/2023/09/Ganesha.png',
    fallbackAuthor: 'Vyoma',
  });
  assert.ok(!result.body.includes('Ganesha.png'), 'duplicate leading cover image should be removed from body');
  assert.equal(result.authors[0].name, 'Vyoma Editorial Team');
  assert.equal(result.readTimeMinutes, 2);
});

test('generates TOC anchors from h2/h3 headings and fallback bold section paragraphs, highlights verses, and extracts courses', () => {
  const html =
    '<h2>1. Origins of Sanskrit</h2>' +
    '<p class="has-text-align-center"><strong>आदित्यस्य नमस्कारान् ये कुर्वन्ति दिने दिने ।</strong></p>' +
    '<h3>Vedic Roots</h3>' +
    '<p>Explore <a href="https://www.sanskritfromhome.org/course-details/meaning-of-vishnu-sahasranama-7288">https://www.sanskritfromhome.org/course-details/meaning-of-vishnu-sahasranama-7288</a> today.</p>';

  const res = prepareBlogArticleContent(html);
  assert.equal(res.tocItems.length, 2);
  assert.equal(res.tocItems[0].id, '1-origins-of-sanskrit');
  assert.equal(res.tocItems[1].level, 3);
  assert.match(res.body, /id="1-origins-of-sanskrit"/);
  assert.match(res.body, /blog-verse-line/);
  assert.equal(res.referencedCourses.length, 1);
  assert.equal(res.referencedCourses[0].title, 'Meaning Of Vishnu Sahasranama');

  const fallbackHtml = '<p><strong>1. Introduction</strong></p><p>Text</p><p><strong>2. Significance</strong></p><p>More</p>';
  const res2 = prepareBlogArticleContent(fallbackHtml);
  assert.equal(res2.tocItems.length, 2);
  assert.equal(res2.tocItems[0].text, '1. Introduction');
});

test('selectRelatedBlogPosts prioritizes shared categories/tags and getAdjacentBlogPosts returns prev/next', () => {
  const posts = [
    { slug: 'a', categories: ['IKS'], tags: ['vedas'] },
    { slug: 'b', categories: ['Festivals'], tags: [] },
    { slug: 'c', categories: ['IKS'], tags: ['yoga'] },
    { slug: 'd', categories: ['Symbolism'], tags: ['vedas'] },
  ];
  const related = selectRelatedBlogPosts(posts[0], posts, 2);
  assert.deepEqual(related.map((p) => p.slug), ['c', 'd']);

  assert.deepEqual(getAdjacentBlogPosts('b', posts), {
    nextPost: posts[0],
    prevPost: posts[2],
  });
});
