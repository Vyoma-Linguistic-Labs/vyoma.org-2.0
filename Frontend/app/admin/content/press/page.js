'use client';

import { RequireAdminAuth } from '@/components/admin/RequireAdminAuth';
import { ContentEditorShell } from '@/components/admin/cms/ContentEditorShell';
import { PressPublicationsForm } from '@/components/admin/cms/media/PressPublicationsForm';
import { PressClippingSectionsForm } from '@/components/admin/cms/media/PressClippingSectionsForm';
import { PressRadioForm } from '@/components/admin/cms/media/PressRadioForm';
import { validatePressContent } from '@/lib/pressCms.mjs';

// Kept in sync with its bare 'media' twin — see the Testimonials page's
// comment (same seeding convention, same reason).
const TYPE = ['pages/media', 'media'];

const SECTIONS = [
  { key: 'PRESS_PUBLICATIONS', label: 'Publications', description: 'The "As Featured In" names at the top of /media/press.', publicPath: '/media/press', Form: PressPublicationsForm },
  { key: 'PRESS_CLIPPING_SECTIONS', label: 'Clippings', description: 'Newspaper and magazine clippings, grouped under section headings.', publicPath: '/media/press', Form: PressClippingSectionsForm },
  { key: 'PRESS_RADIO', label: 'Radio & Audio', description: 'Radio recordings with an audio player.', publicPath: '/media/press', Form: PressRadioForm },
];

function PressCmsContent() {
  return <ContentEditorShell pageLabel="Press" type={TYPE} sections={SECTIONS} validate={validatePressContent} />;
}

export default function PressCmsPage() {
  return (
    <RequireAdminAuth>
      <PressCmsContent />
    </RequireAdminAuth>
  );
}
