import { getJoinUsContent } from '@/services/pageService';
import { PageHero } from '@/components/sections/PageHero';
import { CtaStrip } from '@/components/sections/CtaStrip';
import { ContactCta } from '@/components/sections/CtaButtons';
import { InternshipApplyButton } from '@/components/sections/joinUs/InternshipApplyButton';
import { pageMetadata } from '@/lib/seo';
import { toActiveContentArray, toContentArray } from '@/lib/contentArrays';

// Task 7R.1: deferred to request time so a build-time-unreachable backend
// (DNS failure, transient outage) cannot fail `next build` — see
// Frontend/lib/apiConfig.js and services/apiClient.js's networkError
// handling for the request-time behavior this preserves.
export const dynamic = 'force-dynamic';

export const metadata = pageMetadata({
  path: '/join-us/internship',
  title: 'Internship',
  description: 'Work on real projects at the meeting point of Sanskrit, Indian Knowledge Systems, education, and technology.',
});

export default async function InternshipPage() {
  const { INTERNSHIP_REASONS: REASONS_ALL, INTERNSHIP_OPENINGS: OPENINGS_ALL } = await getJoinUsContent();
  const INTERNSHIP_REASONS = toContentArray(REASONS_ALL);
  const INTERNSHIP_OPENINGS = toActiveContentArray(OPENINGS_ALL);

  return (
    <div className="font-sans">
      <PageHero
        eyebrow="Join Us"
        eyebrowSize="text-[16px]"
        title="Internship"
        body="Work on real projects at the meeting point of Sanskrit, Indian Knowledge Systems, education, and technology."
        maxWidth="max-w-[720px]"
      />

      <section className="bg-white px-4 py-7 sm:px-8 sm:py-8">
        <div className="mx-auto max-w-[1100px]">
          <h2 className="mb-5 font-sans text-h2 font-bold text-vyoma-blue">Why intern at Vyoma?</h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {INTERNSHIP_REASONS.map((r, i) => (
              <div key={i} className="flex gap-3.5 rounded-md border border-[var(--border-subtle)] border-t-[3px] border-t-amber-gold bg-white px-[22px] py-5">
                <p className="m-0 font-sans text-[15px] leading-normal text-charcoal">{r}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-sky-mist px-4 py-7 sm:px-8 sm:py-8">
        <div className="mx-auto max-w-[1100px]">
          <h2 className="mb-5 font-sans text-h2 font-bold text-vyoma-blue">Current Internship Opportunities</h2>
          {INTERNSHIP_OPENINGS.length === 0 ? (
            <div className="rounded-xl border border-vyoma-blue/15 border-l-4 border-l-amber-gold bg-white px-5 py-4 text-left font-sans text-sm leading-relaxed text-charcoal shadow-xs sm:text-[15px]">
              Vyoma welcomes internship applications throughout the year. We encourage interested candidates to
              apply. Our team will review your application based on suitable opportunities.
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {INTERNSHIP_OPENINGS.map((o, i) => (
                <div
                  key={i}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-vyoma-blue/15 bg-white px-6 py-5 shadow-card"
                >
                  <div className="max-w-[78ch]">
                    <div className="flex flex-wrap items-center gap-2">
                      {o.code && (
                        <span className="rounded-full bg-sky-tint px-2.5 py-0.5 font-sans text-[11px] font-bold uppercase tracking-wide text-teal">
                          {o.code}
                        </span>
                      )}
                      {o.department && (
                        <span className="rounded-full border border-vyoma-blue/15 bg-white px-2.5 py-0.5 font-sans text-[11px] font-semibold text-vyoma-blue-deep">
                          {o.department}
                        </span>
                      )}
                      {o.mode && (
                        <span className="rounded-full bg-amber-gold/20 px-2.5 py-0.5 font-sans text-[11px] font-semibold text-charcoal">
                          {o.mode}
                        </span>
                      )}
                    </div>
                    <div className="mt-2 font-sans text-[17px] font-bold text-vyoma-blue">{o.role}</div>
                    <div className="mt-[3px] font-sans text-sm text-charcoal">Skill required: {o.skill}</div>
                    {o.description && (
                      <p className="mt-1.5 font-sans text-sm leading-relaxed text-charcoal/80">{o.description}</p>
                    )}
                    {(o.duration || o.stipend || o.startDate || o.education) && (
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-sans text-xs text-charcoal/70">
                        {o.startDate && <span>Start: {o.startDate}</span>}
                        {o.duration && <span>Duration: {o.duration}</span>}
                        {o.stipend && <span>Stipend: {o.stipend}</span>}
                        {o.education && <span>Eligibility: {o.education}</span>}
                      </div>
                    )}
                  </div>
                  <InternshipApplyButton role={o.role} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <CtaStrip badge="Internship" heading="Ready to contribute?">
        <ContactCta subject="Internships">Apply Now</ContactCta>
      </CtaStrip>
    </div>
  );
}
