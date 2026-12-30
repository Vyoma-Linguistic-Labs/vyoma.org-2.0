'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAdminAuth } from '@/lib/AdminAuthContext';
import { useBlogPostEditor } from '@/lib/useBlogPostEditor';
import { useToast } from '@/components/admin/ui/Toast';
import { Button } from '@/components/common/Button';
import { ConfirmDialog } from '@/components/admin/ui/ConfirmDialog';
import { ImageField } from '@/components/admin/ui/ImageField';
import { SimpleTextListForm } from '@/components/admin/ui/SimpleTextListForm';
import { SeoForm } from '@/components/admin/cms/SeoForm';
import { RichTextEditor } from '@/components/admin/cms/blog/RichTextEditor';
import { CategoryMultiSelect } from '@/components/admin/cms/blog/CategoryMultiSelect';
import { BlogConflictNotice } from '@/components/admin/cms/blog/BlogConflictNotice';
import { BlogBlockEditorCard } from '@/components/admin/cms/blog/BlogBlockEditorCard';
import { BlogLivePreview } from '@/components/admin/cms/blog/BlogLivePreview';
import {
  BLOG_BLOCK_CATALOG,
  BLOG_STARTER_TEMPLATES,
  compileBlocksToHtml,
  createBlogBlock,
  duplicateBlogBlock,
  instantiateTemplateBlocks,
  moveBlogBlock,
  parseHtmlToBlocks,
  slugifyBlogTitle,
} from '@/lib/blogBuilder.mjs';

const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const inputCls =
  'w-full rounded-lg border border-[var(--border-subtle)] bg-white px-3 py-2 font-sans text-sm text-charcoal focus:border-vyoma-blue focus:outline-none';

