import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getBlogPosts, getBlogPost } from '@/services/blogService';
import { SmartImage } from '@/components/common/SmartImage';
import { ZoomableImageTrigger } from '@/components/common/ZoomableImageTrigger';
import { BlogCard, selectInlineImage } from '@/components/sections/media/BlogCard';
import {
  BlogReaderExperience,
  BlogShareBar,
  ReadingProgressBar,
} from '@/components/sections/media/BlogArticleInteractive';
import { NewsletterSubscribeForm } from '@/components/sections/media/NewsletterSubscribeForm';
import { MediaCta } from '@/components/sections/media/MediaCta';
import {
  getAdjacentBlogPosts,
  prepareBlogArticleContent,
  selectRelatedBlogPosts,
} from '@/lib/blogArticleLayout.mjs';
import { articleJsonLd, breadcrumbJsonLd, jsonLdScriptProps } from '@/lib/seo';

// Only published posts are statically pre-rendered — same reasoning as the
// donation scheme detail page: the active/published-only list is the only
// one this build step can safely call without auth, and Next's default
// dynamicParams renders anything else on demand at request time.
//
// Same build-time resilience fix as the donate scheme page: never let a
// backend hiccup here take down the entire site build. Falls back to zero
// statically-generated posts; every post still renders correctly on-demand
// at request time.
export const dynamic = 'force-dynamic';

