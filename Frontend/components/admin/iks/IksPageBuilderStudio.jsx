'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useAdminAuth } from '@/lib/AdminAuthContext';
import { hasPermission } from '@/lib/adminAccess';
import { useToast } from '@/components/admin/ui/Toast';
import { Button } from '@/components/common/Button';
import { ImageField } from '@/components/admin/ui/ImageField';
import {
  IKS_BLOCK_CATALOG,
  createDefaultBlock,
  duplicateBlock,
  moveArrayItem,
  splitBlocksByPlacement,
} from '@/lib/iksPageBlocks.mjs';
import { IksBlockEditorCard } from './IksBlockEditorCard';
import { WhatSanskritDirectoryEditor } from './WhatSanskritDirectoryEditor';
import { WhereIksDirectoryEditor } from './WhereIksDirectoryEditor';
import { PageHero } from '@/components/sections/PageHero';
import { IksPageBlocks } from '@/components/sections/media/IksPageBlocks';
import { WhatSanskritTabs } from '@/components/sections/media/WhatSanskritTabs';
import { WhereIksExplorer } from '@/components/sections/media/WhereIksExplorer';

const SECTION_CONFIG = {
  'what-sanskrit': {
    label: 'What Sanskrit?',
    publicPath: '/media/what-sanskrit',
    studioPath: '/admin/content/what-sanskrit',
    otherPath: '/admin/content/where-iks',
    otherLabel: 'Switch to Where IKS Builder →',
    description: 'Manage page blocks, images, stories, Shastra categories, and Vyoma course links.',
  },
  'where-iks': {
    label: 'Where IKS',
    publicPath: '/media/where-iks',
    studioPath: '/admin/content/where-iks',
    otherPath: '/admin/content/what-sanskrit',
    otherLabel: 'Switch to What Sanskrit? Builder →',
    description: 'Manage page blocks, images, IKS Series/Categories, and O-MANTRI resource entries.',
  },
};

const TABS = [
  { key: 'blocks', label: '1. Page Builder & Blocks' },
  { key: 'directory', label: '2. Directory & Links' },
  { key: 'header', label: '3. Page Header & Intro' },
];

