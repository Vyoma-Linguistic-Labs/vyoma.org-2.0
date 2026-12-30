'use client';

// Curated course directory for /media/what-sanskrit.
// Renders a single horizontal row of Shastra tabs inside the elevated white card:
// concise prose lines when entries have no repeating sub-category group (Veda,
// Upaveda, Kavya) and clean 2-column grouped tables otherwise (Vedanga, Darshana,
// Itarashashtra, Drushya kavya, Shravya), mirroring live vyoma.org/what-sanskrit/.
import { useState } from 'react';
import { PAGE_SIZES, getPagination } from './resourcesTableLogic.mjs';

const TAB_DEFAULT_PAGE_SIZE = PAGE_SIZES[PAGE_SIZES.length - 1] || 50;

export function WhatSanskritTabs({
  categories,
  rows,
  introText = 'A few of the Vyoma courses & videos which introduce some of the topics from the above knowledge repository are listed below:',
}) {
  const safeCategories = Array.isArray(categories) ? categories : [];
  const safeRows = rows && typeof rows === 'object' ? rows : {};

  const [tab, setTab] = useState(safeCategories[0]);
  const [perPage, setPerPage] = useState(TAB_DEFAULT_PAGE_SIZE);
  const [page, setPage] = useState(1);

  const all = tab ? safeRows[tab] || [] : [];
  const { totalPages, currentPage, startIndex } = getPagination(all.length, { perPage, page });
  const visible = all.slice(startIndex, startIndex + perPage);
  const showPagination = totalPages > 1;
  const rangeStart = all.length === 0 ? 0 : startIndex + 1;
  const rangeEnd = Math.min(startIndex + perPage, all.length);

  const groups = [];
  for (const r of visible) {
    const last = groups[groups.length - 1];
    if (last && last.subcategory === r.subcategory) last.items.push(r);
    else groups.push({ subcategory: r.subcategory, items: [r] });
  }

  const hasRepeatingSubgroup = groups.some((g) => Boolean(g.subcategory) && g.items.length > 1);
  const useProseLayout = !hasRepeatingSubgroup && all.length <= 4 && !all.some((r) => Boolean(r.description));

  if (safeCategories.length === 0) {
    return (
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-sky-tint p-6 font-sans text-[15px] text-charcoal/80">
        Topics are not available right now.
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-hover sm:p-8">
      {introText && (
        <p className="mb-5 font-sans text-[15px] font-medium leading-relaxed text-charcoal/85 sm:text-base">
          {introText}
        </p>
      )}

      <div role="tablist" aria-label="Sanskrit knowledge categories" className="mb-6 flex flex-wrap gap-2">
        {safeCategories.map((c) => {
          const active = c === tab;
          return (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setTab(c);
                setPage(1);
              }}
              className={`rounded-md px-4 py-2 font-sans text-sm font-semibold transition-colors ${
                active
                  ? 'bg-vyoma-blue text-white shadow-xs'
                  : 'bg-charcoal text-white hover:bg-vyoma-blue-deep'
              }`}
            >
              {c}
            </button>
          );
        })}
      </div>

      {all.length === 0 ? (
        <p className="font-sans text-[15px] text-charcoal/70">No courses listed in this category yet.</p>
      ) : useProseLayout ? (
        <div className="space-y-3 rounded-lg border border-[var(--border-subtle)]/70 bg-sky-tint/30 p-5">
          {groups.map((group, gi) =>
            group.items.map((r, ri) => (
              <p key={`${r.link}-${gi}-${ri}`} className="font-sans text-[15px] leading-relaxed text-charcoal">
                {r.subcategory && (
                  <span className="mr-2 font-medium text-charcoal/75">{r.subcategory}</span>
                )}
                {r.link ? (
                  <a href={r.link} target="_blank" rel="noopener noreferrer" className="font-semibold text-vyoma-blue hover:underline">
                    {r.title}
                  </a>
                ) : (
                  <span className="font-semibold text-charcoal">{r.title}</span>
                )}
              </p>
            ))
          )}
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-[var(--border-subtle)]">
            <table className="w-full border-collapse font-sans text-sm sm:text-[15px]">
              <tbody>
                {groups.map((group, gi) =>
                  group.items.map((r, ri) => (
                    <tr
                      key={`${r.link}-${gi}-${ri}`}
                      className="border-t border-[var(--border-subtle)] first:border-t-0"
                    >
                      <td className="w-[170px] border-r border-[var(--border-subtle)] bg-sky-tint/45 px-4 py-3 font-medium text-charcoal/80 sm:w-[210px]">
                        {ri === 0 ? group.subcategory : ''}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-2">
                          {r.link ? (
                            <a href={r.link} target="_blank" rel="noopener noreferrer" className="font-medium text-vyoma-blue hover:underline">
                              {r.title}
                            </a>
                          ) : (
                            <span className="font-medium text-charcoal">{r.title}</span>
                          )}
                          {r.badge && (
                            <span className="rounded-full bg-amber-gold/20 px-2 py-0.5 text-[11px] font-bold text-vyoma-blue-deep">
                              {r.badge}
                            </span>
                          )}
                        </div>
                        {r.description && (
                          <p className="mt-1 text-xs leading-relaxed text-charcoal/75">{r.description}</p>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {all.length > PAGE_SIZES[0] && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="font-sans text-xs text-charcoal/70">
                Showing {rangeStart} to {rangeEnd} of {all.length} entries.
              </p>
              <div className="flex items-center gap-2 font-sans text-xs text-charcoal">
                <span>Show</span>
                <select
                  aria-label="Entries per page"
                  value={perPage}
                  onChange={(e) => {
                    setPerPage(Number(e.target.value));
                    setPage(1);
                  }}
                  className="rounded border border-[var(--border-subtle)] bg-white px-2 py-1"
                >
                  {PAGE_SIZES.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
                <span>entries</span>
              </div>
            </div>
          )}

          {showPagination && (
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setPage(currentPage - 1)}
                disabled={currentPage <= 1}
                className="rounded-md border border-[var(--border-subtle)] bg-white px-3 py-1.5 font-sans text-sm font-semibold text-vyoma-blue disabled:opacity-40"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPage(n)}
                  aria-current={n === currentPage ? 'page' : undefined}
                  className={`rounded-md border px-3 py-1.5 font-sans text-sm font-semibold ${
                    n === currentPage
                      ? 'border-vyoma-blue bg-vyoma-blue text-white'
                      : 'border-[var(--border-subtle)] bg-white text-charcoal'
                  }`}
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPage(currentPage + 1)}
                disabled={currentPage >= totalPages}
                className="rounded-md border border-[var(--border-subtle)] bg-white px-3 py-1.5 font-sans text-sm font-semibold text-vyoma-blue disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
