'use client';

import { useEffect, useState } from 'react';

const CHATBOT_URL = 'https://cross-platform-chatbot.ai.vyoma.org/';

function ChatBotIcon({ className = 'h-5 w-5' }) {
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
      <path d="M9.5 10.5h.01" />
      <path d="M12.5 10.5h.01" />
      <path d="M15.5 10.5h.01" />
    </svg>
  );
}

function ExternalLinkIcon({ className = 'h-3.5 w-3.5' }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M11.5 4.5h4v4" />
      <path d="M9 11l6.5-6.5" />
      <path d="M15 11.5v3a1.5 1.5 0 0 1-1.5 1.5h-8A1.5 1.5 0 0 1 4 14.5v-8A1.5 1.5 0 0 1 5.5 5h3" />
    </svg>
  );
}

function CloseIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 5l10 10" />
      <path d="M15 5L5 15" />
    </svg>
  );
}

export function Vyoma360Chatbot() {
  const [open, setOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const [frameLoaded, setFrameLoaded] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  function handleToggle() {
    setOpen((prev) => {
      const next = !prev;
      if (next) setHasOpened(true);
      return next;
    });
  }

  return (
    <>
      {hasOpened && (
        <section
          id="vyoma-360-chatbot-panel"
          role="dialog"
          aria-modal="false"
          aria-label="Vyoma 360 AI Chatbot"
          aria-hidden={!open}
          className={[
            'fixed bottom-20 right-4 sm:right-5 z-40 flex flex-col overflow-hidden rounded-2xl',
            'w-[min(calc(100vw-2rem),400px)] h-[min(70vh,560px)]',
            'border border-vyoma-blue/20 bg-white',
            'shadow-[0_24px_60px_-15px_rgba(0,30,86,0.35)]',
            'transition-all duration-200 origin-bottom-right',
            open
              ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
              : 'opacity-0 translate-y-3 scale-95 pointer-events-none',
          ].join(' ')}
        >
          {/* Header */}
          <header className="flex items-center justify-between gap-3 bg-gradient-to-r from-vyoma-blue-deep via-vyoma-blue to-vyoma-blue-deep px-4 py-3 text-white">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25">
                <ChatBotIcon className="h-5 w-5 text-white" />
                <span
                  className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-amber-gold ring-2 ring-vyoma-blue-deep"
                  aria-hidden="true"
                />
              </span>
              <div className="min-w-0">
                <p className="truncate font-serif text-[15px] font-bold leading-tight tracking-tight text-white">
                  Vyoma 360 AI
                </p>
                <p className="truncate font-sans text-[11px] font-medium text-sky-mist/90">
                  Sanskrit · Courses · Instant Help
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <a
                href={CHATBOT_URL}
                target="_blank"
                rel="noopener noreferrer"
                title="Open Vyoma 360 AI in a new tab"
                className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-2.5 py-1 font-sans text-[11px] font-semibold text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-gold"
              >
                <span>Open</span>
                <ExternalLinkIcon className="h-3 w-3" />
              </a>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Vyoma 360 Chatbot"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-gold"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>
          </header>

          {/* Embedded Chatbot Frame */}
          <div className="relative flex-1 bg-sky-mist/35">
            {!frameLoaded && (
              <div
                className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center"
                aria-live="polite"
              >
                <span className="inline-flex h-10 w-10 animate-spin rounded-full border-2 border-vyoma-blue/20 border-t-vyoma-blue" />
                <div>
                  <p className="font-serif text-sm font-semibold text-vyoma-blue-deep">
                    Connecting to Vyoma 360 AI…
                  </p>
                  <p className="mt-1 font-sans text-xs text-charcoal/70">
                    Taking too long?{' '}
                    <a
                      href={CHATBOT_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-vyoma-blue underline underline-offset-2 hover:text-vyoma-blue-deep"
                    >
                      Open in full view
                    </a>
                  </p>
                </div>
              </div>
            )}

            <iframe
              title="Vyoma 360 AI Chatbot"
              src={CHATBOT_URL}
              onLoad={() => setFrameLoaded(true)}
              allow="clipboard-write; microphone"
              className="h-full w-full border-0 bg-white"
            />
          </div>

          {/* Footer */}
          <footer className="flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-white px-3.5 py-2 font-sans text-[11px] text-charcoal/70">
            <span className="truncate font-medium">Powered by Vyoma 360 AI</span>
            <a
              href={CHATBOT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1 font-semibold text-vyoma-blue transition-colors hover:text-vyoma-blue-deep"
            >
              <span>Launch full chat</span>
              <ExternalLinkIcon className="h-3 w-3" />
            </a>
          </footer>
        </section>
      )}

      {/* Floating Launcher Pill */}
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={open}
        aria-controls="vyoma-360-chatbot-panel"
        aria-label={open ? 'Close Vyoma 360 Chatbot' : 'Open Vyoma 360 AI Chatbot'}
        className={[
          'fixed bottom-5 right-4 sm:right-5 z-40 inline-flex items-center gap-2.5 rounded-full',
          'bg-gradient-to-r from-vyoma-blue-deep via-vyoma-blue to-vyoma-blue-deep text-white',
          'border border-white/25 shadow-[0_12px_30px_-8px_rgba(0,30,86,0.5)]',
          'transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-8px_rgba(0,30,86,0.55)]',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-accent',
          open ? 'h-12 w-12 justify-center p-0' : 'h-12 px-4 sm:px-5',
        ].join(' ')}
      >
        {open ? (
          <CloseIcon className="h-5 w-5" />
        ) : (
          <>
            <span className="relative flex items-center justify-center">
              <ChatBotIcon className="h-5 w-5 text-white" />
              <span
                className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-amber-gold ring-2 ring-vyoma-blue-deep"
                aria-hidden="true"
              >
                <span className="absolute inset-0 animate-ping rounded-full bg-amber-gold/75" />
              </span>
            </span>
            <span className="hidden font-sans text-sm font-semibold tracking-tight sm:inline">
              Vyoma 360 AI
            </span>
          </>
        )}
      </button>
    </>
  );
}
