'use client';

import { RequireAdminAuth } from '@/components/admin/RequireAdminAuth';
import { ContentEditorShell } from '@/components/admin/cms/ContentEditorShell';
import { SeoForm } from '@/components/admin/cms/SeoForm';
import { CtaStripsForm } from '@/components/admin/cms/fields/CtaStripsForm';
import { validateCtaStrips } from '@/lib/ctaStrips.mjs';
import { FaqGroupsForm } from '@/components/admin/cms/faq/FaqGroupsForm';

const TYPE = 'pages/faq';

const SECTIONS = [
  { key: 'FAQ_GROUPS', label: 'FAQ groups', description: 'All FAQ groups and questions, in order.', publicPath: '/faq', Form: FaqGroupsForm },
  {
    key: 'CTA_STRIPS',
    label: 'Call-to-action strips',
    description: 'The blue call-to-action band at the end of the FAQ page.',
    publicPath: '/faq',
    Form: (props) => <CtaStripsForm {...props} type={TYPE} />,
  },
  { key: 'SEO', label: 'SEO', description: 'Title, meta description, canonical, social image.', publicPath: '/faq', Form: SeoForm },
];

// Composes every section's own validation (only the CTA strips have any today).
function validateFaqPage(data) {
  return validateCtaStrips(data?.CTA_STRIPS, TYPE);
}

function FaqCmsContent() {
  return <ContentEditorShell pageLabel="FAQ" type={TYPE} sections={SECTIONS} validate={validateFaqPage} />;
}

export default function FaqCmsPage() {
  return (
    <RequireAdminAuth>
      <FaqCmsContent />
    </RequireAdminAuth>
  );
}
