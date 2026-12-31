'use client';

export function HrRoleSummaryPanel({ summary, activeRole, onSelectRole }) {
  if (!summary) return null;
  const roles = Array.isArray(summary.roles) ? summary.roles : [];

  return (
    <div className="mb-4 rounded-xl border border-vyoma-blue/15 bg-white p-4 shadow-card">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-sans text-sm font-bold text-vyoma-blue-deep">Applications &amp; Resume Summary by Role</h2>
          <p className="font-sans text-xs text-charcoal/70">
            Click a role to filter applications and resumes ({summary.totalApplications ?? 0} total ·{' '}
            {summary.totalWithResumes ?? 0} with resume · {summary.fresherCount ?? 0} Fresher ·{' '}
            {summary.experiencedCount ?? 0} Experienced).
          </p>
        </div>
        {activeRole && (
          <button
            type="button"
            onClick={() => onSelectRole('')}
            className="cursor-pointer rounded-full border border-vyoma-blue/25 bg-sky-tint px-3 py-1 font-sans text-xs font-semibold text-vyoma-blue hover:bg-vyoma-blue hover:text-white"
          >
            Show all roles
          </button>
        )}
      </div>

      {roles.length === 0 ? (
        <p className="font-sans text-xs text-charcoal/60">No role-tagged applications yet.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {roles.map((r) => {
            const selected = activeRole === r.role;
            return (
              <button
                key={r.role}
                type="button"
                onClick={() => onSelectRole(selected ? '' : r.role)}
                aria-pressed={selected}
                className={`cursor-pointer rounded-lg border px-3 py-2 text-left transition-colors ${
                  selected
                    ? 'border-vyoma-blue bg-vyoma-blue text-white'
                    : 'border-[var(--border-subtle)] bg-sky-tint/45 text-charcoal hover:border-vyoma-blue/40 hover:bg-sky-tint'
                }`}
              >
                <div className="flex items-center gap-2 font-sans text-xs font-bold">
                  <span>{r.role}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                      selected ? 'bg-white/20 text-white' : 'bg-vyoma-blue/10 text-vyoma-blue'
                    }`}
                  >
                    {r.total}
                  </span>
                </div>
                <div className={`mt-0.5 font-sans text-[11px] ${selected ? 'text-white/85' : 'text-charcoal/65'}`}>
                  {r.resumeCount} resume{r.resumeCount === 1 ? '' : 's'} · {r.newCount} new
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
