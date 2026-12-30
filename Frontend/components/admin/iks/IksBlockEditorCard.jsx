'use client';

import { useState } from 'react';
import { ImageField } from '@/components/admin/ui/ImageField';
import { LegalRichTextEditor } from '@/components/admin/cms/legal/LegalRichTextEditor';
import { IKS_BLOCK_CATALOG, makeBlockId, moveArrayItem, parseVideoEmbedUrl } from '@/lib/iksPageBlocks.mjs';

const inputClass =
  'w-full rounded-lg border border-[var(--border-subtle)] bg-white px-3 py-2 font-sans text-sm text-charcoal focus:border-vyoma-blue focus:outline-none';
const labelClass = 'mb-1 block font-sans text-xs font-bold uppercase tracking-wide text-charcoal/65';
const smallBtn =
  'rounded-md border border-[var(--border-subtle)] bg-white px-2.5 py-1 font-sans text-xs font-semibold text-charcoal transition-colors hover:border-vyoma-blue hover:text-vyoma-blue disabled:opacity-40';

export function IksBlockEditorCard({
  block,
  index,
  total,
  onChange,
  onMoveUp,
  onMoveDown,
  onDuplicate,
  onDelete,
}) {
  const [collapsed, setCollapsed] = useState(false);
  const catalogEntry = IKS_BLOCK_CATALOG.find((c) => c.type === block.type);

  const patch = (updates) => onChange({ ...block, ...updates });

  const updateItem = (idx, updates) => {
    const items = [...(block.items || [])];
    items[idx] = { ...items[idx], ...updates };
    patch({ items });
  };

  const addItem = () => {
    const items = [...(block.items || [])];
    if (block.type === 'cards_grid') {
      items.push({
        id: makeBlockId('card'),
        image: null,
        badge: '',
        title: 'New Card',
        description: '',
        linkLabel: 'Explore',
        linkUrl: '',
      });
    } else if (block.type === 'gallery_grid') {
      items.push({ id: makeBlockId('img'), image: null, caption: '' });
    } else if (block.type === 'accordion_list') {
      items.push({ id: makeBlockId('qa'), title: 'New Topic / Question', bodyHtml: '<p></p>' });
    }
    patch({ items });
  };

  const removeItem = (idx) => {
    patch({ items: (block.items || []).filter((_, i) => i !== idx) });
  };

  const videoEmbedPreview = block.type === 'video_embed' ? parseVideoEmbedUrl(block.videoUrl) : null;

  return (
    <div
      className={`rounded-xl border bg-white shadow-card transition-all ${
        block.visible === false ? 'border-amber-gold/50 opacity-80' : 'border-[var(--border-subtle)]'
      }`}
    >
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-sky-tint/55 px-4 py-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-vyoma-blue font-sans text-xs font-bold text-white">
            {catalogEntry?.icon || 'B'}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-sans text-xs font-bold uppercase tracking-wide text-vyoma-blue">
                {catalogEntry?.label || block.type}
              </span>
              {block.visible === false && (
                <span className="rounded-pill bg-amber-gold/25 px-2 py-0.5 font-sans text-[11px] font-bold text-charcoal">
                  Hidden
                </span>
              )}
            </div>
            <p className="truncate font-sans text-sm font-semibold text-vyoma-blue-deep">
              {block.heading || block.badge || `Block ${index + 1}`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <select
            aria-label="Block placement"
            value={block.placement || 'above'}
            onChange={(e) => patch({ placement: e.target.value })}
            className="rounded-md border border-[var(--border-subtle)] bg-white px-2 py-1 font-sans text-xs font-semibold text-charcoal"
          >
            <option value="above">Above Directory</option>
            <option value="below">Below Directory</option>
          </select>

          <button
            type="button"
            onClick={() => patch({ visible: block.visible === false })}
            className={smallBtn}
          >
            {block.visible === false ? 'Show' : 'Hide'}
          </button>

          <button type="button" onClick={onMoveUp} disabled={index === 0} className={smallBtn} title="Move block up">
            ↑
          </button>
          <button type="button" onClick={onMoveDown} disabled={index === total - 1} className={smallBtn} title="Move block down">
            ↓
          </button>
          <button type="button" onClick={onDuplicate} className={smallBtn} title="Duplicate block">
            Copy
          </button>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className={smallBtn}
          >
            {collapsed ? 'Expand' : 'Collapse'}
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="rounded-md border border-red-200 bg-white px-2.5 py-1 font-sans text-xs font-semibold text-red-600 transition-colors hover:bg-red-50"
          >
            Delete
          </button>
        </div>
      </div>

      {!collapsed && (
        <div className="space-y-4 p-4 sm:p-5">
          {/* Common Style & Heading Controls */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className={labelClass}>Section Heading</label>
              <input
                type="text"
                value={block.heading || ''}
                onChange={(e) => patch({ heading: e.target.value })}
                placeholder="Optional heading"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Small Badge / Tag</label>
              <input
                type="text"
                value={block.badge || ''}
                onChange={(e) => patch({ badge: e.target.value })}
                placeholder="e.g. Highlight, New"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Background Style</label>
              <select
                value={block.tone || 'white'}
                onChange={(e) => patch({ tone: e.target.value })}
                className={inputClass}
              >
                <option value="white">Clean White Card</option>
                <option value="sky">Soft Sky Blue</option>
                <option value="warm">Warm Gold Tint</option>
              </select>
            </div>
          </div>

          <div>
            <label className={labelClass}>Subtitle (Optional)</label>
            <input
              type="text"
              value={block.subheading || ''}
              onChange={(e) => patch({ subheading: e.target.value })}
              placeholder="Short helper sentence under the heading"
              className={inputClass}
            />
          </div>

          {/* Type-Specific Editors */}
          {block.type === 'rich_text' && (
            <LegalRichTextEditor
              label="Formatted Text Content"
              value={block.bodyHtml || ''}
              onChange={(html) => patch({ bodyHtml: html })}
            />
          )}

          {block.type === 'image_text' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-lg border border-[var(--border-subtle)] bg-sky-tint/30 p-3">
                  <ImageField
                    label="Block Image (Upload or Choose from Library)"
                    value={block.image || null}
                    onChange={(img) => patch({ image: img })}
                    withCaption
                  />
                </div>
                <div className="space-y-3">
                  <div>
                    <label className={labelClass}>Image Position</label>
                    <select
                      value={block.align || 'left'}
                      onChange={(e) => patch({ align: e.target.value })}
                      className={inputClass}
                    >
                      <option value="left">Image on Left, Text on Right</option>
                      <option value="right">Text on Left, Image on Right</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Button Label (Optional)</label>
                    <input
                      type="text"
                      value={block.cta?.label || ''}
                      onChange={(e) => patch({ cta: { ...(block.cta || {}), label: e.target.value } })}
                      placeholder="e.g. Read More"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Button Link URL (Optional)</label>
                    <input
                      type="text"
                      value={block.cta?.href || ''}
                      onChange={(e) => patch({ cta: { ...(block.cta || {}), href: e.target.value } })}
                      placeholder="https://... or /media/resources"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
              <LegalRichTextEditor
                label="Story / Description"
                value={block.bodyHtml || ''}
                onChange={(html) => patch({ bodyHtml: html })}
              />
            </div>
          )}

          {block.type === 'image_banner' && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-[var(--border-subtle)] bg-sky-tint/30 p-3">
                <ImageField
                  label="Banner Image (Upload or Pick)"
                  value={block.image || null}
                  onChange={(img) => patch({ image: img })}
                  withCaption
                />
              </div>
              <div className="space-y-3">
                <div>
                  <label className={labelClass}>Display Style</label>
                  <select
                    value={block.aspect || 'contain'}
                    onChange={(e) => patch({ aspect: e.target.value })}
                    className={inputClass}
                  >
                    <option value="contain">Natural Fit (best for diagrams & posters)</option>
                    <option value="wide">Wide Banner Crop</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Caption Below Image</label>
                  <input
                    type="text"
                    value={block.caption || ''}
                    onChange={(e) => patch({ caption: e.target.value })}
                    placeholder="Shown neatly beneath the image"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          )}

          {block.type === 'cards_grid' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <label className="font-sans text-xs font-bold uppercase text-charcoal/65">Columns:</label>
                  <select
                    value={block.columns || 3}
                    onChange={(e) => patch({ columns: Number(e.target.value) })}
                    className="rounded-md border border-[var(--border-subtle)] bg-white px-2.5 py-1 font-sans text-xs font-semibold"
                  >
                    <option value={2}>2 Columns</option>
                    <option value={3}>3 Columns</option>
                  </select>
                </div>
                <button
                  type="button"
                  onClick={addItem}
                  className="rounded-lg bg-vyoma-blue px-3 py-1.5 font-sans text-xs font-semibold text-white hover:bg-vyoma-blue-deep"
                >
                  + Add Card
                </button>
              </div>

              <div className="space-y-3">
                {(block.items || []).map((card, cIdx) => (
                  <div key={card.id || cIdx} className="rounded-lg border border-[var(--border-subtle)] bg-sky-tint/25 p-3.5">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="font-sans text-xs font-bold text-vyoma-blue">Card {cIdx + 1}</span>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          disabled={cIdx === 0}
                          onClick={() => patch({ items: moveArrayItem(block.items, cIdx, -1) })}
                          className={smallBtn}
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          disabled={cIdx === (block.items || []).length - 1}
                          onClick={() => patch({ items: moveArrayItem(block.items, cIdx, 1) })}
                          className={smallBtn}
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          onClick={() => removeItem(cIdx)}
                          className="rounded-md border border-red-200 bg-white px-2 py-0.5 font-sans text-xs font-semibold text-red-600"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      <ImageField
                        label="Card Image (Optional)"
                        value={card.image || null}
                        onChange={(img) => updateItem(cIdx, { image: img })}
                      />
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={card.badge || ''}
                          onChange={(e) => updateItem(cIdx, { badge: e.target.value })}
                          placeholder="Badge (optional)"
                          className={inputClass}
                        />
                        <input
                          type="text"
                          value={card.title || ''}
                          onChange={(e) => updateItem(cIdx, { title: e.target.value })}
                          placeholder="Card Title *"
                          className={inputClass}
                        />
                        <textarea
                          rows={2}
                          value={card.description || ''}
                          onChange={(e) => updateItem(cIdx, { description: e.target.value })}
                          placeholder="Short description"
                          className={inputClass}
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={card.linkLabel || ''}
                            onChange={(e) => updateItem(cIdx, { linkLabel: e.target.value })}
                            placeholder="Button text (e.g. Explore)"
                            className={inputClass}
                          />
                          <input
                            type="text"
                            value={card.linkUrl || ''}
                            onChange={(e) => updateItem(cIdx, { linkUrl: e.target.value })}
                            placeholder="https://... or /path"
                            className={inputClass}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {block.type === 'gallery_grid' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <label className="font-sans text-xs font-bold uppercase text-charcoal/65">Columns:</label>
                  <select
                    value={block.columns || 3}
                    onChange={(e) => patch({ columns: Number(e.target.value) })}
                    className="rounded-md border border-[var(--border-subtle)] bg-white px-2.5 py-1 font-sans text-xs font-semibold"
                  >
                    <option value={2}>2 Columns</option>
                    <option value={3}>3 Columns</option>
                  </select>
                </div>
                <button
                  type="button"
                  onClick={addItem}
                  className="rounded-lg bg-vyoma-blue px-3 py-1.5 font-sans text-xs font-semibold text-white hover:bg-vyoma-blue-deep"
                >
                  + Add Photo
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {(block.items || []).map((item, gIdx) => (
                  <div key={item.id || gIdx} className="rounded-lg border border-[var(--border-subtle)] bg-sky-tint/25 p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="font-sans text-xs font-bold text-vyoma-blue">Photo {gIdx + 1}</span>
                      <button
                        type="button"
                        onClick={() => removeItem(gIdx)}
                        className="rounded-md border border-red-200 bg-white px-2 py-0.5 font-sans text-xs font-semibold text-red-600"
                      >
                        Remove
                      </button>
                    </div>
                    <ImageField
                      label="Choose or Upload Image"
                      value={item.image || null}
                      onChange={(img) => updateItem(gIdx, { image: img })}
                    />
                    <input
                      type="text"
                      value={item.caption || ''}
                      onChange={(e) => updateItem(gIdx, { caption: e.target.value })}
                      placeholder="Photo caption (optional)"
                      className={`mt-2 ${inputClass}`}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {block.type === 'video_embed' && (
            <div className="space-y-3">
              <div>
                <label className={labelClass}>YouTube or Vimeo URL</label>
                <input
                  type="url"
                  value={block.videoUrl || ''}
                  onChange={(e) => patch({ videoUrl: e.target.value })}
                  placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                  className={inputClass}
                />
                {block.videoUrl && (
                  <p className="mt-1 font-sans text-xs text-charcoal/70">
                    {videoEmbedPreview ? '✓ Embedded player ready' : 'Will appear as an external video link button.'}
                  </p>
                )}
              </div>
              <LegalRichTextEditor
                label="Lecture Notes / Summary (Optional)"
                value={block.bodyHtml || ''}
                onChange={(html) => patch({ bodyHtml: html })}
              />
            </div>
          )}

          {block.type === 'accordion_list' && (
            <div className="space-y-3">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={addItem}
                  className="rounded-lg bg-vyoma-blue px-3 py-1.5 font-sans text-xs font-semibold text-white hover:bg-vyoma-blue-deep"
                >
                  + Add Q&amp;A / Topic
                </button>
              </div>
              {(block.items || []).map((item, qIdx) => (
                <div key={item.id || qIdx} className="space-y-2 rounded-lg border border-[var(--border-subtle)] bg-sky-tint/25 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-sans text-xs font-bold text-vyoma-blue">Item {qIdx + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeItem(qIdx)}
                      className="rounded-md border border-red-200 bg-white px-2 py-0.5 font-sans text-xs font-semibold text-red-600"
                    >
                      Remove
                    </button>
                  </div>
                  <input
                    type="text"
                    value={item.title || ''}
                    onChange={(e) => updateItem(qIdx, { title: e.target.value })}
                    placeholder="Question or topic heading *"
                    className={inputClass}
                  />
                  <LegalRichTextEditor
                    label="Expandable Answer / Content"
                    value={item.bodyHtml || ''}
                    onChange={(html) => updateItem(qIdx, { bodyHtml: html })}
                  />
                </div>
              ))}
            </div>
          )}

          {block.type === 'cta_banner' && (
            <div className="space-y-3">
              <LegalRichTextEditor
                label="Banner Message"
                value={block.bodyHtml || ''}
                onChange={(html) => patch({ bodyHtml: html })}
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-2 rounded-lg border border-[var(--border-subtle)] bg-sky-tint/25 p-3">
                  <p className={labelClass}>Primary Button</p>
                  <input
                    type="text"
                    value={block.primaryCta?.label || ''}
                    onChange={(e) => patch({ primaryCta: { ...(block.primaryCta || {}), label: e.target.value } })}
                    placeholder="Button text"
                    className={inputClass}
                  />
                  <input
                    type="text"
                    value={block.primaryCta?.href || ''}
                    onChange={(e) => patch({ primaryCta: { ...(block.primaryCta || {}), href: e.target.value } })}
                    placeholder="https://... or /contact"
                    className={inputClass}
                  />
                </div>
                <div className="space-y-2 rounded-lg border border-[var(--border-subtle)] bg-sky-tint/25 p-3">
                  <p className={labelClass}>Secondary Button (Optional)</p>
                  <input
                    type="text"
                    value={block.secondaryCta?.label || ''}
                    onChange={(e) => patch({ secondaryCta: { ...(block.secondaryCta || {}), label: e.target.value } })}
                    placeholder="Button text"
                    className={inputClass}
                  />
                  <input
                    type="text"
                    value={block.secondaryCta?.href || ''}
                    onChange={(e) => patch({ secondaryCta: { ...(block.secondaryCta || {}), href: e.target.value } })}
                    placeholder="https://... or /media/resources"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
