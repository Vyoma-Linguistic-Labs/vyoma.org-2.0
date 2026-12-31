'use client';

import { RepeatableList } from '@/components/admin/ui/RepeatableList';
import { DEFAULT_TOPIC_HREF } from '@/lib/homePageText.mjs';

const inputClass = 'w-full rounded-md border border-[var(--border-subtle)] px-2.5 py-1.5 font-sans text-sm text-charcoal';
const NEW_TOPIC = { label: '', href: DEFAULT_TOPIC_HREF, active: true };

// Optional per-topic link (H-08): never set -> the pill links to /our-work
// (as before); emptied -> the pill is shown without a link.
export function TopicsForm({ value, onChange }) {
  return (
    <RepeatableList
      items={value}
      onChange={onChange}
      newItemTemplate={NEW_TOPIC}
      itemLabel={(item) => item.label || 'New topic'}
      renderItem={(item, onItemChange) => (
        <div className="space-y-2">
          <input
            type="text"
            value={item.label}
            onChange={(e) => onItemChange({ ...item, label: e.target.value })}
            placeholder="Topic label"
            className={inputClass}
          />
          <div>
            <label className="mb-1 block font-sans text-xs font-bold text-charcoal/60">Link (optional)</label>
            <input
              type="text"
              value={typeof item.href === 'string' ? item.href : DEFAULT_TOPIC_HREF}
              onChange={(e) => onItemChange({ ...item, href: e.target.value })}
              placeholder="Empty = the pill is not a link"
              maxLength={300}
              className={inputClass}
            />
            <span className="mt-1 block font-sans text-xs text-charcoal/55">
              A page on this site (starting with &quot;/&quot;) or a full https:// address.
            </span>
          </div>
        </div>
      )}
    />
  );
}
