import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as media from './mockData/media.js';
import * as joinUs from './mockData/joinUs.js';
import { newsletterArchiveView } from './newsletterArchive.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

describe('Old website parity for Events, Gallery, Newsletter, Volunteer, Internship', () => {
  it('events exceed 150 images across merged SpreadSimple and gallery-derived events', () => {
    assert.ok(media.PAST_EVENTS.length >= 150, `expected >= 150 PAST_EVENTS, got ${media.PAST_EVENTS.length}`);
    const totalImages = media.PAST_EVENTS.reduce((sum, e) => sum + (Array.isArray(e.images) ? e.images.length : e.imageUrl ? 1 : 0), 0);
    assert.ok(totalImages >= 150, `expected >= 150 event images, got ${totalImages}`);
  });

  it('gallery includes all 7 albums and >= 71 verified photos plus video', () => {
    assert.equal(media.GALLERY_ALBUMS.length, 7);
    const totalPhotos = media.GALLERY_ALBUMS.reduce((sum, a) => sum + (Array.isArray(a.images) ? a.images.length : 0), 0);
    assert.ok(totalPhotos >= 71, `expected >= 71 gallery photos, got ${totalPhotos}`);
    assert.equal(media.GALLERY_VIDEOS.length, 1);
  });

  it('newsletter includes 13 issues total and Special Issue - Our 10 year journey with a PDF URL', () => {
    const view = newsletterArchiveView({ latest: media.NEWSLETTER_LATEST, archive: media.NEWSLETTER_ARCHIVE });
    const totalCount = 1 + view.count + media.NEWSLETTER_SPECIAL.length;
    assert.equal(totalCount, 13);
    const tenYear = media.NEWSLETTER_SPECIAL.find((s) => /10 year journey/i.test(s.title));
    assert.ok(tenYear, 'expected Special Issue - Our 10 year journey in NEWSLETTER_SPECIAL');
    assert.match(tenYear.url || '', /\.pdf$/i);
    const clientSrc = fs.readFileSync(path.join(rootDir, 'components/sections/media/NewsletterArchiveClient.jsx'), 'utf8');
    assert.match(clientSrc, /Special Issues/);
  });

  it('volunteer page carries featured portraits, open requirements, all 6 categories, stats, apply link, stories, and 4 community directories', () => {
    assert.ok(media.GALLERY_ALBUMS.length > 0);
    assert.equal(joinUs.VOLUNTEER_CATEGORIES.length, 6);
    assert.ok(joinUs.VOLUNTEER_CATEGORIES.some((c) => /Your Seva/i.test(c.title)));
    assert.equal(joinUs.VOLUNTEER_OPENINGS.length, 6);
    assert.equal(joinUs.VOLUNTEER_STATS.length, 3);
    assert.match(joinUs.VOLUNTEER_APPLY_URL || '', /^https:\/\/docs\.google\.com\/forms\//);
    assert.ok(joinUs.VOLUNTEER_FEATURED.length >= 4);
    assert.ok(joinUs.VOLUNTEER_FEATURED.every((v) => v.image?.url));
    assert.equal(joinUs.VOLUNTEER_STORIES.length, 10);
    const dirCount = joinUs.VOLUNTEER_DIRECTORY.reduce((sum, g) => sum + (g.members?.length || 0), 0);
    assert.equal(dirCount, 33);
    const showcaseSrc = fs.readFileSync(path.join(rootDir, 'components/sections/joinUs/VolunteerPhotoShowcase.jsx'), 'utf8');
    assert.match(showcaseSrc, /<ZoomableImageModal[\s\S]*\bopen\b[\s\S]*\bsrc=\{/);
    const eventCardSrc = fs.readFileSync(path.join(rootDir, 'components/sections/media/EventCard.jsx'), 'utf8');
    assert.match(eventCardSrc, /<ZoomableImageModal[\s\S]*\bopen\b[\s\S]*\bsrc=\{/);
  });

  it('internship page includes active current internship opportunities', () => {
    const active = joinUs.INTERNSHIP_OPENINGS.filter((o) => o.active !== false);
    assert.ok(active.length >= 2);
    for (const o of active) {
      assert.ok(typeof o.role === 'string' && o.role.trim().length > 0);
      assert.ok(typeof o.skill === 'string' && o.skill.trim().length > 0);
    }
  });
});
