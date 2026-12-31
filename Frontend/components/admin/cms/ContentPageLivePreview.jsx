'use client';

import { useState } from 'react';
import {
  classifySectionPreviewKind,
  extractNestedGroupItems,
  extractPreviewItemSummary,
} from '@/lib/contentLivePreview.mjs';
import { resolveHeroSlideMedia } from '@/lib/heroSlideMedia.mjs';
import { formatStatsUpdatedLabel } from '@/lib/homeStatsUpdated.mjs';
import { resolveSponsorDisplayFrame } from '@/lib/sponsorLogoSizing.mjs';

function HeroSlidesPreview({ slides }) {
  const list = Array.isArray(slides) ? slides : [];
  const [slideIdx, setSlideIdx] = useState(0);
  if (list.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border-default bg-sky-tint/40 px-4 py-6 text-center text-xs text-ink-soft">
        No hero slides configured yet. Add a slide in the editor on the left.
      </p>
    );
  }
  const safeIdx = slideIdx >= list.length ? 0 : slideIdx;
  const slide = list[safeIdx] || {};
  const media = resolveHeroSlideMedia(slide);

  return (
    <div className="space-y-3">
      <div className="grid gap-4 rounded-2xl border border-sky-wash bg-gradient-to-br from-sky-surface to-white p-4 sm:grid-cols-12 sm:items-center">
        <div className="space-y-2 sm:col-span-6">
          {slide.eyebrow && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-white px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-ocean-dark">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              {slide.eyebrow}
            </span>
          )}
          <h3 className="font-serif text-lg font-bold leading-snug text-ink-heading">
            {slide.title || 'Untitled slide'}
          </h3>
          {slide.subtitle && <p className="text-xs leading-relaxed text-ink-body">{slide.subtitle}</p>}
          <div className="flex flex-wrap gap-2 pt-1">
            {slide.primaryCta?.label && (
              <span className="rounded-full bg-ocean px-3 py-1 text-[11px] font-semibold text-white">
                {slide.primaryCta.label}
              </span>
            )}
            {slide.secondaryCta?.label && (
              <span className="rounded-full bg-gold px-3 py-1 text-[11px] font-semibold text-ink-heading">
                {slide.secondaryCta.label}
              </span>
            )}
          </div>
        </div>

        <div className="relative overflow-hidden rounded-xl border border-sky-wash bg-ink-heading/5 sm:col-span-6">
          {media.kind === 'image' && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={media.imageUrl}
              alt={media.alt || slide.title || 'Hero slide'}
              className="aspect-[16/10] w-full object-cover"
            />
          )}
          {media.kind === 'video' && (
            <video
              src={media.src}
              poster={media.posterUrl || undefined}
              controls
              muted
              playsInline
              className="aspect-[16/10] w-full bg-black object-cover"
            />
          )}
          {media.kind === 'embed' && (
            <div className="flex aspect-[16/10] flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-navy to-ocean-dark p-3 text-center text-white">
              <svg viewBox="0 0 24 24" className="h-5 w-5 text-gold" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="M10 9l5 3-5 3V9Z" fill="currentColor" stroke="none" />
              </svg>
              <span className="text-[11px] font-semibold">Embedded Video Slide</span>
              <span className="max-w-full truncate text-[10px] text-white/75">{media.embedUrl}</span>
            </div>
          )}
          {media.kind === 'invalid' && (
            <div className="flex aspect-[16/10] items-center justify-center bg-sky-tint/60 p-3 text-center text-xs text-ink-soft">
              Add an image or video URL to preview media
            </div>
          )}
          {slide.active === false && (
            <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-ink-heading/85 px-2 py-0.5 text-[10px] font-semibold text-white">
              Hidden
            </span>
          )}
        </div>
      </div>

      {list.length > 1 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {list.map((s, idx) => (
            <button
              key={s.id || idx}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSlideIdx(idx);
              }}
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                idx === safeIdx
                  ? 'bg-ocean text-white'
                  : 'border border-border-default bg-white text-ink-body hover:bg-sky-tint'
              }`}
            >
              Slide {idx + 1}
              {s.active === false ? ' (Hidden)' : ''}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function StatsPreview({ stats, updatedRaw }) {
  const list = Array.isArray(stats) ? stats : [];
  const updatedLabel = formatStatsUpdatedLabel(updatedRaw);
  return (
    <div className="space-y-3">
      {updatedLabel && (
        <div className="flex justify-end">
          <span className="inline-flex items-center rounded-full border border-sky-wash bg-sky-surface px-2.5 py-0.5 text-[11px] font-medium text-ink-soft">
            {updatedLabel}
          </span>
        </div>
      )}
      {list.length === 0 ? (
        <p className="text-xs text-ink-soft">No impact metrics added yet.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((stat, idx) => (
            <div
              key={stat.id || idx}
              className="rounded-xl border border-sky-wash bg-gradient-to-br from-sky-surface to-white p-3.5"
            >
              <p className="text-xl font-bold text-ocean-dark">
                {stat.value ?? '0'}
                {stat.suffix || ''}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-ink-heading">{stat.label || 'Untitled stat'}</p>
              {stat.detail && <p className="mt-1 text-[11px] text-ink-soft">{stat.detail}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SponsorsPreview({ sponsors }) {
  const list = Array.isArray(sponsors) ? sponsors : [];
  if (list.length === 0) {
    return <p className="text-xs text-ink-soft">No co-sponsors configured yet.</p>;
  }
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((sp, idx) => {
        const frame = resolveSponsorDisplayFrame(sp);
        const logoUrl = sp?.logo?.url || sp?.image?.url || null;
        const isDraft = sp?.active === false;
        return (
          <div
            key={sp.id || idx}
            className={`relative flex flex-col items-center justify-center gap-2 rounded-xl border p-3.5 text-center ${
              isDraft ? 'border-dashed border-amber-300 bg-amber-50/40 opacity-80' : 'border-sky-wash bg-white'
            }`}
          >
            <span
              className={`absolute right-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                isDraft ? 'bg-amber-100 text-amber-800' : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              {isDraft ? 'Draft' : 'Live'}
            </span>
            {logoUrl ? (
              <div
                style={{
                  maxWidth: frame.maxWidth,
                  maxHeight: frame.maxHeight,
                  backgroundColor: frame.bg,
                }}
                className="flex items-center justify-center rounded-lg px-2 py-1"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={logoUrl}
                  alt={sp.name || 'Co-Sponsor'}
                  className="max-h-12 w-auto object-contain"
                />
              </div>
            ) : (
              <div className="flex h-10 w-24 items-center justify-center rounded-lg border border-dashed border-border-default text-[10px] text-ink-soft">
                No logo
              </div>
            )}
            <p className="text-xs font-semibold text-ink-heading">{sp.name || 'Unnamed Sponsor'}</p>
            {sp.tagline && <p className="text-[11px] text-ink-soft">{sp.tagline}</p>}
          </div>
        );
      })}
    </div>
  );
}

