'use client';

import { RequireAdminAuth } from '@/components/admin/RequireAdminAuth';
import { SecurityControlPanel } from '@/components/admin/security/SecurityControlPanel';

export default function AdminSecurityPage() {
  return (
    <RequireAdminAuth>
      <SecurityControlPanel />
    </RequireAdminAuth>
  );
}
