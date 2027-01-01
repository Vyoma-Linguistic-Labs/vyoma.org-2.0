export function SchoolsGrid({ schools = [] }) {
  const active = (Array.isArray(schools) ? schools : []).filter((s) => s?.active !== false);
  return (
    <section className="bg-white px-4 py-10 sm:px-8 sm:py-12">
      <div className="mx-auto max-w-[1160px]">
        <div className="mb-8 overflow-hidden rounded-2xl border border-vyoma-blue/15 bg-gradient-to-br from-sky-tint via-white to-sky-mist/80 shadow-card">
          <div aria-hidden="true" className="h-1 w-full bg-gradient-to-r from-vyoma-blue via-teal to-amber-gold" />
          <div className="px-6 py-6 text-center sm:px-10 sm:py-7">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-vyoma-blue/15 bg-white px-3.5 py-1 font-sans text-[11px] font-bold uppercase tracking-eyebrow text-teal shadow-2xs">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-gold" />
              <span>Our Work · 7 Schools of Vyoma</span>
            </span>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-vyoma-blue-deep sm:text-3xl">
              व्योम-वाग्विज्ञान-विद्यापीठम्
            </h2>
            <p className="mx-auto mt-2 max-w-[700px] font-sans text-sm leading-relaxed text-charcoal/80 sm:text-[15px]">
              Vyoma’s approved Samskrita name and seven academic &amp; seva schools advancing linguistics, informal education, śāstras, IKS, foundational traditions, technology, and inclusive learning.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {active.map((s, idx) => (
            <div
              key={s.name}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-vyoma-blue/12 bg-white shadow-[0_6px_22px_-8px_rgba(15,47,87,0.14)] transition-all duration-300 hover:-translate-y-1 hover:border-vyoma-blue/35 hover:shadow-hover"
            >
              <div
                aria-hidden="true"
                className="h-1 w-full bg-gradient-to-r from-vyoma-blue via-teal to-amber-gold opacity-80 transition-opacity group-hover:opacity-100"
              />
              <div className="flex flex-1 flex-col p-6">
                <div className="mb-3 flex items-center justify-between gap-2">
                  {s.tag ? (
                    <span className="inline-flex items-center rounded-full border border-vyoma-blue/15 bg-sky-tint px-3 py-0.5 font-sans text-[11px] font-bold uppercase tracking-eyebrow text-teal">
                      {s.tag}
                    </span>
                  ) : (
                    <span />
                  )}
                  <span className="rounded-full border border-vyoma-blue/12 bg-sky-mist px-2.5 py-0.5 font-sans text-xs font-bold tabular-nums text-vyoma-blue">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>

                {s.sanskritName && (
                  <div className="mb-1.5 font-display text-lg font-semibold text-vyoma-blue">
                    {s.sanskritName}
                  </div>
                )}

                <h3 className="mb-2.5 font-display text-xl font-semibold leading-snug text-vyoma-blue-deep group-hover:text-vyoma-blue">
                  {s.name}
                </h3>
                <p className="m-0 flex-1 font-sans text-[15px] leading-relaxed text-charcoal/80">
                  {s.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