function PreviewItemCard({ item }) {
  const s = extractPreviewItemSummary(item);
  return (
    <div
      className={`flex flex-col gap-2 rounded-xl border p-3.5 transition ${
        s.active ? 'border-sky-wash bg-white' : 'border-dashed border-amber-300 bg-amber-50/35 opacity-75'
      }`}
    >
      <div className="flex items-start gap-3">
        {s.imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={s.imageUrl}
            alt={s.title || 'Preview'}
            className="h-12 w-12 shrink-0 rounded-lg border border-sky-wash object-cover"
          />
        )}
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {s.badge && (
              <span className="rounded-full bg-sky-tint px-2 py-0.5 text-[10px] font-semibold text-ocean-dark">
                {s.badge}
              </span>
            )}
            {!s.active && (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                Hidden
              </span>
            )}
          </div>
          {s.title && <p className="line-clamp-2 text-xs font-semibold text-ink-heading">{s.title}</p>}
          {s.subtitle && <p className="line-clamp-1 text-[11px] font-medium text-ocean-dark">{s.subtitle}</p>}
        </div>
      </div>
      {s.body && <p className="line-clamp-3 text-[11px] leading-relaxed text-ink-body">{s.body}</p>}
      {s.href && (
        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-ocean">
          <svg viewBox="0 0 24 24" className="h-3 w-3 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
          </svg>
          <span className="truncate">{s.href}</span>
        </span>
      )}
    </div>
  );
}

