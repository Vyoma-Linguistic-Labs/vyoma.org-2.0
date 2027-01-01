'use client';

import { SECTION_HEADING_FIELDS, sectionHeadingFieldValue, setSectionHeadingField } from '@/lib/impactPageText.mjs';
import { adminInputClass, adminLabelClass } from '@/components/admin/cms/fields/PageTextForm';

// Eyebrow and heading of one Impact metric section (Reach at scale / What we
// invest / What we've built). Writes to the page's SECTION_HEADINGS setting.
// The heading is required (it is the section's <h2>); the eyebrow is optional.
export function SectionHeadingFields({ section, data, onSectionChange }) {
  const stored = data?.SECTION_HEADINGS;
  return (
    <div className="mb-3 grid grid-cols-1 gap-3 rounded-md border border-[var(--border-subtle)] p-3 sm:grid-cols-[1fr_2fr]">
      {SECTION_HEADING_FIELDS.map((f) => {
        const id = `impact-heading-${section.toLowerCase()}-${f.key}`;
        return (
          <div key={f.key}>
            <label htmlFor={id} className={adminLabelClass}>
              {f.label}
              {f.required ? ' (required)' : ' (optional)'}
            </label>
            <input
              id={id}
              type="text"
              value={sectionHeadingFieldValue(stored, section, f.key)}
              maxLength={f.maxLength}
              placeholder={f.required ? '' : 'Empty = hidden on the website'}
              onChange={(e) => onSectionChange('SECTION_HEADINGS', setSectionHeadingField(stored, section, f.key, e.target.value))}
              className={adminInputClass}
            />
          </div>
        );
      })}
      <p className="font-sans text-xs text-charcoal/60 sm:col-span-2">
        The heading is required because it labels the section for screen readers.
      </p>
    </div>
  );
}
