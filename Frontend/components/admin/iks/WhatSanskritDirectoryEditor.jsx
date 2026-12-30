'use client';

import { useState } from 'react';
import { moveArrayItem } from '@/lib/iksPageBlocks.mjs';

const inputClass =
  'w-full rounded-lg border border-[var(--border-subtle)] bg-white px-3 py-2 font-sans text-sm text-charcoal focus:border-vyoma-blue focus:outline-none';
const smallBtn =
  'rounded-md border border-[var(--border-subtle)] bg-white px-2.5 py-1 font-sans text-xs font-semibold text-charcoal transition-colors hover:border-vyoma-blue hover:text-vyoma-blue disabled:opacity-40';

export function WhatSanskritDirectoryEditor({ categories, rows, onChange, compact = false }) {
  const safeCategories = Array.isArray(categories) ? categories : [];
  const safeRows = rows && typeof rows === 'object' ? rows : {};

  const [selectedCat, setSelectedCat] = useState(safeCategories[0] || '');
  const activeCat = safeCategories.includes(selectedCat) ? selectedCat : safeCategories[0] || '';
  const [newCategoryName, setNewCategoryName] = useState('');
  const [renameValue, setRenameValue] = useState('');
  const [isRenaming, setIsRenaming] = useState(false);
  const [entrySearch, setEntrySearch] = useState('');

  const addCategory = (e) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed || safeCategories.includes(trimmed)) return;
    onChange({
      categories: [...safeCategories, trimmed],
      rows: { ...safeRows, [trimmed]: [] },
    });
    setSelectedCat(trimmed);
    setNewCategoryName('');
  };

  const renameActiveCategory = (e) => {
    e.preventDefault();
    const nextName = renameValue.trim();
    if (!nextName || !activeCat) return;
    if (nextName !== activeCat && safeCategories.includes(nextName)) return;
    const nextCategories = safeCategories.map((c) => (c === activeCat ? nextName : c));
    const nextRows = { ...safeRows };
    const existingList = nextRows[activeCat] || [];
    delete nextRows[activeCat];
    nextRows[nextName] = existingList;
    onChange({ categories: nextCategories, rows: nextRows });
    setSelectedCat(nextName);
    setIsRenaming(false);
  };

  const deleteCategory = (cat) => {
    const count = (safeRows[cat] || []).length;
    if (count > 0 && !window.confirm(`Delete category "${cat}" and its ${count} course entries?`)) return;
    const nextCategories = safeCategories.filter((c) => c !== cat);
    const nextRows = { ...safeRows };
    delete nextRows[cat];
    onChange({ categories: nextCategories, rows: nextRows });
    if (activeCat === cat) setSelectedCat(nextCategories[0] || '');
  };

  const moveCategory = (cat, delta) => {
    const idx = safeCategories.indexOf(cat);
    onChange({ categories: moveArrayItem(safeCategories, idx, delta), rows: safeRows });
  };

  const catEntries = safeRows[activeCat] || [];
  const filteredEntries = entrySearch.trim()
    ? catEntries
        .map((entry, idx) => ({ entry, idx }))
        .filter(({ entry }) => {
          const q = entrySearch.toLowerCase();
          return (
            (entry.title || '').toLowerCase().includes(q) ||
            (entry.subcategory || '').toLowerCase().includes(q) ||
            (entry.link || '').toLowerCase().includes(q)
          );
        })
    : catEntries.map((entry, idx) => ({ entry, idx }));

  const addEntry = () => {
    if (!activeCat) return;
    const nextEntry = { subcategory: '', title: 'New Course / Resource', link: 'https://www.sanskritfromhome.org/', description: '', badge: '' };
    onChange({
      categories: safeCategories,
      rows: { ...safeRows, [activeCat]: [nextEntry, ...catEntries] },
    });
    setEntrySearch('');
  };

  const updateEntry = (idx, updates) => {
    const nextList = [...catEntries];
    nextList[idx] = { ...nextList[idx], ...updates };
    onChange({ categories: safeCategories, rows: { ...safeRows, [activeCat]: nextList } });
  };

  const removeEntry = (idx) => {
    const nextList = catEntries.filter((_, i) => i !== idx);
    onChange({ categories: safeCategories, rows: { ...safeRows, [activeCat]: nextList } });
  };

  const moveEntry = (idx, delta) => {
    onChange({
      categories: safeCategories,
      rows: { ...safeRows, [activeCat]: moveArrayItem(catEntries, idx, delta) },
    });
  };

  return (
    <div className={compact ? 'grid grid-cols-1 gap-4' : 'grid grid-cols-1 gap-6 lg:grid-cols-12'}>
      {/* Left: Categories */}
      <div className={`rounded-xl border border-[var(--border-subtle)] bg-white p-4 shadow-card ${compact ? '' : 'lg:col-span-4'}`}>
        <h3 className="font-sans text-sm font-bold text-vyoma-blue-deep">Shastra Categories ({safeCategories.length})</h3>
        <p className="mt-0.5 font-sans text-xs text-charcoal/65">Pick a category tab to manage its courses &amp; links.</p>

        <form onSubmit={addCategory} className="mt-3 flex gap-2">
          <input
            type="text"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            placeholder="New category name"
            className={inputClass}
          />
          <button
            type="submit"
            disabled={!newCategoryName.trim()}
            className="shrink-0 rounded-lg bg-vyoma-blue px-3 py-2 font-sans text-xs font-semibold text-white hover:bg-vyoma-blue-deep disabled:opacity-40"
          >
            + Add
          </button>
        </form>

        <ul className="mt-4 flex flex-col gap-1.5">
          {safeCategories.map((cat, idx) => {
            const count = (safeRows[cat] || []).length;
            const active = cat === activeCat;
            return (
              <li
                key={cat}
                className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 ${
                  active ? 'border-vyoma-blue bg-sky-mist/60' : 'border-[var(--border-subtle)] bg-white hover:bg-sky-tint/40'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCat(cat);
                    setIsRenaming(false);
                  }}
                  className="min-w-0 flex-1 text-left"
                >
                  <span className="block truncate font-sans text-sm font-semibold text-vyoma-blue-deep">{cat}</span>
                  <span className="font-sans text-[11px] text-charcoal/60">{count} entries</span>
                </button>
                <div className="flex shrink-0 items-center gap-1">
                  <button type="button" disabled={idx === 0} onClick={() => moveCategory(cat, -1)} className={smallBtn} title="Move up">
                    ↑
                  </button>
                  <button
                    type="button"
                    disabled={idx === safeCategories.length - 1}
                    onClick={() => moveCategory(cat, 1)}
                    className={smallBtn}
                    title="Move down"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCategory(cat)}
                    className="rounded-md border border-red-200 px-2 py-1 font-sans text-xs font-semibold text-red-600 hover:bg-red-50"
                    title="Delete category"
                  >
                    ✕
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Right: Entries for Active Category */}
      <div className={`rounded-xl border border-[var(--border-subtle)] bg-white p-4 shadow-card ${compact ? '' : 'lg:col-span-8'}`}>
        {!activeCat ? (
          <p className="font-sans text-sm text-charcoal/70">Add a category on the left to start adding links.</p>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
              <div>
                {isRenaming ? (
                  <form onSubmit={renameActiveCategory} className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      className="rounded-lg border border-vyoma-blue px-2.5 py-1 font-sans text-sm font-semibold"
                    />
                    <button type="submit" className="rounded-md bg-vyoma-blue px-3 py-1 font-sans text-xs font-semibold text-white">
                      Save Name
                    </button>
                    <button type="button" onClick={() => setIsRenaming(false)} className={smallBtn}>
                      Cancel
                    </button>
                  </form>
                ) : (
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-lg font-bold text-vyoma-blue-deep">{activeCat}</h3>
                    <button
                      type="button"
                      onClick={() => {
                        setRenameValue(activeCat);
                        setIsRenaming(true);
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
                + Add Course / Link
              </button>
            </div>

            <div className="mt-3">
              <input
                type="search"
                value={entrySearch}
                onChange={(e) => setEntrySearch(e.target.value)}
                placeholder="Filter entries by title, subcategory, or URL..."
                className={inputClass}
              />
            </div>

            <div className="mt-4 space-y-3">
              {filteredEntries.length === 0 ? (
                <p className="rounded-lg border border-dashed border-[var(--border-subtle)] p-6 text-center font-sans text-sm text-charcoal/65">
                  No entries match. Click &ldquo;+ Add Course / Link&rdquo; above to create one.
                </p>
              ) : (
                filteredEntries.map(({ entry, idx }) => (
                  <div key={`${activeCat}-${idx}`} className="space-y-2.5 rounded-lg border border-[var(--border-subtle)] bg-sky-tint/25 p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-sans text-xs font-bold text-vyoma-blue">Entry #{idx + 1}</span>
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
                        <label className="mb-1 block font-sans text-[11px] font-bold uppercase text-charcoal/60">Course / Video Title *</label>
                        <input
                          type="text"
                          value={entry.title || ''}
                          onChange={(e) => updateEntry(idx, { title: e.target.value })}
                          placeholder="e.g. Learn to Chant Ashtadhyayi"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block font-sans text-[11px] font-bold uppercase text-charcoal/60">Subcategory / Topic Group</label>
                        <input
                          type="text"
                          value={entry.subcategory || ''}
                          onChange={(e) => updateEntry(idx, { subcategory: e.target.value })}
                          placeholder="e.g. Vyakarna, Yoga (or leave blank)"
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      <div className="sm:col-span-2">
                        <label className="mb-1 block font-sans text-[11px] font-bold uppercase text-charcoal/60">Link URL</label>
                        <input
                          type="url"
                          value={entry.link || ''}
                          onChange={(e) => updateItemUrlSafe(idx, e.target.value, updateEntry)}
                          placeholder="https://www.sanskritfromhome.org/..."
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block font-sans text-[11px] font-bold uppercase text-charcoal/60">Badge (Optional)</label>
                        <input
                          type="text"
                          value={entry.badge || ''}
                          onChange={(e) => updateEntry(idx, { badge: e.target.value })}
                          placeholder="e.g. Free Course"
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block font-sans text-[11px] font-bold uppercase text-charcoal/60">Short Note (Optional)</label>
                      <input
                        type="text"
                        value={entry.description || ''}
                        onChange={(e) => updateEntry(idx, { description: e.target.value })}
                        placeholder="Optional summary shown below the course title"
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
  );
}

function updateItemUrlSafe(idx, value, updateEntry) {
  updateEntry(idx, { link: value });
}