function SlugField({ doc, busy, onChange }) {
  const locked = !!doc?.publishedAt;
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(doc?.slug || '');

  if (locked) {
    return (
      <p className="font-sans text-xs text-charcoal/65">
        URL: <strong>/blog/{doc.slug}</strong> (locked after first publish)
      </p>
    );
  }

  if (!editing) {
    return (
      <p className="font-sans text-xs text-charcoal/65">
        URL: <strong>/blog/{doc.slug}</strong>{' '}
        <button
          type="button"
          onClick={() => {
            setValue(doc.slug);
            setEditing(true);
          }}
          className="ml-1 font-semibold text-vyoma-blue hover:underline"
        >
          Change slug
        </button>
      </p>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="slug-in-kebab-case"
        className="w-60 rounded-md border border-[var(--border-subtle)] px-2.5 py-1 font-sans text-xs text-charcoal"
      />
      <button
        type="button"
        disabled={busy === 'slug'}
        onClick={() => {
          onChange(value.trim());
          setEditing(false);
        }}
        className="rounded-md bg-vyoma-blue px-3 py-1 font-sans text-xs font-semibold text-white disabled:opacity-60"
      >
        Save
      </button>
      <button type="button" onClick={() => setEditing(false)} className="font-sans text-xs text-charcoal/60">
        Cancel
      </button>
    </div>
  );
}

const BLANK_NEW_POST = {
  title: '',
  excerpt: '',
  body: '',
  featuredImage: null,
  author: 'Vyoma team',
  categories: [],
  tags: [],
  seo: {},
};

export function BlogBuilderStudio({ postId = null }) {
  const isNew = !postId;
  return isNew ? <NewBlogBuilder /> : <ExistingBlogBuilder id={postId} />;
}

function NewBlogBuilder() {
  const router = useRouter();
  const toast = useToast();
  const { apiFetch, syncFrontendCache } = useAdminAuth();

  const [initialBlocks] = useState(() => instantiateTemplateBlocks('story'));
  const [draftValue, setDraftValue] = useState(() => ({
    ...BLANK_NEW_POST,
    body: compileBlocksToHtml(initialBlocks),
  }));
  const [slug, setSlug] = useState('');
  const [slugManual, setSlugManual] = useState(false);
  const [busyAction, setBusyAction] = useState(null);

  const setFieldValue = (key, value) => {
    setDraftValue((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'title' && !slugManual) {
        setSlug(slugifyBlogTitle(value));
      }
      return next;
    });
  };

  const handleSaveNew = async (shouldPublish) => {
    const cleanTitle = draftValue.title.trim();
    const cleanSlug = slug.trim() || slugifyBlogTitle(cleanTitle);
    if (!cleanTitle) {
      toast.error('Title is required before creating the post.');
      return;
    }
    if (!cleanSlug || !SLUG_RE.test(cleanSlug)) {
      toast.error('URL slug must use lowercase letters, numbers, and hyphens only (e.g. "my-new-post").');
      return;
    }
    if (shouldPublish && !String(draftValue.body || '').trim()) {
      toast.error('Add article content before publishing live.');
      return;
    }

    setBusyAction(shouldPublish ? 'publish' : 'draft');
    try {
      const created = await apiFetch('/admin/blog', {
        method: 'POST',
        body: { slug: cleanSlug, title: cleanTitle },
      });
      const baseRevision = typeof created?.revision === 'string' ? created.revision : undefined;
      const draftPayload = {
        ...draftValue,
        title: cleanTitle,
        ...(baseRevision ? { baseRevision } : {}),
      };
      const saved = await apiFetch(`/admin/blog/${created._id}`, {
        method: 'PUT',
        body: draftPayload,
      });

      if (shouldPublish) {
        const pubRev = typeof saved?.revision === 'string' ? saved.revision : baseRevision;
        await apiFetch(`/admin/blog/${created._id}/publish`, {
          method: 'POST',
          ...(pubRev ? { body: { baseRevision: pubRev } } : {}),
        });
        await syncFrontendCache?.('clear').catch(() => {});
        toast.success('Blog post created and published live.');
      } else {
        toast.success('Blog draft created and saved.');
      }
      router.push(`/admin/content/blog/${created._id}`);
    } catch (err) {
      toast.error(err.message || 'Unable to create blog post.');
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <StudioWorkspace
      isNew
      doc={null}
      slug={slug}
      slugManual={slugManual}
      onSlugChange={(val) => {
        setSlugManual(true);
        setSlug(val);
      }}
      onAutoSlug={() => {
        setSlugManual(false);
        setSlug(slugifyBlogTitle(draftValue.title));
      }}
      draftValue={draftValue}
      setFieldValue={setFieldValue}
      initialBlocks={initialBlocks}
      revisions={[]}
      loading={false}
      error={null}
      busy={busyAction}
      onSaveDraft={() => handleSaveNew(false)}
      onPublish={() => handleSaveNew(true)}
    />
  );
}

function ExistingBlogBuilder({ id }) {
  const { enablePreview } = useAdminAuth();
  const {
    doc,
    draftValue,
    setFieldValue,
    revisions,
    loading,
    error,
    busy,
    saveDraft,
    publish,
    unpublish,
    restore,
    changeSlug,
    conflict,
    reloadLatest,
    keepEditsAgainstLatest,
    structuralWarning,
    clearStructuralWarning,
    confirmStructuralSave,
    editsText,
  } = useBlogPostEditor(id);

  const [confirmUnpublish, setConfirmUnpublish] = useState(false);
  const [confirmRestore, setConfirmRestore] = useState(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [previewError, setPreviewError] = useState(null);

  const writesPaused = !!conflict;

  const handlePreview = async () => {
    setPreviewError(null);
    try {
      const redirect = await enablePreview(`/blog/${doc.slug}`);
      window.open(redirect, '_blank');
    } catch (err) {
      setPreviewError(err.message);
    }
  };

  return (
    <>
      <StudioWorkspace
        isNew={false}
        doc={doc}
        slug={doc?.slug || ''}
        onChangeExistingSlug={changeSlug}
        draftValue={draftValue}
        setFieldValue={setFieldValue}
        revisions={revisions}
        loading={loading}
        error={error}
        busy={busy}
        writesPaused={writesPaused}
        previewError={previewError}
        conflict={conflict}
        onKeepEdits={keepEditsAgainstLatest}
        onDiscardEdits={() => setConfirmDiscard(true)}
        getEditsText={editsText}
        onPreviewDraft={doc?.slug ? handlePreview : null}
        onSaveDraft={() => saveDraft(() => null)}
        onPublish={() => publish(() => null)}
        onRequestUnpublish={() => setConfirmUnpublish(true)}
        onRequestRestore={(r) => setConfirmRestore(r)}
      />

      <ConfirmDialog
        open={confirmUnpublish}
        title="Unpublish this post?"
        message="It will stop appearing on the public site immediately. Its content is kept and can be republished later."
        confirmLabel="Unpublish"
        onConfirm={() => {
          setConfirmUnpublish(false);
          unpublish();
        }}
        onCancel={() => setConfirmUnpublish(false)}
      />
      <ConfirmDialog
        open={!!confirmRestore}
        title={confirmRestore ? `Restore version ${confirmRestore.version}?` : ''}
        message="This immediately replaces the live published post and any unsaved draft edits will be lost."
        confirmLabel="Restore"
        onConfirm={() => {
          restore(confirmRestore);
          setConfirmRestore(null);
        }}
        onCancel={() => setConfirmRestore(null)}
      />
      <ConfirmDialog
        open={confirmDiscard}
        title="Discard your edits?"
        message="Your unsaved edits will be replaced by the latest saved version of this post. Copy them first if you want to keep them."
        confirmLabel="Discard and load latest"
        onConfirm={() => {
          setConfirmDiscard(false);
          reloadLatest();
        }}
        onCancel={() => setConfirmDiscard(false)}
      />
      <ConfirmDialog
        open={!!structuralWarning}
        title="Confirm removing existing content?"
        message={
          structuralWarning
            ? `${structuralWarning.message}${
                structuralWarning.regressions?.length
                  ? ` (${structuralWarning.regressions.map((r) => `${r.tag}: ${r.before} → ${r.after}`).join(', ')})`
                  : ''
              }`
            : ''
        }
        confirmLabel={structuralWarning?.action === 'publish' ? 'Confirm & Publish' : 'Confirm & Save Draft'}
        onConfirm={confirmStructuralSave}
        onCancel={clearStructuralWarning}
      />
    </>
  );
}

function StudioWorkspace({
  isNew,
  doc,
  slug,
  slugManual,
  onSlugChange,
  onAutoSlug,
  onChangeExistingSlug,
  draftValue,
  setFieldValue,
  initialBlocks,
  revisions,
  loading,
  error,
  busy,
  writesPaused = false,
  previewError = null,
  conflict = null,
  onKeepEdits,
  onDiscardEdits,
  getEditsText,
  onPreviewDraft,
  onSaveDraft,
  onPublish,
  onRequestUnpublish,
  onRequestRestore,
}) {
  const [workspaceMode, setWorkspaceMode] = useState('split'); // 'split' | 'preview' | 'editor'
  const [inspectorTab, setInspectorTab] = useState('builder'); // 'details' | 'builder' | 'seo' | 'revisions'
  const [contentMode, setContentMode] = useState('blocks'); // 'blocks' | 'richtext'
  const [blocks, setBlocks] = useState(() => initialBlocks || []);
  const [selectedBlockId, setSelectedBlockId] = useState(() => initialBlocks?.[0]?.id || null);
  const [pendingTemplate, setPendingTemplate] = useState(null);
  const hydratedDocIdRef = useRef(null);

  // Hydrate blocks once per loaded document (or after external restore/reload)
  useEffect(() => {
    if (isNew || loading || !draftValue) return;
    const key = `${doc?._id || 'post'}:${doc?.updatedAt || ''}:${doc?.revision || ''}`;
    if (hydratedDocIdRef.current === key) return;
    hydratedDocIdRef.current = key;

    const parsed = parseHtmlToBlocks(draftValue.body || '');
    const nextBlocks = parsed.length ? parsed : instantiateTemplateBlocks('blank');
    setBlocks(nextBlocks);
    setSelectedBlockId(nextBlocks[0]?.id || null);
  }, [isNew, loading, doc?._id, doc?.updatedAt, doc?.revision, draftValue]);

  const commitBlocks = (nextBlocks, nextSelectId) => {
    setBlocks(nextBlocks);
    if (nextSelectId !== undefined) setSelectedBlockId(nextSelectId);
    const compiled = compileBlocksToHtml(nextBlocks);
    setFieldValue('body', compiled);
  };

  const handleAddBlock = (type) => {
    const created = createBlogBlock(type);
    const next = [...blocks, created];
    commitBlocks(next, created.id);
  };

  const handleApplyTemplate = (tplKey) => {
    const hasExistingBody = String(draftValue?.body || '').trim().length > 0;
    if (hasExistingBody && !isNew) {
      setPendingTemplate(tplKey);
      return;
    }
    const next = instantiateTemplateBlocks(tplKey);
    commitBlocks(next, next[0]?.id || null);
  };

  const switchContentMode = (nextMode) => {
    if (nextMode === contentMode) return;
    if (nextMode === 'blocks') {
      const parsed = parseHtmlToBlocks(draftValue?.body || '');
      const nextBlocks = parsed.length ? parsed : instantiateTemplateBlocks('blank');
      setBlocks(nextBlocks);
      setSelectedBlockId(nextBlocks[0]?.id || null);
    } else {
      const compiled = compileBlocksToHtml(blocks);
      if (compiled !== (draftValue?.body || '')) {
        setFieldValue('body', compiled);
      }
    }
    setContentMode(nextMode);
  };

  return (
    <div className="mx-auto max-w-[1640px] px-4 pb-16 pt-4 sm:px-6">
      {/* Top Sticky Studio Toolbar */}
      <div className="mb-4 rounded-2xl border border-[var(--border-subtle)] bg-white p-4 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/admin/content/blog"
                className="font-sans text-xs font-semibold text-vyoma-blue hover:underline"
              >
                ← All Blog Posts
              </Link>
              <span className="text-charcoal/30">·</span>
              <span
                className={`rounded-full px-2.5 py-0.5 font-sans text-[11px] font-bold uppercase ${
                  isNew
                    ? 'bg-amber-gold/20 text-vyoma-blue-deep'
                    : doc?.status === 'published'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-sky-mist text-vyoma-blue-deep'
                }`}
              >
                {isNew ? 'New Post Builder' : doc?.status || 'draft'}
              </span>
              {!isNew && doc?.draftData != null && (
                <span className="rounded-full bg-amber-gold/15 px-2.5 py-0.5 font-sans text-[11px] font-semibold text-vyoma-blue-deep">
                  Unpublished changes pending
                </span>
              )}
            </div>
            <h1 className="mt-1 font-display text-xl font-bold text-vyoma-blue-deep sm:text-2xl">
              {draftValue?.title?.trim() || (isNew ? 'Create New Blog Post' : 'Blog Post Studio')}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-sky-tint/60 p-0.5">
              {[
                { key: 'split', label: 'Split Builder + Preview' },
                { key: 'preview', label: 'Full Preview' },
                { key: 'editor', label: 'Focused Editor' },
              ].map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setWorkspaceMode(m.key)}
                  className={`rounded-md px-2.5 py-1.5 font-sans text-xs font-semibold transition-colors ${
                    workspaceMode === m.key ? 'bg-vyoma-blue text-white shadow-xs' : 'text-charcoal hover:text-vyoma-blue'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {onPreviewDraft && (
              <button
                type="button"
                onClick={onPreviewDraft}
                className="rounded-lg border border-[var(--border-subtle)] bg-white px-3 py-1.5 font-sans text-xs font-semibold text-charcoal hover:border-vyoma-blue"
              >
                Preview Draft ↗
              </button>
            )}

            <Button
              type="button"
              variant="solid"
              loading={busy === 'draft'}
              disabled={busy != null || writesPaused || !draftValue}
              onClick={onSaveDraft}
            >
              {busy === 'draft' ? 'Saving…' : isNew ? 'Create & Save Draft' : 'Save Draft'}
            </Button>

            <Button
              type="button"
              variant="admin-success"
              loading={busy === 'publish'}
              disabled={busy != null || writesPaused || !draftValue}
              onClick={onPublish}
            >
              {busy === 'publish' ? 'Publishing…' : isNew ? 'Create & Publish Live' : 'Publish Live'}
            </Button>

            {!isNew && onRequestUnpublish && (
              <button
                type="button"
                disabled={busy === 'unpublish' || writesPaused}
                onClick={onRequestUnpublish}
                className="rounded-lg border border-red-300 bg-white px-3 py-1.5 font-sans text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"
              >
                {busy === 'unpublish' ? 'Unpublishing…' : 'Unpublish'}
              </button>
            )}
          </div>
        </div>

        {/* URL / Slug row */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2.5">
          {isNew ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-sans text-xs font-semibold text-charcoal/70">Article URL:</span>
              <span className="font-sans text-xs text-charcoal/55">/blog/</span>
              <input
                type="text"
                value={slug}
                onChange={(e) => onSlugChange(e.target.value)}
                placeholder="auto-generated-from-title"
                className="w-64 rounded-md border border-[var(--border-subtle)] bg-sky-tint/35 px-2.5 py-1 font-sans text-xs font-semibold text-vyoma-blue-deep focus:border-vyoma-blue focus:outline-none"
              />
              {slugManual && (
                <button
                  type="button"
                  onClick={onAutoSlug}
                  className="font-sans text-xs font-semibold text-vyoma-blue hover:underline"
                >
                  Auto from title
                </button>
              )}
            </div>
          ) : doc ? (
            <SlugField doc={doc} busy={writesPaused ? 'slug' : busy} onChange={onChangeExistingSlug} />
          ) : null}

          {!isNew && doc?.status === 'published' && doc?.slug && (
            <a
              href={`/blog/${doc.slug}`}
              target="_blank"
              rel="noreferrer"
              className="font-sans text-xs font-semibold text-vyoma-blue hover:underline"
            >
              View Live Page ↗
            </a>
          )}
        </div>
      </div>

      {conflict && (
        <BlogConflictNotice
          conflict={conflict}
          busy={busy}
          onKeepEdits={onKeepEdits}
          onDiscardEdits={onDiscardEdits}
          getEditsText={getEditsText}
        />
      )}
      {previewError && <p className="mb-3 font-sans text-xs text-red-600">{previewError}</p>}

      {loading && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-white p-8 text-center font-sans text-sm text-charcoal/60 shadow-card">
          Loading blog post studio…
        </div>
      )}
      {error && <p className="font-sans text-sm text-red-600">{error}</p>}

      {!loading && draftValue && (
        <div className={workspaceMode === 'split' ? 'grid grid-cols-1 items-start gap-5 lg:grid-cols-12' : 'space-y-4'}>
          {/* LEFT: Builder & Metadata Inspector */}
          {workspaceMode !== 'preview' && (
            <aside
              className={`space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-white p-4 shadow-card ${
                workspaceMode === 'split' ? 'lg:sticky lg:top-4 lg:col-span-5 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto' : ''
              }`}
            >
              <div className="flex flex-wrap items-center gap-1.5 border-b border-[var(--border-subtle)] pb-3">
                {[
                  { key: 'details', label: '1. Title, Image & Category' },
                  { key: 'builder', label: '2. Content Builder' },
                  { key: 'seo', label: '3. SEO' },
                  ...(!isNew ? [{ key: 'revisions', label: `History (${revisions.length})` }] : []),
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setInspectorTab(tab.key)}
                    className={`rounded-lg px-3 py-1.5 font-sans text-xs font-bold transition-colors ${
                      inspectorTab === tab.key ? 'bg-vyoma-blue text-white' : 'bg-sky-tint text-charcoal hover:bg-sky-mist'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* TAB 1: METADATA, COVER IMAGE, AUTHOR, CATEGORIES, TAGS */}
              {inspectorTab === 'details' && (
                <div className="space-y-4">
                  <div>
                    <label className="mb-1 block font-sans text-xs font-bold text-charcoal/70">Article Title *</label>
                    <input
                      type="text"
                      value={draftValue.title}
                      onChange={(e) => setFieldValue('title', e.target.value)}
                      placeholder="Enter engaging article title…"
                      className={inputCls}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-sans text-xs font-bold text-charcoal/70">Short Description / Excerpt</label>
                    <textarea
                      rows={3}
                      value={draftValue.excerpt}
                      onChange={(e) => setFieldValue('excerpt', e.target.value)}
                      placeholder="Brief summary shown on the blog listing card and hero banner…"
                      className={inputCls}
                    />
                  </div>

                  <ImageField
                    label="Featured Cover Image"
                    value={draftValue.featuredImage}
                    onChange={(img) => setFieldValue('featuredImage', img)}
                  />

                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <label className="block font-sans text-xs font-bold text-charcoal/70">Author</label>
                      <button
                        type="button"
                        onClick={() => setFieldValue('author', 'Vyoma team')}
                        className="font-sans text-xs font-semibold text-vyoma-blue hover:underline"
                      >
                        Set &quot;Vyoma team&quot;
                      </button>
                    </div>
                    <input
                      type="text"
                      value={draftValue.author}
                      onChange={(e) => setFieldValue('author', e.target.value)}
                      placeholder="e.g. Vyoma team or Dr. Name"
                      className={inputCls}
                    />
                  </div>

                  <CategoryMultiSelect
                    value={draftValue.categories}
                    onChange={(categories) => setFieldValue('categories', categories)}
                  />

                  <div>
                    <label className="mb-1 block font-sans text-xs font-bold text-charcoal/70">Tags / Keywords</label>
                    <SimpleTextListForm
                      value={draftValue.tags}
                      onChange={(tags) => setFieldValue('tags', tags)}
                      placeholder="Add tag (e.g. Sanskrit, IKS, Yoga)"
                    />
                  </div>
                </div>
              )}

              {/* TAB 2: VISUAL BLOCK BUILDER + RICH TEXT SWITCHER */}
              {inspectorTab === 'builder' && (
                <div className="space-y-4">
                  {/* Quick Essentials strip inside Builder so Title, Excerpt, Cover Image, Author & Category are immediately editable */}
                  <div className="space-y-3 rounded-xl border border-vyoma-blue/20 bg-sky-tint/45 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-sans text-[11px] font-bold uppercase tracking-wider text-vyoma-blue-deep">
                        Post Essentials
                      </span>
                      <button
                        type="button"
                        onClick={() => setInspectorTab('details')}
                        className="font-sans text-xs font-semibold text-vyoma-blue hover:underline"
                      >
                        Full Details &amp; Tags →
                      </button>
                    </div>
                    <input
                      type="text"
                      value={draftValue.title}
                      onChange={(e) => setFieldValue('title', e.target.value)}
                      placeholder="Article Title *"
                      className={inputCls}
                    />
                    <textarea
                      rows={2}
                      value={draftValue.excerpt}
                      onChange={(e) => setFieldValue('excerpt', e.target.value)}
                      placeholder="Short Description / Excerpt…"
                      className={inputCls}
                    />
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <ImageField
                        label="Cover Image"
                        value={draftValue.featuredImage}
                        onChange={(img) => setFieldValue('featuredImage', img)}
                      />
                      <div>
                        <div className="mb-1 flex items-center justify-between">
                          <label className="block font-sans text-xs font-bold text-charcoal/70">Author</label>
                          <button
                            type="button"
                            onClick={() => setFieldValue('author', 'Vyoma team')}
                            className="font-sans text-[11px] font-semibold text-vyoma-blue hover:underline"
                          >
                            Vyoma team
                          </button>
                        </div>
                        <input
                          type="text"
                          value={draftValue.author}
                          onChange={(e) => setFieldValue('author', e.target.value)}
                          placeholder="e.g. Vyoma team"
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <CategoryMultiSelect
                      value={draftValue.categories}
                      onChange={(categories) => setFieldValue('categories', categories)}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-sky-tint/60 p-0.5">
                      {[
                        { key: 'blocks', label: 'Visual Block Builder' },
                        { key: 'richtext', label: 'Full Rich Text' },
                      ].map((mode) => (
                        <button
                          key={mode.key}
                          type="button"
                          onClick={() => switchContentMode(mode.key)}
                          className={`rounded-md px-2.5 py-1 font-sans text-xs font-semibold ${
                            contentMode === mode.key ? 'bg-vyoma-blue text-white' : 'text-charcoal'
                          }`}
                        >
                          {mode.label}
                        </button>
                      ))}
                    </div>

                    {contentMode === 'blocks' && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-sans text-[11px] font-semibold text-charcoal/60">Template:</span>
                        {BLOG_STARTER_TEMPLATES.map((tpl) => (
                          <button
                            key={tpl.key}
                            type="button"
                            onClick={() => handleApplyTemplate(tpl.key)}
                            className="rounded-md border border-[var(--border-subtle)] bg-white px-2 py-0.5 font-sans text-[11px] font-semibold text-vyoma-blue-deep hover:border-vyoma-blue"
                            title={tpl.description}
                          >
                            {tpl.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {contentMode === 'blocks' ? (
                    <>
                      {/* Add Block Palette */}
                      <div className="rounded-xl border border-[var(--border-subtle)] bg-sky-tint/30 p-3">
                        <p className="mb-2 font-sans text-xs font-bold text-vyoma-blue-deep">
                          + Add Section Block
                        </p>
                        <div className="grid grid-cols-2 gap-1.5">
                          {BLOG_BLOCK_CATALOG.map((item) => (
                            <button
                              key={item.type}
                              type="button"
                              onClick={() => handleAddBlock(item.type)}
                              className="flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-white px-2.5 py-2 text-left transition-colors hover:border-vyoma-blue hover:bg-sky-mist/50"
                              title={item.hint}
                            >
                              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded bg-vyoma-blue font-sans text-xs font-bold text-white">
                                {item.icon}
                              </span>
                              <span className="truncate font-sans text-xs font-semibold text-charcoal">
                                + {item.label}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Ordered Blocks List */}
                      <div className="space-y-2.5">
                        {blocks.map((block, index) => (
                          <BlogBlockEditorCard
                            key={block.id}
                            block={block}
                            index={index}
                            total={blocks.length}
                            isSelected={selectedBlockId === block.id}
                            onSelect={() => setSelectedBlockId(selectedBlockId === block.id ? null : block.id)}
                            onChange={(updated) =>
                              commitBlocks(blocks.map((b, i) => (i === index ? updated : b)))
                            }
                            onMove={(from, to) => commitBlocks(moveBlogBlock(blocks, from, to))}
                            onDuplicate={(idx) => {
                              const copy = duplicateBlogBlock(blocks[idx]);
                              const next = [...blocks.slice(0, idx + 1), copy, ...blocks.slice(idx + 1)];
                              commitBlocks(next, copy.id);
                            }}
                            onDelete={(idx) => {
                              const next = blocks.filter((_, i) => i !== idx);
                              commitBlocks(next, next[Math.min(idx, next.length - 1)]?.id || null);
                            }}
                          />
                        ))}
                      </div>
                    </>
                  ) : (
                    <RichTextEditor
                      label="Full Article Body"
                      value={draftValue.body}
                      onChange={(body) => setFieldValue('body', body)}
                    />
                  )}
                </div>
              )}

              {/* TAB 3: SEO */}
              {inspectorTab === 'seo' && (
                <SeoForm value={draftValue.seo} onChange={(seo) => setFieldValue('seo', seo)} />
              )}

              {/* TAB 4: REVISIONS */}
              {!isNew && inspectorTab === 'revisions' && (
                <div className="space-y-2">
                  <h2 className="font-sans text-xs font-bold uppercase tracking-wider text-charcoal/70">
                    Revision History
                  </h2>
                  {!revisions.length && (
                    <p className="font-sans text-sm text-charcoal/60">
                      No revisions yet — publish once to record the first revision.
                    </p>
                  )}
                  <ul className="space-y-2">
                    {revisions.map((r) => (
                      <li
                        key={r._id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] px-3 py-2"
                      >
                        <span className="font-sans text-xs text-charcoal">
                          <strong>v{r.version}</strong> · {r.action} · {new Date(r.createdAt).toLocaleString()} ·{' '}
                          {r.publishedByEmail}
                        </span>
                        <button
                          type="button"
                          disabled={busy === r._id || writesPaused}
                          onClick={() => onRequestRestore(r)}
                          className="shrink-0 font-sans text-xs font-semibold text-vyoma-blue hover:underline disabled:opacity-60"
                        >
                          {busy === r._id ? 'Restoring…' : 'Restore'}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>
          )}

          {/* RIGHT: Live Preview Canvas */}
          {workspaceMode !== 'editor' && (
            <div className={workspaceMode === 'split' ? 'lg:col-span-7' : ''}>
              <BlogLivePreview draft={draftValue} slug={slug} status={isNew ? 'new draft' : doc?.status} />
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={!!pendingTemplate}
        title="Replace current body blocks with template?"
        message="Applying a starter template replaces the current article body blocks in the builder."
        confirmLabel="Apply Template"
        onConfirm={() => {
          const next = instantiateTemplateBlocks(pendingTemplate);
          setPendingTemplate(null);
          commitBlocks(next, next[0]?.id || null);
        }}
        onCancel={() => setPendingTemplate(null)}
      />
    </div>
  );
}
