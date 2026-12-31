'use client';

import { useState } from 'react';
import Link from 'next/link';
import { parseVideoEmbedUrl } from '@/lib/iksPageBlocks.mjs';
import { ZoomableImageModal } from '@/components/common/ZoomableImageModal';

const TONE_BOX = {
  white: 'bg-white border-[var(--border-subtle)]',
  sky: 'bg-sky-tint/75 border-vyoma-blue/15',
  warm: 'bg-amber-gold/10 border-amber-gold/30',
};

function BlockLink({ cta, variant = 'primary' }) {
  if (!cta?.href) return null;
  const external = /^https?:\/\//i.test(cta.href);
  const cls =
    variant === 'secondary'
      ? 'inline-flex items-center gap-1.5 rounded-lg border border-vyoma-blue/30 bg-white px-4 py-2 font-sans text-sm font-semibold text-vyoma-blue transition-colors hover:bg-sky-mist/40'
      : 'inline-flex items-center gap-1.5 rounded-lg bg-vyoma-blue px-4 py-2 font-sans text-sm font-semibold text-white transition-colors hover:bg-vyoma-blue-deep';

  if (external) {
    return (
      <a href={cta.href} target="_blank" rel="noopener noreferrer" className={cls}>
        {cta.label || 'Open link'}
        <span aria-hidden="true">↗</span>
      </a>
    );
  }
  return (
    <Link href={cta.href} className={cls}>
      {cta.label || 'Explore'}
    </Link>
  );
}

function BlockHeader({ block }) {
  if (!block.badge && !block.heading && !block.subheading) return null;
  return (
    <div className="mb-4">
      {block.badge && (
        <span className="mb-2 inline-flex items-center rounded-full border border-vyoma-blue/15 bg-sky-mist/70 px-3 py-0.5 font-sans text-[11px] font-bold uppercase tracking-wider text-vyoma-blue">
          {block.badge}
        </span>
      )}
      {block.heading && <h2 className="font-display text-xl font-bold text-vyoma-blue-deep sm:text-2xl">{block.heading}</h2>}
      {block.subheading && <p className="mt-1 font-sans text-sm text-charcoal/75 sm:text-[15px]">{block.subheading}</p>}
    </div>
  );
}

