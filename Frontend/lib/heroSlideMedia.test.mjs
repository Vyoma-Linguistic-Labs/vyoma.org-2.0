import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isDirectVideoUrl, resolveHeroSlideMedia, validateHeroSlideMedia } from './heroSlideMedia.mjs';

test('isDirectVideoUrl accepts safe .mp4/.webm/.ogg/.mov URLs and relative paths only', () => {
  assert.equal(isDirectVideoUrl('https://cdn.vyoma.org/videos/intro.mp4'), true);
  assert.equal(isDirectVideoUrl('https://cdn.vyoma.org/clip.webm?v=1'), true);
  assert.equal(isDirectVideoUrl('/local-media/promo.mp4'), true);
  assert.equal(isDirectVideoUrl('//evil.example/a.mp4'), false);
  assert.equal(isDirectVideoUrl('javascript:alert(1).mp4'), false);
  assert.equal(isDirectVideoUrl('https://example.com/page.html'), false);
});

test('resolveHeroSlideMedia resolves YouTube, Vimeo, direct MP4, and default image slides cleanly', () => {
  const yt = resolveHeroSlideMedia({
    heading: 'OTT Launch',
    mediaType: 'video',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    image: { url: '/images/hero-2.png', alt: 'Poster' },
  });
  assert.equal(yt.kind, 'embed');
  assert.equal(yt.embedUrl, 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ');
  assert.equal(yt.posterUrl, '/images/hero-2.png');

  const vimeo = resolveHeroSlideMedia({
    mediaType: 'video',
    videoUrl: 'https://vimeo.com/123456789',
  });
  assert.equal(vimeo.kind, 'embed');
  assert.equal(vimeo.embedUrl, 'https://player.vimeo.com/video/123456789');

  const mp4 = resolveHeroSlideMedia({
    mediaType: 'video',
    videoUrl: 'https://cdn.vyoma.org/hero.mp4',
  });
  assert.equal(mp4.kind, 'video');
  assert.equal(mp4.src, 'https://cdn.vyoma.org/hero.mp4');

  const img = resolveHeroSlideMedia({
    heading: 'Regular photo',
    image: { url: '/images/hero-1.png', alt: 'Students' },
  });
  assert.equal(img.kind, 'image');
  assert.equal(img.imageUrl, '/images/hero-1.png');
});

test('validateHeroSlideMedia catches missing or malformed video URLs cleanly', () => {
  assert.equal(validateHeroSlideMedia({ heading: 'Img', mediaType: 'image', image: null }, 0), null);
  assert.match(validateHeroSlideMedia({ heading: 'Vid', mediaType: 'video', videoUrl: '' }, 0), /enter a YouTube, Vimeo, or direct/);
  assert.match(validateHeroSlideMedia({ heading: 'Vid', mediaType: 'video', videoUrl: 'ftp://bad.example/a.mp4' }, 1), /valid YouTube, Vimeo, or direct/);
  assert.equal(validateHeroSlideMedia({ heading: 'Vid', mediaType: 'video', videoUrl: 'https://youtu.be/dQw4w9WgXcQ' }, 0), null);
});
