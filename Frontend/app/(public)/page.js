import Link from 'next/link';
import Image from 'next/image';
import { getHomeContent } from '@/services/pageService';
import { StatCard } from '@/components/common/StatCard';
import { TopicPill } from '@/components/common/TopicPill';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { HeroCarousel } from '@/components/sections/home/HeroCarousel';
import { ContactCta } from '@/components/sections/CtaButtons';
import { pageMetadata } from '@/lib/seo';
import { toActiveContentArray } from '@/lib/contentArrays';
import { formatStatsUpdatedLabel } from '@/lib/homeStatsUpdated.mjs';
import { resolveSponsorDisplayFrame } from '@/lib/sponsorLogoSizing.mjs';
import { isHiddenMediaPath } from '@/lib/navConfig';
import { ChildConsentNotice } from '@/components/sections/media/ChildConsentNotice';
import {
  resolveActivityCategory,
  resolveActivityDescription,
  resolveEcosystemCards,
  resolveHomeLink,
  resolveHomeText,
  resolveTopicHref,
} from '@/lib/homePageText.mjs';

const active = (items) => toActiveContentArray(items);

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const { SEO } = await getHomeContent();
  const meta = pageMetadata({ path: '/', title: SEO?.title || undefined, description: SEO?.description || undefined });
  if (SEO?.ogImage?.url) {
    meta.openGraph = { images: [{ url: SEO.ogImage.url }] };
  }
  return meta;
}

const HONORIFICS = new Set(['dr', 'prof', 'sri', 'shri', 'smt', 'mr', 'ms', 'mrs', 'acharya', 'swami']);

function getInitials(name = '') {
  const parts = String(name)
    .trim()
    .split(/\s+/)
    .filter((p) => p && !HONORIFICS.has(p.replace(/\.$/, '').toLowerCase()));
  if (parts.length >= 2) return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  return (parts[0] || 'V').slice(0, 2).toUpperCase();
}

const STAT_ICONS = [
  <svg key="users" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>,
  <svg key="globe" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
    <path d="M2 12h20" />
  </svg>,
  <svg key="award" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
    <path d="M6 12v5c3 3 9 3 12 0v-5" />
  </svg>,
  <svg key="heart" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>,
  <svg key="laptop" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polygon points="6 3 20 12 6 21 6 3" />
  </svg>,
  <svg key="building" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
    <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
    <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
  </svg>,
];

// Digital Ecosystem cards and all Home section text live in
// lib/homePageText.mjs (CMS keys HOME_TEXT / ECOSYSTEM_CARDS; today's text is
// the default until an administrator saves a change).

// Built-in Activity icons, keyed by card title (category and summary text
// live in lib/homePageText.mjs).
const ACTIVITY_ICONS = {
  'What SSS?': {
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
      </svg>
    ),
  },
  'Why SSS?': {
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="4" width="20" height="16" rx="3" />
        <polygon points="10 9 16 12 10 15 10 9" />
      </svg>
    ),
  },
  'How SSS?': {
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4" />
        <circle cx="12" cy="12" r="4" />
      </svg>
    ),
  },
  'Where SSS?': {
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    ),
  },
};

