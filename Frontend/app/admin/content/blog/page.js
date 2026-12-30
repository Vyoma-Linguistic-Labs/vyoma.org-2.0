'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAdminAuth } from '@/lib/AdminAuthContext';
import { RequireAdminAuth } from '@/components/admin/RequireAdminAuth';
import { useToast } from '@/components/admin/ui/Toast';
import { Table } from '@/components/admin/ui/Table';
import { StateBlock } from '@/components/admin/ui/StateBlock';
import { Pagination } from '@/components/admin/ui/Pagination';
import { canToggleFeatured, featuredButtonLabel, featuredRequestBody, isFeatured } from '@/lib/blogFeatured';

const LIMIT = 20;

function CategoriesPanel() {
  const { apiFetch, syncFrontendCache } = useAdminAuth();
  const toast = useToast();
  const [categories, setCategories] = useState(null);
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(() => {
    apiFetch('/admin/blog/categories').then(setCategories).catch((err) => toast.error(err.message));
  }, [apiFetch, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    try {
      await apiFetch('/admin/blog/categories', { method: 'POST', body: { name: newName.trim() } });
      setNewName('');
      toast.success('Category added.');
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCreating(false);
    }
  };

  const handleRename = async (cat, name) => {
    if (!name.trim() || name.trim() === cat.name) return;
    setBusyId(cat._id);
    try {
      await apiFetch(`/admin/blog/categories/${cat._id}`, { method: 'PATCH', body: { name: name.trim() } });
      await syncFrontendCache?.('clear').catch(() => {});
      toast.success('Category renamed — every post using it was updated too.');
      load();
    } catch (err) {
      toast.error(err.message);
      load();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mb-6 rounded-xl border border-[var(--border-subtle)] bg-white p-4 shadow-xs">
      <h2 className="mb-2 font-sans text-sm font-bold text-charcoal">Categories</h2>
      <p className="mb-3 font-sans text-xs text-charcoal/60">
        Renaming a category updates every post that uses it. Categories can also be added directly while building any post.
      </p>
      <StateBlock loading={!categories} empty={categories && !categories.length} emptyMessage="No categories yet.">
        <div className="mb-3 flex flex-wrap gap-2">
          {categories?.map((c) => (
            <input
              key={c._id}
              type="text"
              defaultValue={c.name}
              disabled={busyId === c._id}
              onBlur={(e) => handleRename(c, e.target.value)}
              className="w-40 rounded-md border border-[var(--border-subtle)] px-2 py-1 font-sans text-xs text-charcoal disabled:opacity-60"
            />
          ))}
        </div>
      </StateBlock>
      <form onSubmit={handleCreate} className="flex flex-wrap gap-2">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New category name"
          className="w-52 rounded-md border border-[var(--border-subtle)] px-2.5 py-1.5 font-sans text-sm text-charcoal"
        />
        <button
          type="submit"
          disabled={creating || !newName.trim()}
          className="rounded-md border border-vyoma-blue px-3 py-1.5 font-sans text-xs font-semibold text-vyoma-blue hover:bg-sky-tint disabled:opacity-50"
        >
          {creating ? 'Adding…' : 'Add category'}
        </button>
      </form>
    </div>
  );
}

function BlogListContent() {
  const { apiFetch, apiFetchWithMeta } = useAdminAuth();
  const toast = useToast();
  const router = useRouter();
  const [posts, setPosts] = useState(null);
  const [meta, setMeta] = useState({ page: 1, limit: LIMIT, total: 0 });
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');

  const load = useCallback(
    async (page = 1, status = statusFilter) => {
      try {
        const qs = new URLSearchParams({ page: String(page), limit: String(LIMIT) });
        if (status) qs.set('status', status);
        const { data, meta: m } = await apiFetchWithMeta(`/admin/blog?${qs.toString()}`);
        setPosts(data);
        setMeta(m);
      } catch (err) {
        setError(err.message);
      }
    },
    [apiFetchWithMeta, statusFilter]
  );

  useEffect(() => {
    load(1, statusFilter);
  }, [load, statusFilter]);

  const [featuringId, setFeaturingId] = useState(null);
  const handleToggleFeatured = async (post) => {
    setFeaturingId(post._id);
    try {
      const updated = await apiFetch(`/admin/blog/${post._id}/featured`, { method: 'PATCH', body: featuredRequestBody(!isFeatured(post)) });
      setPosts((list) => list.map((p) => (p._id === post._id ? { ...p, featured: updated.featured, featuredAt: updated.featuredAt, featuredBy: updated.featuredBy } : p)));
      toast.success(updated.featured ? 'Post featured.' : 'Post no longer featured.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setFeaturingId(null);
    }
  };

  return (
    <div className="mx-auto mt-8 max-w-[1040px] px-4 pb-16">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-gradient-to-r from-sky-mist/60 via-white to-sky-tint/60 p-5 shadow-xs">
        <div>
          <h1 className="font-display text-2xl font-bold text-vyoma-blue-deep">Blog Builder &amp; Articles</h1>
          <p className="mt-1 font-sans text-sm text-charcoal/70">
            Create new articles with the visual block builder &amp; live preview, or click any post below to edit.
          </p>
        </div>
        <Link
          href="/admin/content/blog/new"
          className="inline-flex items-center gap-2 rounded-xl bg-vyoma-blue px-5 py-2.5 font-sans text-sm font-bold text-white shadow-card transition-all hover:bg-vyoma-blue-deep"
        >
          <span>+ New Blog Post</span>
        </Link>
      </div>

      <CategoriesPanel />

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-white p-0.5">
          {[
            { value: '', label: 'All Posts' },
            { value: 'published', label: 'Published' },
            { value: 'draft', label: 'Drafts' },
          ].map((opt) => (
            <button
              key={opt.value || 'all'}
              type="button"
              onClick={() => setStatusFilter(opt.value)}
              className={`rounded-md px-3 py-1 font-sans text-xs font-semibold transition-colors ${
                statusFilter === opt.value ? 'bg-vyoma-blue text-white' : 'text-charcoal hover:text-vyoma-blue'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <span className="font-sans text-xs text-charcoal/60">{meta.total} total posts</span>
      </div>

      <StateBlock loading={!posts && !error} error={error} empty={posts && !posts.length} emptyMessage="No posts yet — click + New Blog Post to build one.">
        <Table
          columns={[
            { key: 'title', label: 'Title', render: (p) => p.draftData?.title || p.data?.title || '(untitled)' },
            {
              key: 'status',
              label: 'Status',
              render: (p) => (
                <span className={`rounded-pill px-2 py-0.5 font-sans text-xs font-semibold ${p.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-charcoal/10 text-charcoal'}`}>
                  {p.status}
                </span>
              ),
            },
            { key: 'categories', label: 'Categories', render: (p) => (p.draftData?.categories || p.data?.categories || []).join(', ') || '—' },
            {
              key: 'featured',
              label: 'Featured',
              render: (p) =>
                canToggleFeatured(p) ? (
                  <button
                    type="button"
                    aria-pressed={isFeatured(p)}
                    disabled={featuringId === p._id}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleFeatured(p);
                    }}
                    className={`rounded-md border px-2 py-0.5 font-sans text-xs font-semibold disabled:opacity-60 ${isFeatured(p) ? 'border-amber-gold bg-amber-gold/20 text-charcoal' : 'border-vyoma-blue/40 text-vyoma-blue'}`}
                  >
                    {featuringId === p._id ? 'Saving…' : featuredButtonLabel(p)}
                  </button>
                ) : (
                  <span className="font-sans text-xs text-charcoal/50" title="Publish the post to feature it">
                    —
                  </span>
                ),
            },
            { key: 'updatedAt', label: 'Updated', render: (p) => new Date(p.updatedAt).toLocaleDateString() },
          ]}
          rows={posts || []}
          rowKey={(p) => p._id}
          onRowClick={(p) => router.push(`/admin/content/blog/${p._id}`)}
        />
        <Pagination page={meta.page} limit={meta.limit} total={meta.total} onPageChange={(p) => load(p, statusFilter)} />
      </StateBlock>
    </div>
  );
}

export default function BlogListPage() {
  return (
    <RequireAdminAuth>
      <BlogListContent />
    </RequireAdminAuth>
  );
}
