import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validatePressContent, validatePressPublications, validatePressClippingSections, validatePressRadio, isUsablePressUrl, publicationName } from './pressCms.mjs';

const IMG = 'https://d212p1v4mp4t9l.cloudfront.net/media/1797321786908-ea701ebb90711b49.jpg';

// Same shape and edge cases as the content live on new.vyoma.org today.
const LIVE_LIKE = {
  PRESS_PUBLICATIONS: ['The Hindu', 'Udayavani', 'Vijaya Karnataka'],
  PRESS_CLIPPING_SECTIONS: [
    { heading: 'OTT Launch Updates in Kannada Newspapers', items: [{ title: 'Udayavani-20 Jul 25', image: { url: IMG } }] },
    {
      heading: 'More Press Coverage',
      items: [
        { title: 'Tattva Loka Magazine', image: { url: IMG }, caption: 'A book review.' },
        { title: 'Tattva Loka Magazine', image: { url: IMG }, caption: 'A book review.' },
      ],
    },
  ],
  PRESS_RADIO: [{ title: 'Introduction to Vyoma Labs', duration: '2:24', url: 'https://d212p1v4mp4t9l.cloudfront.net/media/a.mp3' }],
  // Unrelated media keys are ignored.
  PAST_EVENTS: [{ title: '' }],
};

test('content shaped like the live Press data passes (repeated clipping titles allowed)', () => {
  assert.equal(validatePressContent(LIVE_LIKE), null);
});

test('missing Press keys and non-object data are not errors', () => {
  assert.equal(validatePressContent({}), null);
  assert.equal(validatePressContent(null), null);
  assert.equal(validatePressContent([]), null);
});

test('publications: blank names are refused, object entries use their name', () => {
  assert.equal(validatePressPublications(['The Hindu', '  ']), 'Publication 2 needs a name.');
  assert.equal(validatePressPublications([{ name: 'The Hindu', logo: { url: IMG } }]), null);
  assert.equal(validatePressPublications([{ logo: { url: IMG } }]), 'Publication 1 needs a name.');
  assert.equal(validatePressPublications('The Hindu'), 'Publications must be a list.');
  assert.equal(publicationName({ title: 'X' }), 'X');
});

test('clipping sections: heading, items list, title and image are required', () => {
  assert.equal(validatePressClippingSections([{ heading: ' ', items: [] }]), 'Clipping section 1 needs a heading.');
  assert.equal(validatePressClippingSections([{ heading: 'A' }]), 'Clippings in "A" must be a list.');
  assert.equal(validatePressClippingSections([{ heading: 'A', items: [{ title: '', image: { url: IMG } }] }]), 'Clipping 1 in "A" needs a title.');
  assert.equal(validatePressClippingSections([{ heading: 'A', items: [{ title: 'T', image: null }] }]), 'Clipping 1 in "A" needs an image.');
  assert.equal(
    validatePressClippingSections([{ heading: 'A', items: [{ title: 'T', image: { url: 'javascript:alert(1)' } }] }]),
    'Clipping 1 in "A" has an image link that is not a valid web address.',
  );
  assert.equal(validatePressClippingSections([{ heading: 'A', items: [] }]), null);
});

test('clipping sections: headings must be unique (case and spacing ignored)', () => {
  assert.match(validatePressClippingSections([{ heading: 'Press', items: [] }, { heading: ' press ', items: [] }]), /both called "press"/);
});

test('radio: title required and unique, duration and link checked only when given', () => {
  assert.equal(validatePressRadio([{ title: '', duration: '', url: '' }]), 'Radio item 1 needs a title.');
  assert.equal(validatePressRadio([{ title: 'A', duration: '', url: '' }]), null);
  assert.equal(validatePressRadio([{ title: 'A', duration: '1:02:45', url: '/media/a.mp3' }]), null);
  assert.equal(validatePressRadio([{ title: 'A', duration: '3 min', url: '' }]), 'Radio item "A" has a duration that is not in the form 3:07.');
  assert.equal(validatePressRadio([{ title: 'A', duration: '3:75', url: '' }]), 'Radio item "A" has a duration that is not in the form 3:07.');
  assert.equal(validatePressRadio([{ title: 'A', url: 'ftp://x/a.mp3' }]), 'Radio item "A" has an audio link that is not a valid web address.');
  assert.match(validatePressRadio([{ title: 'A' }, { title: 'a' }]), /both called "a"/);
});

test('validatePressContent reports the first problem across the three sections', () => {
  assert.equal(validatePressContent({ ...LIVE_LIKE, PRESS_RADIO: [{ title: '' }] }), 'Radio item 1 needs a title.');
  assert.equal(validatePressContent({ ...LIVE_LIKE, PRESS_PUBLICATIONS: [''] }), 'Publication 1 needs a name.');
});

test('isUsablePressUrl accepts https and managed paths only', () => {
  assert.equal(isUsablePressUrl(IMG), true);
  assert.equal(isUsablePressUrl('/uploads/a.jpg'), true);
  for (const bad of ['', '//evil.test/a.jpg', 'data:image/png;base64,AA', 'https://user:pw@x.test/a.jpg', 'https://x.test/a\n.jpg', 'x.test/a.jpg', 123]) {
    assert.equal(isUsablePressUrl(bad), false, String(bad));
  }
});
