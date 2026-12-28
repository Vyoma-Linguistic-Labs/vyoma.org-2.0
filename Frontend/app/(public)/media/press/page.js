import { getPressCoverage } from '@/services/mediaService';
import { PageHero } from '@/components/sections/PageHero';
import { MediaCta } from '@/components/sections/media/MediaCta';
import { PressCard } from '@/components/sections/media/PressCard';
import { RadioAudioSection } from '@/components/sections/media/RadioAudioSection';
import { pageMetadata } from '@/lib/seo';

// Task 7R.1: deferred to request time so a build-time-unreachable backend
// (DNS failure, transient outage) cannot fail `next build` — see
// Frontend/lib/apiConfig.js and services/apiClient.js's networkError
// handling for the request-time behavior this preserves.
export const dynamic = 'force-dynamic';

export const metadata = pageMetadata({
  path: '/media/press',
  title: 'Press',
  description: "Vyoma's work in the words of others, across newspapers, radio, and magazines.",
});

export default async function PressPage() {
  const { publications, clippingSections, radio } = await getPressCoverage();

  return (
    <div className="font-sans">
      <PageHero
        eyebrow="Media"
        eyebrowSize="text-[16px]"
        title="Press"
        body="Vyoma's work in the words of others, across newspapers, radio, and magazines."
      />

      <section className="border-b border-[var(--border-subtle)] bg-sky-tint px-4 py-5 sm:px-8 sm:py-6">
        <div className="mx-auto flex max-w-[960px] flex-col items-center gap-3">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-vyoma-blue/15 bg-white px-3 py-0.5 font-sans text-[11px] font-bold uppercase tracking-eyebrow text-teal shadow-xs">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-gold" />
            <span>As Featured In</span>
          </div>
          {publications?.length > 0 && (
            <div className="sponsor-marquee w-full overflow-hidden py-1 [mask-image:linear-gradient(to_right,transparent,black_3%,black_97%,transparent)] motion-reduce:[mask-image:none]">
              <div className="sponsor-marquee-track flex items-center gap-3.5 px-4 sm:px-6 motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:px-0">
                {publications.map((pub, idx) => {
                  const name = typeof pub === 'string' ? pub : pub?.name || pub?.title || '';
                  const logoUrl = typeof pub === 'object' ? pub?.logo?.url || pub?.image?.url : null;
                  if (!name) return null;
                  return (
                    <div
                      key={`${name}-${idx}`}
                      className="inline-flex h-11 shrink-0 items-center gap-2.5 rounded-full border border-vyoma-blue/15 bg-white px-4 shadow-xs transition-all duration-[var(--duration-fast)] ease-[var(--ease-standard)] hover:-translate-y-0.5 hover:border-vyoma-blue/35 hover:shadow-card motion-reduce:hover:translate-y-0"
                    >
                      {logoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={logoUrl} alt={name} className="h-5 w-auto max-w-[80px] object-contain" />
                      ) : (
                        <span
                          aria-hidden="true"
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-mist text-vyoma-blue"
                        >
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" />
                            <path d="M18 14h-8" />
                            <path d="M15 18h-5" />
                            <path d="M10 6h8v4h-8V6Z" />
                          </svg>
                        </span>
                      )}
                      <span className="whitespace-nowrap font-display text-sm font-semibold text-vyoma-blue-deep">
                        {name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {clippingSections.map((section, i) => (
        <section key={section.heading} className={i % 2 === 0 ? 'bg-white px-4 py-12 sm:px-8' : 'bg-sky-mist px-4 py-12 sm:px-8'}>
          <div className="mx-auto max-w-[1100px]">
            <h2 className="mb-6 font-sans text-h2 font-bold text-vyoma-blue">{section.heading}</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {section.items.map((item, i) => (
                // key avoids item.image.url directly -- a real, currently
                // seeded item can have image: null (see
                // Backend/scripts/seedData/media.js's PRESS_CLIPPING_SECTIONS),
                // which would throw here otherwise.
                <PressCard key={`${item.title}-${i}`} item={item} />
              ))}
            </div>
          </div>
        </section>
      ))}

      <section className="bg-white px-8 py-12">
        <div className="mx-auto max-w-[1100px]">
          <h2 className="mb-6 font-sans text-h2 font-bold text-vyoma-blue">Radio & Audio</h2>
          <RadioAudioSection items={radio} />
        </div>
      </section>

      <MediaCta />
    </div>
  );
}
