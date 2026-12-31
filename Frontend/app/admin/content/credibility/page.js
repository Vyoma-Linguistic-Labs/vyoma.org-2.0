'use client';

import { RequireAdminAuth } from '@/components/admin/RequireAdminAuth';
import { ContentEditorShell } from '@/components/admin/cms/ContentEditorShell';
import { SeoForm } from '@/components/admin/cms/SeoForm';
import { CtaStripsForm } from '@/components/admin/cms/fields/CtaStripsForm';
import { validateCtaStrips } from '@/lib/ctaStrips.mjs';
import { SimpleRepeatableForm } from '@/components/admin/ui/SimpleRepeatableForm';

const TYPE = 'pages/credibility';

function CategoryGridForm({ value, onChange }) {
  return (
    <SimpleRepeatableForm
      value={value}
      onChange={onChange}
      labelKey="title"
      newItemTemplate={{ title: '', body: '', cta: '', href: '', active: true }}
      fields={[
        { key: 'title', type: 'text', label: 'Category title' },
        { key: 'body', type: 'textarea', label: 'Description' },
        { key: 'cta', type: 'text', label: 'Button label' },
        { key: 'href', type: 'text', label: 'Sub-page path (e.g. /credibility/collaterals)' },
      ]}
    />
  );
}

function DocListForm({ value, onChange }) {
  return (
    <SimpleRepeatableForm
      // Defaults to [] since this form is reused for AUDIT_REPORTS_ITEMS, a
      // brand-new key that won't exist on the live Content document until
      // its migration script commits — without this, opening that tab
      // first would crash on `items.map` over undefined. Harmless for
      // every other already-existing key this form also renders.
      value={value || []}
      onChange={onChange}
      labelKey="title"
      newItemTemplate={{ title: '', body: '', document: null, active: true }}
      fields={[
        { key: 'title', type: 'text', label: 'Title' },
        { key: 'body', type: 'textarea', label: 'Description' },
        { key: 'document', type: 'document', label: 'Document (PDF, Word, or Excel)' },
      ]}
    />
  );
}

function AwardsForm({ value, onChange }) {
  return (
    <SimpleRepeatableForm
      value={value}
      onChange={onChange}
      labelKey="title"
      newItemTemplate={{ title: '', body: '', image: null, image2: null, active: true }}
      fields={[
        { key: 'title', type: 'text', label: 'Award title' },
        { key: 'body', type: 'textarea', label: 'Description' },
        { key: 'image', type: 'image', label: 'Photo' },
        // Optional: some awards have a second original WordPress photo (the
        // original page showed both as a rotating pair). Leave empty for an
        // award that only ever had one photo -- the public page then shows
        // exactly the same single-image card as before, no slider chrome.
        { key: 'image2', type: 'image', label: 'Second photo (optional)' },
      ]}
    />
  );
}

const SECTIONS = [
  { key: 'CREDIBILITY_SECTIONS', label: 'Category grid', description: 'The main Credibility landing page grid.', publicPath: '/credibility', Form: CategoryGridForm },
  { key: 'COLLATERALS_ITEMS', label: 'Collaterals', description: 'Downloadable brochures/presentations.', publicPath: '/credibility/collaterals', Form: DocListForm },
  { key: 'ANNUAL_REPORTS_ITEMS', label: 'Annual Reports', description: 'Downloadable annual reports.', publicPath: '/credibility/annual-reports', Form: DocListForm },
  { key: 'SOCIAL_IMPACT_ITEMS', label: 'Social Impact Report', description: 'Downloadable social impact reports.', publicPath: '/credibility/social-impact-report', Form: DocListForm },
  { key: 'COMPLIANCES_ITEMS', label: 'Compliances & Registrations', description: 'Downloadable statutory documents.', publicPath: '/credibility/compliances-registrations', Form: DocListForm },
  { key: 'AUDIT_REPORTS_ITEMS', label: 'Audit Reports', description: 'Downloadable audit reports. Hidden from the public website; content here is kept and can still be edited.', publicPath: '/credibility/audit-reports', Form: DocListForm },
  { key: 'AWARDS_ITEMS', label: 'Awards & Recognition', description: 'Award cards with photos.', publicPath: '/credibility/awards-recognition', Form: AwardsForm },
  {
    key: 'CTA_STRIPS',
    label: 'Call-to-action strips',
    description: 'The blue call-to-action band at the end of the Credibility page and its sub-pages.',
    publicPath: '/credibility',
    Form: (props) => <CtaStripsForm {...props} type={TYPE} />,
  },
  { key: 'SEO', label: 'SEO', description: 'Title, meta description, canonical, social image.', publicPath: '/credibility', Form: SeoForm },
];

// Composes every section's own validation (only the CTA strips have any today).
function validateCredibilityPage(data) {
  return validateCtaStrips(data?.CTA_STRIPS, TYPE);
}

function CredibilityCmsContent() {
  return <ContentEditorShell pageLabel="Credibility" type={TYPE} sections={SECTIONS} validate={validateCredibilityPage} />;
}

export default function CredibilityCmsPage() {
  return (
    <RequireAdminAuth>
      <CredibilityCmsContent />
    </RequireAdminAuth>
  );
}
