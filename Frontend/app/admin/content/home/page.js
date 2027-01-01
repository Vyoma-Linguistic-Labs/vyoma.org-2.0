'use client';

import { RequireAdminAuth } from '@/components/admin/RequireAdminAuth';
import { ContentEditorShell } from '@/components/admin/cms/ContentEditorShell';
import { HeroSlidesForm } from '@/components/admin/cms/home/HeroSlidesForm';
import { StatsForm } from '@/components/admin/cms/home/StatsForm';
import { TopicsForm } from '@/components/admin/cms/home/TopicsForm';
import { ComplianceStripForm } from '@/components/admin/cms/home/ComplianceStripForm';
import { ActivitiesForm } from '@/components/admin/cms/home/ActivitiesForm';
import { TestimonialsForm } from '@/components/admin/cms/home/TestimonialsForm';
import { validateHomeTestimonialsContent } from '@/lib/testimonialCms.mjs';
import { validateHeroSlideMedia } from '@/lib/heroSlideMedia.mjs';
import { CsrForm } from '@/components/admin/cms/home/CsrForm';
import { SponsorsForm } from '@/components/admin/cms/home/SponsorsForm';
import { SeoForm } from '@/components/admin/cms/home/SeoForm';
import { HomeTextForm } from '@/components/admin/cms/home/HomeTextForm';
import { EcosystemCardsForm } from '@/components/admin/cms/home/EcosystemCardsForm';
import { validateHomePageText } from '@/lib/homePageText.mjs';

const TYPE = 'pages/home';

// Minimal, targeted validation — every link/CTA field must have a
// destination shaped correctly for its internal/external flag. Empty
// links (no label and no href) are fine — that means "no link," not an
// error. Returns the first problem found, or null.
function findLinkError(link, where) {
  if (!link) return null;
  const hasContent = link.label?.trim() || link.href?.trim();
  if (!hasContent) return null;
  if (!link.href?.trim()) return `${where}: a link needs a destination.`;
  if (link.external && !/^https?:\/\//i.test(link.href)) {
    return `${where}: an external link must start with http:// or https://.`;
  }
  if (!link.external && !link.href.startsWith('/')) {
    return `${where}: an internal link must start with "/".`;
  }
  return null;
}

// QA Bug 19 Stage 5D — `baselineData` is the already-published `doc.data`
// this edit is replacing (or null for a brand-new type), forwarded by the
// shared useContentEditor hook's saveDraft/publish (see its header comment
// for each operation's baseline) -- same baseline-diffing reasoning as
// validateTestimonialsContent().
function validateHomeContent(data, baselineData) {
  for (const [i, slide] of (data.HERO_SLIDES || []).entries()) {
    const err = findLinkError(slide.cta, `Hero Carousel "${slide.heading || 'Untitled'}"`);
    if (err) return err;
    const mediaErr = validateHeroSlideMedia(slide, i);
    if (mediaErr) return mediaErr;
  }
  for (const a of data.HOME_ACTIVITIES || []) {
    const err = findLinkError(a.link, `Vyoma's Activities "${a.title || 'Untitled'}"`);
    if (err) return err;
  }
  for (const s of data?.SPONSORS || []) {
    const rawSite = typeof s.website === 'string' ? s.website.trim() : '';
    if (rawSite && !/^https?:\/\//i.test(rawSite)) {
      return `Co-Sponsor "${s.name || 'Untitled'}": website URL must start with http:// or https://.`;
    }
  }
  const testimonialsError = validateHomeTestimonialsContent(data, baselineData);
  if (testimonialsError) return testimonialsError;
  // Phase 1 page text: HOME_TEXT, ECOSYSTEM_CARDS, topic links.
  const pageTextError = validateHomePageText(data);
  if (pageTextError) return pageTextError;
  return null;
}

// Preserves the exact approved public Home order (see components/sections/
// PageHero etc. and app/(public)/page.js) as the tab order — this is a
// navigation aid within one editor, not a reordering of the public page.
const SECTIONS = [
  { key: 'HERO_SLIDES', label: 'Hero Carousel', Form: HeroSlidesForm, description: 'The rotating banner at the top of the homepage.', publicPath: '/' },
  { key: 'STATS', label: 'Statistics', Form: StatsForm, description: 'Our Impact heading and link, monthly impact numbers and "Updated on" label.', publicPath: '/' },
  { key: 'TOPICS', label: 'Topics', Form: TopicsForm, description: 'The row of topic pills below the statistics.', publicPath: '/' },
  { key: 'COMPLIANCE_STRIP', label: 'Compliance strip', Form: ComplianceStripForm, description: 'The blue compliance strip between Topics and Activities.', publicPath: '/' },
  { key: 'ECOSYSTEM_CARDS', label: 'Digital Ecosystem', Form: EcosystemCardsForm, description: 'Digital Ecosystem heading, button and platform cards (Super Admin only).', publicPath: '/' },
  { key: 'HOME_ACTIVITIES', label: "Vyoma's Activities", Form: ActivitiesForm, description: 'The four-card "What/Why/How/Where SSS" grid.', publicPath: '/' },
  { key: 'HOME_TESTIMONIALS', label: 'Testimonials', Form: TestimonialsForm, description: '"What People Are Saying" section.', publicPath: '/' },
  { key: 'CSR', label: 'CSR', Form: CsrForm, description: 'The CSR partnership banner.', publicPath: '/' },
  { key: 'SPONSORS', label: 'Co-Sponsors', Form: SponsorsForm, description: 'Upload, edit, reorder, stage as Draft, or delete partner logos (auto-sized for the homepage strip).', publicPath: '/' },
  { key: 'HOME_TEXT', label: 'Page text', Form: HomeTextForm, description: 'Headings, small labels and button text of the Home sections (Super Admin only). Empty optional fields are hidden on the website.', publicPath: '/' },
  { key: 'SEO', label: 'SEO', Form: SeoForm, description: 'Page title, meta description, canonical URL, and social image.', publicPath: '/' },
];

// Uses the shared ContentEditorShell / useContentEditor, like every other
// CMS page. This page previously had its own copy of the editor state whose
// Publish only promoted the draft already stored on the server: edits not
// yet saved with "Save draft" were silently discarded (or another
// administrator's saved draft was published instead), saves carried no
// revision token (concurrent edits overwrote each other) and the frontend
// cache was never refreshed. The shared hook saves exactly what is on
// screen before publishing, sends the revision token on every write and
// refreshes the frontend cache after publish, unpublish and restore.
function HomeCmsContent() {
  return <ContentEditorShell pageLabel="Home" type={TYPE} sections={SECTIONS} validate={validateHomeContent} />;
}

export default function HomeCmsPage() {
  return (
    <RequireAdminAuth>
      <HomeCmsContent />
    </RequireAdminAuth>
  );
}
