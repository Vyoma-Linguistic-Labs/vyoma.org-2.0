import { getDashboardMetrics } from './kpiDashboardData.mjs';

// "The people & work behind Vyoma" overview. Markup and classes are unchanged;
// the heading, labels, target and caption now come from the Impact Overview
// admin tab (with the original wording as defaults), and a figure that cannot
// be resolved is left out rather than shown as 0.
function KpiGauge({ display, fraction, caption }) {
  const N = 40;
  const cx = 130;
  const cy = 128;
  const rI = 78;
  const rO = 104;
  const ticks = [];
  for (let i = 0; i <= N; i++) {
    const ang = ((180 + (i / N) * 180) * Math.PI) / 180;
    const lead = i / N <= fraction;
    ticks.push({
      x1: cx + rI * Math.cos(ang),
      y1: cy + rI * Math.sin(ang),
      x2: cx + rO * Math.cos(ang),
      y2: cy + rO * Math.sin(ang),
      color: lead ? 'var(--color-vyoma-blue)' : 'rgba(15,98,179,0.22)',
    });
  }
  return (
    <div className="text-center">
      <svg viewBox="0 0 260 150" className="mx-auto block w-full max-w-[260px]">
        {ticks.map((t, i) => (
          <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke={t.color} strokeWidth="2.5" strokeLinecap="round" />
        ))}
        <text x="130" y="118" textAnchor="middle" className="fill-vyoma-blue font-sans text-[34px] font-bold">
          {display}
        </text>
      </svg>
      <div className="mt-0.5 font-sans text-xs text-charcoal/75">{caption}</div>
    </div>
  );
}

function KpiBars({ heading, bars }) {
  const max = Math.max(...bars.map((b) => b.number), 1);
  return (
    <div>
      {heading && <div className="mb-4 font-display text-lg font-semibold text-vyoma-blue-deep sm:mb-7">{heading}</div>}
      {/* Mobile: horizontal bars so labels never wrap mid-word */}
      <div className="space-y-3 sm:hidden">
        {bars.map((b, i) => (
          <div key={b.slot} className="space-y-1">
            <div className="flex items-center justify-between gap-2 font-sans text-xs">
              <span className="font-medium text-charcoal/85">{b.label}</span>
              <span className="font-semibold text-vyoma-blue-deep tabular-nums">{b.display}</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-sky-mist">
              <div
                className={`h-full rounded-full ${i % 2 === 0 ? 'bg-vyoma-blue' : 'bg-amber-gold'}`}
                style={{ width: `${Math.max(8, Math.round((b.number / max) * 100))}%` }}
              />
            </div>
          </div>
        ))}
      </div>
      {/* Tablet/Desktop: vertical bars */}
      <div className="hidden min-h-[130px] items-end gap-1.5 sm:flex">
        {bars.map((b, i) => (
          <div key={b.slot} className="flex flex-1 flex-col items-center gap-2">
            <div className="font-sans text-xs font-semibold text-charcoal tabular-nums">{b.display}</div>
            <div
              className={`w-full max-w-[34px] rounded-t-[5px] ${i % 2 === 0 ? 'bg-vyoma-blue' : 'bg-amber-gold'}`}
              style={{ height: Math.max(6, (b.number / max) * 104) }}
            />
            <div className="text-center font-sans text-mini text-charcoal/75 hyphens-auto [overflow-wrap:normal]">{b.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function KpiStat({ value, label }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-white p-4 shadow-sm">
      <div>
        <div className="font-display text-[28px] font-semibold leading-none text-vyoma-blue-deep tabular-nums">{value}</div>
        <div className="mt-2 font-sans text-sm leading-normal text-charcoal/80">{label}</div>
      </div>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--color-vyoma-blue)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </div>
  );
}

export function KpiDashboard({ input, impact, overview }) {
  const metrics = getDashboardMetrics(input, impact, overview);
  // "Show this overview" switched off in the Impact Overview tab.
  if (!metrics.visible) return null;
  const bars = metrics.bars.filter((b) => b.ok);
  return (
    <section className="bg-white px-6 pb-4 pt-7 sm:px-8">
      <div
        className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-7 rounded-2xl border border-vyoma-blue/12 bg-gradient-to-br from-sky-mist/80 via-sky-tint to-white p-6 shadow-card sm:grid-cols-2 sm:p-7 lg:grid-cols-[minmax(260px,1.3fr)_minmax(220px,1fr)_minmax(180px,0.9fr)_minmax(180px,0.9fr)]"
      >
        <KpiBars heading={metrics.heading} bars={bars} />
        {metrics.progress.ok ? <KpiGauge display={metrics.progress.display} fraction={metrics.progress.fraction} caption={metrics.progress.caption} /> : <div aria-hidden="true" />}
        {metrics.stats.map((s) => (s.ok ? <KpiStat key={s.slot} value={s.display} label={s.label} /> : <div key={s.slot} aria-hidden="true" />))}
      </div>
    </section>
  );
}
