'use client';

import { useMemo, useState } from 'react';
import { moveArrayItem } from '@/lib/iksPageBlocks.mjs';

const inputClass =
  'w-full rounded-lg border border-[var(--border-subtle)] bg-white px-3 py-2 font-sans text-sm text-charcoal focus:border-vyoma-blue focus:outline-none';
const smallBtn =
  'rounded-md border border-[var(--border-subtle)] bg-white px-2.5 py-1 font-sans text-xs font-semibold text-charcoal transition-colors hover:border-vyoma-blue hover:text-vyoma-blue disabled:opacity-40';

export function WhereIksDirectoryEditor({ series, rows, onChange, compact = false }) {
  const safeSeries = Array.isArray(series) ? series : [];
  const safeRows = rows && typeof rows === 'object' ? rows : {};

  const [selectedSeriesKey, setSelectedSeriesKey] = useState(safeSeries[0]?.key || '');
  const activeSeries = safeSeries.find((s) => s.key === selectedSeriesKey) || safeSeries[0] || null;

  const seriesCats = useMemo(() => activeSeries?.categories || [], [activeSeries]);
  const [selectedCat, setSelectedCat] = useState(seriesCats[0] || '');
  const activeCat = seriesCats.includes(selectedCat) ? selectedCat : seriesCats[0] || '';

  const [newSeriesLabel, setNewSeriesLabel] = useState('');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [renameCatValue, setRenameCatValue] = useState('');
  const [isRenamingCat, setIsRenamingCat] = useState(false);
  const [entrySearch, setEntrySearch] = useState('');

  const emit = (nextSeries, nextRows) => {
    const flatCategories = [];
    const seen = new Set();
    for (const s of nextSeries) {
      for (const c of s.categories || []) {
        if (!seen.has(c)) {
          seen.add(c);
          flatCategories.push(c);
        }
      }
    }
    onChange({ series: nextSeries, categories: flatCategories, rows: nextRows });
  };

  const addSeries = (e) => {
    e.preventDefault();
    const label = newSeriesLabel.trim();
    if (!label) return;
    let baseKey = label.slice(0, 1).toUpperCase().replace(/[^A-Z0-9]/g, '') || 'S';
    let key = baseKey;
    let n = 2;
    while (safeSeries.some((s) => s.key === key)) {
      key = `${baseKey}${n}`;
      n += 1;
    }
    const nextSeries = [...safeSeries, { key, label, categories: [] }];
    emit(nextSeries, safeRows);
    setSelectedSeriesKey(key);
    setNewSeriesLabel('');
  };

  const addCategory = (e) => {
    e.preventDefault();
    const catName = newCategoryName.trim();
    if (!catName || !activeSeries) return;
    if (safeSeries.some((s) => (s.categories || []).includes(catName))) return;
    const nextSeries = safeSeries.map((s) =>
      s.key === activeSeries.key ? { ...s, categories: [...(s.categories || []), catName] } : s
    );
    emit(nextSeries, { ...safeRows, [catName]: safeRows[catName] || [] });
    setSelectedCat(catName);
    setNewCategoryName('');
  };

  const renameCategory = (e) => {
    e.preventDefault();
    const nextName = renameCatValue.trim();
    if (!nextName || !activeCat || !activeSeries) return;
    if (nextName !== activeCat && safeSeries.some((s) => (s.categories || []).includes(nextName))) return;
    const nextSeries = safeSeries.map((s) =>
      s.key === activeSeries.key
        ? { ...s, categories: (s.categories || []).map((c) => (c === activeCat ? nextName : c)) }
        : s
    );
    const nextRows = { ...safeRows };
    const existing = nextRows[activeCat] || [];
    delete nextRows[activeCat];
    nextRows[nextName] = existing;
    emit(nextSeries, nextRows);
    setSelectedCat(nextName);
    setIsRenamingCat(false);
  };

  const deleteCategory = (cat) => {
    if (!activeSeries) return;
    const count = (safeRows[cat] || []).length;
    if (count > 0 && !window.confirm(`Delete category "${cat}" and its ${count} directory items?`)) return;
    const nextSeries = safeSeries.map((s) =>
      s.key === activeSeries.key ? { ...s, categories: (s.categories || []).filter((c) => c !== cat) } : s
    );
    const nextRows = { ...safeRows };
    delete nextRows[cat];
    emit(nextSeries, nextRows);
    if (activeCat === cat) setSelectedCat('');
  };

  const moveCategory = (cat, delta) => {
    if (!activeSeries) return;
    const idx = seriesCats.indexOf(cat);
    const nextSeries = safeSeries.map((s) =>
      s.key === activeSeries.key ? { ...s, categories: moveArrayItem(seriesCats, idx, delta) } : s
    );
    emit(nextSeries, safeRows);
  };

  const catEntries = safeRows[activeCat] || [];
  const filteredEntries = entrySearch.trim()
    ? catEntries
        .map((entry, idx) => ({ entry, idx }))
        .filter(({ entry }) => {
          const q = entrySearch.toLowerCase();
          return (
            (entry.title || '').toLowerCase().includes(q) ||
            (entry.desc || '').toLowerCase().includes(q) ||
            (entry.topic || '').toLowerCase().includes(q) ||
            (entry.link || '').toLowerCase().includes(q)
          );
        })
    : catEntries.map((entry, idx) => ({ entry, idx }));

  const addEntry = () => {
    if (!activeCat) return;
    const nextEntry = { topic: '', title: 'New IKS Resource', desc: '', link: 'https://' };
    emit(safeSeries, { ...safeRows, [activeCat]: [nextEntry, ...catEntries] });
    setEntrySearch('');
  };

  const updateEntry = (idx, updates) => {
    const nextList = [...catEntries];
    nextList[idx] = { ...nextList[idx], ...updates };
    emit(safeSeries, { ...safeRows, [activeCat]: nextList });
  };

  const removeEntry = (idx) => {
    const nextList = catEntries.filter((_, i) => i !== idx);
    emit(safeSeries, { ...safeRows, [activeCat]: nextList });
  };

  const moveEntry = (idx, delta) => {
    emit(safeSeries, { ...safeRows, [activeCat]: moveArrayItem(catEntries, idx, delta) });
  };

  return (
    <div className="space-y-4">
      {/* Series Selector Bar */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-white p-4 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {safeSeries.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => {
                  setSelectedSeriesKey(s.key);
                  setIsRenamingCat(false);
                }}
                className={`rounded-pill px-4 py-1.5 font-sans text-xs font-bold transition-colors sm:text-sm ${
                  activeSeries?.key === s.key
                    ? 'bg-vyoma-blue text-white'
                    : 'border border-[var(--border-subtle)] bg-white text-charcoal hover:border-vyoma-blue'
                }`}
              >
                {s.label} ({(s.categories || []).length})
              </button>
            ))}
          </div>

          <form onSubmit={addSeries} className="flex gap-2">
            <input
              type="text"
              value={newSeriesLabel}
              onChange={(e) => setNewSeriesLabel(e.target.value)}
              placeholder="New Series Label"
              className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 font-sans text-xs text-charcoal"
            />
            <button
              type="submit"
              disabled={!newSeriesLabel.trim()}
              className="rounded-lg border border-vyoma-blue px-3 py-1.5 font-sans text-xs font-semibold text-vyoma-blue hover:bg-sky-mist/40 disabled:opacity-40"
            >
              + Series
            </button>
          </form>
        </div>
      </div>

      <div className={compact ? 'grid grid-cols-1 gap-4' : 'grid grid-cols-1 gap-6 lg:grid-cols-12'}>
        {/* Categories in Selected Series */}
        <div className={`rounded-xl border border-[var(--border-subtle)] bg-white p-4 shadow-card ${compact ? '' : 'lg:col-span-4'}`}>
          <h3 className="font-sans text-sm font-bold text-vyoma-blue-deep">
            Categories in {activeSeries?.label || 'Series'} ({seriesCats.length})
          </h3>

          <form onSubmit={addCategory} className="mt-3 flex gap-2">
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="New category title"
              className={inputClass}
            />
            <button
              type="submit"
              disabled={!newCategoryName.trim() || !activeSeries}
              className="shrink-0 rounded-lg bg-vyoma-blue px-3 py-2 font-sans text-xs font-semibold text-white hover:bg-vyoma-blue-deep disabled:opacity-40"
            >
              + Add
            </button>
          </form>

          <ul className="mt-4 flex max-h-[520px] flex-col gap-1.5 overflow-y-auto pr-1">
            {seriesCats.map((cat, idx) => {
              const count = (safeRows[cat] || []).length;
              const isSelected = cat === activeCat;
              return (
                <li
                  key={cat}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 ${
                    isSelected ? 'border-amber-gold bg-amber-gold/10' : 'border-[var(--border-subtle)] bg-white hover:bg-sky-tint/40'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCat(cat);
                      setIsRenamingCat(false);
                    }}
                    className="min-w-0 flex-1 text-left"
                  >
                    <span className="block truncate font-sans text-xs font-semibold text-vyoma-blue-deep sm:text-sm">{cat}</span>
                    <span className="font-sans text-[11px] text-charcoal/60">{count} resources</span>
                  </button>
                  <div className="flex shrink-0 items-center gap-1">
                    <button type="button" disabled={idx === 0} onClick={() => moveCategory(cat, -1)} className={smallBtn}>
                      ↑
                    </button>
                    <button
                      type="button"
                      disabled={idx === seriesCats.length - 1}
                      onClick={() => moveCategory(cat, 1)}
                      className={smallBtn}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCategory(cat)}
                      className="rounded-md border border-red-200 px-2 py-1 font-sans text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      ✕
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Entries in Active Category */}
        <div className={`rounded-xl border border-[var(--border-subtle)] bg-white p-4 shadow-card ${compact ? '' : 'lg:col-span-8'}`}>
          {!activeCat ? (
            <p className="font-sans text-sm text-charcoal/70">Select or add a category on the left to manage its resources.</p>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
                <div>
                  {isRenamingCat ? (
                    <form onSubmit={renameCategory} className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={renameCatValue}
                        onChange={(e) => setRenameCatValue(e.target.value)}
                        className="rounded-lg border border-vyoma-blue px-2.5 py-1 font-sans text-sm font-semibold"
                      />
                      <button type="submit" className="rounded-md bg-vyoma-blue px-3 py-1 font-sans text-xs font-semibold text-white">
                        Save
                      </button>
                      <button type="button" onClick={() => setIsRenamingCat(false)} className={smallBtn}>
                        Cancel
                      </button>
                    </form>
                  ) : (
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-lg font-bold text-vyoma-blue-deep">{activeCat}</h3>
                      <button
                        type="button"
                        onClick={() => {
                          setRenameCatValue(activeCat);
                          setIsRenamingCat(true);
                        }}
                        className={smallBtn}
                      >
                        Rename
                      </button>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={addEntry}
                  className="rounded-lg bg-vyoma-blue px-3.5 py-2 font-sans text-xs font-semibold text-white hover:bg-vyoma-blue-deep"
                >
                  + Add IKS Resource
                </button>
              </div>

              <div className="mt-3">
                <input
                  type="search"
                  value={entrySearch}
                  onChange={(e) => setEntrySearch(e.target.value)}
                  placeholder="Search this category by title, topic, description, or URL..."
                  className={inputClass}
                />
              </div>

              <div className="mt-4 max-h-[560px] space-y-3 overflow-y-auto pr-1">
                {filteredEntries.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-[var(--border-subtle)] p-6 text-center font-sans text-sm text-charcoal/65">
                    No resources found in this category. Click &ldquo;+ Add IKS Resource&rdquo; to add one.
                  </p>
                ) : (
                  filteredEntries.map(({ entry, idx }) => (
                    <div key={`${activeCat}-${idx}`} className="space-y-2.5 rounded-lg border border-[var(--border-subtle)] bg-sky-tint/25 p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-sans text-xs font-bold text-vyoma-blue">Resource #{idx + 1}</span>
                        <div className="flex gap-1">
                          <button type="button" disabled={idx === 0} onClick={() => moveEntry(idx, -1)} className={smallBtn}>
                            ↑
                          </button>
                          <button
                            type="button"
                            disabled={idx === catEntries.length - 1}
                            onClick={() => moveEntry(idx, 1)}
                            className={smallBtn}
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            onClick={() => removeEntry(idx)}
                            className="rounded-md border border-red-200 bg-white px-2.5 py-1 font-sans text-xs font-semibold text-red-600 hover:bg-red-50"
                          >
                            Delete
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block font-sans text-[11px] font-bold uppercase text-charcoal/60">Title / Portal Name *</label>
                          <input
                            type="text"
                            value={entry.title || ''}
                            onChange={(e) => updateEntry(idx, { title: e.target.value })}
                            placeholder="Portal or book title"
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className="mb-1 block font-sans text-[11px] font-bold uppercase text-charcoal/60">Topic Sub-group</label>
                          <input
                            type="text"
                            value={entry.topic || ''}
                            onChange={(e) => updateEntry(idx, { topic: e.target.value })}
                            placeholder="e.g. Aggregators, Etymology (or blank)"
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block font-sans text-[11px] font-bold uppercase text-charcoal/60">Link URL</label>
                        <input
                          type="url"
                          value={entry.link || ''}
                          onChange={(e) => updateEntry(idx, { link: e.target.value })}
                          placeholder="https://..."
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className="mb-1 block font-sans text-[11px] font-bold uppercase text-charcoal/60">Description</label>
                        <textarea
                          rows={2}
                          value={entry.desc || ''}
                          onChange={(e) => updateEntry(idx, { desc: e.target.value })}
                          placeholder="Helpful description of what the user will find at this link"
                          className={inputClass}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
