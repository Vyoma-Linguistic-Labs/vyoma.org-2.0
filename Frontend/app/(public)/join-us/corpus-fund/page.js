import Link from 'next/link';
import { getJoinUsContent } from '@/services/pageService';
import { PageHero } from '@/components/sections/PageHero';
import { CmsCtaStrip } from '@/components/sections/CmsCtaStrip';
import { DanamojoWidget } from '@/components/sections/donate/DanamojoWidget';
import { DANAMOJO_LAYOUT, DANAMOJO_SCHEMES, danamojoHref } from '@/components/sections/donate/danamojoProducts.mjs';
import { pageMetadata } from '@/lib/seo';
import { resolveCorpusFundText, resolveCorpusPillars, resolveCorpusSchemesLink } from '@/lib/joinUsPageText.mjs';

// Reads CMS content (CORPUS_FUND_TEXT, CORPUS_FUND_PILLARS, CTA_STRIPS), so,
// like the other Join Us pages, it is rendered at request time (Task 7R.1).
export const dynamic = 'force-dynamic';

export const metadata = pageMetadata({
  path: '/join-us/corpus-fund',
  title: 'Corpus Fund',
  description: "Vyoma's vision is to enable personal transformation in every individual through SSS consciousness (SSS = Samskrita-Samskriti-Samskara).",
});

// Text and pillars: lib/joinUsPageText.mjs (defaults = the current text).
// The DanaMojo donation block (direct DanaMojo link, "Contribute to the
// Corpus Fund" heading, 80G / receipt note and the widget) is not
// CMS-managed here.

export default async function CorpusFundPage() {
  const { CORPUS_FUND_TEXT, CORPUS_FUND_PILLARS, CTA_STRIPS } = await getJoinUsContent();
  const text = resolveCorpusFundText(CORPUS_FUND_TEXT);
  const pillars = resolveCorpusPillars(CORPUS_FUND_PILLARS);
  const schemesLink = resolveCorpusSchemesLink(text);
  const showIntroBlock = Boolean(text.eyebrow || text.heading);
  const corpusScheme = DANAMOJO_SCHEMES.corpus;

  return (
    <div className="font-sans">
      <PageHero
        eyebrow="Join Us"
        eyebrowSize="text-[14px]"
        title={text.pageTitle}
        body="Vyoma's vision is to enable personal transformation in every individual through SSS consciousness (SSS = Samskrita-Samskriti-Samskara)."
        maxWidth="max-w-[680px]"
      />

      <section className="bg-sky-tint/45 px-4 py-8 sm:px-8 sm:py-10">
        <div className="mx-auto max-w-[1060px] space-y-8">
          <div className="rounded-2xl border border-vyoma-blue/12 bg-white p-6 shadow-card sm:p-8">
            {text.eyebrow && (
              <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-vyoma-blue/15 bg-sky-tint px-3 py-0.5 font-sans text-[11px] font-bold uppercase tracking-eyebrow text-teal">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-gold" />
                <span>{text.eyebrow}</span>
              </div>
            )}

            {text.heading && (
              <h2 className="font-display text-2xl font-semibold leading-snug tracking-tight text-vyoma-blue-deep sm:text-[28px]">
                {text.heading}
              </h2>
            )}

            {showIntroBlock && (
              <div
                aria-hidden="true"
                className="mt-3 h-0.5 w-12 rounded-full bg-gradient-to-r from-vyoma-blue via-teal to-amber-gold"
              />
            )}

            {text.body && (
              <p className={`${showIntroBlock ? 'mt-3.5' : ''} font-sans text-[15px] leading-relaxed text-charcoal/85 sm:text-base`}>
                {text.body}
              </p>
            )}

            {pillars.length > 0 && (
            <div className={`${showIntroBlock || text.body ? 'mt-5' : ''} grid gap-3 md:grid-cols-3`}>
              {pillars.map((item, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3.5 rounded-xl border border-[var(--border-subtle)] bg-sky-tint/50 px-4 py-3"
                >
                  <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white font-sans text-xs font-bold text-vyoma-blue ring-1 ring-vyoma-blue/15 shadow-xs">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    {item.title && <div className="font-display text-[15px] font-semibold text-vyoma-blue-deep">{item.title}</div>}
                    {item.body && (
                      <p className="mt-0.5 m-0 font-sans text-xs leading-relaxed text-charcoal/75 sm:text-[13px]">
                        {item.body}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
              {text.schemesText && (
                <span className="font-sans text-xs text-charcoal/70">
                  {text.schemesText}
                </span>
              )}
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={danamojoHref('corpus')}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-vyoma-blue px-4 py-1.5 font-sans text-xs font-semibold text-white shadow-xs transition-colors hover:bg-vyoma-blue-deep"
                >
                  <span>Direct DanaMojo page</span>
                  <span aria-hidden="true">→</span>
                </a>
                {schemesLink && (
                  <Link
                    href={schemesLink.href}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-sky-mist px-3.5 py-1.5 font-sans text-xs font-semibold text-vyoma-blue transition-colors hover:bg-vyoma-blue hover:text-white"
                  >
                    <span>{schemesLink.label}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                )}
              </div>
            </div>
          </div>

          <div id="donate-corpus" className="space-y-4">
            <div className="text-center">
              <h2 className="font-display text-2xl font-semibold text-vyoma-blue-deep sm:text-[26px]">
                Contribute to the Corpus Fund
              </h2>
              <p className="mx-auto mt-1 max-w-[600px] font-sans text-sm text-charcoal/75">
                Give once or monthly via DanaMojo. Tax exemption (80G) and instant receipt are provided after completion.
              </p>
            </div>
            <DanamojoWidget
              productIds={corpusScheme.products.join(',')}
              qrCode={corpusScheme.qrCode}
              layout={DANAMOJO_LAYOUT}
            />
          </div>
        </div>
      </section>

      <CmsCtaStrip strips={CTA_STRIPS} type="pages/join-us" stripId="corpusFund" />
    </div>
  );
}
