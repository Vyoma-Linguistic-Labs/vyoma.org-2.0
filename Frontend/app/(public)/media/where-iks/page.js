import { getWhereIks } from '@/services/mediaService';
import { PageHero } from '@/components/sections/PageHero';
import { WhereIksExplorer } from '@/components/sections/media/WhereIksExplorer';
import { IksPageBlocks } from '@/components/sections/media/IksPageBlocks';
import { DEFAULT_WHERE_IKS_META, splitBlocksByPlacement } from '@/lib/iksPageBlocks.mjs';
import { pageMetadata } from '@/lib/seo';

// Task 7R.1: deferred to request time so a build-time-unreachable backend
// (DNS failure, transient outage) cannot fail `next build` — see
// Frontend/lib/apiConfig.js and services/apiClient.js's networkError
// handling for the request-time behavior this preserves.
export const dynamic = 'force-dynamic';

export const metadata = pageMetadata({
  path: '/media/where-iks',
  title: 'Where IKS',
  description: 'O-MANTRI — a curated directory of Indian Knowledge Systems resources, organised into Universal, Domain Specific, and Auxiliary Tools series.',
});

export default async function WhereIksPage() {
  const { series, categories, rows, meta, blocks } = await getWhereIks();
  const hero = meta || DEFAULT_WHERE_IKS_META;
  const { above, below } = splitBlocksByPlacement(blocks);

  return (
    <div className="font-sans">
      <PageHero
        eyebrow={hero.eyebrow || 'Media'}
        eyebrowSize="text-[16px]"
        title={hero.title || DEFAULT_WHERE_IKS_META.title}
        body={hero.body?.length ? hero.body : DEFAULT_WHERE_IKS_META.body}
      >
        {hero.heroImage?.url && (
          <div className="mx-auto mt-4 max-w-[680px] overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-white shadow-card">
            <img
              src={hero.heroImage.url}
              alt={hero.heroImage.alt || hero.title || 'Where IKS banner'}
              className="max-h-[260px] w-full object-cover"
            />
          </div>
        )}
      </PageHero>

      <section className="bg-white px-4 py-8 sm:px-8 sm:py-12">
        <div className="mx-auto flex max-w-[1100px] flex-col gap-10">
          {above.length > 0 && <IksPageBlocks blocks={above} />}
          <WhereIksExplorer series={series} categories={categories} rows={rows} />
          {below.length > 0 && <IksPageBlocks blocks={below} />}
        </div>
      </section>
    </div>
  );
}