export default async function HomePage() {
  const { HERO_SLIDES, STATS, STATS_UPDATED_ON, TOPICS, COMPLIANCE_STRIP, HOME_ACTIVITIES, HOME_TESTIMONIALS, CSR, SPONSORS, HOME_TEXT, ECOSYSTEM_CARDS } =
    await getHomeContent();

  // Every Home heading/label (HOME_TEXT): never saved -> today's text; saved
  // empty -> that element is hidden (see lib/homePageText.mjs).
  const text = resolveHomeText(HOME_TEXT);
  const impactLink = resolveHomeLink(text.impactLinkLabel, text.impactLinkHref);
  const ecosystemLink = resolveHomeLink(text.ecosystemButtonLabel, text.ecosystemButtonHref);
  const testimonialsLink = resolveHomeLink(text.testimonialsLinkLabel, text.testimonialsLinkHref);
  const ecosystemCards = resolveEcosystemCards(ECOSYSTEM_CARDS);

  const stats = active(STATS);
  const statsUpdatedLabel = formatStatsUpdatedLabel(STATS_UPDATED_ON);
  const topics = active(TOPICS);
  const activities = active(HOME_ACTIVITIES).map((item) =>
    isHiddenMediaPath(item?.link?.href)
      ? { ...item, link: { ...item.link, href: '/media/where-iks' } }
      : item
  );
  const testimonials = active(HOME_TESTIMONIALS);
  const rawSponsors = active(SPONSORS);
  const seenSponsors = new Set();
  const sponsors = rawSponsors.filter((s) => {
    const key = `${(s.name || '').trim().toLowerCase()}|${(s.logo?.url || '').trim().toLowerCase()}`;
    if (!key || seenSponsors.has(key)) return false;
    seenSponsors.add(key);
    return true;
  });

  const showImpactHeader = Boolean(text.impactEyebrow || text.impactHeading || statsUpdatedLabel || impactLink);
  const showEcosystemHeader = Boolean(text.ecosystemEyebrow || text.ecosystemHeading || ecosystemLink);
  const showActivitiesHeader = Boolean(text.activitiesEyebrow || text.activitiesHeading || text.activitiesIntro);
  const showTestimonialsHeader = Boolean(text.testimonialsPill || text.testimonialsHeading || text.testimonialsIntro || testimonialsLink);

  return (
    <div className="font-sans">
      <HeroCarousel slides={active(HERO_SLIDES)} eyebrow={text.heroEyebrow} supportLabel={text.heroSupportLabel} />

      <section className="bg-white px-6 py-12 sm:px-8 sm:py-14">
        <div className="mx-auto max-w-[1240px]">
          {showImpactHeader && (
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                {text.impactEyebrow && (
                  <div className="font-sans text-xs font-bold uppercase tracking-eyebrow text-teal">{text.impactEyebrow}</div>
                )}
                {text.impactHeading && (
                  <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-vyoma-blue-deep sm:text-h2">
                    {text.impactHeading}
                  </h2>
                )}
              </div>
              <div className="flex flex-col items-start gap-1 sm:items-end">
                {statsUpdatedLabel && (
                  <span className="font-sans text-xs font-medium text-charcoal/65">
                    {statsUpdatedLabel}
                  </span>
                )}
                {impactLink && (
                  <Link
                    href={impactLink.href}
                    prefetch={false}
                    className="link-underline inline-flex items-center gap-1.5 pb-0.5 font-sans text-sm font-semibold text-vyoma-blue"
                  >
                    <span>{impactLink.label}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                )}
              </div>
            </div>
          )}
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
            {stats.map((s, idx) => (
              <StatCard key={s.label} value={s.value} label={s.label} icon={STAT_ICONS[idx % STAT_ICONS.length]} />
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-sky-tint px-5 py-3.5 font-sans text-sm">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              {COMPLIANCE_STRIP.items.map((item) => (
                <span key={item} className="inline-flex items-center gap-2 font-medium text-vyoma-blue-deep">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" className="text-teal" aria-hidden="true">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  <span>{item}</span>
                </span>
              ))}
            </div>
            <Link
              href="/credibility/compliances-registrations"
              className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-vyoma-blue transition-colors hover:text-vyoma-blue-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vyoma-blue"
            >
              <span>{COMPLIANCE_STRIP.ctaLabel}</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {(text.topicsEyebrow || topics.length > 0) && (
        <section className="border-y border-[var(--border-subtle)] bg-sky-tint px-6 py-10 sm:px-8">
          <div className="mx-auto flex max-w-[1240px] flex-col items-center gap-4 text-center">
            {text.topicsEyebrow && (
              <div className="font-sans text-xs font-bold uppercase tracking-eyebrow text-teal">{text.topicsEyebrow}</div>
            )}
            <div className="flex max-w-[960px] flex-wrap items-center justify-center gap-2.5">
              {topics.map((t) => (
                <TopicPill key={t.label} href={resolveTopicHref(t) || undefined}>
                  {t.label}
                </TopicPill>
              ))}
            </div>
          </div>
        </section>
      )}

      {ecosystemCards.length > 0 && (
        <section className="bg-white px-6 py-14 sm:px-8 sm:py-16">
          <div className="mx-auto max-w-[1240px]">
            {showEcosystemHeader && (
              <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
                <div className="max-w-[680px]">
                  {text.ecosystemEyebrow && (
                    <div className="font-sans text-xs font-bold uppercase tracking-eyebrow text-teal">{text.ecosystemEyebrow}</div>
                  )}
                  {text.ecosystemHeading && (
                    <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-vyoma-blue-deep sm:text-h2">
                      {text.ecosystemHeading}
                    </h2>
                  )}
                </div>
                {ecosystemLink && (
                  <Button
                    href={ecosystemLink.href}
                    variant="outline"
                    size="md"
                  >
                    {ecosystemLink.label} →
                  </Button>
                )}
              </div>
            )}
            <div className="grid gap-6 md:grid-cols-3">
              {ecosystemCards.map((card, i) => {
                const inner = (
                  <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-white shadow-card transition-all duration-[var(--duration-normal)] hover:-translate-y-0.5 hover:border-vyoma-blue/40 hover:shadow-hover motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                    <div className="relative aspect-[2/1] w-full overflow-hidden border-b border-[var(--border-subtle)] bg-sky-mist">
                      {card.imageUrl && (
                        <Image
                          src={card.imageUrl}
                          alt={card.imageAlt}
                          fill
                          sizes="(max-width: 768px) 100vw, 400px"
                          className="object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                        />
                      )}
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        {card.eyebrow && (
                          <div className="font-sans text-[11px] font-bold uppercase tracking-eyebrow text-teal">
                            {card.eyebrow}
                          </div>
                        )}
                        {card.title && (
                          <h3 className="mt-1.5 font-display text-xl font-semibold tracking-tight text-vyoma-blue-deep">
                            {card.title}
                          </h3>
                        )}
                        {card.description && <p className="mt-2 font-sans text-sm leading-relaxed text-charcoal/80">{card.description}</p>}
                      </div>
                      {card.href && card.ctaLabel && (
                        <span className="mt-5 inline-flex items-center gap-1.5 border-t border-[var(--border-subtle)] pt-3.5 font-sans text-sm font-semibold text-vyoma-blue">
                          <span>{card.ctaLabel}</span>
                          <span aria-hidden="true">{card.external ? '↗' : '→'}</span>
                        </span>
                      )}
                    </div>
                  </article>
                );

                const key = `${card.title}-${i}`;
                const linkClass =
                  'block h-full rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vyoma-blue';
                if (!card.href) return <div key={key} className="h-full">{inner}</div>;
                return card.external ? (
                  <a key={key} href={card.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    {inner}
                  </a>
                ) : (
                  <Link key={key} href={card.href} prefetch={false} className={linkClass}>
                    {inner}
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {(showActivitiesHeader || activities.length > 0) && (
        <section className="border-y border-[var(--border-subtle)] bg-sky-tint px-6 py-14 sm:px-8 sm:py-16">
          <div className="mx-auto max-w-[1240px]">
            {showActivitiesHeader && (
              <div className="mb-10 max-w-[680px]">
                {text.activitiesEyebrow && (
                  <div className="font-sans text-xs font-bold uppercase tracking-eyebrow text-teal">{text.activitiesEyebrow}</div>
                )}
                {text.activitiesHeading && (
                  <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-vyoma-blue-deep sm:text-h2">
                    {text.activitiesHeading}
                  </h2>
                )}
                {text.activitiesIntro && (
                  <p className="mt-2 font-sans text-[17px] leading-relaxed text-charcoal/80">{text.activitiesIntro}</p>
                )}
              </div>
            )}
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {activities.map((a) => (
                <ActivityCard key={a.title} a={a} />
              ))}
            </div>
          </div>
        </section>
      )}

      {(showTestimonialsHeader || testimonials.length > 0) && (
        <section className="relative overflow-hidden border-y border-[var(--border-subtle)] bg-gradient-to-b from-sky-mist/35 via-white to-white px-6 py-12 sm:px-8 sm:py-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-[radial-gradient(ellipse_at_top,var(--color-sky-mist),transparent_72%)] opacity-50"
          />
          <div className="relative mx-auto max-w-[1240px]">
            {showTestimonialsHeader && (
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  {text.testimonialsPill && (
                    <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-vyoma-blue/15 bg-white px-3 py-0.5 font-sans text-[11px] font-bold uppercase tracking-eyebrow text-teal shadow-xs">
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-gold" />
                      <span>{text.testimonialsPill}</span>
                    </div>
                  )}
                  {text.testimonialsHeading && (
                    <h2 className="font-display text-3xl font-semibold tracking-tight text-vyoma-blue-deep sm:text-h2">
                      {text.testimonialsHeading}
                    </h2>
                  )}
                  {text.testimonialsIntro && (
                    <p className="mt-1.5 max-w-[560px] font-sans text-sm leading-relaxed text-charcoal/75 sm:text-[15px]">
                      {text.testimonialsIntro}
                    </p>
                  )}
                </div>
                {testimonialsLink && (
                  <Button
                    href={testimonialsLink.href}
                    variant="outline"
                    size="md"
                    className="bg-white shadow-xs hover:bg-sky-tint"
                  >
                    {testimonialsLink.label} →
                  </Button>
                )}
              </div>
            )}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((t) => (
                <article
                  key={t.name}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white p-6 shadow-card transition-all duration-[var(--duration-normal)] ease-[var(--ease-standard)] hover:-translate-y-1 hover:border-vyoma-blue/35 hover:shadow-hover motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-7"
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-vyoma-blue via-teal to-amber-gold opacity-80 transition-opacity group-hover:opacity-100"
                  />
                  <div>
                    <div className="mb-4 flex items-center justify-between gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-tint text-amber-gold ring-1 ring-vyoma-blue/10">
                        <svg width="16" height="14" viewBox="0 0 24 20" fill="currentColor" aria-hidden="true">
                          <path d="M9.5 0C4.3 2.1 1 6.7 1 12.2 1 16.5 3.8 19.5 7.4 19.5c2.7 0 4.6-1.9 4.6-4.5 0-2.5-1.8-4.3-4.1-4.3-.7 0-1.4.2-2 .5.5-2.9 2.3-5.6 5.2-7.3L9.5 0Zm12.4 0C16.7 2.1 13.4 6.7 13.4 12.2c0 4.3 2.8 7.3 6.4 7.3 2.7 0 4.6-1.9 4.6-4.5 0-2.5-1.8-4.3-4.1-4.3-.7 0-1.4.2-2 .5.5-2.9 2.3-5.6 5.2-7.3L21.9 0Z" />
                        </svg>
                      </div>
                      {text.testimonialsBadge && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-tint/80 px-2.5 py-0.5 font-sans text-[10px] font-bold uppercase tracking-eyebrow text-teal">
                          <span aria-hidden="true" className="h-1 w-1 rounded-full bg-teal" />
                          <span>{text.testimonialsBadge}</span>
                        </span>
                      )}
                    </div>
                    <blockquote className="whitespace-pre-line font-sans text-[15px] leading-[1.72] text-charcoal/90">
                      &ldquo;{t.quote}&rdquo;
                    </blockquote>
                  </div>
                  <div>
                    <div className="mt-6 flex items-center gap-3.5 border-t border-[var(--border-subtle)] pt-4">
                      {t.image?.url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={t.image.url}
                          alt={t.image.alt || t.name}
                          className="h-11 w-11 shrink-0 rounded-full object-cover ring-2 ring-vyoma-blue/15 shadow-xs"
                        />
                      ) : (
                        <div
                          aria-hidden="true"
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-mist to-white font-display text-sm font-semibold text-vyoma-blue-deep ring-2 ring-vyoma-blue/15 shadow-xs"
                        >
                          {getInitials(t.name)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="font-display text-[15px] font-semibold leading-snug text-vyoma-blue-deep">{t.name}</div>
                        <div className="mt-0.5 font-sans text-xs leading-snug text-charcoal/70">{t.role}</div>
                      </div>
                    </div>
                    {/* QA Bug 2: shown only for a child testimonial with verified
                        parental consent (lib/childConsent.mjs). */}
                    <ChildConsentNotice item={t} className="mt-3" />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="bg-vyoma-blue-deep px-6 py-10 text-white sm:px-8">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-6 sm:grid-cols-[1fr_auto]">
          <div>
            <Badge tone="inverse">{CSR.badge}</Badge>
            <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight text-white sm:text-[28px]">{CSR.heading}</h3>
          </div>
          <ContactCta subject={CSR.ctaSubject}>{CSR.ctaLabel}</ContactCta>
        </div>
      </section>

      {/* Co-Sponsors (heading text: HOME_TEXT.sponsorsHeading) */}
      <section className="bg-white px-6 py-10 sm:px-8">
        <div className="mx-auto flex max-w-[1240px] flex-col items-center gap-5">
          {text.sponsorsHeading && (
            <div className="font-sans text-xs font-bold uppercase tracking-eyebrow text-charcoal/75">{text.sponsorsHeading}</div>
          )}
          {sponsors.length > 0 && (
            <div className="sponsor-marquee w-full overflow-hidden py-1 [mask-image:linear-gradient(to_right,transparent,black_2%,black_98%,transparent)] motion-reduce:[mask-image:none]">
              <div className="sponsor-marquee-track flex items-center gap-5 px-4 sm:px-6 motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:px-0">
                {sponsors.map((s) => (
                  <SponsorLogo key={`${s.name}-${s.logo?.url || ''}`} s={s} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function SponsorLogo({ s, tabbable = true }) {
  const frame = resolveSponsorDisplayFrame(s);
  const inner = (
    <div
      className="flex h-full w-full items-center justify-center overflow-hidden rounded-lg px-2.5 py-1.5"
      style={{ maxWidth: frame.maxWidth, maxHeight: frame.maxHeight, background: frame.bg }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={s.logo?.url} alt={s.logo?.alt || s.name} className="h-auto max-h-full w-auto max-w-full object-contain" />
    </div>
  );

  const box = (
    <div
      title={s.name}
      className="flex h-[104px] w-[232px] shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-white p-3.5 shadow-sm transition-all duration-[var(--duration-fast)] ease-[var(--ease-standard)] hover:-translate-y-0.5 hover:border-vyoma-blue/35 hover:shadow-card motion-reduce:hover:translate-y-0"
    >
      {inner}
    </div>
  );

  return s.website ? (
    <a
      href={s.website}
      target="_blank"
      rel="noopener noreferrer"
      tabIndex={tabbable ? undefined : -1}
      className="shrink-0 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vyoma-blue"
    >
      {box}
    </a>
  ) : (
    box
  );
}

function ActivityCard({ a }) {
  const meta = ACTIVITY_ICONS[a.title] || {};
  // Category: never saved -> today's title-based text; saved empty -> hidden.
  // Description: exactly as on main (empty -> the built-in summary).
  const category = resolveActivityCategory(a);
  const description = resolveActivityDescription(a);

  const inner = (
    <div className="group flex h-full min-h-[210px] flex-col justify-between gap-4 rounded-xl border border-[var(--border-subtle)] border-t-[3px] border-t-vyoma-blue bg-white p-6 shadow-card transition-all duration-[var(--duration-normal)] hover:-translate-y-0.5 hover:border-vyoma-blue/40 hover:shadow-hover motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <div>
        <div className="mb-4 flex items-center justify-between gap-2">
          {a.icon?.url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={a.icon.url} alt="" aria-hidden className="h-9 w-9 rounded-lg object-contain" />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-tint text-vyoma-blue-deep">
              {meta.icon || (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 16v-4M12 8h.01" />
                </svg>
              )}
            </div>
          )}
          {category && (
            <span className="font-sans text-[11px] font-bold uppercase tracking-eyebrow text-teal">
              {category}
            </span>
          )}
        </div>
        <h3 className="m-0 font-display text-xl font-semibold tracking-tight text-vyoma-blue-deep">{a.title}</h3>
        {description && <p className="mt-2 font-sans text-sm leading-relaxed text-charcoal/80">{description}</p>}
      </div>
      <span className="inline-flex items-center gap-1.5 border-t border-[var(--border-subtle)] pt-3.5 font-sans text-sm font-semibold text-vyoma-blue">
        <span>{a.link.label}</span>
        <span
          aria-hidden="true"
          className="transition-transform duration-[var(--duration-fast)] group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
        >
          {a.link.external ? '↗' : '→'}
        </span>
      </span>
    </div>
  );
  const linkClass =
    'block h-full rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vyoma-blue';
  return a.link.external ? (
    <a href={a.link.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
      {inner}
    </a>
  ) : (
    <Link href={a.link.href} prefetch={false} className={linkClass}>
      {inner}
    </Link>
  );
}
