'use client';

import { MAX_SUBTITLE_LENGTH, setSectionSubtitle, subtitleFieldValue } from '@/lib/impactSectionSubtitles.mjs';

// Optional subtitle shown under an Impact metric section heading. Writes to
// the page's SECTION_SUBTITLES setting; leaving it empty hides the subtitle.
export function SectionSubtitleField({ section, data, onSectionChange }) {
  const stored = data?.SECTION_SUBTITLES;
  const value = subtitleFieldValue(stored, section);
  const id = `impact-subtitle-${section.toLowerCase()}`;
  return (
    <div className="mb-5 rounded-md border border-[var(--border-subtle)] p-3">
      <label htmlFor={id} className="mb-1 block font-sans text-xs font-bold text-charcoal/60">
        Section subtitle (optional)
      </label>
      <input
        id={id}
        type="text"
        value={value}
        maxLength={MAX_SUBTITLE_LENGTH}
        onChange={(e) => onSectionChange('SECTION_SUBTITLES', setSectionSubtitle(stored, section, e.target.value))}
        placeholder="No subtitle"
        className="w-full rounded-md border border-[var(--border-subtle)] px-2.5 py-1.5 font-sans text-sm text-charcoal"
      />
      <p className="mt-1.5 font-sans text-xs text-charcoal/60">
        Shown beside the section heading on the Impact page. Leave empty to hide it.
      </p>
    </div>
  );
}