function SectionVisualBody({ sectionKey, value, draftValue }) {
  const kind = classifySectionPreviewKind(sectionKey, value);

  if (value == null || (Array.isArray(value) && value.length === 0)) {
    return (
      <p className="rounded-lg border border-dashed border-border-default bg-sky-tint/35 px-3 py-4 text-center text-xs text-ink-soft">
        Empty section — add items in the editor panel.
      </p>
    );
  }

  if (kind === 'hero_slides') {
    return <HeroSlidesPreview slides={value} />;
  }

  if (kind === 'stats') {
    return <StatsPreview stats={value} updatedRaw={draftValue?.STATS_UPDATED_ON} />;
  }

  if (kind === 'sponsors') {
    return <SponsorsPreview sponsors={value} />;
  }

  if (kind === 'pills' || kind === 'compliance') {
    const items = Array.isArray(value) ? value : [];
    return (
      <div className="flex flex-wrap gap-2">
        {items.map((item, idx) => {
          const s = extractPreviewItemSummary(item);
          return (
            <span
              key={idx}
              className="inline-flex items-center gap-1.5 rounded-full border border-sky-wash bg-sky-surface px-3 py-1 text-xs font-medium text-ink-heading"
            >
              {s.title || s.subtitle || s.body || `Item ${idx + 1}`}
            </span>
          );
        })}
      </div>
    );
  }

  if (kind === 'seo') {
    const seo = typeof value === 'object' ? value : {};
    return (
      <div className="rounded-xl border border-border-default bg-white p-3.5 shadow-xs">
        <p className="text-[11px] font-medium text-emerald-700">vyoma.org</p>
        <p className="mt-0.5 text-sm font-semibold text-ocean-dark">{seo.metaTitle || 'Meta title not set'}</p>
        <p className="mt-1 text-xs leading-relaxed text-ink-body">
          {seo.metaDescription || 'Meta description not set yet.'}
        </p>
      </div>
    );
  }

  if (kind === 'banner') {
    const obj = typeof value === 'object' && !Array.isArray(value) ? value : {};
    const s = extractPreviewItemSummary(obj);
    return (
      <div className="space-y-2 rounded-xl border border-sky-wash bg-gradient-to-br from-sky-surface to-white p-4">
        {s.badge && (
          <span className="inline-block rounded-full bg-gold/20 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ink-heading">
            {s.badge}
          </span>
        )}
        <p className="font-serif text-base font-bold text-ink-heading">{s.title || obj.eyebrow || sectionKey}</p>
        {s.subtitle && <p className="text-xs font-medium text-ocean-dark">{s.subtitle}</p>}
        {s.body && <p className="text-xs leading-relaxed text-ink-body">{s.body}</p>}
        {typeof value === 'string' && <p className="text-xs leading-relaxed text-ink-body">{value}</p>}
      </div>
    );
  }

  if (kind === 'grouped_cards') {
    const groups = Array.isArray(value) ? value : [];
    return (
      <div className="space-y-4">
        {groups.map((grp, gIdx) => {
          const gSummary = extractPreviewItemSummary(grp);
          const nested = extractNestedGroupItems(grp);
          return (
            <div key={grp.id || gIdx} className="space-y-2 rounded-xl border border-sky-wash bg-sky-surface/50 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wide text-ocean-dark">
                  {gSummary.title || grp.group || `Group ${gIdx + 1}`}
                </p>
                <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-ink-soft">
                  {nested.length} items
                </span>
              </div>
              {gSummary.body && <p className="text-[11px] text-ink-body">{gSummary.body}</p>}
              {nested.length > 0 && (
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {nested.map((child, cIdx) => (
                    <PreviewItemCard key={child.id || child.slug || cIdx} item={child} />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  if (kind === 'card_grid') {
    const list = Array.isArray(value) ? value : [];
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        {list.map((item, idx) => (
          <PreviewItemCard key={item.id || item.slug || idx} item={item} />
        ))}
      </div>
    );
  }

  if (kind === 'key_value_card' && typeof value === 'object') {
    const entries = Object.entries(value).filter(([, v]) => v !== undefined && v !== null && v !== '');
    if (entries.length === 0) {
      return <p className="text-xs text-ink-soft">No fields filled in yet.</p>;
    }
    return (
      <div className="grid gap-2.5 sm:grid-cols-2">
        {entries.map(([k, v]) => {
          const display = Array.isArray(v)
            ? `${v.length} item${v.length === 1 ? '' : 's'}`
            : typeof v === 'object'
              ? v.label || v.title || v.url || v.href || JSON.stringify(v)
              : String(v);
          return (
            <div key={k} className="rounded-lg border border-sky-wash bg-white p-2.5">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-soft">{k}</p>
              <p className="mt-0.5 line-clamp-2 text-xs font-medium text-ink-heading">{display}</p>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="inline-flex rounded-xl border border-sky-wash bg-sky-surface px-3.5 py-2 text-xs font-medium text-ink-heading">
      {sectionKey === 'STATS_UPDATED_ON' ? formatStatsUpdatedLabel(value) || 'No update date set' : String(value)}
    </div>
  );
}

/**
 * Real-time visual preview canvas for any Website Content CMS page.
 * Clicking any section block jumps the inspector directly to that section's editor.
 */
export function ContentPageLivePreview({
  pageLabel,
  sections,
  draftValue,
  activeSectionKey,
  onSelectSection,
}) {
  const [viewport, setViewport] = useState('desktop');
  const [scope, setScope] = useState('all');

  const visibleSections =
    scope === 'active' ? sections.filter((s) => s.key === activeSectionKey) : sections;

  return (
    <div className="rounded-2xl border border-border-default bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle bg-sky-tint/45 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-ocean/10 text-ocean">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </span>
          <div>
            <p className="text-xs font-semibold text-ink-heading">Live Visual Page Preview</p>
            <p className="text-[11px] text-ink-soft">
              {pageLabel} · click any block to edit it on the left
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-border-default bg-white p-0.5 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setScope('all')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition ${
                scope === 'all' ? 'bg-ocean text-white' : 'text-ink-body hover:bg-sky-tint'
              }`}
            >
              All Sections ({sections.length})
            </button>
            <button
              type="button"
              onClick={() => setScope('active')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition ${
                scope === 'active' ? 'bg-ocean text-white' : 'text-ink-body hover:bg-sky-tint'
              }`}
            >
              Active Only
            </button>
          </div>

          <div className="inline-flex rounded-lg border border-border-default bg-white p-0.5 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              title="Desktop preview"
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 transition ${
                viewport === 'desktop' ? 'bg-navy text-white' : 'text-ink-body hover:bg-sky-tint'
              }`}
            >
              Desktop
            </button>
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              title="Mobile preview (390px)"
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 transition ${
                viewport === 'mobile' ? 'bg-navy text-white' : 'text-ink-body hover:bg-sky-tint'
              }`}
            >
              Mobile
            </button>
          </div>
        </div>
      </div>

      <div className="bg-slate-50/70 p-4 sm:p-5">
        <div
          className={`mx-auto space-y-4 transition-all ${
            viewport === 'mobile' ? 'max-w-[390px] rounded-2xl border border-border-default bg-white p-3 shadow-sm' : 'w-full'
          }`}
        >
          {visibleSections.map((section) => {
            const isSelected = section.key === activeSectionKey;
            return (
              <div
                key={section.key}
                role="button"
                tabIndex={0}
                onClick={() => onSelectSection?.(section.key)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectSection?.(section.key);
                  }
                }}
                className={`group cursor-pointer rounded-2xl border bg-white p-4 transition ${
                  isSelected
                    ? 'border-ocean ring-2 ring-ocean/20 shadow-sm'
                    : 'border-border-subtle hover:border-ocean/50'
                }`}
              >
                <div className="mb-3 flex items-center justify-between gap-2 border-b border-border-subtle pb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isSelected ? 'bg-ocean' : 'bg-border-default group-hover:bg-ocean/60'
                      }`}
                    />
                    <span className="text-xs font-bold uppercase tracking-wide text-ink-heading">
                      {section.label}
                    </span>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold transition ${
                      isSelected
                        ? 'bg-ocean text-white'
                        : 'bg-sky-tint text-ocean-dark group-hover:bg-ocean group-hover:text-white'
                    }`}
                  >
                    {isSelected ? 'Editing now' : 'Edit section'}
                  </span>
                </div>

                <SectionVisualBody
                  sectionKey={section.key}
                  value={draftValue?.[section.key]}
                  draftValue={draftValue}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