export function IksPageBuilderStudio({ section }) {
  const cfg = SECTION_CONFIG[section];
  const { apiFetch, profile, syncFrontendCache } = useAdminAuth();
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [busy, setBusy] = useState(null); // 'draft' | 'publish' | null
  const [activeTab, setActiveTab] = useState('blocks');
  const [placementFilter, setPlacementFilter] = useState('all'); // 'all' | 'above' | 'below'
  const [newPlacement, setNewPlacement] = useState('above');
  const [previewOpen, setPreviewOpen] = useState(false);

  const [serverMeta, setServerMeta] = useState({ hasUnpublishedDraft: false, status: 'published', revisions: [] });
  const [draft, setDraft] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [loadTick, setLoadTick] = useState(0);

  const canWrite = hasPermission(profile, 'iks:write') || hasPermission(profile, 'content:write');
  const canPublish = hasPermission(profile, 'iks:publish') || hasPermission(profile, 'content:write');

  const loadSection = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await apiFetch(`/admin/iks-studio/${section}`);
      setDraft(data.draft);
      setServerMeta({
        status: data.status || 'published',
        hasUnpublishedDraft: Boolean(data.hasUnpublishedDraft),
        revisions: Array.isArray(data.revisions) ? data.revisions : [],
      });
      setDirty(false);
      setLoadTick((n) => n + 1);
    } catch (err) {
      setLoadError(err.message || 'Could not load section data.');
    } finally {
      setLoading(false);
    }
  }, [apiFetch, section]);

  useEffect(() => {
    loadSection();
  }, [loadSection]);

  const updateDraft = (updater) => {
    setDraft((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
      return next;
    });
    setDirty(true);
  };

  const handleSaveDraft = async () => {
    if (!draft || !canWrite) return;
    setBusy('draft');
    try {
      const data = await apiFetch(`/admin/iks-studio/${section}/draft`, {
        method: 'PUT',
        body: draft,
      });
      setDraft(data.draft);
      setServerMeta((prev) => ({
        ...prev,
        status: data.status || prev.status,
        hasUnpublishedDraft: Boolean(data.hasUnpublishedDraft),
      }));
      setDirty(false);
      toast.success('Draft saved safely.');
    } catch (err) {
      toast.error(err.message || 'Could not save draft.');
    } finally {
      setBusy(null);
    }
  };

  const handlePublish = async () => {
    if (!draft || !canPublish) return;
    setBusy('publish');
    try {
      const data = await apiFetch(`/admin/iks-studio/${section}/publish`, {
        method: 'POST',
        body: draft,
      });
      await syncFrontendCache?.('clear').catch(() => {});
      setDraft(data.draft);
      setServerMeta({
        status: data.status || 'published',
        hasUnpublishedDraft: false,
        revisions: Array.isArray(data.revisions) ? data.revisions : [],
      });
      setDirty(false);
      toast.success(`${cfg.label} published live!`);
    } catch (err) {
      toast.error(err.message || 'Could not publish changes.');
    } finally {
      setBusy(null);
    }
  };

  const blocks = draft?.blocks || [];
  const filteredBlocks = blocks
    .map((block, index) => ({ block, index }))
    .filter(({ block }) => placementFilter === 'all' || (block.placement || 'above') === placementFilter);

  const addBlock = (type) => {
    const newBlock = createDefaultBlock(type, newPlacement);
    updateDraft((prev) => ({ ...prev, blocks: [...(prev?.blocks || []), newBlock] }));
    toast.success(`Added ${IKS_BLOCK_CATALOG.find((c) => c.type === type)?.label || 'block'}.`);
  };

  const updateBlock = (index, nextBlock) => {
    updateDraft((prev) => {
      const next = [...(prev?.blocks || [])];
      next[index] = nextBlock;
      return { ...prev, blocks: next };
    });
  };

  const moveBlock = (index, delta) => {
    updateDraft((prev) => ({ ...prev, blocks: moveArrayItem(prev?.blocks || [], index, delta) }));
  };

  const copyBlock = (index) => {
    updateDraft((prev) => {
      const list = [...(prev?.blocks || [])];
      list.splice(index + 1, 0, duplicateBlock(list[index]));
      return { ...prev, blocks: list };
    });
  };

  const deleteBlock = (index) => {
    if (!window.confirm('Remove this content block?')) return;
    updateDraft((prev) => ({ ...prev, blocks: (prev?.blocks || []).filter((_, i) => i !== index) }));
  };

  const meta = draft?.meta || { eyebrow: 'Media', title: cfg.label, body: [''], heroImage: null };
  const previewSplit = splitBlocksByPlacement(blocks);

  return (
    <div className="mx-auto max-w-[1180px] px-4 py-6 pb-16 sm:px-6">
      {/* Studio Header Bar */}
      <div className="mb-6 rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-card">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-pill bg-sky-mist px-2.5 py-0.5 font-sans text-[11px] font-bold uppercase tracking-wider text-vyoma-blue">
                IKS Visual Page Studio
              </span>
              {dirty ? (
                <span className="rounded-pill bg-amber-gold/25 px-2.5 py-0.5 font-sans text-xs font-bold text-charcoal">
                  Unsaved changes
                </span>
              ) : serverMeta.hasUnpublishedDraft ? (
                <span className="rounded-pill bg-amber-gold/20 px-2.5 py-0.5 font-sans text-xs font-semibold text-charcoal">
                  Saved draft pending publish
                </span>
              ) : (
                <span className="rounded-pill bg-green-100 px-2.5 py-0.5 font-sans text-xs font-bold text-green-700">
                  Live &amp; up to date
                </span>
              )}
            </div>
            <h1 className="mt-2 font-display text-2xl font-bold text-vyoma-blue-deep sm:text-3xl">{cfg.label}</h1>
            <p className="mt-1 font-sans text-sm text-charcoal/75">{cfg.description}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={cfg.otherPath}
              className="rounded-lg border border-[var(--border-subtle)] bg-sky-tint/60 px-3 py-2 font-sans text-xs font-semibold text-vyoma-blue hover:bg-sky-mist"
            >
              {cfg.otherLabel}
            </Link>
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              disabled={!draft}
              className="rounded-lg border border-vyoma-blue/40 bg-white px-3.5 py-2 font-sans text-sm font-semibold text-vyoma-blue hover:bg-sky-mist/40 disabled:opacity-40"
            >
              Preview Page
            </button>
            <a
              href={cfg.publicPath}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-[var(--border-subtle)] bg-white px-3.5 py-2 font-sans text-sm font-semibold text-charcoal hover:border-vyoma-blue"
            >
              Live Page ↗
            </a>
            {canWrite && (
              <Button type="button" variant="solid" loading={busy === 'draft'} disabled={busy != null || !draft} onClick={handleSaveDraft}>
                {busy === 'draft' ? 'Saving…' : 'Save Draft'}
              </Button>
            )}
            {canPublish && (
              <Button
                type="button"
                variant="admin-success"
                loading={busy === 'publish'}
                disabled={busy != null || !draft}
                onClick={handlePublish}
              >
                {busy === 'publish' ? 'Publishing…' : 'Publish Live'}
              </Button>
            )}
          </div>
        </div>
      </div>

      {loading && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-white p-8 text-center font-sans text-sm text-charcoal/70 shadow-card">
          Loading {cfg.label} studio…
        </div>
      )}

      {loadError && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 font-sans text-sm text-red-700">
          {loadError}
          <button
            type="button"
            onClick={loadSection}
            className="ml-3 rounded-md border border-red-300 bg-white px-3 py-1 font-semibold hover:bg-red-50"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !loadError && draft && (
        <>
          {/* Section Tabs */}
          <div className="mb-6 flex flex-wrap gap-2">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setActiveTab(t.key)}
                className={`rounded-xl px-4 py-2.5 font-sans text-sm font-bold transition-colors ${
                  activeTab === t.key
                    ? 'bg-vyoma-blue text-white shadow-sm'
                    : 'border border-[var(--border-subtle)] bg-white text-charcoal hover:border-vyoma-blue'
                }`}
              >
                {t.label}
                {t.key === 'blocks' && (
                  <span className={`ml-2 rounded-pill px-2 py-0.5 text-xs ${activeTab === t.key ? 'bg-white/20 text-white' : 'bg-sky-mist text-vyoma-blue'}`}>
                    {blocks.length}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* TAB 1: PAGE BUILDER & BLOCKS */}
          {activeTab === 'blocks' && (
            <div className="space-y-6">
              {/* Block Palette */}
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-card">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-vyoma-blue-deep">Add a Content Block</h2>
                    <p className="font-sans text-xs text-charcoal/70">
                      Click any block below to add text, uploaded images, highlight cards, galleries, videos, or announcements without writing any code.
                    </p>
                  </div>
                  <label className="flex items-center gap-2 font-sans text-xs font-bold uppercase text-charcoal/70">
                    Insert new block:
                    <select
                      value={newPlacement}
                      onChange={(e) => setNewPlacement(e.target.value)}
                      className="rounded-lg border border-[var(--border-subtle)] bg-white px-2.5 py-1.5 font-sans text-xs font-semibold normal-case text-charcoal"
                    >
                      <option value="above">Above Directory</option>
                      <option value="below">Below Directory</option>
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  {IKS_BLOCK_CATALOG.map((item) => (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() => addBlock(item.type)}
                      className="flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-sky-tint/35 p-3 text-left transition-all hover:border-vyoma-blue hover:bg-sky-mist/60"
                    >
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-vyoma-blue font-sans text-sm font-bold text-white">
                        {item.icon}
                      </span>
                      <span className="min-w-0">
                        <span className="block font-sans text-sm font-bold text-vyoma-blue-deep">+ {item.label}</span>
                        <span className="mt-0.5 block font-sans text-[11px] leading-snug text-charcoal/70">{item.hint}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Placement Filter & Block List */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-vyoma-blue-deep">
                  Page Blocks ({blocks.length})
                </h2>
                <div className="flex gap-1.5">
                  {[
                    { key: 'all', label: `All (${blocks.length})` },
                    { key: 'above', label: `Above Directory (${blocks.filter((b) => (b.placement || 'above') === 'above').length})` },
                    { key: 'below', label: `Below Directory (${blocks.filter((b) => b.placement === 'below').length})` },
                  ].map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => setPlacementFilter(f.key)}
                      className={`rounded-pill px-3 py-1 font-sans text-xs font-semibold ${
                        placementFilter === f.key
                          ? 'bg-vyoma-blue text-white'
                          : 'border border-[var(--border-subtle)] bg-white text-charcoal'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredBlocks.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[var(--border-subtle)] bg-white p-8 text-center shadow-card">
                  <p className="font-sans text-sm font-semibold text-charcoal/80">No custom content blocks in this section yet.</p>
                  <p className="mt-1 font-sans text-xs text-charcoal/60">
                    Click any card in &ldquo;Add a Content Block&rdquo; above to add rich text, images, videos, galleries, or callout banners.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredBlocks.map(({ block, index }) => (
                    <IksBlockEditorCard
                      key={`${block.id}-${loadTick}`}
                      block={block}
                      index={index}
                      total={blocks.length}
                      onChange={(nextBlock) => updateBlock(index, nextBlock)}
                      onMoveUp={() => moveBlock(index, -1)}
                      onMoveDown={() => moveBlock(index, 1)}
                      onDuplicate={() => copyBlock(index)}
                      onDelete={() => deleteBlock(index)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: DIRECTORY & LINKS */}
          {activeTab === 'directory' &&
            (section === 'what-sanskrit' ? (
              <WhatSanskritDirectoryEditor
                categories={draft.categories}
                rows={draft.rows}
                onChange={({ categories, rows }) => updateDraft((prev) => ({ ...prev, categories, rows }))}
              />
            ) : (
              <WhereIksDirectoryEditor
                series={draft.series}
                rows={draft.rows}
                onChange={({ series, categories, rows }) => updateDraft((prev) => ({ ...prev, series, categories, rows }))}
              />
            ))}

          {/* TAB 3: PAGE HEADER & INTRO */}
          {activeTab === 'header' && (
            <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-card">
              <h2 className="font-display text-lg font-bold text-vyoma-blue-deep">Top Hero Banner &amp; Introduction</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-sans text-xs font-bold uppercase text-charcoal/65">Eyebrow Pill Text</label>
                  <input
                    type="text"
                    value={meta.eyebrow || ''}
                    onChange={(e) => updateDraft((prev) => ({ ...prev, meta: { ...meta, eyebrow: e.target.value } }))}
                    placeholder="e.g. Media or IKS Knowledge"
                    className="w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 font-sans text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-sans text-xs font-bold uppercase text-charcoal/65">Page Heading (H1)</label>
                  <input
                    type="text"
                    value={meta.title || ''}
                    onChange={(e) => updateDraft((prev) => ({ ...prev, meta: { ...meta, title: e.target.value } }))}
                    placeholder={cfg.label}
                    className="w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 font-sans text-sm"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="font-sans text-xs font-bold uppercase text-charcoal/65">Intro Paragraphs</label>
                  <button
                    type="button"
                    onClick={() => updateDraft((prev) => ({ ...prev, meta: { ...meta, body: [...(meta.body || []), ''] } }))}
                    className="rounded-md border border-vyoma-blue px-2.5 py-1 font-sans text-xs font-semibold text-vyoma-blue"
                  >
                    + Add Paragraph
                  </button>
                </div>
                <div className="space-y-2">
                  {(meta.body || ['']).map((line, pIdx) => (
                    <div key={pIdx} className="flex gap-2">
                      <textarea
                        rows={2}
                        value={line}
                        onChange={(e) => {
                          const nextBody = [...(meta.body || [])];
                          nextBody[pIdx] = e.target.value;
                          updateDraft((prev) => ({ ...prev, meta: { ...meta, body: nextBody } }));
                        }}
                        className="flex-1 rounded-lg border border-[var(--border-subtle)] px-3 py-2 font-sans text-sm"
                      />
                      {(meta.body || []).length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            const nextBody = (meta.body || []).filter((_, i) => i !== pIdx);
                            updateDraft((prev) => ({ ...prev, meta: { ...meta, body: nextBody } }));
                          }}
                          className="self-start rounded-md border border-red-200 px-2.5 py-2 font-sans text-xs font-semibold text-red-600"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-sky-tint/30 p-4">
                <ImageField
                  label="Optional Hero Banner Image (displayed nicely inside the top hero section)"
                  value={meta.heroImage || null}
                  onChange={(img) => updateDraft((prev) => ({ ...prev, meta: { ...meta, heroImage: img } }))}
                />
              </div>
            </div>
          )}

          {/* Recent Revisions (Helpful audit visibility) */}
          {serverMeta.revisions.length > 0 && (
            <div className="mt-8 rounded-xl border border-[var(--border-subtle)] bg-white p-5 shadow-card">
              <h2 className="mb-3 font-sans text-sm font-bold text-vyoma-blue-deep">Recent Publish History</h2>
              <ul className="space-y-1.5 font-sans text-xs text-charcoal/80">
                {serverMeta.revisions.slice(0, 6).map((rev) => (
                  <li key={rev._id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[var(--border-subtle)] px-3 py-2">
                    <span className="flex items-center gap-2">
                      <span className="rounded-pill bg-sky-mist px-2 py-0.5 font-bold text-vyoma-blue">v{rev.version}</span>
                      <span className="font-semibold capitalize">{rev.action}</span>
                      <span>by {rev.publishedByEmail}</span>
                    </span>
                    <span className="text-charcoal/60">{new Date(rev.createdAt).toLocaleString()}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}

      {/* Interactive Live Preview Modal */}
      {previewOpen && draft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6">
          <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-vyoma-blue-darker px-5 py-3 text-white">
              <div>
                <p className="font-sans text-xs font-bold uppercase tracking-wider text-sky-accent">Live Layout Preview</p>
                <p className="font-sans text-sm font-semibold">{meta.title || cfg.label} (reflecting your current unsaved/draft edits)</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="rounded-lg border border-white/30 px-3 py-1 font-sans text-xs font-semibold hover:bg-white/15"
              >
                Close Preview ✕
              </button>
            </div>
            <div className="flex-1 overflow-y-auto bg-white">
              <PageHero
                eyebrow={meta.eyebrow || 'Media'}
                eyebrowSize="text-[16px]"
                title={meta.title || cfg.label}
                body={meta.body}
              >
                {meta.heroImage?.url && (
                  <div className="mx-auto mt-4 max-w-[680px] overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-white shadow-card">
                    <img
                      src={meta.heroImage.url}
                      alt={meta.heroImage.alt || meta.title || cfg.label}
                      className="max-h-[260px] w-full object-cover"
                    />
                  </div>
                )}
              </PageHero>
              <div className="mx-auto flex max-w-[1100px] flex-col gap-10 px-4 py-8 sm:px-8">
                {previewSplit.above.length > 0 && <IksPageBlocks blocks={previewSplit.above} />}
                {section === 'what-sanskrit' ? (
                  <WhatSanskritTabs categories={draft.categories || []} rows={draft.rows || {}} />
                ) : (
                  <WhereIksExplorer series={draft.series || []} categories={draft.categories || []} rows={draft.rows || {}} />
                )}
                {previewSplit.below.length > 0 && <IksPageBlocks blocks={previewSplit.below} />}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
