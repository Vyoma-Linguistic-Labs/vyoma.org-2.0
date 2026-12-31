import Link from 'next/link';
import { PageHero } from '@/components/sections/PageHero';
import { CtaStrip } from '@/components/sections/CtaStrip';
import { ContactCta } from '@/components/sections/CtaButtons';
import { DanamojoWidget } from '@/components/sections/donate/DanamojoWidget';
import { DANAMOJO_LAYOUT, DANAMOJO_SCHEMES, danamojoHref } from '@/components/sections/donate/danamojoProducts.mjs';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  path: '/join-us/corpus-fund',
  title: 'Corpus Fund',
  description: "Vyoma's vision is to enable personal transformation in every individual through SSS consciousness (SSS = Samskrita-Samskriti-Samskara).",
});

const CORPUS_PILLARS = [
  {
    num: '01',
    title: 'Capital Preserved Permanently',
    body: 'Endowment principal stays intact while annual interest funds Vyoma’s ongoing programs sustainably.',
  },
  {
    num: '02',
    title: 'Powers Free Sanskrit Access',
    body: 'Supports faculty, course hosting, open Sanskrit archives, and rural value-education outreach.',
  },
  {
    num: '03',
    title: 'Audited 80G & FCRA Governance',
    body: 'Registered non-profit with transparent annual reporting and verified statutory compliance.',
  },
];

export default function CorpusFundPage() {
  const corpusScheme = DANAMOJO_SCHEMES.corpus;

  return (
    <div className="font-sans">
      <PageHero
        eyebrow="Join Us"
        eyebrowSize="text-[14px]"
        title="Corpus Fund"
        body="Vyoma's vision is to enable personal transformation in every individual through SSS consciousness (SSS = Samskrita-Samskriti-Samskara)."
        maxWidth="max-w-[680px]"
      />

      <section className="bg-sky-tint/45 px-4 py-8 sm:px-8 sm:py-10">
        <div className="mx-auto max-w-[1060px] space-y-8">
          <div className="rounded-2xl border border-vyoma-blue/12 bg-white p-6 shadow-card sm:p-8">
            <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-vyoma-blue/15 bg-sky-tint px-3 py-0.5 font-sans text-[11px] font-bold uppercase tracking-eyebrow text-teal">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-gold" />
              <span>Endowment Seva</span>
            </div>

            <h2 className="font-display text-2xl font-semibold leading-snug tracking-tight text-vyoma-blue-deep sm:text-[28px]">
              Sustaining free Sanskrit for generations
            </h2>

            <div
              aria-hidden="true"
              className="mt-3 h-0.5 w-12 rounded-full bg-gradient-to-r from-vyoma-blue via-teal to-amber-gold"
            />

            <p className="mt-3.5 font-sans text-[15px] leading-relaxed text-charcoal/85 sm:text-base">
              For this Seva to continue, a corpus fund is needed, through the interest of which, regular activities of Vyoma can be conducted.
            </p>

            <div className="mt-5 grid gap-3 md:grid-cols-3">
              {CORPUS_PILLARS.map((item) => (
                <div
                  key={item.num}
                  className="flex items-start gap-3.5 rounded-xl border border-[var(--border-subtle)] bg-sky-tint/50 px-4 py-3"
                >
                  <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white font-sans text-xs font-bold text-vyoma-blue ring-1 ring-vyoma-blue/15 shadow-xs">
                    {item.num}
                  </span>
                  <div className="min-w-0">
                    <div className="font-display text-[15px] font-semibold text-vyoma-blue-deep">{item.title}</div>
                    <p className="mt-0.5 m-0 font-sans text-xs leading-relaxed text-charcoal/75 sm:text-[13px]">
                      {item.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
              <span className="font-sans text-xs text-charcoal/70">
                Looking for active donation schemes or direct bank transfer today?
              </span>
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={danamojoHref('corpus')}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-vyoma-blue px-4 py-1.5 font-sans text-xs font-semibold text-white shadow-xs transition-colors hover:bg-vyoma-blue-deep"
                >
                  <span>Direct DanaMojo page</span>
                  <span aria-hidden="true">→</span>
                </a>
                <Link
                  href="/donate"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-sky-mist px-3.5 py-1.5 font-sans text-xs font-semibold text-vyoma-blue transition-colors hover:bg-vyoma-blue hover:text-white"
                >
                  <span>Explore active schemes</span>
                  <span aria-hidden="true">→</span>
                </Link>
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

      <CtaStrip badge="Corpus Fund" heading="Questions about endowment giving?">
        <ContactCta subject="Corpus fund">Get in touch</ContactCta>
      </CtaStrip>
    </div>
  );
}
