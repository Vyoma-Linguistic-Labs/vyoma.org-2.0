import { getJoinUsContent } from '@/services/pageService';
import { PageHero } from '@/components/sections/PageHero';
import { CmsCtaStrip } from '@/components/sections/CmsCtaStrip';
import { ContactCta } from '@/components/sections/CtaButtons';
import { VolunteerPhotoShowcase } from '@/components/sections/joinUs/VolunteerPhotoShowcase';
import { Button } from '@/components/common/Button';
import { ImagePlaceholder } from '@/components/common/ImagePlaceholder';
import { pageMetadata } from '@/lib/seo';
import { toActiveContentArray } from '@/lib/contentArrays';
import { labelled, resolveVolunteerHighlights, resolveVolunteerText, smGridCols } from '@/lib/joinUsPageText.mjs';

const SUMMARY_LINK_CLASS =
  'group flex items-center justify-between gap-1.5 rounded-lg border border-white/85 bg-white/85 px-2.5 py-1 shadow-xs backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-vyoma-blue/30 hover:shadow-card';

// One summary card: hidden by the page when both its texts were saved empty.
function SummaryCard({ href, eyebrow, label, count }) {
  return (
    <a href={href} className={SUMMARY_LINK_CLASS}>
      <div>
        {eyebrow && <div className="font-sans text-[8px] font-bold uppercase tracking-eyebrow text-teal">{eyebrow}</div>}
        {label && <div className="font-sans text-[10px] font-semibold text-charcoal/80">{label}</div>}
      </div>
      <div className="font-display text-sm font-semibold text-vyoma-blue-deep group-hover:text-vyoma-blue">{count}</div>
    </a>
  );
}

export const dynamic = 'force-dynamic';

export const metadata = pageMetadata({
  path: '/people/volunteers',
  title: 'Volunteer',
  description: "Begin your seva journey. Vyoma's mission runs on people who give their time and skills, and Sanskrit knowledge is not required.",
});

