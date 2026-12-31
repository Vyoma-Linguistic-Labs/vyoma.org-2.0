// Pure framework-free helpers that classify any CMS section value into a
// visual live-preview layout and extract normalized display fields without
// crashing on partial or newly-added draft items.

export function classifySectionPreviewKind(sectionKey, value) {
  const key = String(sectionKey || '').toUpperCase();
  if (key === 'HERO_SLIDES') return 'hero_slides';
  if (key === 'STATS') return 'stats';
  if (key === 'STATS_UPDATED_ON') return 'text_badge';
  if (key === 'SPONSORS') return 'sponsors';
  if (key === 'TOPICS' || key === 'PRESS_PUBLICATIONS' || key === 'EVENT_CATEGORIES') return 'pills';
  if (key === 'COMPLIANCE_STRIP') return 'compliance';
  if (key === 'SEO') return 'seo';
  if (key === 'CSR' || key === 'HERO' || key === 'CLOSING_TAGLINE' || key === 'REGISTRATION_NOTE') return 'banner';

  if (Array.isArray(value)) {
    if (value.every((v) => typeof v === 'string')) return 'pills';
    const hasNestedGroup = value.some(
      (v) =>
        v &&
        typeof v === 'object' &&
        (Array.isArray(v.items) || Array.isArray(v.members) || Array.isArray(v.patrons) || Array.isArray(v.issues))
    );
    if (hasNestedGroup) return 'grouped_cards';
    return 'card_grid';
  }

  if (value && typeof value === 'object') {
    return 'key_value_card';
  }

  return 'text_badge';
}

export function extractPreviewItemSummary(item) {
  if (item == null) return { title: '', subtitle: '', body: '', badge: '', imageUrl: null, href: '', active: true };
  if (typeof item === 'string') {
    return { title: item, subtitle: '', body: '', badge: '', imageUrl: null, href: '', active: true };
  }
  const title =
    item.title ||
    item.name ||
    item.heading ||
    item.label ||
    item.q ||
    item.question ||
    item.phase ||
    item.year ||
    item.category ||
    '';
  const subtitle =
    item.role ||
    item.subtitle ||
    item.date ||
    item.duration ||
    item.value ||
    item.tag ||
    item.type ||
    item.pillar ||
    '';
  const body =
    item.body ||
    item.quote ||
    item.a ||
    item.answer ||
    item.description ||
    item.summary ||
    item.note ||
    item.caption ||
    '';
  const badge = item.badge || item.category || item.type || item.year || item.status || '';
  const imageUrl =
    item.image?.url ||
    item.photo?.url ||
    item.cover?.url ||
    item.logo?.url ||
    item.testimonialImage?.url ||
    item.thumbnail ||
    item.imageUrl ||
    null;
  const href = item.link?.href || item.href || item.cta?.href || item.url || item.document?.url || '';
  const active = item.active !== false;

  return {
    title: String(title || '').trim(),
    subtitle: String(subtitle || '').trim(),
    body: String(body || '').trim(),
    badge: String(badge || '').trim(),
    imageUrl: typeof imageUrl === 'string' && imageUrl.trim() ? imageUrl.trim() : null,
    href: typeof href === 'string' && href.trim() ? href.trim() : '',
    active,
  };
}

export function extractNestedGroupItems(group) {
  if (!group || typeof group !== 'object') return [];
  const raw = group.items || group.members || group.patrons || group.issues || [];
  return Array.isArray(raw) ? raw : [];
}
