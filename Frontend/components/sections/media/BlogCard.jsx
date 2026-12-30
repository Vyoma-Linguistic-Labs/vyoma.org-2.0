import Link from 'next/link';
import { ImagePlaceholder } from '@/components/common/ImagePlaceholder';
import { SmartImage } from '@/components/common/SmartImage';
import { estimateBlogReadTimeMinutes } from '@/lib/blogReadingMemory.mjs';
import { BlogBookmarkButton, BlogCardStatusBadge } from './BlogReadingMemory';

// BLOG-04: author/date/read-time were removed from the public listing
// card display only -- formatDate()/readTime() and the author field
// itself are untouched in the data layer (post.author/post.publishedAt
// still exist and are still used by the individual article detail page
// and by admin blog metadata management; nothing here deletes or
// changes stored metadata).
//
// BUG-03A/03B: see original comments preserved below.
const THUMBNAIL_IMAGE_INDEX_OVERRIDES = {
  // Operator-approved: the 3rd inline image (index 2) -- a Rama portrait
  // graphic -- over the 1st (index 0, the course sign-up screenshot).
  ramanavami: 2,
};

export function selectInlineImage(bodyHtml, slug) {
  if (typeof bodyHtml !== 'string') return null;
  const tags = bodyHtml.match(/<img\s[^>]*>/gi);
  if (!tags || tags.length === 0) return null;
  const overrideIndex = THUMBNAIL_IMAGE_INDEX_OVERRIDES[slug];
  const tag = overrideIndex != null && tags[overrideIndex] ? tags[overrideIndex] : tags[0];
  const srcMatch = tag.match(/\bsrc="([^"]+)"/i);
  if (!srcMatch) return null;
  const altMatch = tag.match(/\balt="([^"]*)"/i);
  return { url: srcMatch[1], alt: altMatch ? altMatch[1] : '' };
}

const KNOWN_CATEGORY_TONES = {
  stories: 'bg-vyoma-blue text-white',
  research: 'bg-vyoma-blue-deep text-white',
  teaching: 'bg-teal text-white',
  camps: 'bg-amber-gold text-donation-ink',
  community: 'bg-vyoma-azure text-white',
  'digital-sanskrit': 'bg-vyoma-blue text-white',
  iks: 'bg-teal text-white',
  'sanskrit for children': 'bg-amber-gold text-donation-ink',
  symbolism: 'bg-vyoma-blue-deep text-white',
  festivals: 'bg-vyoma-azure text-white',
};

const CATEGORY_BADGE_TONES = [
  'bg-vyoma-blue text-white',
  'bg-teal text-white',
  'bg-amber-gold text-donation-ink',
  'bg-vyoma-blue-deep text-white',
  'bg-vyoma-azure text-white',
];

function getCategoryBadgeTone(category = '') {
  const normalized = String(category).trim().toLowerCase();
  if (KNOWN_CATEGORY_TONES[normalized]) return KNOWN_CATEGORY_TONES[normalized];
  let hash = 0;
  for (let i = 0; i < normalized.length; i += 1) {
    hash = (hash * 31 + normalized.charCodeAt(i)) >>> 0;
  }
  return CATEGORY_BADGE_TONES[hash % CATEGORY_BADGE_TONES.length];
}

