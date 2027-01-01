import { AdminAuthProvider } from '@/lib/AdminAuthContext';
import { AdminShell } from '@/components/admin/AdminShell';
import { ToastProvider } from '@/components/admin/ui/Toast';
import { RouteAccessGate } from '@/components/admin/RouteAccessGate';

export const metadata = {
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }) {
  // The public readability fix enlarged the shared text-xs/text-sm tokens; the
  // admin-type-scale wrapper (display: contents, no layout box) keeps the Admin
  // dashboard on its original sizes.
  return (
    <div className="admin-type-scale contents">
    <AdminAuthProvider>
      <ToastProvider>
        <AdminShell>
          <RouteAccessGate>{children}</RouteAccessGate>
        </AdminShell>
      </ToastProvider>
    </AdminAuthProvider>
    </div>
  );
}
