import { getJoinUsContent } from '@/services/pageService';
import { PageHero } from '@/components/sections/PageHero';
import { CmsCtaStrip } from '@/components/sections/CmsCtaStrip';
import { CareersBoard } from '@/components/sections/joinUs/CareersBoard';
import { pageMetadata } from '@/lib/seo';
import { toActiveContentArray, toContentArray } from '@/lib/contentArrays';
import { resolveCareersText, smGridCols } from '@/lib/joinUsPageText.mjs';

// Task 7R.1: deferred to request time so a build-time-unreachable backend
// (DNS failure, transient outage) cannot fail `next build` — see
// Frontend/lib/apiConfig.js and services/apiClient.js's networkError
// handling for the request-time behavior this preserves.
export const dynamic = 'force-dynamic';

export const metadata = pageMetadata({
  path: '/join-us/careers',
  title: 'Careers',
  description: 'Would you like to work with a purpose-driven team building free Sanskrit education at scale? Explore our open roles.',
});

const SUMMARY_CARD_CLASS =
  'group flex items-center justify-between gap-1.5 rounded-lg border border-white/85 bg-white/85 px-2.5 py-1 shadow-xs backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-vyoma-blue/30 hover:shadow-card';

export default async function CareersPage() {
  const { CAREER_ROLES: ROLES_ALL, CAREER_STEPS: STEPS_ALL, CAREERS_TEXT, CTA_STRIPS } = await getJoinUsContent();
  const text = resolveCareersText(CAREERS_TEXT);
  const CAREER_ROLES = toContentArray(ROLES_ALL);
  const CAREER_STEPS = toActiveContentArray(STEPS_ALL);
  const activeRoles = CAREER_ROLES.filter((r) => r.active !== false);
  const deptCount = new Set(activeRoles.map((r) => r.dept).filter(Boolean)).size;
  const stepGridClass =
    CAREER_STEPS.length >= 4
      ? 'grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4'
      : 'grid grid-cols-1 gap-5 md:grid-cols-3';

  // Summary cards: a card whose two texts were both saved empty is hidden;
  // counts are always computed.
  const showOpenings = Boolean(text.openingsEyebrow || text.openingsLabel);
  const showTeams = Boolean(text.teamsEyebrow || text.teamsLabel);
  const showCampus = Boolean(text.campusEyebrow || text.campusLabel);
  const showProcess = Boolean(text.processEyebrow || text.processLabel);
  const cardCount = [showOpenings, showTeams, showCampus, showProcess].filter(Boolean).length;
  const showHiringHeader = Boolean(text.hiringEyebrow || text.hiringHeading || text.hiringSubtitle);

  return (
    <div className="font-sans">
      <PageHero
        compact
        eyebrow="Work @ Vyoma"
        eyebrowSize="text-[14px]"
        title={text.pageTitle}
        body="Join a purpose-driven team combining deep traditional scholarship with modern technology and operations."
        maxWidth="max-w-[680px]"
      >
        {cardCount > 0 ? (
          <div className={`mx-auto mt-2.5 grid max-w-[580px] ${cardCount === 1 ? 'grid-cols-1' : 'grid-cols-2'} gap-1.5 text-left ${smGridCols(cardCount, 4)}`}>
            {showOpenings && (
              <a href="#open-roles" className={SUMMARY_CARD_CLASS}>
                <div>
                  {text.openingsEyebrow && <div className="font-sans text-[8px] font-bold uppercase tracking-eyebrow text-teal">{text.openingsEyebrow}</div>}
                  {text.openingsLabel && <div className="font-sans text-[10px] font-semibold text-charcoal/80">{text.openingsLabel}</div>}
                </div>
                <div className="font-display text-sm font-semibold text-vyoma-blue-deep group-hover:text-vyoma-blue">
                  {activeRoles.length}
                </div>
              </a>
            )}

            {showTeams && (
              <a href="#open-roles" className={SUMMARY_CARD_CLASS}>
                <div>
                  {text.teamsEyebrow && <div className="font-sans text-[8px] font-bold uppercase tracking-eyebrow text-teal">{text.teamsEyebrow}</div>}
                  {text.teamsLabel && <div className="font-sans text-[10px] font-semibold text-charcoal/80">{text.teamsLabel}</div>}
                </div>
                <div className="font-display text-sm font-semibold text-vyoma-blue-deep group-hover:text-vyoma-blue">
                  {deptCount}
                </div>
              </a>
            )}

            {showCampus && (
              <div className="flex items-center justify-between gap-1.5 rounded-lg border border-white/85 bg-white/85 px-2.5 py-1 shadow-xs backdrop-blur-md">
                <div>
                  {text.campusEyebrow && <div className="font-sans text-[8px] font-bold uppercase tracking-eyebrow text-teal">{text.campusEyebrow}</div>}
                  {text.campusLabel && <div className="font-sans text-[10px] font-semibold text-charcoal/80">{text.campusLabel}</div>}
                </div>
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-gold" />
              </div>
            )}

            {showProcess && (
              <a
                href="#hiring-process"
                className="group flex items-center justify-between gap-1.5 rounded-lg border border-vyoma-blue/15 bg-gradient-to-br from-sky-mist/90 to-white px-2.5 py-1 shadow-xs backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-vyoma-blue/35 hover:shadow-card"
              >
                <div>
                  {text.processEyebrow && <div className="font-sans text-[8px] font-bold uppercase tracking-eyebrow text-vyoma-blue">{text.processEyebrow}</div>}
                  {text.processLabel && (
                    <div className="font-sans text-[10px] font-semibold text-vyoma-blue-deep group-hover:text-vyoma-blue">{text.processLabel}</div>
                  )}
                </div>
                <span aria-hidden="true" className="text-xs font-bold text-vyoma-blue transition-transform group-hover:translate-x-0.5">→</span>
              </a>
            )}
          </div>
        ) : null}
      </PageHero>

      <CareersBoard roles={CAREER_ROLES} text={text} />

      <section id="hiring-process" style={{ scrollMarginTop: '125px' }} className="border-t border-[var(--border-subtle)] bg-sky-tint/70 px-4 py-9 sm:px-8">
        <div className="mx-auto max-w-[1040px]">
          {showHiringHeader && (
            <div className="mb-6 text-center">
              {text.hiringEyebrow && (
                <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-vyoma-blue/15 bg-white px-3 py-0.5 font-sans text-[11px] font-bold uppercase tracking-eyebrow text-teal shadow-xs">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-gold" />
                  <span>{text.hiringEyebrow}</span>
                </div>
              )}
              {text.hiringHeading && (
                <h2 className="font-display text-2xl font-semibold tracking-tight text-vyoma-blue-deep sm:text-h2">
                  {text.hiringHeading}
                </h2>
              )}
              {text.hiringSubtitle && (
                <p className="mx-auto mt-1.5 max-w-[540px] font-sans text-sm text-charcoal/75">
                  {text.hiringSubtitle}
                </p>
              )}
            </div>
          )}

          <div className={stepGridClass}>
            {CAREER_STEPS.map((s) => (
              <div
                key={s.n}
                className="relative flex flex-col overflow-hidden rounded-2xl border border-vyoma-blue/12 bg-white p-5 shadow-card"
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-vyoma-blue via-teal to-amber-gold opacity-85"
                />
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-vyoma-blue font-sans text-sm font-bold text-white shadow-xs">
                    {s.n}
                  </span>
                  <span className="font-sans text-[10px] font-bold uppercase tracking-eyebrow text-teal">
                    Stage {String(s.n).padStart(2, '0')}
                  </span>
                </div>
                <div className="mb-1.5 font-display text-lg font-semibold text-vyoma-blue-deep">{s.t}</div>
                <p className="m-0 font-sans text-sm leading-relaxed text-charcoal/80">{s.d}</p>
              </div>
            ))}
          </div>

          {/* Workplace note (CAREERS_TEXT): saving the note text empty removes the whole pill. */}
          {text.workplaceNote && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 rounded-xl border border-vyoma-blue/15 bg-white px-4 py-2.5 text-center font-sans text-xs font-medium text-charcoal/80 shadow-xs sm:text-sm">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-amber-gold" />
              <span>
                {text.workplaceNoteLabel && (
                  <>
                    <strong className="font-semibold text-vyoma-blue-deep">{text.workplaceNoteLabel}</strong>{' '}
                  </>
                )}
                {text.workplaceNote}
              </span>
            </div>
          )}
        </div>
      </section>

      <CmsCtaStrip strips={CTA_STRIPS} type="pages/join-us" stripId="careers" />
    </div>
  );
}
