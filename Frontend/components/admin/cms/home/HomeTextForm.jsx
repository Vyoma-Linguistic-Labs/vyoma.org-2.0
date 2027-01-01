'use client';

import { PageTextForm } from '@/components/admin/cms/fields/PageTextForm';
import { DEFAULT_HOME_TEXT, HOME_TEXT_GROUPS } from '@/lib/homePageText.mjs';

// HOME_TEXT (Super Admin only): Home page headings, labels and button text.
// Never-saved fields show today's live text; an emptied optional field hides
// that element on the website (lib/homePageText.mjs).
export function HomeTextGroups({ value, onChange, groups }) {
  return (
    <div className="space-y-5">
      {HOME_TEXT_GROUPS.filter((g) => groups.includes(g.key)).map((g) => (
        <fieldset key={g.key} className="rounded-lg border border-[var(--border-subtle)] bg-white p-4">
          <legend className="px-1 font-sans text-sm font-bold text-vyoma-blue-deep">{g.title}</legend>
          <PageTextForm
            value={value}
            onChange={onChange}
            fields={g.fields}
            defaults={DEFAULT_HOME_TEXT}
            idPrefix={`home-text-${g.key}`}
          />
        </fieldset>
      ))}
    </div>
  );
}

// "Page text" tab. The Our Impact and Digital Ecosystem texts are edited in
// their own tabs (Statistics, Digital Ecosystem); this tab holds the rest.
export const PAGE_TEXT_TAB_GROUPS = ['hero', 'topics', 'activities', 'testimonials', 'sponsors'];

export function HomeTextForm({ value, onChange }) {
  return (
    <div className="space-y-3">
      <p className="font-sans text-sm text-charcoal/70">
        Headings, small labels and button text for the Home page sections. The Our Impact texts are in the{' '}
        <strong>Statistics</strong> tab and the Digital Ecosystem texts in the <strong>Digital Ecosystem</strong> tab.
      </p>
      <HomeTextGroups value={value} onChange={onChange} groups={PAGE_TEXT_TAB_GROUPS} />
    </div>
  );
}
