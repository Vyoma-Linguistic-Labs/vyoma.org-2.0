'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useModal } from './ModalProvider';

function HomeIcon({ className = 'h-5 w-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V20a1 1 0 0 0 1 1h4.5v-5.5a1.5 1.5 0 0 1 3 0V21H18a1 1 0 0 0 1-1V9.5" />
    </svg>
  );
}

function WorkIcon({ className = 'h-5 w-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}

function DonateOfferingIcon({ className = 'h-5 w-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="7.5" r="3.5" />
      <path d="M12 6v3M10.8 7.5h2.4" />
      <path d="M3.5 16.5h4.2l2.6 1.8h4.2c1.1 0 2 .9 2 2H6.5l-3-1.8v-2Z" />
      <path d="M16.5 17.5l2.8-2.2a1.4 1.4 0 0 1 2 .2c.4.6.3 1.4-.3 1.9l-4.2 3.1a2 2 0 0 1-1.2.4H6.5" />
    </svg>
  );
}

function BlogIcon({ className = 'h-5 w-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v17H6.5A2.5 2.5 0 0 0 4 22V5.5Z" />
      <path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v17h5.5a2.5 2.5 0 0 1 2.5 2V5.5Z" />
    </svg>
  );
}

function BotIcon({ className = 'h-5 w-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M21 12a8.5 8.5 0 0 1-8.5 8.5c-1.45 0-2.82-.36-4.02-1L3 21l1.55-5.15A8.5 8.5 0 1 1 21 12Z" />
      <path d="M9.5 10.5h.01M12.5 10.5h.01M15.5 10.5h.01" />
    </svg>
  );
}

export function MobileAppBar() {
  const pathname = usePathname() || '/';
  const { openDonate } = useModal();
  const [botOpen, setBotOpen] = useState(false);

  useEffect(() => {
    function handleBotState(event) {
      setBotOpen(Boolean(event?.detail?.open));
    }
    window.addEventListener('vyoma:chatbot-state', handleBotState);
    return () => window.removeEventListener('vyoma:chatbot-state', handleBotState);
  }, []);

  const isHome = pathname === '/';
  const isWork = pathname === '/our-work' || pathname.startsWith('/our-work/');
  const isBlog = pathname === '/blog' || pathname.startsWith('/blog/');

  return (
    <nav
      aria-label="Mobile quick actions"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-vyoma-blue/15 bg-white/95 shadow-[0_-8px_28px_rgba(0,30,86,0.12)] backdrop-blur-md md:hidden"
      style={{ paddingBottom: 'max(0.45rem, env(safe-area-inset-bottom))' }}
    >
      <div className="mx-auto grid max-w-md grid-cols-5 items-end px-2 pt-1.5">
        {/* 1. Home */}
        <Link
          href="/"
          prefetch={false}
          aria-current={isHome ? 'page' : undefined}
          className={`flex flex-col items-center justify-center gap-0.5 py-1 font-sans text-[11px] transition-colors ${
            isHome
              ? 'font-bold text-vyoma-blue'
              : 'font-medium text-charcoal/70 hover:text-vyoma-blue-deep'
          }`}
        >
          <HomeIcon className="h-5 w-5" />
          <span>Home</span>
        </Link>

        {/* 2. Our Work */}
        <Link
          href="/our-work"
          prefetch={false}
          aria-current={isWork ? 'page' : undefined}
          className={`flex flex-col items-center justify-center gap-0.5 py-1 font-sans text-[11px] transition-colors ${
            isWork
              ? 'font-bold text-vyoma-blue'
              : 'font-medium text-charcoal/70 hover:text-vyoma-blue-deep'
          }`}
        >
          <WorkIcon className="h-5 w-5" />
          <span>Our Work</span>
        </Link>

        {/* 3. Center Elevated Donate CTA (Mobile App style) */}
        <button
          type="button"
          onClick={openDonate}
          aria-label="Donate"
          className="group flex flex-col items-center justify-end pb-0.5 font-sans focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vyoma-blue"
        >
          <span className="-mt-5 flex h-12 w-12 items-center justify-center rounded-full bg-amber-gold text-vyoma-blue-deep shadow-[0_10px_24px_-4px_rgba(245,158,11,0.55)] ring-4 ring-white transition-transform duration-150 group-active:scale-95">
            <DonateOfferingIcon className="h-5 w-5" />
          </span>
          <span className="mt-1 text-[11px] font-bold tracking-tight text-vyoma-blue-deep">
            Donate
          </span>
        </button>

        {/* 4. Blog */}
        <Link
          href="/blog"
          prefetch={false}
          aria-current={isBlog ? 'page' : undefined}
          className={`flex flex-col items-center justify-center gap-0.5 py-1 font-sans text-[11px] transition-colors ${
            isBlog
              ? 'font-bold text-vyoma-blue'
              : 'font-medium text-charcoal/70 hover:text-vyoma-blue-deep'
          }`}
        >
          <BlogIcon className="h-5 w-5" />
          <span>Blog</span>
        </Link>

        {/* 5. Vyoma AI Bot */}
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent('vyoma:toggle-chatbot'))}
          aria-expanded={botOpen}
          aria-controls="vyoma-360-chatbot-panel"
          aria-label={botOpen ? 'Close Vyoma AI Bot' : 'Open Vyoma AI Bot'}
          className={`flex flex-col items-center justify-center gap-0.5 py-1 font-sans text-[11px] transition-colors ${
            botOpen
              ? 'font-bold text-vyoma-blue'
              : 'font-medium text-charcoal/70 hover:text-vyoma-blue-deep'
          }`}
        >
          <span className="relative flex items-center justify-center">
            <BotIcon className="h-5 w-5" />
            <span
              aria-hidden="true"
              className="absolute -right-1 -top-0.5 h-2 w-2 rounded-full bg-amber-gold ring-2 ring-white"
            />
          </span>
          <span>AI Bot</span>
        </button>
      </div>
    </nav>
  );
}
