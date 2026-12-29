'use client';

import { RepeatableList } from '@/components/admin/ui/RepeatableList';
import { parseEventDate } from '@/lib/eventDates.mjs';

const inputClass = 'w-full rounded-md border border-[var(--border-subtle)] px-2.5 py-1.5 font-sans text-sm text-charcoal';
// Shared by both UPCOMING_EVENTS and PAST_EVENTS — both use the same
// {type, date, title, note} shape from media.js, plus two optional fields
// (imageUrl, link) added for the legacy-events migration. Blank is safe for
// both — the public EventCard shows its existing placeholder/no-link
// fallback exactly as before when either is absent.
const NEW_EVENT = { type: '', date: '', title: '', note: '', imageUrl: '', link: '' };

export function EventListForm({ value, onChange }) {
  return (
    <RepeatableList
      items={value}
      onChange={onChange}
      newItemTemplate={NEW_EVENT}
      itemLabel={(item) => item.title || 'New event'}
      renderItem={(item, onItemChange) => (
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <input type="text" value={item.type} onChange={(e) => onItemChange({ ...item, type: e.target.value })} placeholder="Type (e.g. Workshop, Talk)" className={inputClass} />
            <input
              type="text"
              value={item.date}
              onChange={(e) => onItemChange({ ...item, date: e.target.value })}
              placeholder="Date (e.g. 16 Jul 2026)"
              className={inputClass}
            />
          </div>
          {/* The public page sorts events and decides upcoming/past from this
              date; tell the editor when it cannot be read. */}
          <p className={`font-sans text-xs ${item.date && !parseEventDate(item.date) ? 'text-amber-700' : 'text-charcoal/55'}`}>
            {item.date && !parseEventDate(item.date)
              ? 'Date not recognised: this event will be listed without a date (after dated events). Use e.g. 16 Jul 2026, 16–18 Jul 2026 or Jul 2026.'
              : !item.date
                ? 'No date: listed after dated events. Use e.g. 16 Jul 2026, 16–18 Jul 2026 or Jul 2026.'
                : 'Upcoming or past is decided from this date automatically.'}
          </p>
          <input type="text" value={item.title} onChange={(e) => onItemChange({ ...item, title: e.target.value })} placeholder="Title" className={inputClass} />
          <textarea value={item.note} onChange={(e) => onItemChange({ ...item, note: e.target.value })} placeholder="Note" rows={2} className={inputClass} />
          <input
            type="text"
            value={item.imageUrl || ''}
            onChange={(e) => onItemChange({ ...item, imageUrl: e.target.value })}
            placeholder="Poster image URL (optional)"
            className={inputClass}
          />
          <input
            type="text"
            value={item.link || ''}
            onChange={(e) => onItemChange({ ...item, link: e.target.value })}
            placeholder="More-details URL (optional)"
            className={inputClass}
          />
        </div>
      )}
    />
  );
}
