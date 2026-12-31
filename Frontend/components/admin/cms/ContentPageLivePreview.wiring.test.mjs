import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const shellSource = fs.readFileSync(path.join(__dirname, 'ContentEditorShell.jsx'), 'utf8');
const previewSource = fs.readFileSync(path.join(__dirname, 'ContentPageLivePreview.jsx'), 'utf8');

describe('ContentEditorShell visual split page builder wiring', () => {
  it('defaults to split workspace mode with preview and focused editor switches', () => {
    assert.match(shellSource, /useState\('split'\)/);
    assert.match(shellSource, /Split Builder \+ Preview/);
    assert.match(shellSource, /Full Preview/);
    assert.match(shellSource, /Focused Editor/);
  });

  it('wires ContentPageLivePreview beside the section form with click-to-jump selection', () => {
    assert.match(shellSource, /import \{ ContentPageLivePreview \} from '@\/components\/admin\/cms\/ContentPageLivePreview'/);
    assert.match(shellSource, /<ContentPageLivePreview/);
    assert.match(shellSource, /activeSectionKey=\{activeTab\}/);
    assert.match(shellSource, /onSelectSection=/);
  });

  it('uses desktop/mobile viewport and all/active scope toggles in ContentPageLivePreview', () => {
    assert.match(previewSource, /classifySectionPreviewKind/);
    assert.match(previewSource, /resolveHeroSlideMedia/);
    assert.match(previewSource, /formatStatsUpdatedLabel/);
    assert.match(previewSource, /resolveSponsorDisplayFrame/);
    assert.match(previewSource, /Desktop/);
    assert.match(previewSource, /Mobile/);
    assert.match(previewSource, /All Sections/);
    assert.match(previewSource, /Active Only/);
  });
});
