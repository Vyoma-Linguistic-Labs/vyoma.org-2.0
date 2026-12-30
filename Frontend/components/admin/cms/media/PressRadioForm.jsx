'use client';

import { useState } from 'react';
import { RepeatableList } from '@/components/admin/ui/RepeatableList';
import { MediaPicker } from '@/components/admin/ui/MediaPicker';

const inputClass = 'w-full rounded-md border border-[var(--border-subtle)] px-2.5 py-1.5 font-sans text-sm text-charcoal';

// PRESS_RADIO: [{ title, duration, url }] — the "Radio & Audio" cards on
// /media/press. The station line on each card is fixed in RadioCard and is
// not edited here. MP3 files come from the shared Media library (40 MB
// limit, the same upload path every other media field uses).
const NEW_RADIO = { title: '', duration: '', url: '' };

function AudioUrlField({ value, onChange }) {
  const [pickerOpen, setPickerOpen] = useState(false);

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Audio (MP3) URL"
          aria-label="Audio URL"
          className={inputClass}
        />
        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          className="shrink-0 rounded-md border border-vyoma-blue px-2.5 py-1 font-sans text-xs font-semibold text-vyoma-blue"
        >
          {value ? 'Replace audio' : 'Select audio'}
        </button>
      </div>
      {value ? (
        // key forces the player to reload when the URL changes.
        <audio key={value} controls preload="none" className="w-full">
          <source src={value} type="audio/mpeg" />
        </audio>
      ) : (
        <p className="font-sans text-xs text-charcoal/55">No audio: the card is shown without a player.</p>
      )}
      <MediaPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        accept="audio"
        onSelect={(picked) => {
          onChange(picked.url);
          setPickerOpen(false);
        }}
      />
    </div>
  );
}

export function PressRadioForm({ value, onChange }) {
  return (
    <RepeatableList
      items={value || []}
      onChange={onChange}
      newItemTemplate={NEW_RADIO}
      addLabel="radio item"
      itemLabel={(item) => item.title || 'New radio item'}
      deleteConfirmMessage={(item) => `Remove the radio item "${item?.title || 'New radio item'}"?`}
      renderItem={(item, onItemChange) => (
        <div className="space-y-2">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_140px]">
            <input
              type="text"
              value={item.title || ''}
              onChange={(e) => onItemChange({ ...item, title: e.target.value })}
              placeholder="Title"
              aria-label="Radio title"
              className={inputClass}
            />
            <input
              type="text"
              value={item.duration || ''}
              onChange={(e) => onItemChange({ ...item, duration: e.target.value })}
              placeholder="Duration (e.g. 3:07)"
              aria-label="Duration"
              className={inputClass}
            />
          </div>
          <AudioUrlField value={item.url} onChange={(url) => onItemChange({ ...item, url })} />
        </div>
      )}
    />
  );
}
