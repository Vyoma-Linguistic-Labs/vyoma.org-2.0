// Shared pure utilities for the What Sanskrit? & Where IKS visual page
// builder and public block renderer. Framework-free so node:test covers every
// helper directly.

export const DEFAULT_WHAT_SANSKRIT_META = Object.freeze({
  eyebrow: 'Impact',
  title: 'What Sanskrit?',
  body: [
    'Illustrative representation of Knowledge repository in Sanskrit',
    'A few of the Vyoma courses & videos which introduce some of the topics from the above knowledge repository are listed below:',
  ],
  heroImage: null,
});

export const DEFAULT_WHERE_IKS_META = Object.freeze({
  eyebrow: 'Impact',
  title: 'Where Sanskrit?',
  body: [
    'O-MANTRI: a curated directory of resources for Indian Knowledge Systems, organised into Universal, Domain Specific, and Auxiliary Tools series.',
  ],
  heroImage: null,
});

export const IKS_BLOCK_CATALOG = Object.freeze([
  { type: 'rich_text', label: 'Rich Text Section', hint: 'Formatted headings, paragraphs, lists, links & tables', icon: 'T' },
  { type: 'image_text', label: 'Image & Story Split', hint: 'Upload or pick an image alongside rich text & button', icon: '◧' },
  { type: 'image_banner', label: 'Feature Image / Poster', hint: 'Showcase a full diagram, chart, or announcement poster', icon: '🖼' },
  { type: 'cards_grid', label: 'Cards Grid', hint: '2 or 3-column highlight cards with images, titles & links', icon: '⊞' },
  { type: 'gallery_grid', label: 'Photo Gallery', hint: 'Multi-image visual showcase with captions', icon: '⊟' },
  { type: 'video_embed', label: 'Video / Lecture', hint: 'Embed a YouTube or Vimeo lecture with notes', icon: '▶' },
  { type: 'accordion_list', label: 'Expandable Q&A / Notes', hint: 'Collapsible topics, FAQs, or shastra notes', icon: '☰' },
  { type: 'cta_banner', label: 'Announcement Banner', hint: 'Highlighted callout banner with action buttons', icon: '★' },
]);

export function makeBlockId(prefix = 'blk') {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return `${prefix}_${globalThis.crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createDefaultBlock(type, placement = 'above') {
  const base = {
    id: makeBlockId('blk'),
    type,
    placement: placement === 'below' ? 'below' : 'above',
    visible: true,
    tone: 'white',
    badge: '',
    heading: '',
    subheading: '',
  };

  switch (type) {
    case 'rich_text':
      return { ...base, heading: 'New Section Heading', bodyHtml: '<p>Write or paste formatted content here.</p>' };
    case 'image_text':
      return {
        ...base,
        align: 'left',
        heading: 'Featured Highlight',
        image: null,
        bodyHtml: '<p>Describe this image, course, or IKS initiative here.</p>',
        cta: { label: '', href: '' },
      };
    case 'image_banner':
      return { ...base, aspect: 'contain', heading: '', image: null, caption: '' };
    case 'cards_grid':
      return {
        ...base,
        heading: 'Featured Highlights',
        columns: 3,
        items: [
          {
            id: makeBlockId('card'),
            image: null,
            badge: 'Featured',
            title: 'Card Title',
            description: 'Short summary for visitors.',
            linkLabel: 'Explore',
            linkUrl: '',
          },
        ],
      };
    case 'gallery_grid':
      return {
        ...base,
        heading: 'Gallery',
        columns: 3,
        items: [{ id: makeBlockId('img'), image: null, caption: '' }],
      };
    case 'video_embed':
      return { ...base, heading: 'Featured Lecture', videoUrl: '', bodyHtml: '' };
    case 'accordion_list':
      return {
        ...base,
        heading: 'Frequently Asked Questions',
        items: [{ id: makeBlockId('qa'), title: 'Question or Topic Heading', bodyHtml: '<p>Detailed explanation here.</p>' }],
      };
    case 'cta_banner':
      return {
        ...base,
        tone: 'sky',
        badge: 'IKS Initiative',
        heading: 'Have a resource to suggest?',
        bodyHtml: '<p>Share courses, manuscripts, or portals with our IKS editorial team.</p>',
        primaryCta: { label: 'Contact Vyoma', href: '/contact' },
        secondaryCta: { label: '', href: '' },
      };
    default:
      return { ...base, type: 'rich_text', bodyHtml: '' };
  }
}

export function moveArrayItem(list, index, delta) {
  const arr = Array.isArray(list) ? [...list] : [];
  const nextIndex = index + delta;
  if (index < 0 || index >= arr.length || nextIndex < 0 || nextIndex >= arr.length) return arr;
  const [moved] = arr.splice(index, 1);
  arr.splice(nextIndex, 0, moved);
  return arr;
}

export function duplicateBlock(block) {
  const cloned = structuredClone(block);
  cloned.id = makeBlockId('blk');
  if (Array.isArray(cloned.items)) {
    cloned.items = cloned.items.map((item) => ({ ...item, id: makeBlockId('itm') }));
  }
  if (cloned.heading) cloned.heading = `${cloned.heading} (Copy)`;
  return cloned;
}

// Parses YouTube and Vimeo links into safe iframe embed URLs. Returns null
// when the URL is unrecognized (renderer falls back to a clean external link).
export function parseVideoEmbedUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return null;
  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');

  if (host === 'youtu.be') {
    const id = parsed.pathname.split('/').filter(Boolean)[0];
    return id && /^[A-Za-z0-9_-]{6,20}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null;
  }

  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
    if (parsed.pathname === '/watch') {
      const id = parsed.searchParams.get('v');
      return id && /^[A-Za-z0-9_-]{6,20}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    const parts = parsed.pathname.split('/').filter(Boolean);
    if ((parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live') && /^[A-Za-z0-9_-]{6,20}$/.test(parts[1] || '')) {
      return `https://www.youtube-nocookie.com/embed/${parts[1]}`;
    }
  }

  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const id = parsed.pathname.split('/').filter(Boolean).pop();
    return id && /^\d{5,15}$/.test(id) ? `https://player.vimeo.com/video/${id}` : null;
  }

  return null;
}

export function splitBlocksByPlacement(blocks) {
  const list = Array.isArray(blocks) ? blocks.filter((b) => b && b.visible !== false) : [];
  return {
    above: list.filter((b) => (b.placement || 'above') === 'above'),
    below: list.filter((b) => b.placement === 'below'),
  };
}
