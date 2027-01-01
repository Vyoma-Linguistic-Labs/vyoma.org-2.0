'use client';

import { CTA_STRIP_DEFINITIONS, CTA_TEXT_FIELDS, ctaStripFieldValues, setCtaStrip } from '@/lib/ctaStrips.mjs';
import { adminInputClass, adminLabelClass } from './PageTextForm';

// Edits every call-to-action strip of one content type (CTA_STRIPS key).
// Use as a ContentEditorShell section Form: <CtaStripsForm type="pages/about" ... />.
export function CtaStripsForm({ value, onChange, type }) {
  const defs = CTA_STRIP_DEFINITIONS[type] || {};
  return (
    <div className="space-y-5">
      <p className="font-sans text-sm text-charcoal/70">
        The blue band at the end of the page. Button actions (Donate, contact form and its enquiry topic) are fixed; their labels can be changed. Leave a
        label empty to hide that button. Turn &quot;Show this strip&quot; off to hide the whole band.
      </p>
      {Object.entries(defs).map(([stripId, def]) => {
        const current = ctaStripFieldValues(value, type, stripId);
        const update = (change) => onChange(setCtaStrip(value, type, stripId, change));
        const base = `cta-${type.replace(/\W+/g, '-')}-${stripId}`;
        return (
          <fieldset key={stripId} className="rounded-md border border-[var(--border-subtle)] p-3">
            <legend className="px-1 font-sans text-xs font-bold uppercase tracking-wide text-charcoal/60">{def.title}</legend>
            <p className="mb-2 font-sans text-xs text-charcoal/55">Used on: {def.usedOn.join(', ')}</p>
            <label className="mb-3 flex items-center gap-2 font-sans text-sm text-charcoal">
              <input type="checkbox" id={`${base}-visible`} checked={current.visible} onChange={(e) => update({ visible: e.target.checked })} />
              Show this strip
            </label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {CTA_TEXT_FIELDS.map((f) => (
                <div key={f.key} className={f.key === 'subtext' ? 'sm:col-span-2' : ''}>
                  <label htmlFor={`${base}-${f.key}`} className={adminLabelClass}>
                    {f.label} (optional)
                  </label>
                  {f.key === 'subtext' ? (
                    <textarea
                      id={`${base}-${f.key}`}
                      rows={2}
                      maxLength={f.maxLength}
                      value={current.text[f.key]}
                      placeholder="Empty = hidden on the website"
                      onChange={(e) => update({ text: { [f.key]: e.target.value } })}
                      className={adminInputClass}
                    />
                  ) : (
                    <input
                      id={`${base}-${f.key}`}
                      type="text"
                      maxLength={f.maxLength}
                      value={current.text[f.key]}
                      placeholder="Empty = hidden on the website"
                      onChange={(e) => update({ text: { [f.key]: e.target.value } })}
                      className={adminInputClass}
                    />
                  )}
                </div>
              ))}
              {def.actions.map((a) => (
                <div key={a.id}>
                  <label htmlFor={`${base}-button-${a.id}`} className={adminLabelClass}>
                    Button: {a.kind === 'donate' ? 'Donate' : a.kind === 'volunteerApply' ? 'Volunteer application' : `Contact form${a.subject ? ` (${a.subject})` : ''}`}
                  </label>
                  <input
                    id={`${base}-button-${a.id}`}
                    type="text"
                    maxLength={60}
                    value={current.buttons[a.id]}
                    placeholder="Empty = button hidden"
                    onChange={(e) => update({ buttons: { [a.id]: e.target.value } })}
                    className={adminInputClass}
                  />
                </div>
              ))}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}
