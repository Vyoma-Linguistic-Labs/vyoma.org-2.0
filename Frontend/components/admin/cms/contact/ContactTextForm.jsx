'use client';

import { pageTextFieldValue, setPageTextField } from '@/lib/cmsPageText.mjs';
import { CONTACT_TEXT_DEFAULTS, CONTACT_TEXT_GROUPS, CLOSING_LINK_DEFAULTS, CLOSING_LINK_FIELDS } from '@/lib/contactPageText.mjs';
import { adminInputClass, adminLabelClass } from '@/components/admin/cms/fields/PageTextForm';

function TextField({ idPrefix, field, stored, defaults, onChange }) {
  const id = `${idPrefix}-${field.key}`;
  const common = {
    id,
    value: pageTextFieldValue(stored, field.key, defaults[field.key] ?? ''),
    onChange: (e) => onChange(setPageTextField(stored, defaults, field.key, e.target.value)),
    maxLength: field.maxLength,
    placeholder: field.placeholder ?? (field.required ? '' : 'Empty = hidden on the website'),
    className: adminInputClass,
  };
  return (
    <div>
      <label htmlFor={id} className={adminLabelClass}>
        {field.label}
        {field.required ? ' (required)' : ' (optional)'}
      </label>
      {field.multiline ? <textarea rows={2} {...common} /> : <input type="text" {...common} />}
      {field.hint && <span className="mt-1 block font-sans text-xs text-charcoal/55">{field.hint}</span>}
    </div>
  );
}

// "Page text" tab of the Contact editor (CONTACT_TEXT), grouped by card.
export function ContactTextForm({ value, onChange }) {
  return (
    <div className="max-w-2xl space-y-5">
      {CONTACT_TEXT_GROUPS.map((group) => (
        <fieldset key={group.title} className="space-y-3 rounded-md border border-[var(--border-subtle)] p-3">
          <legend className="px-1 font-sans text-xs font-bold uppercase tracking-wide text-charcoal/60">{group.title}</legend>
          {group.note && <p className="font-sans text-xs text-charcoal/60">{group.note}</p>}
          {group.fields.map((f) => (
            <TextField key={f.key} idPrefix="contact-text" field={f} stored={value} defaults={CONTACT_TEXT_DEFAULTS} onChange={onChange} />
          ))}
        </fieldset>
      ))}
      <p className="font-sans text-xs text-charcoal/55">Leave an optional field empty to hide it on the website. Revision history can restore earlier text.</p>
    </div>
  );
}

// "Closing line" tab: CLOSING_LINE (this tab's own value) plus the link after
// it (CLOSING_LINK, written through onSectionChange).
export function ClosingForm({ value, onChange, data, onSectionChange }) {
  const link = data?.CLOSING_LINK;
  return (
    <div className="max-w-lg space-y-3">
      <div>
        <label htmlFor="contact-closing-line" className={adminLabelClass}>
          Closing line (optional)
        </label>
        <textarea
          id="contact-closing-line"
          value={typeof value === 'string' ? value : ''}
          onChange={(e) => onChange(e.target.value)}
          rows={2}
          placeholder="Empty = hidden on the website"
          className={adminInputClass}
        />
      </div>
      {CLOSING_LINK_FIELDS.map((f) => (
        <TextField
          key={f.key}
          idPrefix="contact-closing-link"
          field={f}
          stored={link}
          defaults={CLOSING_LINK_DEFAULTS}
          onChange={(next) => onSectionChange('CLOSING_LINK', next)}
        />
      ))}
      <p className="font-sans text-xs text-charcoal/55">
        The link is shown after the closing line only when both its text and address are filled in. The address must start with https:// (or / for a
        page on this website). When the line and the link are both empty, the whole closing paragraph is hidden.
      </p>
    </div>
  );
}
