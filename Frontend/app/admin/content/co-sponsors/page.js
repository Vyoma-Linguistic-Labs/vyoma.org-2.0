'use client';

import { RequireAdminAuth } from '@/components/admin/RequireAdminAuth';
import { ContentEditorShell } from '@/components/admin/cms/ContentEditorShell';
import { SponsorsForm } from '@/components/admin/cms/home/SponsorsForm';

const TYPE = 'pages/home';

function validateSponsors(data) {
  for (const s of data?.SPONSORS || []) {
    const raw = typeof s.website === 'string' ? s.website.trim() : '';
    if (raw && !/^https?:\/\//i.test(raw)) {
      return `Co-Sponsor "${s.name || 'Untitled'}": website URL must start with http:// or https://.`;
    }
  }
  return null;
}

const SECTIONS = [
  {
    key: 'SPONSORS',
    label: 'Co-Sponsors',
    Form: SponsorsForm,
    description:
      'Upload upcoming partner/co-sponsor logos, set Live vs Draft status, reorder or remove entries, and publish cleanly to the homepage strip.',
    publicPath: '/',
  },
];

export default function CoSponsorsCmsPage() {
  return (
    <RequireAdminAuth>
      <ContentEditorShell pageLabel="Co-Sponsors" type={TYPE} sections={SECTIONS} validate={validateSponsors} />
    </RequireAdminAuth>
  );
}
