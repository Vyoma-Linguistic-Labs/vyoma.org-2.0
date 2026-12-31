import { draftMode } from 'next/headers';
import { ModalProvider } from '@/components/layout/ModalProvider';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { GlobalModals } from '@/components/layout/GlobalModals';
import { Vyoma360Chatbot } from '@/components/layout/Vyoma360Chatbot';
import { MobileAppBar } from '@/components/layout/MobileAppBar';
import { AnalyticsTag } from '@/components/analytics/AnalyticsTag';
import { AnalyticsConsentBanner } from '@/components/analytics/AnalyticsConsentBanner';
import { getJoinUsContent } from '@/services/pageService';
import { toActiveContentArray } from '@/lib/contentArrays';

export default async function PublicLayout({ children }) {
  const { isEnabled } = await draftMode();
  let careerRoles = [];
  try {
    const joinUs = await getJoinUsContent();
    careerRoles = [...new Set(toActiveContentArray(joinUs?.CAREER_ROLES).map((r) => String(r?.title || '').trim()).filter(Boolean))];
  } catch {
    careerRoles = [];
  }

  return (
    <ModalProvider careerRoles={careerRoles}>
      {/* Visually hidden until keyboard-focused; first focusable element on
          every public route, so a keyboard/screen-reader user never has to
          tab through the full header nav just to reach the page content. */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-md focus:bg-vyoma-blue focus:px-4 focus:py-2 focus:font-sans focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>
      {isEnabled && (
        <div className="flex items-center justify-between gap-2 bg-amber-gold px-4 py-2 font-sans text-sm text-charcoal">
          <span>Previewing unpublished draft content — visitors do not see this.</span>
          <a href="/api/draft-disable?path=/" className="font-semibold underline">
            Exit preview
          </a>
        </div>
      )}
      <Header />
      <main id="main-content" className="overflow-x-clip">{children}</main>
      <Footer />
      <div aria-hidden="true" className="h-[72px] bg-vyoma-blue-darker md:hidden" />
      <MobileAppBar />
      <GlobalModals />
      <Vyoma360Chatbot />
      {/* Public website only (never the admin area, never draft previews).
          Both render nothing unless their environment switches are
          enabled; see components/analytics/. */}
      {!isEnabled && <AnalyticsTag />}
      {!isEnabled && <AnalyticsConsentBanner />}
    </ModalProvider>
  );
}