function RichHtmlContent({ html }) {
  if (!html) return null;
  return (
    <div
      className="prose prose-sm max-w-none font-sans text-charcoal/90 prose-headings:font-display prose-headings:text-vyoma-blue-deep prose-a:font-semibold prose-a:text-vyoma-blue prose-a:underline prose-img:rounded-lg [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-[var(--border-subtle)] [&_td]:p-2 [&_th]:border [&_th]:border-[var(--border-subtle)] [&_th]:bg-sky-mist/50 [&_th]:p-2"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

function AccordionItems({ items }) {
  const [openId, setOpenId] = useState(items[0]?.id || null);
  return (
    <div className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-white">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left font-sans text-sm font-semibold text-vyoma-blue-deep transition-colors hover:bg-sky-tint/60 sm:text-[15px]"
            >
              <span>{item.title || 'Untitled item'}</span>
              <span aria-hidden="true" className="text-lg font-bold text-vyoma-blue">
                {isOpen ? '−' : '+'}
              </span>
            </button>
            {isOpen && (
              <div className="border-t border-[var(--border-subtle)] bg-sky-tint/25 px-4 py-3">
                <RichHtmlContent html={item.bodyHtml} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function SingleIksBlock({ block, onOpenImage }) {
  const boxClass = `rounded-xl border p-5 shadow-card sm:p-6 ${TONE_BOX[block.tone] || TONE_BOX.white}`;

  if (block.type === 'rich_text') {
    return (
      <div className={boxClass}>
        <BlockHeader block={block} />
        <RichHtmlContent html={block.bodyHtml} />
      </div>
    );
  }

  if (block.type === 'image_text') {
    const imgRight = block.align === 'right';
    return (
      <div className={boxClass}>
        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
          <div className={`md:col-span-5 ${imgRight ? 'md:order-2' : ''}`}>
            {block.image?.url ? (
              <figure className="overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-sky-tint/40">
                <button
                  type="button"
                  onClick={() =>
                    onOpenImage?.({
                      src: block.image.url,
                      alt: block.image.alt || block.heading || 'IKS illustration',
                      caption: block.image.caption || '',
                    })
                  }
                  className="block w-full cursor-zoom-in"
                  aria-label={`Zoom image: ${block.image.alt || block.heading || 'IKS illustration'}`}
                >
                  <img
                    src={block.image.url}
                    alt={block.image.alt || block.heading || 'IKS illustration'}
                    className="h-auto max-h-[340px] w-full object-cover"
                  />
                </button>
                {block.image.caption && (
                  <figcaption className="border-t border-[var(--border-subtle)] bg-white px-3 py-1.5 font-sans text-xs text-charcoal/70">
                    {block.image.caption}
                  </figcaption>
                )}
              </figure>
            ) : (
              <div className="flex aspect-[4/3] items-center justify-center rounded-lg border border-dashed border-[var(--border-subtle)] bg-sky-tint/40 font-sans text-xs text-charcoal/50">
                No image selected
              </div>
            )}
          </div>
          <div className={`md:col-span-7 ${imgRight ? 'md:order-1' : ''}`}>
            <BlockHeader block={block} />
            <RichHtmlContent html={block.bodyHtml} />
            {block.cta?.href && (
              <div className="mt-4">
                <BlockLink cta={block.cta} />
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (block.type === 'image_banner') {
    return (
      <div className={boxClass}>
        <BlockHeader block={block} />
        {block.image?.url && (
          <figure className="overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-white">
            <button
              type="button"
              onClick={() =>
                onOpenImage?.({
                  src: block.image.url,
                  alt: block.image.alt || block.heading || 'IKS visual banner',
                  caption: block.caption || block.image.caption || '',
                })
              }
              className="block w-full cursor-zoom-in"
              aria-label={`Zoom banner image: ${block.image.alt || block.heading || 'IKS visual banner'}`}
            >
              <img
                src={block.image.url}
                alt={block.image.alt || block.heading || 'IKS visual banner'}
                className={block.aspect === 'wide' ? 'max-h-[460px] w-full object-cover' : 'mx-auto max-h-[560px] w-auto max-w-full object-contain'}
              />
            </button>
            {(block.caption || block.image.caption) && (
              <figcaption className="border-t border-[var(--border-subtle)] bg-sky-tint/30 px-4 py-2 text-center font-sans text-xs text-charcoal/75">
                {block.caption || block.image.caption}
              </figcaption>
            )}
          </figure>
        )}
      </div>
    );
  }

  if (block.type === 'cards_grid') {
    const gridCols = block.columns === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3';
    return (
      <div className={boxClass}>
        <BlockHeader block={block} />
        <div className={`grid grid-cols-1 gap-4 ${gridCols}`}>
          {(block.items || []).map((item) => (
            <article key={item.id} className="flex flex-col overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-white shadow-sm">
              {item.image?.url && (
                <img
                  src={item.image.url}
                  alt={item.image.alt || item.title || 'Card visual'}
                  className="h-44 w-full object-cover"
                />
              )}
              <div className="flex flex-1 flex-col p-4">
                {item.badge && (
                  <span className="mb-2 w-fit rounded-pill bg-sky-mist px-2.5 py-0.5 font-sans text-[11px] font-bold text-vyoma-blue">
                    {item.badge}
                  </span>
                )}
                <h3 className="font-display text-base font-bold text-vyoma-blue-deep">{item.title}</h3>
                {item.description && <p className="mt-1.5 flex-1 font-sans text-sm text-charcoal/80">{item.description}</p>}
                {item.linkUrl && (
                  <div className="mt-3">
                    <BlockLink cta={{ label: item.linkLabel || 'Explore', href: item.linkUrl }} />
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  }

  if (block.type === 'gallery_grid') {
    const gridCols = block.columns === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3';
    return (
      <div className={boxClass}>
        <BlockHeader block={block} />
        <div className={`grid grid-cols-1 gap-4 ${gridCols}`}>
          {(block.items || []).map((item) => (
            <figure key={item.id} className="overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-white">
              {item.image?.url ? (
                <button
                  type="button"
                  onClick={() =>
                    onOpenImage?.({
                      src: item.image.url,
                      alt: item.image.alt || item.caption || 'Gallery item',
                      caption: item.caption || '',
                    })
                  }
                  className="block w-full cursor-zoom-in"
                  aria-label={`Zoom gallery photo: ${item.image.alt || item.caption || 'Gallery item'}`}
                >
                  <img
                    src={item.image.url}
                    alt={item.image.alt || item.caption || 'Gallery item'}
                    className="h-52 w-full object-cover"
                  />
                </button>
              ) : (
                <div className="flex h-40 items-center justify-center bg-sky-tint/40 font-sans text-xs text-charcoal/50">Empty image slot</div>
              )}
              {item.caption && (
                <figcaption className="border-t border-[var(--border-subtle)] px-3 py-2 font-sans text-xs text-charcoal/80">
                  {item.caption}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      </div>
    );
  }

  if (block.type === 'video_embed') {
    const embedSrc = parseVideoEmbedUrl(block.videoUrl);
    return (
      <div className={boxClass}>
        <BlockHeader block={block} />
        {embedSrc ? (
          <div className="aspect-video w-full overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-black">
            <iframe
              src={embedSrc}
              title={block.heading || 'Embedded video'}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : block.videoUrl ? (
          <div className="rounded-lg border border-[var(--border-subtle)] bg-sky-tint/40 p-4">
            <a href={block.videoUrl} target="_blank" rel="noopener noreferrer" className="font-sans text-sm font-semibold text-vyoma-blue underline">
              Watch video: {block.videoUrl} ↗
            </a>
          </div>
        ) : null}
        {block.bodyHtml && (
          <div className="mt-4">
            <RichHtmlContent html={block.bodyHtml} />
          </div>
        )}
      </div>
    );
  }

  if (block.type === 'accordion_list') {
    return (
      <div className={boxClass}>
        <BlockHeader block={block} />
        <AccordionItems items={block.items || []} />
      </div>
    );
  }

  // cta_banner
  return (
    <div className={`rounded-xl border p-6 shadow-card sm:p-8 ${TONE_BOX[block.tone] || TONE_BOX.sky}`}>
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
        <div className="max-w-2xl">
          <BlockHeader block={block} />
          <RichHtmlContent html={block.bodyHtml} />
        </div>
        {(block.primaryCta?.href || block.secondaryCta?.href) && (
          <div className="flex flex-wrap gap-3">
            <BlockLink cta={block.primaryCta} variant="primary" />
            <BlockLink cta={block.secondaryCta} variant="secondary" />
          </div>
        )}
      </div>
    </div>
  );
}

export function IksPageBlocks({ blocks, renderBlockWrapper }) {
  const [lightbox, setLightbox] = useState(null);
  if (!Array.isArray(blocks) || blocks.length === 0) return null;
  return (
    <>
      <div className="flex flex-col gap-6">
        {blocks.map((block, index) => {
          const rendered = <SingleIksBlock key={block.id} block={block} onOpenImage={setLightbox} />;
          return renderBlockWrapper ? renderBlockWrapper(block, rendered, index) : rendered;
        })}
      </div>
      <ZoomableImageModal
        open={Boolean(lightbox)}
        src={lightbox?.src}
        alt={lightbox?.alt}
        caption={lightbox?.caption}
        onClose={() => setLightbox(null)}
      />
    </>
  );
}
