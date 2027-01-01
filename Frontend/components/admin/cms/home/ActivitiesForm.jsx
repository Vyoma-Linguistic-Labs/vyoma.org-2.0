'use client';

import { RepeatableList } from '@/components/admin/ui/RepeatableList';
import { ImageField } from '@/components/admin/ui/ImageField';
import { LinkField } from '@/components/admin/ui/LinkField';
import { resolveActivityCategory } from '@/lib/homePageText.mjs';

const inputClass = 'w-full rounded-md border border-[var(--border-subtle)] px-2.5 py-1.5 font-sans text-sm text-charcoal';
const labelClass = 'mb-1 block font-sans text-xs font-bold text-charcoal/60';
const NEW_ACTIVITY = { title: '', description: null, icon: null, link: { label: '', href: '', external: false }, active: true };

// Category (H-12): until edited, the field shows the label the website
// currently displays (built in for the four standard cards). Once edited, the
// saved text is used as is -- an emptied field hides the label.
const fieldValue = (item, key, resolve) => (typeof item?.[key] === 'string' ? item[key] : resolve(item));

export function ActivitiesForm({ value, onChange }) {
  return (
    <RepeatableList
      items={value}
      onChange={onChange}
      newItemTemplate={NEW_ACTIVITY}
      itemLabel={(item) => item.title || 'New activity'}
      renderItem={(item, onItemChange) => (
        <div className="space-y-2">
          <input
            type="text"
            value={item.title}
            onChange={(e) => onItemChange({ ...item, title: e.target.value })}
            placeholder="Title (e.g. What SSS?)"
            className={inputClass}
          />
          <div>
            <label className={labelClass}>Category label (optional)</label>
            <input
              type="text"
              value={fieldValue(item, 'category', resolveActivityCategory)}
              onChange={(e) => onItemChange({ ...item, category: e.target.value })}
              placeholder="Empty = hidden on the website"
              maxLength={60}
              className={inputClass}
            />
          </div>
          <textarea
            value={item.description || ''}
            onChange={(e) => onItemChange({ ...item, description: e.target.value || null })}
            placeholder="Description (optional)"
            rows={2}
            className={inputClass}
          />
          <ImageField label="Icon (optional)" value={item.icon} onChange={(icon) => onItemChange({ ...item, icon })} />
          <div>
            <label className={labelClass}>Link</label>
            <LinkField value={item.link} onChange={(link) => onItemChange({ ...item, link })} />
          </div>
        </div>
      )}
    />
  );
}
