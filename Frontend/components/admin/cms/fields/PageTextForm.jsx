'use client';

import { pageTextFieldValue, setPageTextField } from '@/lib/cmsPageText.mjs';

export const adminInputClass = 'w-full rounded-md border border-[var(--border-subtle)] px-2.5 py-1.5 font-sans text-sm text-charcoal';
export const adminLabelClass = 'mb-1 block font-sans text-xs font-bold text-charcoal/60';

// Shown beside existing Admin fields whose value no longer appears on the
// public website (approved decision D3: the page intro banner stays removed).
export function NotShownNote({ children = 'Not shown on the website (used only as the hidden page heading for screen readers and search engines).' }) {
  return <span className="mt-1 block font-sans text-xs font-semibold text-amber-700">{children}</span>;
}

// One CMS page-text setting, edited as a list of labelled fields.
// fields: [{ key, label, multiline, required, maxLength, hint, notShown, placeholder }]
// defaults: { [key]: current built-in text } (shown until the field is saved).
// Saving a field empty hides it on the website; it does not bring back the default.
export function PageTextForm({ value, onChange, fields, defaults, idPrefix = 'page-text', intro }) {
  const set = (key) => (e) => onChange(setPageTextField(value, defaults, key, e.target.value));
  return (
    <div className="space-y-4">
      {intro && <p className="font-sans text-sm text-charcoal/70">{intro}</p>}
      {fields.map((f) => {
        const id = `${idPrefix}-${f.key}`;
        const current = pageTextFieldValue(value, f.key, defaults?.[f.key] ?? '');
        const common = {
          id,
          value: current,
          onChange: set(f.key),
          maxLength: f.maxLength,
          placeholder: f.placeholder ?? (f.required ? '' : 'Empty = hidden on the website'),
          className: adminInputClass,
        };
        return (
          <div key={f.key}>
            <label htmlFor={id} className={adminLabelClass}>
              {f.label}
              {f.required ? ' (required)' : ' (optional)'}
            </label>
            {f.multiline ? <textarea rows={f.rows ?? 3} {...common} /> : <input type="text" {...common} />}
            {f.hint && <span className="mt-1 block font-sans text-xs text-charcoal/55">{f.hint}</span>}
            {f.notShown && <NotShownNote />}
          </div>
        );
      })}
      <p className="font-sans text-xs text-charcoal/55">Leave an optional field empty to hide it on the website. Revision history can restore earlier text.</p>
    </div>
  );
}
