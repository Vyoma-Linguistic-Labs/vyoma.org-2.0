'use client';

import { useState } from 'react';
import { SmartImage } from '@/components/common/SmartImage';
import { ZoomableImageModal } from '@/components/common/ZoomableImageModal';
import { VOLUNTEER_TEXT_DEFAULTS } from '@/lib/joinUsPageText.mjs';

function formatVolunteerName(rawName) {
  if (typeof rawName !== 'string') return '';
  return rawName
    .replace(/\.-+/g, ' ')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function shortStreamLabel(groupTitle) {
  if (typeof groupTitle !== 'string') return '';
  return groupTitle.replace(/^Our\s+/i, '').trim();
}

// `text`: the resolved VOLUNTEER_TEXT (headings are CMS-managed; empty hides).

export function VolunteerPhotoShowcase({ stories = [], directory = [], text = VOLUNTEER_TEXT_DEFAULTS }) {
  const [activeGroup, setActiveGroup] = useState('All');
  const [storyZoom, setStoryZoom] = useState(null);
  const [memberZoom, setMemberZoom] = useState(null);

  const visibleStories = stories.filter((s) => s?.active !== false && s?.image?.url);
  const visibleGroups = directory
    .filter((g) => g?.active !== false && Array.isArray(g.members) && g.members.some((m) => m?.active !== false && m?.image?.url))
    .map((g) => ({
      ...g,
      members: g.members.filter((m) => m?.active !== false && m?.image?.url),
    }));

  const filteredGroups =
    activeGroup === 'All' ? visibleGroups : visibleGroups.filter((g) => g.title === activeGroup);

  const totalMembersCount = visibleGroups.reduce((sum, g) => sum + g.members.length, 0);

  const storyModalImages = visibleStories.map((s, idx) => ({
    url: s.image.url,
    caption: s.title || `Volunteer Transformation Story ${idx + 1}`,
    subtitle: text.reflectionsHeading,
  }));

  const allShownMembers = filteredGroups.flatMap((g) =>
    g.members.map((m) => ({
      url: m.image.url,
      caption: formatVolunteerName(m.name),
      subtitle: g.title,
    }))
  );

  return (
    <>
      {visibleStories.length > 0 && (
        <section className="bg-white px-4 py-10 sm:px-8 sm:py-12">
          <div className="mx-auto max-w-[1100px]">
            {text.reflectionsEyebrow && (
              <div className="mb-2 flex justify-center">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-vyoma-blue/15 bg-sky-tint px-3 py-0.5 font-sans text-[11px] font-bold uppercase tracking-eyebrow text-teal">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-gold" />
                  <span>{text.reflectionsEyebrow}</span>
                </span>
              </div>
            )}
            {text.reflectionsHeading && (
              <h2 className="mb-2 text-center font-sans text-h2 font-bold text-vyoma-blue">
                {text.reflectionsHeading}
              </h2>
            )}
            {text.reflectionsSubtitle ? (
              <p className="mx-auto mb-7 max-w-[600px] text-center font-sans text-sm text-charcoal/75">
                {text.reflectionsSubtitle}
              </p>
            ) : (
              (text.reflectionsEyebrow || text.reflectionsHeading) && <div aria-hidden="true" className="mb-5" />
            )}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleStories.map((s, idx) => (
                <button
                  key={`${s.image.url}-${idx}`}
                  type="button"
                  onClick={() => setStoryZoom(idx)}
                  className="group cursor-pointer overflow-hidden rounded-2xl border border-vyoma-blue/12 bg-white text-left shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-vyoma-blue/35 hover:shadow-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vyoma-blue"
                >
                  <div
                    aria-hidden="true"
                    className="h-1 w-full bg-gradient-to-r from-vyoma-blue via-teal to-amber-gold opacity-80 transition-opacity group-hover:opacity-100"
                  />
                  <div className="aspect-[4/3] w-full overflow-hidden bg-white p-2.5">
                    <div className="h-full w-full overflow-hidden rounded-lg bg-white transition-transform duration-300 group-hover:scale-[1.02]">
                      <SmartImage
                        src={s.image.url}
                        alt={s.title || `Volunteer transformation story ${idx + 1}`}
                        fit="flat"
                        backdropColor="#FFFFFF"
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-vyoma-blue/10 bg-sky-tint/45 px-4 py-2.5">
                    <span className="font-sans text-xs font-semibold text-vyoma-blue-deep">
                      {s.title || `Story ${idx + 1}`}
                    </span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 font-sans text-[11px] font-semibold text-teal shadow-2xs ring-1 ring-vyoma-blue/10 group-hover:text-vyoma-blue">
                      View story ↗
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {visibleGroups.length > 0 && (
        <section id="volunteer-directory" className="bg-gradient-to-b from-sky-tint/55 via-sky-tint/35 to-white px-4 py-10 sm:px-8 sm:py-12">
          <div className="mx-auto max-w-[1100px]">
            {text.directoryEyebrow && (
              <div className={`${text.directoryHeading ? 'mb-2' : 'mb-6'} flex justify-center`}>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-vyoma-blue/15 bg-white px-3.5 py-1 font-sans text-[11px] font-bold uppercase tracking-eyebrow text-teal shadow-2xs">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-gold" />
                  <span>{text.directoryEyebrow}</span>
                </span>
              </div>
            )}
            {text.directoryHeading && (
              <h2 className="mb-2 text-center font-sans text-h2 font-bold text-vyoma-blue">
                {text.directoryHeading}
              </h2>
            )}
            <p className="mx-auto mb-7 max-w-[580px] text-center font-sans text-sm text-charcoal/70">
              Dedicated community members contributing across linguistics, technology, administration, and outreach. Click any portrait to view closer.
            </p>

            <div className="mb-9 flex flex-wrap justify-center gap-2">
              {['All', ...visibleGroups.map((g) => g.title)].map((tab) => {
                const count =
                  tab === 'All'
                    ? totalMembersCount
                    : visibleGroups.find((g) => g.title === tab)?.members.length || 0;
                const active = activeGroup === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveGroup(tab)}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-pill px-4 py-1.5 font-sans text-xs font-semibold transition-all ${
                      active
                        ? 'bg-vyoma-blue !text-white shadow-sm'
                        : 'border border-vyoma-blue/15 bg-white text-vyoma-blue-deep hover:border-vyoma-blue/40 hover:bg-sky-mist'
                    }`}
                  >
                    <span>{tab === 'All' ? text.directoryAllTab : tab}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                        active ? 'bg-white/20 text-white' : 'bg-sky-tint text-teal'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="space-y-12">
              {filteredGroups.map((group) => {
                const streamLabel = shortStreamLabel(group.title);
                return (
                  <div key={group.title}>
                    <div className="mb-5 flex items-center gap-3">
                      <span aria-hidden="true" className="h-5 w-1 rounded-full bg-gradient-to-b from-vyoma-blue to-amber-gold" />
                      <h3 className="font-display text-xl font-semibold text-vyoma-blue-deep">
                        {group.title}
                      </h3>
                      <div aria-hidden="true" className="h-px flex-1 bg-vyoma-blue/15" />
                      <span className="rounded-full border border-vyoma-blue/15 bg-white px-3 py-0.5 font-sans text-xs font-bold text-teal shadow-2xs">
                        {group.members.length} {group.members.length === 1 ? 'Volunteer' : 'Volunteers'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 md:grid-cols-4">
                      {group.members.map((member) => {
                        const displayName = formatVolunteerName(member.name);
                        const modalIdx = allShownMembers.findIndex(
                          (item) => item.url === member.image.url && item.caption === displayName
                        );
                        return (
                          <button
                            key={`${group.title}-${member.name}-${member.image.url}`}
                            type="button"
                            onClick={() => setMemberZoom(modalIdx >= 0 ? modalIdx : 0)}
                            className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-vyoma-blue/12 bg-white text-center shadow-[0_6px_20px_-8px_rgba(15,47,87,0.14)] transition-all duration-300 hover:-translate-y-1 hover:border-vyoma-blue/35 hover:shadow-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vyoma-blue"
                          >
                            <div
                              aria-hidden="true"
                              className="h-1 w-full bg-gradient-to-r from-vyoma-blue/75 via-teal/75 to-amber-gold/80 opacity-75 transition-opacity group-hover:opacity-100"
                            />
                            <div className="relative aspect-square w-full overflow-hidden bg-white p-3.5">
                              <div className="h-full w-full overflow-hidden rounded-xl bg-white transition-transform duration-300 group-hover:scale-[1.03]">
                                <SmartImage
                                  src={member.image.url}
                                  alt={displayName}
                                  fit="flat"
                                  backdropColor="#FFFFFF"
                                />
                              </div>
                            </div>
                            <div className="flex flex-1 flex-col justify-center border-t border-vyoma-blue/10 bg-gradient-to-b from-sky-tint/35 to-sky-tint/75 px-3 py-3">
                              <p className="line-clamp-2 font-display text-[15px] font-semibold leading-snug text-vyoma-blue-deep group-hover:text-vyoma-blue">
                                {displayName}
                              </p>
                              {streamLabel && (
                                <span className="mt-1 font-sans text-[10px] font-semibold uppercase tracking-wider text-teal/85">
                                  {streamLabel}
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {storyZoom !== null && storyModalImages[storyZoom]?.url && (
        <ZoomableImageModal
          open
          src={storyModalImages[storyZoom].url}
          alt={storyModalImages[storyZoom].caption}
          caption={storyModalImages[storyZoom].caption}
          counterLabel={`${storyZoom + 1} / ${storyModalImages.length}`}
          onPrev={
            storyModalImages.length > 1
              ? () => setStoryZoom((idx) => (idx - 1 + storyModalImages.length) % storyModalImages.length)
              : null
          }
          onNext={
            storyModalImages.length > 1
              ? () => setStoryZoom((idx) => (idx + 1) % storyModalImages.length)
              : null
          }
          onClose={() => setStoryZoom(null)}
        />
      )}

      {memberZoom !== null && allShownMembers[memberZoom]?.url && (
        <ZoomableImageModal
          open
          src={allShownMembers[memberZoom].url}
          alt={allShownMembers[memberZoom].caption}
          caption={
            allShownMembers[memberZoom].subtitle
              ? `${allShownMembers[memberZoom].caption} — ${allShownMembers[memberZoom].subtitle}`
              : allShownMembers[memberZoom].caption
          }
          counterLabel={`${memberZoom + 1} / ${allShownMembers.length}`}
          onPrev={
            allShownMembers.length > 1
              ? () => setMemberZoom((idx) => (idx - 1 + allShownMembers.length) % allShownMembers.length)
              : null
          }
          onNext={
            allShownMembers.length > 1
              ? () => setMemberZoom((idx) => (idx + 1) % allShownMembers.length)
              : null
          }
          onClose={() => setMemberZoom(null)}
        />
      )}
    </>
  );
}