export async function generateStaticParams() {
  try {
    const { items } = await getBlogPosts({ limit: 50 });
    return items.map((p) => ({ slug: p.slug }));
  } catch (err) {
    console.error('[media/blog/[slug]] generateStaticParams failed, falling back to on-demand rendering for all posts:', err.message);
    return [];
  }
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getBlogPost(slug);
  const meta = {
    title: post?.seo?.title || post?.title || 'Blog',
    description: post?.seo?.description || post?.excerpt,
    alternates: { canonical: post?.seo?.canonical || `/blog/${slug}` },
  };
  // Legacy-exact ogImage first; otherwise the post's own featured image
  // (BUG-03 audit, 2026-12: most migrated posts do have a real featured
  // image today -- this is a live fallback, not a dormant no-op). Omitted
  // entirely, never an empty string, when neither exists.
  const ogImageUrl = post?.seo?.ogImage?.url || post?.featuredImage?.url;
  if (ogImageUrl) meta.openGraph = { images: [{ url: ogImageUrl }] };
  return meta;
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const [rawPost, postsList] = await Promise.all([
    getBlogPost(slug),
    getBlogPosts({ limit: 50 }).catch(() => ({ items: [] })),
  ]);
  if (!rawPost) notFound();

  const inlineHeroImage = !rawPost.featuredImage?.url ? selectInlineImage(rawPost.body, rawPost.slug) : null;
  const {
    body: preparedBody,
    authors,
    readTimeMinutes,
    tocItems,
    referencedCourses,
  } = prepareBlogArticleContent(rawPost.body, {
    coverUrl: inlineHeroImage?.url || null,
    fallbackAuthor: rawPost.author,
  });
  const post = { ...rawPost, body: preparedBody };

  const allPosts = Array.isArray(postsList?.items) ? postsList.items : [];
  const relatedPosts = selectRelatedBlogPosts(rawPost, allPosts, 3);
  const { prevPost, nextPost } = getAdjacentBlogPosts(slug, allPosts);

  const canonicalPath = post.seo?.canonical || `/blog/${slug}`;
  const imageUrl = post.seo?.ogImage?.url || post.featuredImage?.url;
  const article = articleJsonLd({
    title: post.seo?.title || post.title,
    description: post.seo?.description || post.excerpt,
    canonicalPath,
    imageUrl,
    author: post.author,
    publishedAt: post.publishedAt,
  });
  const breadcrumb = breadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Blog', path: '/blog' },
    { name: post.title, path: canonicalPath },
  ]);

  const hasPortraitAuthor = authors.some((a) => !!a.avatarUrl);
  const authorSectionTitle = authors.length > 1 ? 'Authors & Contributors' : 'About the Author';
  const authorGridCols =
    authors.length >= 3
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
      : authors.length === 2
        ? 'grid-cols-1 sm:grid-cols-2'
        : 'grid-cols-1';

  return (
    <div className="font-sans">
      <ReadingProgressBar targetId="blog-article-container" />
      <script type="application/ld+json" {...jsonLdScriptProps(article)} />
      <script type="application/ld+json" {...jsonLdScriptProps(breadcrumb)} />

      <section className="bg-sky-tint px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <article
          id="blog-article-container"
          className="mx-auto max-w-[1140px] rounded-2xl border border-[var(--border-subtle)] border-t-[3px] border-t-vyoma-blue bg-white p-5 shadow-card sm:p-8 lg:px-14 lg:py-12"
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
            <div className="flex flex-wrap items-center gap-3 font-sans text-xs">
              <Link
                href="/blog"
                prefetch={false}
                className="inline-flex items-center gap-1.5 font-semibold text-vyoma-blue transition-colors hover:text-vyoma-blue-deep"
              >
                ← All Articles
              </Link>
              <span aria-hidden="true" className="text-charcoal/25">·</span>
              <span className="inline-flex items-center gap-1.5 font-medium text-charcoal/65">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span>{readTimeMinutes} min read</span>
              </span>
            </div>
            {!!post.categories?.length && (
              <div className="flex flex-wrap items-center gap-2">
                {post.categories.map((cat) => (
                  <Link
                    key={cat}
                    href={`/blog?category=${encodeURIComponent(cat)}`}
                    prefetch={false}
                    className="inline-flex items-center gap-1.5 rounded-full bg-sky-mist px-3 py-1 font-sans text-xs font-semibold text-vyoma-blue-deep transition-colors hover:bg-vyoma-blue hover:text-white"
                  >
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-gold" />
                    <span>{cat}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
          <header className="mx-auto mb-6 max-w-[820px] text-center">
            <h1 className="font-display text-2xl font-semibold leading-tight tracking-tight text-vyoma-blue-deep sm:text-3xl lg:text-[36px]">
              {post.title}
            </h1>
            {post.excerpt && (
              <p className="mt-2.5 font-sans text-base leading-relaxed text-charcoal/80">
                {post.excerpt}
              </p>
            )}
          </header>
          {post.featuredImage?.url ? (
            <ZoomableImageTrigger
              src={post.featuredImage.url}
              alt={post.featuredImage.alt || post.title}
              className="mx-auto my-7 aspect-[16/9] max-h-[360px] w-full max-w-[680px] overflow-hidden rounded-2xl border border-[var(--border-subtle)] border-b-[3px] border-b-amber-gold bg-sky-tint shadow-md"
            >
              <SmartImage src={post.featuredImage.url} alt={post.featuredImage.alt || post.title} priority fit="auto" />
            </ZoomableImageTrigger>
          ) : inlineHeroImage?.url ? (
            <ZoomableImageTrigger
              src={inlineHeroImage.url}
              alt={inlineHeroImage.alt || post.title}
              className="mx-auto my-7 aspect-[16/9] max-h-[360px] w-full max-w-[680px] overflow-hidden rounded-2xl border border-[var(--border-subtle)] border-b-[3px] border-b-amber-gold bg-sky-tint shadow-md"
            >
              <SmartImage src={inlineHeroImage.url} alt={inlineHeroImage.alt || post.title} priority fit="auto" />
            </ZoomableImageTrigger>
          ) : null}
          {/* BLOG-08: the public "By {author} · {date}" line below the
              featured image is removed -- post.author/post.publishedAt
              themselves are untouched in the database and still fully
              editable in the admin article editor; this only removes their
              public-page display, matching the same metadata-removal
              decision BLOG-04 already made for the blog listing card. Author
              portraits & bios from migrated content are extracted cleanly
              into the dedicated Author section below so they never render
              oversized inline.
              post.body is sanitized server-side (Backend sanitizeBody.js)
              before it is ever stored — this is trusted, already-cleaned
              HTML, the same trust boundary every other admin-authored rich
              text field in this app relies on once it has passed that one
              sanitization point. */}
          <BlogReaderExperience
            slug={slug}
            category={post.categories?.[0] || ''}
            tocItems={tocItems}
            coverImage={
              post.featuredImage?.url
                ? { url: post.featuredImage.url, alt: post.featuredImage.alt || post.title }
                : inlineHeroImage?.url
                  ? { url: inlineHeroImage.url, alt: inlineHeroImage.alt || post.title }
                  : null
            }
            title={post.title}
            canonicalPath={canonicalPath}
          >
            <div
              className="prose-blog mt-6 font-sans text-[17px] leading-normal text-charcoal"
              dangerouslySetInnerHTML={{ __html: post.body }}
            />
          </BlogReaderExperience>

          {referencedCourses.length > 0 && (
            <section
              aria-label="Referenced Sanskrit From Home courses"
              className="mt-10 rounded-2xl border border-teal/20 bg-sky-tint/60 p-5 sm:p-6"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-teal/15 pb-3">
                <div className="inline-flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-eyebrow text-teal">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-gold" />
                  <span>Explore Related Courses</span>
                </div>
                <span className="rounded-full bg-white px-2.5 py-0.5 font-sans text-[11px] font-semibold text-vyoma-blue-deep">
                  Sanskrit From Home
                </span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {referencedCourses.map((course) => (
                  <a
                    key={course.url}
                    href={course.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex min-w-0 flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-white p-4 shadow-xs transition-all duration-[var(--duration-fast)] hover:-translate-y-0.5 hover:border-vyoma-blue/40 hover:shadow-card"
                  >
                    <div className="font-display text-sm font-semibold leading-snug text-vyoma-blue-deep [overflow-wrap:anywhere] group-hover:text-vyoma-blue">
                      {course.title}
                    </div>
                    <div className="mt-3 inline-flex items-center gap-1 font-sans text-xs font-bold text-teal">
                      <span>View course</span>
                      <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
                        ↗
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            </section>
          )}

          {authors.length > 0 && (
            <section
              aria-label={authorSectionTitle}
              className="mt-10 rounded-2xl border border-vyoma-blue/15 bg-gradient-to-br from-sky-mist/70 via-white to-sky-tint p-5 shadow-xs sm:p-6"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-vyoma-blue/10 pb-3">
                <div className="inline-flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-eyebrow text-teal">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-gold" />
                  <span>{authorSectionTitle}</span>
                </div>
                {hasPortraitAuthor && authors.length > 1 && (
                  <span className="rounded-full bg-white px-2.5 py-0.5 font-sans text-[11px] font-semibold text-vyoma-blue-deep shadow-xs">
                    {authors.length} Contributors
                  </span>
                )}
              </div>

              <div className={`grid gap-4 ${authorGridCols}`}>
                {authors.map((person) => (
                  <div
                    key={person.name}
                    className={`flex min-w-0 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-white p-4 shadow-xs ${
                      authors.length >= 3
                        ? 'flex-row items-center gap-3.5 text-left sm:flex-col sm:justify-start sm:gap-3 sm:p-5 sm:text-center'
                        : 'items-center gap-3.5'
                    }`}
                  >
                    {person.avatarUrl ? (
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-vyoma-blue/20 bg-sky-tint shadow-xs">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={person.avatarUrl}
                          alt={person.avatarAlt || person.name}
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                    ) : (
                      <div
                        aria-hidden="true"
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-vyoma-blue/20 bg-sky-tint text-vyoma-blue-deep"
                      >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                          <circle cx="12" cy="7" r="4" />
                        </svg>
                      </div>
                    )}
                    <div className="min-w-0 w-full flex-1">
                      <div className="font-display text-[15px] font-semibold leading-snug text-vyoma-blue-deep [overflow-wrap:anywhere] sm:text-base">
                        {person.name}
                      </div>
                      {person.role && (
                        <div className="mt-1 font-sans text-xs leading-relaxed text-charcoal/75 [overflow-wrap:anywhere]">
                          {person.role}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <BlogShareBar title={post.title} canonicalPath={canonicalPath} />

          {!!post.tags?.length && (
            <div className="mt-7 flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-5">
              <span className="mr-1 font-sans text-xs font-bold uppercase tracking-wider text-charcoal/55">
                Topics:
              </span>
              {post.tags.map((t) => (
                <Link
                  key={t}
                  href={`/blog?tag=${encodeURIComponent(t)}`}
                  className="rounded-pill border border-vyoma-blue/10 bg-sky-mist px-3 py-1 font-sans text-xs font-semibold text-vyoma-blue-deep transition-colors hover:bg-vyoma-blue hover:text-white"
                >
                  #{t}
                </Link>
              ))}
            </div>
          )}

          {(prevPost || nextPost) && (
            <nav aria-label="Adjacent articles" className="mt-7 grid gap-4 border-t border-[var(--border-subtle)] pt-6 sm:grid-cols-2">
              {prevPost ? (
                <Link
                  href={`/blog/${prevPost.slug}`}
                  prefetch={false}
                  className="group flex min-w-0 flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-sky-tint/45 p-4 transition-colors hover:border-vyoma-blue/35 hover:bg-sky-tint"
                >
                  <span className="font-sans text-[11px] font-bold uppercase tracking-eyebrow text-charcoal/60">
                    ← Previous Article
                  </span>
                  <span className="mt-1.5 font-display text-base font-semibold leading-snug text-vyoma-blue-deep [overflow-wrap:anywhere] group-hover:text-vyoma-blue">
                    {prevPost.title}
                  </span>
                </Link>
              ) : (
                <div className="hidden sm:block" />
              )}
              {nextPost && (
                <Link
                  href={`/blog/${nextPost.slug}`}
                  prefetch={false}
                  className="group flex min-w-0 flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-sky-tint/45 p-4 text-left transition-colors hover:border-vyoma-blue/35 hover:bg-sky-tint sm:text-right"
                >
                  <span className="font-sans text-[11px] font-bold uppercase tracking-eyebrow text-charcoal/60">
                    Next Article →
                  </span>
                  <span className="mt-1.5 font-display text-base font-semibold leading-snug text-vyoma-blue-deep [overflow-wrap:anywhere] group-hover:text-vyoma-blue">
                    {nextPost.title}
                  </span>
                </Link>
              )}
            </nav>
          )}

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-5">
            <Link
              href="/blog"
              prefetch={false}
              className="inline-flex items-center gap-1.5 rounded-full border border-vyoma-blue/25 bg-sky-tint px-4 py-2 font-sans text-sm font-bold text-vyoma-blue-deep transition-colors hover:bg-vyoma-blue hover:text-white"
            >
              ← Back to Blog
            </Link>
            <Link
              href="/blog"
              prefetch={false}
              className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-vyoma-blue hover:text-vyoma-blue-deep hover:underline"
            >
              <span>Explore more articles</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </article>

        {relatedPosts.length > 0 && (
          <div className="mx-auto mt-10 max-w-[1140px]">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-eyebrow text-teal">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-gold" />
                  <span>Continue Reading</span>
                </div>
                <h2 className="mt-1 font-display text-2xl font-semibold text-vyoma-blue-deep">
                  Related Articles You Might Enjoy
                </h2>
              </div>
              <Link
                href="/blog"
                prefetch={false}
                className="font-sans text-sm font-semibold text-vyoma-blue hover:text-vyoma-blue-deep hover:underline"
              >
                View all articles →
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedPosts.map((rel) => (
                <BlogCard key={rel.slug} post={rel} />
              ))}
            </div>
          </div>
        )}

        <div className="relative mx-auto mt-10 max-w-[1140px] overflow-hidden rounded-2xl border border-vyoma-blue-deep/20 bg-gradient-to-r from-vyoma-blue-darker via-vyoma-blue-deep to-vyoma-blue p-5 text-white shadow-card sm:p-7">
          <div className="relative grid gap-5 lg:grid-cols-[1.15fr_1fr] lg:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-0.5 font-sans text-[11px] font-bold uppercase tracking-eyebrow text-amber-gold">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-gold" />
                <span>Stay Connected</span>
              </div>
              <h2 className="mt-2.5 font-display text-xl font-semibold text-white sm:text-2xl">
                Enjoyed this article? Get new Sanskrit essays in your inbox
              </h2>
              <p className="mt-1.5 font-sans text-sm leading-relaxed text-white/85">
                Receive weekly stories on Indian Knowledge Systems, upcoming workshops, and Vyoma updates.
              </p>
            </div>
            <div>
              <NewsletterSubscribeForm variant="banner" />
            </div>
          </div>
        </div>
      </section>

      <MediaCta />
    </div>
  );
}
