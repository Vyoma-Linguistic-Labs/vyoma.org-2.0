import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pageSource = fs.readFileSync(path.join(__dirname, 'page.js'), 'utf8');

test('/join-us/corpus-fund embeds the live DanaMojo widget with the corpus products (9448,7833)', () => {
  assert.match(pageSource, /import \{ DanamojoWidget \} from '@\/components\/sections\/donate\/DanamojoWidget';/);
  assert.match(pageSource, /const corpusScheme = DANAMOJO_SCHEMES\.corpus;/);
  assert.match(pageSource, /<DanamojoWidget[\s\S]*productIds=\{corpusScheme\.products\.join\(['"],['"]\)\}/);
  assert.match(pageSource, /qrCode=\{corpusScheme\.qrCode\}/);
  assert.match(pageSource, /layout=\{DANAMOJO_LAYOUT\}/);
});
