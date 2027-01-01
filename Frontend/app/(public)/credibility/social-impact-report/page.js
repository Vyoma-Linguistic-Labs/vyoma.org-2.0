import { getCredibilityContent } from '@/services/pageService';
import { PageHero } from '@/components/sections/PageHero';
import { CmsCtaStrip } from '@/components/sections/CmsCtaStrip';
import { DocBlocks } from '@/components/sections/credibility/DocBlocks';
import { pageMetadata } from '@/lib/seo';

// Task 7R.1: deferred to request time so a build-time-unreachable backend
// (DNS failure, transient outage) cannot fail `next build` — see
// Frontend/lib/apiConfig.js and services/apiClient.js's networkError
// handling for the request-time behavior this preserves.
export const dynamic = 'force-dynamic';

export const metadata = pageMetadata({
  path: '/credibility/social-impact-report',
  title: 'Social Impact Report',
  description: 'A focused look at outcomes and the communities our work reaches.',
});

export default async function SocialImpactReportPage() {
  const { SOCIAL_IMPACT_ITEMS, CTA_STRIPS } = await getCredibilityContent();

  return (
    <div className="font-sans">
      <PageHero
        eyebrow="Social Impact Report"
        eyebrowSize="text-[16px]"
        title="Social Impact Report"
        body="A closer look at outcomes, who our work reaches, and the difference it makes on the ground."
      />

      <DocBlocks items={SOCIAL_IMPACT_ITEMS} />

      <CmsCtaStrip strips={CTA_STRIPS} type="pages/credibility" stripId="partner" />
    </div>
  );
}
