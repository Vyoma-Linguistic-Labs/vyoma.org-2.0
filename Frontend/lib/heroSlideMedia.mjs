import { parseVideoEmbedUrl } from './iksPageBlocks.mjs';

const DIRECT_VIDEO_EXT_RE = /\.(?:mp4|webm|ogg|m4v|mov)(?:\?|#|$)/i;

export function isDirectVideoUrl(rawUrl) {
  if (typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//') && DIRECT_VIDEO_EXT_RE.test(trimmed);
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    return DIRECT_VIDEO_EXT_RE.test(parsed.pathname + parsed.search);
  } catch {
    return false;
  }
}

export function resolveHeroSlideMedia(slide) {
  if (!slide || typeof slide !== 'object') {
    return { kind: 'image', imageUrl: null, alt: '' };
  }
  const rawVideo = typeof slide.videoUrl === 'string' ? slide.videoUrl.trim() : '';
  const wantsVideo = slide.mediaType === 'video' || (!slide.mediaType && Boolean(rawVideo));

  if (wantsVideo && rawVideo) {
    const embedUrl = parseVideoEmbedUrl(rawVideo);
    if (embedUrl) {
      return {
        kind: 'embed',
        embedUrl,
        posterUrl: slide.image?.url || null,
        alt: slide.image?.alt || slide.heading || 'Hero video',
      };
    }
    if (isDirectVideoUrl(rawVideo)) {
      return {
        kind: 'video',
        src: rawVideo,
        posterUrl: slide.image?.url || null,
        alt: slide.image?.alt || slide.heading || 'Hero video',
      };
    }
    return {
      kind: 'invalid',
      rawVideo,
      posterUrl: slide.image?.url || null,
      alt: slide.image?.alt || slide.heading || '',
    };
  }

  return {
    kind: 'image',
    imageUrl: slide.image?.url || null,
    alt: slide.image?.alt || slide.heading || '',
  };
}

export function validateHeroSlideMedia(slide, index = 0) {
  if (!slide || slide.mediaType !== 'video') return null;
  const rawVideo = typeof slide.videoUrl === 'string' ? slide.videoUrl.trim() : '';
  const label = `Hero Carousel "${slide.heading?.trim() || `Slide ${index + 1}`}"`;
  if (!rawVideo) {
    return `${label}: enter a YouTube, Vimeo, or direct .mp4/.webm video URL (or switch Media Type back to Image).`;
  }
  const resolved = resolveHeroSlideMedia(slide);
  if (resolved.kind === 'invalid') {
    return `${label}: enter a valid YouTube, Vimeo, or direct .mp4/.webm video URL.`;
  }
  return null;
}
