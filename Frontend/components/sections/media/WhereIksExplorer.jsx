'use client';

// Curated Indian Knowledge Systems directory for /media/where-iks (O-MANTRI).
// Provides the top O-MANTRI global keyword search + Filter Keywords bar alongside
// the 2-tier Series -> Category pills and grouped TablePress-style tables.
import { useMemo, useState } from 'react';
import {
  DEFAULT_PAGE_SIZE,
  PAGE_SIZES,
  filterRows,
  getPagination,
} from './resourcesTableLogic.mjs';
import {
  buildOmantriCatalog,
  highlightSegments,
  searchOmantriCatalog,
  shortenUrl,
} from '@/lib/omantriSearch.mjs';

function HighlightText({ text, query }) {
  const parts = highlightSegments(text, query);
  return (
    <>
      {parts.map((part, idx) =>
        part.match ? (
          <mark key={idx} className="rounded bg-amber-gold/40 px-0.5 text-inherit">
            {part.text}
          </mark>
        ) : (
          <span key={idx}>{part.text}</span>
        )
      )}
    </>
  );
}

function FormattedCategoryIntro({ text }) {
  if (!text) return null;
  const lines = String(text)
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  return (
    <div className="mb-5 rounded-lg border border-vyoma-blue/15 bg-sky-tint/55 px-4 py-3.5 font-sans text-sm leading-relaxed text-charcoal/90">
      {lines.map((line, idx) => {
        const tagMatch = line.match(/^\[(Bhāratīya|HSS|STEM)\]\s*(.*)$/);
        if (tagMatch) {
          return (
            <p key={idx} className="mt-1.5 first:mt-0">
              <span className="mr-2 inline-block rounded bg-vyoma-blue/12 px-2 py-0.5 text-xs font-bold text-vyoma-blue-deep">
                [{tagMatch[1]}]
              </span>
              <span>{tagMatch[2]}</span>
            </p>
          );
        }
        return (
          <p key={idx} className="mt-1.5 font-medium first:mt-0">
            {line}
          </p>
        );
      })}
    </div>
  );
}

function SearchResultCard({ item, query }) {
  const [expanded, setExpanded] = useState(false);
  const visibleLinks = expanded ? item.resources : item.resources.slice(0, 3);
  const hiddenCount = Math.max(0, item.resources.length - 3);

  return (
    <article className="rounded-xl border border-charcoal/20 bg-white p-4 shadow-xs odd:bg-white even:bg-sky-tint/30">
      {item.series && (
        <div className="mb-1 font-sans text-xs font-semibold text-charcoal/65">
          <HighlightText text={item.series} query={query} />
        </div>
      )}
      <div className="mb-2 font-sans text-[13px] text-charcoal/80">
        <strong className="text-vyoma-blue-deep">Domain:</strong>{' '}
        <HighlightText text={item.domain || '-'} query={query} />
      </div>
      <div className="font-sans text-[15px] text-charcoal">
        <strong className="text-vyoma-blue-deep">Topic:</strong>{' '}
        <HighlightText text={item.topic || 'Resources'} query={query} />
      </div>

      {item.resources.length > 0 && (
        <div className="mt-3">
          <div className="mb-1.5 font-sans text-[13px] font-bold text-vyoma-blue-deep">Links:</div>
          <div className="flex flex-col gap-1.5">
            {visibleLinks.map((href, idx) => (
              <a
                key={`${href}-${idx}`}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="block break-words font-sans text-sm font-medium text-vyoma-blue hover:underline"
              >
                <HighlightText
                  text={shortenUrl(href)}
                  query={query.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/$/, '')}
                />
              </a>
            ))}
          </div>
          {hiddenCount > 0 && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="mt-2 font-sans text-xs font-bold text-vyoma-blue hover:underline"
            >
              {expanded ? 'Show fewer links' : `View Full Links (${hiddenCount} more)`}
            </button>
          )}
        </div>
      )}

      {item.relatedTopics.length > 0 && (
        <div className="mt-3 border-t border-[var(--border-subtle)] pt-2.5 font-sans text-xs leading-relaxed text-charcoal/70">
          <strong className="text-charcoal/85">Related topics in this domain:</strong>{' '}
          {item.relatedTopics.map((topic, idx) => (
            <span key={topic}>
              {idx > 0 ? ' · ' : ''}
              <HighlightText text={topic} query={query} />
            </span>
          ))}
        </div>
      )}
    </article>
  );
}

