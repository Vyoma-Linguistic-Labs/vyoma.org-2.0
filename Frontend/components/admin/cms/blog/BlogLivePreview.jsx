'use client';

import { useMemo, useState } from 'react';
import { SmartImage } from '@/components/common/SmartImage';
import { prepareBlogArticleContent } from '@/lib/blogArticleLayout.mjs';

export function BlogLivePreview({ draft, slug, status }) {
  const [viewport, setViewport] = useState('desktop');

  const rawBodyHtml = draft?.body || '';
  const prepared = useMemo(
    () =>
      prepareBlogArticleContent(rawBodyHtml, {
        coverUrl: draft?.featuredImage?.url || null,
        fallbackAuthor: draft?.author || '',
      }),
    [rawBodyHtml, draft?.featuredImage?.url, draft?.author]
  );

  const coverUrl = draft?.featuredImage?.url || '';
  const coverAlt = draft?.featuredImage?.alt || draft?.title || 'Blog cover image';
  const categories = Array.isArray(draft?.categories) ? draft.categories.filter(Boolean) : [];
  const tags = Array.isArray(draft?.tags) ? draft.tags.filter(Boolean) : [];
  const authors = prepared.authors || [];

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-sky-tint/40 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-white px-4 py-2.5 rounded-t-2xl">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-green-500" />
          <span className="font-sans text-xs font-bold uppercase tracking-wider text-vyoma-blue-deep">
            Live Article Preview
          </span>
          <span className="rounded-full bg-sky-mist px-2.5 py-0.5 font-sans text-[11px] font-semibold text-vyoma-blue">
            /blog/{slug || 'your-post-slug'}
          </span>
          {status && (
            <span className="rounded-full bg-charcoal/5 px-2 py-0.5 font-sans text-[11px] font-semibold text-charcoal/70">
              {status}
            </span>
          )}
        </div>

        <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-sky-tint/60 p-0.5">
          {[
            { key: 'desktop', label: 'Desktop' },
            { key: 'mobile', label: 'Mobile' },
          ].map((v) => (
            <button
              key={v.key}
              type="button"
              onClick={() => setViewport(v.key)}
              className={`rounded-md px-2.5 py-1 font-sans text-[11px] font-semibold transition-colors ${
                viewport === v.key ? 'bg-vyoma-blue text-white' : 'text-charcoal hover:text-vyoma-blue'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-h-[calc(100vh-11rem)] overflow-y-auto p-3 sm:p-5">
        <div
          className={`mx-auto overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white shadow-sm transition-all ${
            viewport === 'mobile' ? 'max-w-[390px]' : 'w-full'
          }`}
        >
          {/* Hero mirror */}
          <div className="border-b border-[var(--border-subtle)] bg-sky-tint px-5 py-7 text-center">
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-vyoma-blue/15 bg-white px-3 py-0.5 font-sans text-[11px] font-bold uppercase tracking-eyebrow text-teal">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-gold" />
              <span>{categories[0] || 'Media'}</span>
            </div>
            <h1 className="mx-auto max-w-[780px] font-display text-2xl font-semibold leading-tight text-vyoma-blue-deep sm:text-3xl">
              {draft?.title?.trim() || 'Untitled Blog Post'}
            </h1>
            {draft?.excerpt?.trim() && (
              <p className="mx-auto mt-2.5 max-w-[680px] font-sans text-sm leading-relaxed text-charcoal/80 sm:text-base">
                {draft.excerpt}
              </p>
            )}
          </div>

          <div className="bg-sky-tint/45 p-4 sm:p-6">
            <article className="rounded-2xl border border-[var(--border-subtle)] border-t-[3px] border-t-vyoma-blue bg-white p-5 sm:p-7">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3 text-xs">
                <div className="flex items-center gap-2 text-charcoal/70">
                  <span className="font-semibold text-vyoma-blue">← All Articles</span>
                  <span>·</span>
                  <span>{prepared.readTimeMinutes} min read</span>
                </div>
                {!!categories.length && (
                  <div className="flex flex-wrap gap-1.5">
                    {categories.map((cat) => (
                      <span
                        key={cat}
                        className="inline-flex items-center gap-1 rounded-full bg-sky-mist px-2.5 py-0.5 font-sans text-[11px] font-semibold text-vyoma-blue-deep"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-gold" />
                        <span>{cat}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {coverUrl && (
                <div className="mx-auto my-5 aspect-[16/9] max-h-[300px] w-full max-w-[620px] overflow-hidden rounded-xl border border-[var(--border-subtle)] border-b-[3px] border-b-amber-gold bg-sky-tint">
                  <SmartImage src={coverUrl} alt={coverAlt} fit="auto" />
                </div>
              )}

              {prepared.tocItems?.length > 1 && (
                <div className="mb-5 rounded-xl border border-vyoma-blue/15 bg-sky-tint/60 p-3.5">
                  <div className="mb-1.5 font-sans text-[11px] font-bold uppercase tracking-wider text-teal">
                    Table of Contents
                  </div>
                  <ul className="space-y-1 font-sans text-xs text-vyoma-blue-deep">
                    {prepared.tocItems.map((item) => (
                      <li key={item.id} className={item.level === 3 ? 'pl-4 text-charcoal/80' : 'font-semibold'}>
                        • {item.text}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {prepared.body ? (
                <div
                  className="prose-blog font-sans text-[15px] leading-relaxed text-charcoal sm:text-[16px]"
                  dangerouslySetInnerHTML={{ __html: prepared.body }}
                />
              ) : (
                <div className="rounded-xl border border-dashed border-vyoma-blue/25 bg-sky-tint/30 p-6 text-center font-sans text-sm text-charcoal/60">
                  Add sections using the Content Builder on the left (Heading, Paragraph, Photo, Quote, List, Table) to see your article take shape here live.
                </div>
              )}

              {prepared.referencedCourses?.length > 0 && (
                <div className="mt-7 rounded-xl border border-teal/20 bg-sky-tint/50 p-4">
                  <div className="mb-2 font-sans text-[11px] font-bold uppercase tracking-wider text-teal">
                    Explore Related Courses ({prepared.referencedCourses.length})
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {prepared.referencedCourses.map((c) => (
                      <div key={c.url} className="rounded-lg border border-[var(--border-subtle)] bg-white p-2.5 text-xs font-semibold text-vyoma-blue-deep">
                        {c.title}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {authors.length > 0 && (
                <div className="mt-7 rounded-xl border border-vyoma-blue/15 bg-sky-tint/45 p-4">
                  <div className="mb-2 font-sans text-[11px] font-bold uppercase tracking-wider text-teal">
                    {authors.length > 1 ? 'Authors & Contributors' : 'About the Author'}
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {authors.map((person) => (
                      <div key={person.name} className="flex items-center gap-2.5 rounded-lg border border-[var(--border-subtle)] bg-white px-3 py-2">
                        {person.avatarUrl ? (
                          <img src={person.avatarUrl} alt={person.name} className="h-9 w-9 rounded-full object-cover object-top" />
                        ) : (
                          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-mist font-sans text-xs font-bold text-vyoma-blue">
                            {person.name.slice(0, 1).toUpperCase()}
                          </span>
                        )}
                        <div>
                          <div className="font-display text-sm font-semibold text-vyoma-blue-deep">{person.name}</div>
                          {person.role && <div className="font-sans text-[11px] text-charcoal/70">{person.role}</div>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {!!tags.length && (
                <div className="mt-5 flex flex-wrap items-center gap-1.5 border-t border-[var(--border-subtle)] pt-4">
                  <span className="font-sans text-[11px] font-bold uppercase tracking-wider text-charcoal/55">Topics:</span>
                  {tags.map((t) => (
                    <span key={t} className="rounded-pill bg-sky-mist px-2.5 py-0.5 font-sans text-xs font-semibold text-vyoma-blue-deep">
                      #{t}
                    </span>
                  ))}
                </div>
              )}
            </article>
          </div>
        </div>
      </div>
    </div>
  );
}
