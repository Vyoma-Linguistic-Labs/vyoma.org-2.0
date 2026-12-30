'use client';

import { useState } from 'react';
import { RepeatableList } from '@/components/admin/ui/RepeatableList';
import { MediaPicker } from '@/components/admin/ui/MediaPicker';

const inputClass = 'w-full rounded-md border border-[var(--border-subtle)] px-2.5 py-1.5 font-sans text-sm text-charcoal';

// PRESS_CLIPPING_SECTIONS: [{ heading, items: [{ title, image: { url }, caption? }] }]
// — the grouped newspaper clipping grids on /media/press. Only these fields
// are edited; any other key on a section, clipping or image (e.g. a
// mediaId) is kept through object spread.
const NEW_SECTION = { heading: '', items: [] };
const NEW_CLIPPING = { title: '', image: null, caption: '' };

function ClippingImage({ value, title, onChange }) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const url = value?.url || '';

  return (
    <div className="flex gap-2.5">
      {/* object-contain so a clipping is never cropped in the preview. */}
      <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-md bg-sky-mist">
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt={title || 'Clipping'} className="h-full w-full object-contain" />
        ) : (
          <span className="font-sans text-[9px] text-charcoal/40">No image</span>
        )}
      </div>
      <div className="flex-1 space-y-2">
        <input
          type="text"
          value={url}
          onChange={(e) => onChange(e.target.value ? { ...(value || {}), url: e.target.value } : null)}
          placeholder="Clipping image URL"
          aria-label="Clipping image URL"
          className={inputClass}
        />
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="rounded-md border border-vyoma-blue px-2.5 py-1 font-sans text-xs font-semibold text-vyoma-blue"
          >
            {url ? 'Replace image' : 'Select image'}
          </button>
          {url && (
            <a href={url} target="_blank" rel="noopener noreferrer" className="self-center font-sans text-xs font-semibold text-vyoma-blue">
              View
            </a>
          )}
        </div>
      </div>
      <MediaPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        accept="image"
        onSelect={(picked) => {
          onChange({ ...(value || {}), url: picked.url, ...(picked.mediaId ? { mediaId: picked.mediaId } : {}) });
          setPickerOpen(false);
        }}
      />
    </div>
  );
}

export function PressClippingSectionsForm({ value, onChange }) {
  return (
    <RepeatableList
      items={value || []}
      onChange={onChange}
      newItemTemplate={NEW_SECTION}
      addLabel="section"
      itemLabel={(section) => `${section.heading || 'New section'} (${(section.items || []).length})`}
      deleteConfirmMessage={(section) => `Remove the section "${section?.heading || 'New section'}" and all ${(section?.items || []).length} of its clippings?`}
      renderItem={(section, onSectionChange) => (
        <div className="space-y-3">
          <input
            type="text"
            value={section.heading || ''}
            onChange={(e) => onSectionChange({ ...section, heading: e.target.value })}
            placeholder="Section heading (e.g. More Press Coverage)"
            aria-label="Section heading"
            className={inputClass}
          />
          <div className="rounded-md border border-[var(--border-subtle)] p-3">
            <div className="mb-2 font-sans text-xs font-bold text-charcoal/60">Clippings ({(section.items || []).length})</div>
            <RepeatableList
              items={section.items || []}
              onChange={(items) => onSectionChange({ ...section, items })}
              newItemTemplate={NEW_CLIPPING}
              addLabel="clipping"
              itemLabel={(item) => item.title || 'New clipping'}
              deleteConfirmMessage={(item) => `Remove the clipping "${item?.title || 'New clipping'}"?`}
              renderItem={(item, onItemChange) => (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={item.title || ''}
                    onChange={(e) => onItemChange({ ...item, title: e.target.value })}
                    placeholder="Title (e.g. Udayavani-20 Jul 25)"
                    aria-label="Clipping title"
                    className={inputClass}
                  />
                  <ClippingImage value={item.image} title={item.title} onChange={(image) => onItemChange({ ...item, image })} />
                  <textarea
                    value={item.caption || ''}
                    onChange={(e) => onItemChange({ ...item, caption: e.target.value })}
                    placeholder="Caption (optional)"
                    aria-label="Clipping caption"
                    rows={2}
                    className={inputClass}
                  />
                </div>
              )}
            />
          </div>
        </div>
      )}
    />
  );
}
