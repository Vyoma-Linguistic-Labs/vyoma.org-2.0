'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAdminAuth } from '@/lib/AdminAuthContext';
import { useToast } from '@/components/admin/ui/Toast';

// Decision D-BLOG7: categories is an array from the start (multiple
// categories per post), backed by the small admin-managed list from
// Decision D-BLOG5 — a checkbox per managed category, plus inline category
// creation so authors can add & assign a new category directly in the builder.
export function CategoryMultiSelect({ value, onChange }) {
  const { apiFetch } = useAdminAuth();
  const toast = useToast();
  const [categories, setCategories] = useState(null);
  const [error, setError] = useState(null);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);

  const load = useCallback(() => {
    apiFetch('/admin/blog/categories')
      .then(setCategories)
      .catch((err) => setError(err.message));
  }, [apiFetch]);

  useEffect(() => {
    load();
  }, [load]);

  const selected = value || [];
  const toggle = (name) => {
    onChange(selected.includes(name) ? selected.filter((c) => c !== name) : [...selected, name]);
  };

  const handleAddCategory = async () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    setCreating(true);
    try {
      await apiFetch('/admin/blog/categories', { method: 'POST', body: { name: trimmed } });
      setNewName('');
      setAdding(false);
      await load();
      if (!selected.includes(trimmed)) onChange([...selected, trimmed]);
      toast.success(`Category "${trimmed}" added and selected.`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label className="block font-sans text-xs font-bold text-charcoal/70">Categories</label>
        <button
          type="button"
          onClick={() => setAdding((v) => !v)}
          className="font-sans text-xs font-semibold text-vyoma-blue hover:underline"
        >
          {adding ? 'Close' : '+ New category'}
        </button>
      </div>

      {error && <p className="font-sans text-xs text-red-600">{error}</p>}
      {!categories && !error && <p className="font-sans text-xs text-charcoal/60">Loading…</p>}
      {categories && !categories.length && (
        <p className="mb-2 font-sans text-xs text-charcoal/60">
          No categories yet — click &quot;+ New category&quot; to create one.
        </p>
      )}
      {categories && !!categories.length && (
        <div className="flex flex-wrap gap-1.5">
          {categories.map((c) => {
            const active = selected.includes(c.name);
            return (
              <label
                key={c._id}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-pill border px-2.5 py-1 font-sans text-xs font-medium transition-colors ${
                  active
                    ? 'border-vyoma-blue bg-sky-mist font-semibold text-vyoma-blue-deep'
                    : 'border-[var(--border-subtle)] bg-white text-charcoal hover:border-vyoma-blue/50'
                }`}
              >
                <input type="checkbox" checked={active} onChange={() => toggle(c.name)} className="hidden" />
                {active && <span aria-hidden="true">✓</span>}
                <span>{c.name}</span>
              </label>
            );
          })}
        </div>
      )}

      {adding && (
        <div className="mt-2.5 flex items-center gap-2 rounded-lg border border-vyoma-blue/20 bg-sky-tint/40 p-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddCategory();
              }
            }}
            placeholder="New category name"
            className="flex-1 rounded-md border border-[var(--border-subtle)] bg-white px-2.5 py-1 font-sans text-xs text-charcoal"
          />
          <button
            type="button"
            disabled={creating || !newName.trim()}
            onClick={handleAddCategory}
            className="rounded-md bg-vyoma-blue px-3 py-1 font-sans text-xs font-semibold text-white disabled:opacity-50"
          >
            {creating ? 'Adding…' : 'Add'}
          </button>
        </div>
      )}
    </div>
  );
}
