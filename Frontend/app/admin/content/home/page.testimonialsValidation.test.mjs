// QA Bug 19 Stage 5D — source-assertion coverage that the Home CMS page's
// own validateHomeContent() actually wires in the new
// validateHomeTestimonialsContent() for HOME_TESTIMONIALS, and that both
// Save Draft and Publish forward the already-published `doc.data` as the
// legacy-diffing baseline. Same established JSX-page limitation as
// page.validateInternship.test.mjs (join-us) -- this file does not
// re-extract/re-execute validateHomeContent's pre-existing HERO_SLIDES/
// HOME_ACTIVITIES link checks (untouched, out of this task's scope); the
// testimonial validation RULES themselves are already covered with genuine
// execution in lib/testimonialCms.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const source = fs.readFileSync(path.join(__dirname, 'page.js'), 'utf8');

test('imports the real validateHomeTestimonialsContent from the shared, already-tested lib module', () => {
  assert.match(source, /import \{ validateHomeTestimonialsContent \} from '@\/lib\/testimonialCms\.mjs';/);
});

test('validateHomeContent calls validateHomeTestimonialsContent with (data, baselineData) and returns its error', () => {
  assert.match(source, /function validateHomeContent\(data, baselineData\) \{/);
  assert.match(source, /const testimonialsError = validateHomeTestimonialsContent\(data, baselineData\);/);
  assert.match(source, /if \(testimonialsError\) return testimonialsError;/);
});

// The Home editor now uses the shared ContentEditorShell / useContentEditor,
// which runs `validate` on both Save Draft and Publish with the documented
// per-operation baselines (never the in-progress draftValue itself); that
// behaviour is executed in lib/useContentEditor.test.mjs.
test('Save Draft and Publish both run validateHomeContent through the shared editor', () => {
  assert.match(source, /import \{ ContentEditorShell \} from '@\/components\/admin\/cms\/ContentEditorShell';/);
  assert.match(source, /<ContentEditorShell pageLabel="Home" type=\{TYPE\} sections=\{SECTIONS\} validate=\{validateHomeContent\} \/>/);
});

test('the Home editor no longer has its own publish path that skips saving the on-screen edits', () => {
  assert.doesNotMatch(source, /\/admin\/content\/publish/);
  assert.doesNotMatch(source, /const handlePublish/);
});