export default async function VolunteerPage() {
  const {
    VOLUNTEER_CATEGORIES: CATEGORIES_ALL,
    VOLUNTEER_FEATURED: FEATURED_ALL,
    VOLUNTEER_OPENINGS: OPENINGS_ALL = [],
    VOLUNTEER_STATS: STATS_ALL = [],
    VOLUNTEER_STORIES: STORIES_ALL = [],
    VOLUNTEER_DIRECTORY: DIRECTORY_ALL = [],
    VOLUNTEER_APPLY_URL,
    VOLUNTEER_TEXT,
    VOLUNTEER_HIGHLIGHTS,
    CTA_STRIPS,
  } = await getJoinUsContent();
  // Page text and value cards: lib/joinUsPageText.mjs (defaults = the current text).
  const text = resolveVolunteerText(VOLUNTEER_TEXT);
  const highlights = resolveVolunteerHighlights(VOLUNTEER_HIGHLIGHTS);

  const VOLUNTEER_CATEGORIES = toActiveContentArray(CATEGORIES_ALL);
  const VOLUNTEER_FEATURED = toActiveContentArray(FEATURED_ALL);
  const VOLUNTEER_OPENINGS = toActiveContentArray(OPENINGS_ALL);
  const VOLUNTEER_STATS = toActiveContentArray(STATS_ALL);
  const VOLUNTEER_STORIES = toActiveContentArray(STORIES_ALL);
  const VOLUNTEER_DIRECTORY = toActiveContentArray(DIRECTORY_ALL);
  const totalWays = VOLUNTEER_CATEGORIES.reduce((sum, c) => sum + (Array.isArray(c.items) ? c.items.length : 0), 0);
  const cards = [
    Boolean(text.openingsEyebrow || text.openingsLabel),
    Boolean(text.waysEyebrow || text.waysLabel),
    Boolean(text.spotlightsEyebrow || text.spotlightsLabel),
    Boolean(text.formatEyebrow || text.formatLabel),
  ];
  const cardCount = cards.filter(Boolean).length;
  const sevaCallAction = VOLUNTEER_APPLY_URL ? text.sevaCallApplyLabel : text.sevaCallLink;
  const showSevaCall = Boolean(text.sevaCallBadge || text.sevaCallText || sevaCallAction);
  const whySteps = [text.whyStep1, text.whyStep2, text.whyStep3]
    .filter(Boolean)
    .map((stepText, idx) => ({ step: String(idx + 1).padStart(2, '0'), text: stepText }));

  return (
    <div className="font-sans">
      <PageHero
        compact
        eyebrow="Join Us"
        eyebrowSize="text-[14px]"
        title={text.pageTitle}
        body="Join us today and begin your “Seva Journey”. Vyoma thanks all the volunteers who have been there in every step of our initiatives and projects."
        maxWidth="max-w-[700px]"
      >
        {cardCount > 0 ? (
          <div className={`mx-auto mt-2.5 grid max-w-[620px] ${cardCount === 1 ? 'grid-cols-1' : 'grid-cols-2'} gap-1.5 text-left ${smGridCols(cardCount, 4)}`}>
            {cards[0] && <SummaryCard href="#volunteer-requirements" eyebrow={text.openingsEyebrow} label={text.openingsLabel} count={VOLUNTEER_OPENINGS.length} />}
            {cards[1] && (
              <SummaryCard
                href="#volunteer-areas"
                eyebrow={text.waysEyebrow}
                label={text.waysLabel && `${VOLUNTEER_CATEGORIES.length} ${text.waysLabel}`}
                count={totalWays}
              />
            )}
            {cards[2] && <SummaryCard href="#featured-volunteers" eyebrow={text.spotlightsEyebrow} label={text.spotlightsLabel} count={VOLUNTEER_FEATURED.length} />}
            {cards[3] && (
              <div className="flex items-center justify-between gap-1.5 rounded-lg border border-vyoma-blue/15 bg-gradient-to-br from-sky-mist/90 to-white px-2.5 py-1 shadow-xs backdrop-blur-md">
                <div>
                  {text.formatEyebrow && <div className="font-sans text-[8px] font-bold uppercase tracking-eyebrow text-vyoma-blue">{text.formatEyebrow}</div>}
                  {text.formatLabel && <div className="font-sans text-[10px] font-semibold text-vyoma-blue-deep">{text.formatLabel}</div>}
                </div>
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-gold" />
              </div>
            )}
          </div>
        ) : null}
      </PageHero>

      {showSevaCall && (
      <section className="border-b border-[var(--border-subtle)] bg-sky-tint/60 px-4 py-3 sm:px-8">
        <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-3 rounded-xl border border-vyoma-blue/15 border-l-4 border-l-amber-gold bg-white px-4 py-3 shadow-xs sm:px-5">
          <div className="flex min-w-0 flex-wrap items-center gap-2.5 sm:flex-nowrap">
            {text.sevaCallBadge && (
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-vyoma-blue/15 bg-sky-tint px-2.5 py-0.5 font-sans text-[10px] font-bold uppercase tracking-eyebrow text-teal">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-gold" />
                <span>{text.sevaCallBadge}</span>
              </span>
            )}
            {text.sevaCallText && (
              <p className="m-0 font-sans text-sm font-semibold leading-snug text-vyoma-blue-deep sm:text-[15px]">
                {text.sevaCallText}
              </p>
            )}
          </div>
          {sevaCallAction &&
            (VOLUNTEER_APPLY_URL ? (
              <Button variant="solid" size="sm" href={VOLUNTEER_APPLY_URL} target="_blank" rel="noopener noreferrer">
                {sevaCallAction} ↗
              </Button>
            ) : (
              <a
                href="#volunteer-areas"
                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-sky-mist px-3 py-1 font-sans text-xs font-semibold text-vyoma-blue transition-colors hover:bg-vyoma-blue hover:text-white"
              >
                <span>{sevaCallAction}</span>
                <span aria-hidden="true">↓</span>
              </a>
            ))}
        </div>
      </section>
      )}

      {VOLUNTEER_OPENINGS.length > 0 && (
        <section id="volunteer-requirements" style={{ scrollMarginTop: '125px' }} className="border-b border-[var(--border-subtle)] bg-sky-mist/45 px-4 py-8 sm:px-8 sm:py-10">
          <div className="mx-auto max-w-[1100px]">
            {text.requirementsEyebrow && (
              <div className="mb-1.5 flex justify-center">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-vyoma-blue/15 bg-white px-3 py-0.5 font-sans text-[11px] font-bold uppercase tracking-eyebrow text-teal">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-gold" />
                  <span>{text.requirementsEyebrow}</span>
                </span>
              </div>
            )}
            {text.requirementsHeading && (
              <h2 className="mb-2 text-center font-sans text-h2 font-bold text-vyoma-blue">{text.requirementsHeading}</h2>
            )}
            {text.requirementsSubtitle ? (
              <p className="mx-auto mb-6 max-w-[620px] text-center font-sans text-sm leading-relaxed text-charcoal/75">
                {text.requirementsSubtitle}
              </p>
            ) : (
              (text.requirementsEyebrow || text.requirementsHeading) && <div aria-hidden="true" className="mb-6" />
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {VOLUNTEER_OPENINGS.map((req, idx) => (
                <div
                  key={req.code || `${req.taskType}-${idx}`}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-vyoma-blue/15 bg-white p-5 shadow-card"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {req.code && (
                          <span className="rounded-full bg-sky-tint px-2.5 py-0.5 font-sans text-[11px] font-bold uppercase tracking-wide text-teal">
                            {req.code}
                          </span>
                        )}
                        {req.effortHours && (
                          <span className="rounded-full bg-amber-gold/20 px-2.5 py-0.5 font-sans text-[11px] font-semibold text-charcoal">
                            {labelled(text.requirementEffortLabel, req.effortHours)}
                          </span>
                        )}
                      </div>
                      {req.sanskritRequired && (
                        <span className="font-sans text-[11px] font-semibold text-vyoma-blue-deep">
                          {labelled(text.requirementSanskritLabel, req.sanskritRequired)}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-2.5 font-display text-lg font-semibold text-vyoma-blue-deep">
                      {req.taskType}
                    </h3>
                    {req.description && (
                      <p className="mt-1.5 font-sans text-sm leading-relaxed text-charcoal/85">{req.description}</p>
                    )}
                    {req.languages && (
                      <p className="mt-2 font-sans text-xs font-medium text-charcoal/70">
                        {labelled(text.requirementLanguagesLabel, req.languages)}
                      </p>
                    )}
                  </div>

                  <div className="border-t border-[var(--border-subtle)] pt-3">
                    {VOLUNTEER_APPLY_URL ? (
                      <a
                        href={VOLUNTEER_APPLY_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-vyoma-blue px-4 py-1.5 font-sans text-xs font-semibold text-white transition-colors hover:bg-vyoma-blue-deep"
                      >
                        <span>{text.requirementApplyLabel}</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    ) : (
                      <ContactCta subject={`Volunteering — ${req.taskType}`}>{text.requirementApplyLabel}</ContactCta>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="border-b border-[var(--border-subtle)] bg-white px-4 py-8 sm:px-8 sm:py-10">
        <div className="mx-auto max-w-[1100px] space-y-6">
          {(text.whyHeading || text.whyText) && (
            <div className="mx-auto max-w-[780px] text-center">
              {text.whyHeading && (
                <h2 className="font-sans text-h2 font-bold text-vyoma-blue">
                  {text.whyHeading}
                </h2>
              )}
              {text.whyText && (
                <p className={`${text.whyHeading ? 'mt-3' : ''} font-sans text-[15px] leading-relaxed text-charcoal/85`}>
                  {text.whyText}
                </p>
              )}
            </div>
          )}

          {whySteps.length > 0 && (
            <div className={`grid grid-cols-1 gap-4 ${smGridCols(whySteps.length, 3)}`}>
              {whySteps.map((item) => (
                <div
                  key={item.step}
                  className="flex items-center gap-3 rounded-2xl border border-vyoma-blue/12 bg-sky-tint/60 p-4 shadow-xs"
                >
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-vyoma-blue font-sans text-xs font-bold text-white">
                    {item.step}
                  </span>
                  <p className="m-0 font-sans text-sm font-semibold text-vyoma-blue-deep">{item.text}</p>
                </div>
              ))}
            </div>
          )}

          {VOLUNTEER_STATS.length > 0 && (
            <div className="grid grid-cols-1 gap-4 rounded-2xl border border-vyoma-blue/15 bg-gradient-to-r from-sky-mist/60 via-white to-sky-tint/70 p-5 sm:grid-cols-3">
              {VOLUNTEER_STATS.map((st) => (
                <div key={st.label} className="text-center">
                  <div className="font-display text-3xl font-bold text-vyoma-blue-deep tabular-nums">{st.value}</div>
                  <div className="mt-1 font-sans text-xs font-bold uppercase tracking-wider text-teal">{st.label}</div>
                </div>
              ))}
            </div>
          )}

          {/* VOLUNTEER_HIGHLIGHTS: value cards (never saved = the three cards below the stats; saved empty = none). */}
          {highlights.length > 0 && (
            <div className={`grid grid-cols-1 gap-3.5 ${smGridCols(highlights.length, 3)}`}>
              {highlights.map((h, i) => (
                <div key={i} className="rounded-2xl border border-vyoma-blue/12 bg-sky-tint p-4 text-center shadow-sm">
                  {h.title && <div className="font-display text-lg font-semibold text-vyoma-blue-deep">{h.title}</div>}
                  {h.body && <div className="mt-1 font-sans text-xs text-charcoal/75">{h.body}</div>}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="volunteer-areas" style={{ scrollMarginTop: '125px' }} className="bg-white px-4 py-8 sm:px-8 sm:py-10">
        <div className="mx-auto max-w-[1100px]">
          {text.areasEyebrow && (
            <div className="mb-1.5 flex justify-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-vyoma-blue/15 bg-sky-tint px-3 py-0.5 font-sans text-[11px] font-bold uppercase tracking-eyebrow text-teal">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-gold" />
                <span>{text.areasEyebrow}</span>
              </span>
            </div>
          )}
          {text.areasHeading && <h2 className="mb-1.5 text-center font-sans text-h2 font-bold text-vyoma-blue">{text.areasHeading}</h2>}
          {text.areasSubtitle ? (
            <p className="mx-auto mb-6 max-w-[600px] text-center font-sans text-sm leading-relaxed text-charcoal/75 sm:text-base">
              {text.areasSubtitle}
            </p>
          ) : (
            (text.areasEyebrow || text.areasHeading) && <div aria-hidden="true" className="mb-6" />
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {VOLUNTEER_CATEGORIES.map((c, idx) => {
              const itemCount = (c.items || []).length;
              const countLabel = itemCount === 1 ? text.areaCountOne : text.areaCountMany;
              return (
              <div
                key={c.title}
                className="group flex flex-col overflow-hidden rounded-2xl border border-vyoma-blue/12 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-vyoma-blue/35 hover:shadow-hover"
              >
                <div
                  aria-hidden="true"
                  className="h-1 w-full bg-gradient-to-r from-vyoma-blue via-teal to-amber-gold opacity-85 transition-opacity group-hover:opacity-100"
                />
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <h3 className="font-display text-xl font-semibold leading-snug text-vyoma-blue-deep group-hover:text-vyoma-blue">
                      {c.title}
                    </h3>
                    <span className="shrink-0 rounded-full border border-vyoma-blue/12 bg-sky-mist px-2.5 py-0.5 font-sans text-xs font-bold text-vyoma-blue">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>

                  <ul className="m-0 flex flex-1 flex-col gap-2.5 list-none p-0">
                    {(c.items || []).map((it) => (
                      <li key={it} className="flex items-start gap-2.5 font-sans text-[15px] leading-relaxed text-charcoal/85">
                        <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal" />
                        <span>{it}</span>
                      </li>
                    ))}
                  </ul>

                  {countLabel && (
                    <div className="mt-5 border-t border-[var(--border-subtle)] pt-3 font-sans text-xs font-semibold text-vyoma-blue/80">
                      {itemCount} {countLabel}
                    </div>
                  )}
                </div>
              </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="featured-volunteers" style={{ scrollMarginTop: '125px' }} className="bg-sky-mist px-4 py-10 sm:px-8 sm:py-12">
        <div className="mx-auto max-w-[1100px]">
          {text.featuredEyebrow && (
            <div className={`${text.featuredHeading ? 'mb-2' : 'mb-8'} flex justify-center`}>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-vyoma-blue/15 bg-white/90 px-3 py-0.5 font-sans text-[11px] font-bold uppercase tracking-eyebrow text-teal">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-gold" />
                <span>{text.featuredEyebrow}</span>
              </span>
            </div>
          )}
          {text.featuredHeading && <h2 className="mb-8 text-center font-sans text-h2 font-bold text-vyoma-blue">{text.featuredHeading}</h2>}

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {VOLUNTEER_FEATURED.map((v) => {
              const paragraphs = String(v.note || '')
                .split(/\n\s*\n/)
                .map((p) => p.trim())
                .filter(Boolean);
              return (
                <div
                  key={v.name}
                  className="flex flex-col items-stretch overflow-hidden rounded-2xl border border-vyoma-blue/12 bg-white shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:shadow-hover sm:flex-row sm:items-start sm:gap-5 sm:p-5"
                >
                  <div className="h-[220px] w-full flex-shrink-0 overflow-hidden border-b-[3px] border-b-amber-gold sm:h-[230px] sm:w-[165px] sm:rounded-xl sm:border-2 sm:border-amber-gold/80">
                    {v.name === 'Smt. Bhuvaneshwari Subramanian' && v.image?.url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={v.image.url}
                        alt={v.image?.alt || v.name}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <ImagePlaceholder src={v.image?.url} alt={v.image?.alt || v.name} shape="rounded-xl" caption="Photo" />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-center p-5 text-left sm:p-0">
                    {(v.role || text.spotlightBadge) && (
                      <span className="mb-1.5 inline-flex self-start rounded-full border border-vyoma-blue/12 bg-sky-tint px-2.5 py-0.5 font-sans text-[10px] font-bold uppercase tracking-eyebrow text-teal">
                        {v.role || text.spotlightBadge}
                      </span>
                    )}
                    <div className="mb-2 font-display text-xl font-semibold text-vyoma-blue-deep">{v.name}</div>
                    <div className="space-y-2.5">
                      {paragraphs.map((p, idx) => (
                        <p key={idx} className="m-0 font-sans text-[14.5px] leading-relaxed text-charcoal/85">
                          {p}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <VolunteerPhotoShowcase stories={VOLUNTEER_STORIES} directory={VOLUNTEER_DIRECTORY} text={text} />

      {/* Text and button label: CTA_STRIPS "volunteer" (lib/ctaStrips.mjs).
          VOLUNTEER_APPLY_URL, when set, opens the external application form;
          left blank, the button falls back to the contact form (subject
          "Volunteering"), exactly as before. */}
      <CmsCtaStrip strips={CTA_STRIPS} type="pages/join-us" stripId="volunteer" volunteerApplyUrl={VOLUNTEER_APPLY_URL} />
    </div>
  );
}
