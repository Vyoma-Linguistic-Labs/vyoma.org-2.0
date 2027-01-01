import { getCredibilityContent } from '@/services/pageService';
import { PageHero } from '@/components/sections/PageHero';
import { CmsCtaStrip } from '@/components/sections/CmsCtaStrip';
import { AwardBlocks } from '@/components/sections/credibility/AwardBlocks';
import { pageMetadata } from '@/lib/seo';

// Task 7R.1: deferred to request time so a build-time-unreachable backend
// (DNS failure, transient outage) cannot fail `next build` — see
// Frontend/lib/apiConfig.js and services/apiClient.js's networkError
// handling for the request-time behavior this preserves.
export const dynamic = 'force-dynamic';

export const metadata = pageMetadata({
  path: '/credibility/awards-recognition',
  title: 'Awards & Recognition',
  description: 'Honours earned across 10+ years of Saṃskṛta-Saṃskṛti-Saṃskāra seva.',
});

export default async function AwardsRecognitionPage() {
  const { AWARDS_ITEMS, CTA_STRIPS } = await getCredibilityContent();

  return (
    <div className="font-sans">
      <PageHero
        eyebrow="Awards & Recognition"
        eyebrowSize="text-[16px]"
        title="Awards & Recognition"
        body="More than ten years of Saṃskṛta-Saṃskṛti-Saṃskāra seva, recognised by universities, institutions, and peers."
      />

      <AwardBlocks items={AWARDS_ITEMS} />

      <CmsCtaStrip strips={CTA_STRIPS} type="pages/credibility" stripId="partner" />
    </div>
  );
}
