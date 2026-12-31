'use client';

import { RepeatableList } from '@/components/admin/ui/RepeatableList';
import { ImageField } from '@/components/admin/ui/ImageField';
import { LinkField } from '@/components/admin/ui/LinkField';
import { adminInputClass, adminLabelClass } from '@/components/admin/cms/fields/PageTextForm';
import { HomeTextGroups } from '@/components/admin/cms/home/HomeTextForm';
import { NEW_ECOSYSTEM_CARD, ecosystemCardsForAdmin } from '@/lib/homePageText.mjs';

// "Digital Ecosystem" tab (Super Admin only): the section heading texts
// (HOME_TEXT) and the platform cards (ECOSYSTEM_CARDS). Never saved -> the
// three current cards; removing every card hides the whole section.
export function EcosystemCardsForm({ value, onChange, data, onSectionChange }) {
  const cards = ecosystemCardsForAdmin(value);
  return (
    <div className="space-y-5">
      <HomeTextGroups value={data?.HOME_TEXT} onChange={(next) => onSectionChange?.('HOME_TEXT', next)} groups={['ecosystem']} />

      <div>
        <h3 className="mb-1 font-sans text-sm font-bold text-vyoma-blue-deep">Platform cards</h3>
        <p className="mb-3 font-sans text-xs text-charcoal/60">
          Add, edit, reorder or hide cards. Removing every card hides the Digital Ecosystem section.
        </p>
        <RepeatableList
          items={cards}
          onChange={onChange}
          newItemTemplate={NEW_ECOSYSTEM_CARD}
          addLabel="card"
          itemLabel={(item, i) => `Card ${i + 1}: ${item.title || 'New card'}`}
          renderItem={(item, onItemChange) => (
            <div className="space-y-2">
              <div>
                <label className={adminLabelClass}>Small label above the title (optional)</label>
                <input
                  type="text"
                  value={item.eyebrow || ''}
                  onChange={(e) => onItemChange({ ...item, eyebrow: e.target.value })}
                  placeholder="Empty = hidden on the website"
                  maxLength={80}
                  className={adminInputClass}
                />
              </div>
              <div>
                <label className={adminLabelClass}>Title (required)</label>
                <input
                  type="text"
                  value={item.title || ''}
                  onChange={(e) => onItemChange({ ...item, title: e.target.value })}
                  maxLength={160}
                  className={adminInputClass}
                />
              </div>
              <div>
                <label className={adminLabelClass}>Description (optional)</label>
                <textarea
                  value={item.description || ''}
                  onChange={(e) => onItemChange({ ...item, description: e.target.value })}
                  placeholder="Empty = hidden on the website"
                  rows={3}
                  maxLength={600}
                  className={adminInputClass}
                />
              </div>
              <ImageField label="Card image (the alt text describes it for screen readers)" value={item.image} onChange={(image) => onItemChange({ ...item, image })} />
              <div>
                <label className={adminLabelClass}>Card link (button text and destination)</label>
                <LinkField value={item.link} onChange={(link) => onItemChange({ ...item, link })} />
                <span className="mt-1 block font-sans text-xs text-charcoal/55">
                  The whole card links here. External links open in a new tab. Empty button text hides the button line only.
                </span>
              </div>
            </div>
          )}
        />
      </div>
    </div>
  );
}
