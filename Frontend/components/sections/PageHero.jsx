// Top PageHero banner has been removed per UI cleanup: subpages jump
// straight into their primary content without the repeated centered eyebrow /
// title / subtitle sky-tint header band, while keeping an accessible sr-only
// H1 and preserving any embedded summary bars passed as `children` (such as
// the Core Team, Leadership, Patrons, Our Story, and Volunteer stats strips).
export function PageHero({ title, children }) {
  return (
    <>
      {title && <h1 className="sr-only">{title}</h1>}
      {children ? (
        <section className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-sky-tint px-4 py-3 text-center sm:px-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--color-sky-mist),transparent_70%)]"
          />
          <div className="relative mx-auto max-w-[740px]">{children}</div>
        </section>
      ) : null}
    </>
  );
}