export function WhereIksExplorer({ series, categories, categoryMeta = {}, rows }) {
  const safeSeries = useMemo(() => (Array.isArray(series) ? series : []), [series]);
  const safeCategories = useMemo(() => (Array.isArray(categories) ? categories : []), [categories]);
  const safeRows = useMemo(() => (rows && typeof rows === 'object' ? rows : {}), [rows]);

  const catalog = useMemo(
    () => buildOmantriCatalog({ series: safeSeries, categories: safeCategories, rows: safeRows }),
    [safeSeries, safeCategories, safeRows]
  );
  const [globalQuery, setGlobalQuery] = useState('');
  const [selectedKeyword, setSelectedKeyword] = useState('');

  const globalSearch = useMemo(
    () => searchOmantriCatalog(catalog, { query: globalQuery, keyword: selectedKeyword }),
    [catalog, globalQuery, selectedKeyword]
  );

  const [seriesKey, setSeriesKey] = useState(safeSeries[0]?.key);
  const activeSeries = safeSeries.find((s) => s.key === seriesKey) || safeSeries[0];
  const availableCategoriesForSeries = useMemo(
    () => (activeSeries ? (activeSeries.categories || []).filter((c) => safeCategories.includes(c)) : []),
    [activeSeries, safeCategories]
  );

  const [category, setCategory] = useState(availableCategoriesForSeries[0]);
  const effectiveCategory = availableCategoriesForSeries.includes(category)
    ? category
    : availableCategoriesForSeries[0];

  const [search, setSearch] = useState('');
  const [perPage, setPerPage] = useState(DEFAULT_PAGE_SIZE);
  const [page, setPage] = useState(1);

  const all = effectiveCategory ? safeRows[effectiveCategory] || [] : [];
  const filtered = filterRows(all, search);
  const { totalPages, currentPage, startIndex } = getPagination(filtered.length, { perPage, page });
  const visible = filtered.slice(startIndex, startIndex + perPage);
  const showPagination = totalPages > 1;
  const rangeStart = filtered.length === 0 ? 0 : startIndex + 1;
  const rangeEnd = Math.min(startIndex + perPage, filtered.length);

  const groups = [];
  for (const r of visible) {
    const last = groups[groups.length - 1];
    if (last && last.topic === r.topic) last.items.push(r);
    else groups.push({ topic: r.topic, items: [r] });
  }

  const activeCategoryMeta = effectiveCategory ? categoryMeta?.[effectiveCategory] || {} : {};
  const metaHeaders = Array.isArray(activeCategoryMeta.headers) ? activeCategoryMeta.headers : [];
  const showTopicCol = metaHeaders.length > 1 || groups.some((g) => Boolean(g.topic));
  const showDescCol = (metaHeaders.length === 0 || metaHeaders.length >= 3) && visible.some((r) => Boolean(r.desc));
  const topicColLabel = metaHeaders[0] && metaHeaders.length >= 2 ? metaHeaders[0] : 'Topic';
  const linkColLabel =
    metaHeaders.length >= 2 ? metaHeaders[1] : metaHeaders[0] || 'Resource Link';
  const descColLabel = metaHeaders.length >= 3 ? metaHeaders[2] : 'Description';

  if (safeSeries.length === 0) {
    return (
      <div className="rounded-xl border border-[var(--border-subtle)] bg-sky-tint p-6 font-sans text-[15px] text-charcoal/80">
        Directory entries are not available right now.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-card sm:p-6">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_280px] md:items-end">
          <div>
            <label htmlFor="omantri-global-search" className="mb-1.5 block font-sans text-xs font-semibold uppercase tracking-wide text-charcoal/70">
              Search O-MANTRI Resources
            </label>
            <input
              id="omantri-global-search"
              type="search"
              value={globalQuery}
              onChange={(e) => setGlobalQuery(e.target.value)}
              placeholder="Search topics, domains, or website addresses"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-white px-4 py-2.5 font-sans text-sm text-charcoal placeholder:text-charcoal/45 focus:border-vyoma-blue focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="omantri-filter-keywords" className="mb-1.5 block font-sans text-xs font-semibold uppercase tracking-wide text-charcoal/70">
              Filter Keywords
            </label>
            <select
              id="omantri-filter-keywords"
              value={selectedKeyword}
              onChange={(e) => setSelectedKeyword(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-white px-3.5 py-2.5 font-sans text-sm text-charcoal focus:border-vyoma-blue focus:outline-none"
            >
              <option value="">All Keywords</option>
              {catalog.keywords.map((kw) => (
                <option key={kw} value={kw}>
                  {kw}
                </option>
              ))}
            </select>
          </div>
        </div>

        <p className="mt-3 text-center font-sans text-xs leading-relaxed text-charcoal/75 sm:text-[13px]">
          The search feature performs a <strong>keyword-based search</strong> across the available links. If you are unable to locate the desired resource, we encourage you to browse the thematic sections and tabs below, where you may discover related content organized under broader subject areas.
        </p>

        {globalSearch.active && (
          <div className="mt-5 border-t border-[var(--border-subtle)] pt-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="font-sans text-sm text-vyoma-blue-deep">
                <strong>{globalSearch.items.length}</strong> topic(s) found.
                {globalSearch.matchMode === 'spelling' && globalSearch.effectiveQuery && (
                  <span className="ml-2 text-charcoal/80">
                    Showing results for <strong>{globalSearch.effectiveQuery}</strong>.
                  </span>
                )}
                {globalSearch.matchMode === 'phonetic' && globalSearch.phoneticLabel && (
                  <span className="ml-2 text-charcoal/80">
                    Showing phonetic matches for <strong>{globalSearch.phoneticLabel}</strong>.
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setGlobalQuery('');
                  setSelectedKeyword('');
                }}
                className="rounded-md border border-[var(--border-subtle)] bg-sky-tint px-3 py-1 font-sans text-xs font-semibold text-vyoma-blue hover:bg-sky-mist"
              >
                Clear Search
              </button>
            </div>

            {globalSearch.items.length === 0 ? (
              <p className="rounded-lg bg-sky-tint/60 p-4 font-sans text-sm text-charcoal/80">
                No matching topics found. Try clearing the keyword filter or browsing the series tabs below.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
                {globalSearch.items.map((item) => (
                  <SearchResultCard
                    key={item.id}
                    item={item}
                    query={globalSearch.effectiveQuery || selectedKeyword}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-card sm:p-6">
        <div role="tablist" aria-label="Series" className="mb-4 flex flex-wrap gap-2">
          {safeSeries.map((s) => {
            const active = s.key === activeSeries?.key;
            return (
              <button
                key={s.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSeriesKey(s.key);
                  const nextCats = (s.categories || []).filter((c) => safeCategories.includes(c));
                  setCategory(nextCats[0]);
                  setSearch('');
                  setPage(1);
                }}
                className={`rounded-lg px-4 py-2.5 font-sans text-sm font-bold transition-colors ${
                  active
                    ? 'bg-vyoma-blue text-white shadow-xs'
                    : 'bg-charcoal text-white/90 hover:bg-vyoma-blue-deep'
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>

        {activeSeries?.description && (
          <p className="mb-5 rounded-lg border border-vyoma-blue/12 bg-sky-tint/70 px-4 py-3 font-sans text-sm leading-relaxed text-charcoal/85 sm:text-[15px]">
            {activeSeries.description}
          </p>
        )}

        <div className="mb-5 flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-4">
          {availableCategoriesForSeries.map((c) => {
            const active = c === effectiveCategory;
            return (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setCategory(c);
                  setSearch('');
                  setPage(1);
                }}
                className={`rounded-full border px-3.5 py-1.5 font-sans text-[13px] font-semibold transition-colors ${
                  active
                    ? 'border-vyoma-blue bg-vyoma-blue text-white shadow-xs'
                    : 'border-charcoal/80 bg-charcoal text-white hover:border-vyoma-blue hover:bg-vyoma-blue-deep'
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>

        {effectiveCategory && (
          <>
            <FormattedCategoryIntro text={activeCategoryMeta.intro} />

            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-sans text-sm text-charcoal">
                <span>Show</span>
                <select
                  aria-label="Entries per page"
                  value={perPage}
                  onChange={(e) => {
                    setPerPage(Number(e.target.value));
                    setPage(1);
                  }}
                  className="rounded-md border border-[var(--border-subtle)] bg-white px-2.5 py-1.5"
                >
                  {PAGE_SIZES.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
                <span>entries</span>
              </div>

              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search in category…"
                aria-label="Search in category"
                className="w-full max-w-[280px] rounded-md border border-[var(--border-subtle)] bg-white px-3.5 py-2 font-sans text-sm text-charcoal"
              />
            </div>

            {all.length === 0 ? (
              <p className="font-sans text-[15px] text-charcoal/70">
                No links are available in this category yet. We welcome suggestions from users.
              </p>
            ) : filtered.length === 0 ? (
              <p className="font-sans text-[15px] text-charcoal/70">
                No entries match your search filter in this category.
              </p>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-[var(--border-subtle)]">
                <table className="w-full border-collapse font-sans text-sm sm:text-[15px]">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] bg-sky-mist/60 text-left">
                      {showTopicCol && (
                        <th className="min-w-[160px] p-3 font-bold text-vyoma-blue-deep">{topicColLabel}</th>
                      )}
                      <th className="min-w-[220px] p-3 font-bold text-vyoma-blue-deep">{linkColLabel}</th>
                      {showDescCol && (
                        <th className="min-w-[220px] p-3 font-bold text-vyoma-blue-deep">{descColLabel}</th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {groups.map((group, gi) =>
                      group.items.map((r, ri) => (
                        <tr
                          key={`${r.link || r.title}-${gi}-${ri}`}
                          className={`border-t border-[var(--border-subtle)] align-top ${
                            gi % 2 === 1 ? 'bg-sky-tint/25' : 'bg-white'
                          }`}
                        >
                          {showTopicCol && (
                            <td className="p-3 font-semibold text-vyoma-blue-deep">
                              {ri === 0 ? group.topic : ''}
                            </td>
                          )}
                          <td className="p-3">
                            {r.link ? (
                              <a href={r.link} target="_blank" rel="noopener noreferrer" className="break-all font-medium text-vyoma-blue hover:underline">
                                {r.title}
                              </a>
                            ) : (
                              <span className="font-medium text-charcoal/90">{r.title}</span>
                            )}
                          </td>
                          {showDescCol && (
                            <td className="p-3 text-charcoal/85">{r.desc || ''}</td>
                          )}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            <p className="mt-4 font-sans text-[13px] text-charcoal/70">
              Showing {rangeStart} to {rangeEnd} of {filtered.length} entries.
            </p>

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
    </div>
  );
}
