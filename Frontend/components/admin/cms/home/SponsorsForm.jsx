'use client';

import { RepeatableList } from '@/components/admin/ui/RepeatableList';
import { ImageField } from '@/components/admin/ui/ImageField';
import { computeAutoSponsorBox, resolveSponsorDisplayFrame } from '@/lib/sponsorLogoSizing.mjs';

const inputClass =
  'w-full rounded-md border border-[var(--border-subtle)] bg-white px-2.5 py-1.5 font-sans text-sm text-charcoal';

const NEW_SPONSOR = {
  name: '',
  logo: null,
  website: null,
  bg: '#fff',
  width: 200,
  height: 76,
  active: true,
};

const BG_PRESETS = [
  { label: 'White', value: '#fff' },
  { label: 'Soft Sky', value: '#f3f7fc' },
  { label: 'Deep Navy', value: '#0b3a4a' },
];

function probeImageSize(url, onMeasured) {
  if (typeof window === 'undefined' || !url) return;
  const img = new window.Image();
  img.onload = () => {
    const box = computeAutoSponsorBox(img.naturalWidth, img.naturalHeight);
    onMeasured(box);
  };
  img.src = url;
}

export function SponsorsForm({ value, onChange }) {
  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-vyoma-blue/20 bg-sky-tint/50 px-4 py-3 font-sans text-xs text-charcoal/85">
        <strong className="text-vyoma-blue-deep">Co-Sponsors Manager:</strong> Upload upcoming sponsor logos with{' '}
        <strong>+ Add Co-Sponsor</strong>, reorder with <strong>↑ / ↓</strong>, edit or delete anytime, and toggle{' '}
        <strong>Draft (Hidden)</strong> vs <strong>Live (On Site)</strong> to stage upcoming logos safely. Logo sizing
        adjusts automatically to fit the homepage strip uniformly.
      </div>

      <RepeatableList
        items={value}
        onChange={onChange}
        newItemTemplate={NEW_SPONSOR}
        addLabel="Co-Sponsor"
        itemLabel={(item, i) =>
          `Sponsor ${i + 1}: ${item.name || 'New Co-Sponsor'}${item.active === false ? ' [Draft]' : ''}`
        }
        renderItem={(item, onItemChange) => {
          const isLive = item.active !== false;
          const frame = resolveSponsorDisplayFrame(item);

          const handleLogoChange = (logo) => {
            if (!logo?.url) {
              onItemChange({ ...item, logo: null, width: 200, height: 76 });
              return;
            }
            const nextItem = { ...item, logo };
            onItemChange(nextItem);
            probeImageSize(logo.url, ({ width, height }) => {
              onItemChange({ ...nextItem, width, height });
            });
          };

          const handleResetAutoSize = () => {
            if (!item.logo?.url) {
              onItemChange({ ...item, width: 200, height: 76 });
              return;
            }
            probeImageSize(item.logo.url, ({ width, height }) => {
              onItemChange({ ...item, width, height });
            });
          };

          return (
            <div className="space-y-3">
              {/* Live vs Draft Status Switch + Auto-Sized Card Preview */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-sky-tint/35 p-3">
                <div className="space-y-1">
                  <span className="block font-sans text-xs font-bold text-charcoal/70">Visibility Status</span>
                  <div className="inline-flex rounded-md border border-[var(--border-subtle)] bg-white p-0.5">
                    {[
                      { live: true, label: 'Live (On Site)' },
                      { live: false, label: 'Draft (Hidden)' },
                    ].map((opt) => (
                      <button
                        key={String(opt.live)}
                        type="button"
                        onClick={() => onItemChange({ ...item, active: opt.live })}
                        className={`rounded px-2.5 py-1 font-sans text-xs font-semibold transition-colors ${
                          isLive === opt.live
                            ? opt.live
                              ? 'bg-green-700 text-white'
                              : 'bg-amber-gold text-donation-ink'
                            : 'text-charcoal/70 hover:text-charcoal'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Live Homepage Tile Preview */}
                <div className="flex flex-col items-start gap-1 sm:items-end">
                  <div className="flex items-center gap-2 font-sans text-[11px] text-charcoal/65">
                    <span>
                      Auto-sized: <strong>{frame.maxWidth} × {frame.maxHeight}px</strong>
                    </span>
                    {item.logo?.url && (
                      <button
                        type="button"
                        onClick={handleResetAutoSize}
                        className="font-semibold text-vyoma-blue hover:underline"
                      >
                        Re-fit size
                      </button>
                    )}
                  </div>
                  <div className="flex h-[84px] w-[196px] items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-white p-2.5 shadow-xs">
                    {item.logo?.url ? (
                      <div
                        className="flex h-full w-full items-center justify-center overflow-hidden rounded-lg px-2 py-1"
                        style={{ maxWidth: frame.maxWidth, maxHeight: frame.maxHeight, background: frame.bg }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.logo.url}
                          alt={item.logo.alt || item.name || 'Sponsor logo'}
                          className="h-auto max-h-full w-auto max-w-full object-contain"
                        />
                      </div>
                    ) : (
                      <span className="font-sans text-[11px] text-charcoal/45">Logo preview</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-sans text-xs font-bold text-charcoal/65">Co-Sponsor Name</label>
                  <input
                    type="text"
                    value={item.name || ''}
                    onChange={(e) => onItemChange({ ...item, name: e.target.value })}
                    placeholder="Sponsor or partner name"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-sans text-xs font-bold text-charcoal/65">
                    Website URL (optional)
                  </label>
                  <input
                    type="url"
                    value={item.website || ''}
                    onChange={(e) => onItemChange({ ...item, website: e.target.value || null })}
                    placeholder="https://... (makes logo clickable)"
                    className={inputClass}
                  />
                </div>
              </div>

              <ImageField label="Co-Sponsor Logo" value={item.logo} onChange={handleLogoChange} />

              <div className="flex flex-wrap items-center gap-2">
                <span className="font-sans text-xs font-bold text-charcoal/65">Tile Background:</span>
                {BG_PRESETS.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => onItemChange({ ...item, bg: preset.value })}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-sans text-xs font-medium ${
                      (item.bg || '#fff').toLowerCase() === preset.value
                        ? 'border-vyoma-blue bg-sky-mist font-semibold text-vyoma-blue-deep'
                        : 'border-[var(--border-subtle)] bg-white text-charcoal'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="inline-block h-3 w-3 rounded-full border border-charcoal/20"
                      style={{ backgroundColor: preset.value }}
                    />
                    <span>{preset.label}</span>
                  </button>
                ))}
              </div>
            </div>
          );
        }}
      />
    </div>
  );
}
