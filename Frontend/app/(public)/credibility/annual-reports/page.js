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
  path: '/credibility/annual-reports',
  title: 'Annual Reports',
  description: 'A year-by-year account of our activities, reach, and finances (2021-22 to 2024-25).',
});

export default async function AnnualReportsPage() {
  const { ANNUAL_REPORTS_ITEMS, CTA_STRIPS } = await getCredibilityContent();

  return (
    <div className="font-sans">
      <PageHero
        eyebrow="Annual Reports"
        eyebrowSize="text-[16px]"
        title="Annual Reports"
        body="Our year-by-year record of activities, reach, and finances, published in full for donors, partners, and grant reviewers."
      />

      <DocBlocks items={ANNUAL_REPORTS_ITEMS} />

      <CmsCtaStrip strips={CTA_STRIPS} type="pages/credibility" stripId="partner" />
    </div>
  );
}
