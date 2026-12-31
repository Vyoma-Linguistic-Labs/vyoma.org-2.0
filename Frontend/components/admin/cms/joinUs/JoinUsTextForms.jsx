'use client';

import { PageTextForm, adminLabelClass } from '@/components/admin/cms/fields/PageTextForm';
import { SimpleRepeatableForm } from '@/components/admin/ui/SimpleRepeatableForm';
import { ImageField } from '@/components/admin/ui/ImageField';
import { isPlainObject, pageTextFieldValue, setPageTextField } from '@/lib/cmsPageText.mjs';
import {
  CAREERS_HIRING_FIELDS,
  CAREERS_PAGE_FIELDS,
  CAREERS_TEXT_DEFAULTS,
  CORPUS_FUND_PILLARS_DEFAULT,
  CORPUS_FUND_TEXT_DEFAULTS,
  CORPUS_FUND_TEXT_FIELDS,
  CSR_FLAGSHIP_DEFAULTS,
  CSR_FLAGSHIP_FIELDS,
  CSR_TEXT_DEFAULTS,
  CSR_TEXT_FIELDS,
  INTERNSHIP_TEXT_DEFAULTS,
  INTERNSHIP_TEXT_FIELDS,
  JOIN_US_TEXT_DEFAULTS,
  JOIN_US_TEXT_FIELDS,
  VOLUNTEER_HIGHLIGHTS_DEFAULT,
  VOLUNTEER_TEXT_DEFAULTS,
  VOLUNTEER_TEXT_FIELDS,
} from '@/lib/joinUsPageText.mjs';

// ContentEditorShell section Forms for the Join Us page-text settings
// (Super Admin only). Defaults come from lib/joinUsPageText.mjs -- the same
// module the public pages use -- so there is one source of fallback text.

export function JoinUsTextForm({ value, onChange }) {
  return <PageTextForm value={value} onChange={onChange} fields={JOIN_US_TEXT_FIELDS} defaults={JOIN_US_TEXT_DEFAULTS} idPrefix="join-us-text" />;
}

export function CareersTextForm({ value, onChange }) {
  return (
    <PageTextForm
      value={value}
      onChange={onChange}
      fields={CAREERS_PAGE_FIELDS}
      defaults={CAREERS_TEXT_DEFAULTS}
      idPrefix="careers-text"
      intro="Text on the Careers page. Each role can override the work mode and location note in Careers: Roles. The “How we hire” heading is edited in Careers: Hiring steps."
    />
  );
}

// "How we hire" heading fields (CAREERS_TEXT) shown above the existing
// hiring-steps editor (CAREER_STEPS) in the same tab.
export function withHiringHeading(StepsForm) {
  return function CareerStepsWithHeadingForm({ value, onChange, data, onSectionChange }) {
    return (
      <div className="space-y-5">
        <fieldset className="rounded-md border border-[var(--border-subtle)] p-3">
          <legend className="px-1 font-sans text-xs font-bold uppercase tracking-wide text-charcoal/60">Section heading (Super Admin)</legend>
          <PageTextForm
            value={data?.CAREERS_TEXT}
            onChange={(next) => onSectionChange('CAREERS_TEXT', next)}
            fields={CAREERS_HIRING_FIELDS}
            defaults={CAREERS_TEXT_DEFAULTS}
            idPrefix="careers-hiring"
          />
        </fieldset>
        <StepsForm value={value} onChange={onChange} />
      </div>
    );
  };
}

export function InternshipTextForm({ value, onChange }) {
  return <PageTextForm value={value} onChange={onChange} fields={INTERNSHIP_TEXT_FIELDS} defaults={INTERNSHIP_TEXT_DEFAULTS} idPrefix="internship-text" />;
}

export function VolunteerTextForm({ value, onChange }) {
  return <PageTextForm value={value} onChange={onChange} fields={VOLUNTEER_TEXT_FIELDS} defaults={VOLUNTEER_TEXT_DEFAULTS} idPrefix="volunteer-text" />;
}

export function CsrTextForm({ value, onChange }) {
  return <PageTextForm value={value} onChange={onChange} fields={CSR_TEXT_FIELDS} defaults={CSR_TEXT_DEFAULTS} idPrefix="csr-text" />;
}

export function CorpusFundTextForm({ value, onChange }) {
  return <PageTextForm value={value} onChange={onChange} fields={CORPUS_FUND_TEXT_FIELDS} defaults={CORPUS_FUND_TEXT_DEFAULTS} idPrefix="corpus-fund-text" />;
}

// A never-saved list is shown as the live default list; the first edit saves
// the whole list. Saving it empty hides the section.
const cloneList = (list) => list.map((item) => ({ ...item }));
function CardListForm({ value, onChange, fallback, intro }) {
  const items = Array.isArray(value) ? value : cloneList(fallback);
  return (
    <div className="space-y-3">
      <p className="font-sans text-sm text-charcoal/70">{intro}</p>
      <SimpleRepeatableForm
        value={items}
        onChange={onChange}
        labelKey="title"
        newItemTemplate={{ title: '', body: '', active: true }}
        fields={[
          { key: 'title', type: 'text', label: 'Title (required)' },
          { key: 'body', type: 'textarea', label: 'Text (optional)' },
        ]}
      />
    </div>
  );
}

export function VolunteerHighlightsForm({ value, onChange }) {
  return (
    <CardListForm
      value={value}
      onChange={onChange}
      fallback={VOLUNTEER_HIGHLIGHTS_DEFAULT}
      intro="The value cards near the end of the Volunteer page. Remove every card to hide the section."
    />
  );
}

export function CorpusFundPillarsForm({ value, onChange }) {
  return (
    <CardListForm
      value={value}
      onChange={onChange}
      fallback={CORPUS_FUND_PILLARS_DEFAULT}
      intro="The numbered points on the Corpus Fund page (numbered automatically in this order). Remove every point to hide them."
    />
  );
}

// CSR flagship project (one object): text fields, Show switch and optional image.
export function CsrFlagshipForm({ value, onChange }) {
  const stored = isPlainObject(value) ? value : undefined;
  const visible = !(stored && stored.visible === false);
  const explicit = () => {
    const base = setPageTextField(stored, CSR_FLAGSHIP_DEFAULTS, 'name', pageTextFieldValue(stored, 'name', CSR_FLAGSHIP_DEFAULTS.name));
    return { visible, image: stored?.image ?? null, ...base };
  };
  return (
    <div className="space-y-4">
      <label className="flex items-center gap-2 font-sans text-sm text-charcoal">
        <input type="checkbox" checked={visible} onChange={(e) => onChange({ ...explicit(), visible: e.target.checked })} />
        Show the flagship project (banner, and its &quot;Project of interest&quot; option in the enquiry form)
      </label>
      <PageTextForm
        value={stored}
        onChange={(next) => onChange({ visible, image: stored?.image ?? null, ...next })}
        fields={CSR_FLAGSHIP_FIELDS}
        defaults={CSR_FLAGSHIP_DEFAULTS}
        idPrefix="csr-flagship"
      />
      <div>
        <span className={adminLabelClass}>Image (optional)</span>
        <ImageField label="Flagship image" value={stored?.image ?? null} onChange={(img) => onChange({ ...explicit(), image: img ?? null })} />
        <span className="mt-1 block font-sans text-xs text-charcoal/55">Without an image, the placeholder with its caption is shown, as today.</span>
      </div>
    </div>
  );
}

