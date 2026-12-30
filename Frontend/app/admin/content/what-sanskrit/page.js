'use client';

import { RequireAdminAuth } from '@/components/admin/RequireAdminAuth';
import { IksPageBuilderStudio } from '@/components/admin/iks/IksPageBuilderStudio';

export default function AdminWhatSanskritStudioPage() {
  return (
    <RequireAdminAuth>
      <IksPageBuilderStudio section="what-sanskrit" />
    </RequireAdminAuth>
  );
}