export function formatPublishedDate(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

// Used both large (featured post) and small (feed grid) on /blog.
export function BlogCard({ post, large = false }) {
  // Only ever consulted when there's no real featuredImage -- a post that
  // has one keeps its exact previous behavior, untouched.
  const fallbackImage = !post.featuredImage?.url ? selectInlineImage(post.body, post.slug) : null;
  const imageUrl = post.featuredImage?.url || fallbackImage?.url;
  const imageAlt = post.featuredImage?.alt || fallbackImage?.alt || post.title;
  const primaryCategory = post.categories?.[0];
  const formattedDate = formatPublishedDate(post.publishedAt);
  const rawAuthor = typeof post.author === 'string' && post.author.trim() ? post.author.trim() : null;
  const authorName =
    rawAuthor && /^prasanna\.vyoma@gmail\.com$/i.test(rawAuthor) ? 'Vyoma team' : rawAuthor;
  const readMinutes = estimateBlogReadTimeMinutes(post.body);

  return (
    <article
      className={`group flex h-full overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white shadow-card transition-all duration-[var(--duration-normal)] ease-[var(--ease-standard)] hover:-translate-y-1 hover:border-vyoma-blue/45 hover:shadow-hover motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${
        large ? 'flex-col md:grid md:grid-cols-[1.08fr_1fr]' : 'flex-col'
      }`}
    >
      <div
        className={`relative overflow-hidden border-b-[3px] border-b-amber-gold bg-sky-mist ${
          large ? 'h-[230px] md:h-full md:min-h-[290px] md:border-b-0 md:border-r-[3px] md:border-r-amber-gold' : 'h-[192px]'
        }`}
      >
        <BlogBookmarkButton
          slug={post.slug}
          title={post.title}
          category={primaryCategory}
          excerpt={post.excerpt}
          variant="card"
        />
        {imageUrl ? (
          <>
            <div className="h-full w-full transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100">
              <SmartImage src={imageUrl} alt={imageAlt} />
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-[15] h-14 bg-gradient-to-t from-vyoma-blue-darker/35 to-transparent"
            />
          </>
        ) : (
          <ImagePlaceholder shape="rect" caption="Photo" />
        )}
      </div>

      <div className={`flex flex-1 flex-col ${large ? 'p-6 sm:p-7' : 'p-5'}`}>
        {post.categories?.[0] && (
          <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
            {large && (
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-mist px-2.5 py-1 font-sans text-[10px] font-bold uppercase tracking-eyebrow text-vyoma-blue-deep">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-gold" />
                <span>Featured</span>
              </span>
            )}
            <span
              className={`inline-flex items-center rounded-full px-3 py-1 font-sans text-[11px] font-bold tracking-wide shadow-sm ${getCategoryBadgeTone(primaryCategory)}`}
            >
              {post.categories[0]}
            </span>
            <BlogCardStatusBadge slug={post.slug} />
          </div>
        )}
        {!post.categories?.[0] && (
          <div className="mb-2 flex flex-wrap items-center gap-1.5">
            {large && (
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-mist px-2.5 py-1 font-sans text-[10px] font-bold uppercase tracking-eyebrow text-vyoma-blue-deep">
                Featured
              </span>
            )}
            <BlogCardStatusBadge slug={post.slug} />
          </div>
        )}

        <h3 className={`font-display font-semibold leading-snug text-vyoma-blue-deep transition-colors group-hover:text-vyoma-blue ${large ? 'text-2xl sm:text-[26px]' : 'line-clamp-2 text-[17px]'}`}>
          <Link href={`/blog/${post.slug}`} prefetch={false}>{post.title}</Link>
        </h3>
        <p className={`mt-2.5 flex-1 font-sans text-[13.5px] leading-[1.6] text-charcoal/80 ${large ? 'line-clamp-4' : 'line-clamp-3'}`}>
          {post.excerpt}
        </p>

        {(formattedDate || authorName || readMinutes) && (
          <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-[12px] font-medium text-charcoal/70">
            {authorName && (
              <span className="inline-flex items-center gap-1.5">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="text-vyoma-blue/80">
                  <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                <span>{authorName}</span>
              </span>
            )}
            {formattedDate && (
              <span className="inline-flex items-center gap-1.5">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="text-vyoma-blue/80">
                  <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
                  <line x1="16" x2="16" y1="2" y2="6" />
                  <line x1="8" x2="8" y1="2" y2="6" />
                  <line x1="3" x2="21" y1="10" y2="10" />
                </svg>
                <time dateTime={new Date(post.publishedAt).toISOString()}>{formattedDate}</time>
              </span>
            )}
            <span className="inline-flex items-center gap-1 text-charcoal/65">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="text-vyoma-blue/75">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              <span>{readMinutes} min read</span>
            </span>
          </div>
        )}

        <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
          <Link
            href={`/blog/${post.slug}`}
            prefetch={false}
            className="link-underline inline-flex items-center font-sans text-[13.5px] font-bold text-vyoma-blue"
          >
            Read more →
          </Link>
          {post.tags?.[0] ? (
            <span className="max-w-[125px] truncate rounded-full bg-sky-tint px-2.5 py-0.5 font-sans text-[10.5px] font-semibold text-vyoma-blue-deep/75">
              #{post.tags[0]}
            </span>
          ) : (
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-gold/75 transition-transform duration-300 group-hover:scale-125" />
          )}
        </div>
      </div>
    </article>
  );
}
