import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  MIN_ZOOM,
  MAX_ZOOM,
  DEFAULT_ZOOM,
  clampZoom,
  zoomIn,
  zoomOut,
  canZoomIn,
  canZoomOut,
  formatZoomPercent,
} from './imageZoom.mjs';

test('clampZoom bounds zoom between MIN_ZOOM and MAX_ZOOM and handles invalid inputs', () => {
  assert.equal(clampZoom(0.1), MIN_ZOOM);
  assert.equal(clampZoom(10), MAX_ZOOM);
  assert.equal(clampZoom(1.5), 1.5);
  assert.equal(clampZoom(NaN), DEFAULT_ZOOM);
  assert.equal(clampZoom(undefined), DEFAULT_ZOOM);
});

test('zoomIn and zoomOut step cleanly and stop at bounds', () => {
  assert.equal(zoomIn(1), 1.25);
  assert.equal(zoomIn(3.9), MAX_ZOOM);
  assert.equal(zoomOut(1), 0.75);
  assert.equal(zoomOut(0.5), MIN_ZOOM);
});

test('canZoomIn and canZoomOut reflect boundary limits accurately', () => {
  assert.equal(canZoomIn(1), true);
  assert.equal(canZoomIn(MAX_ZOOM), false);
  assert.equal(canZoomOut(1), true);
  assert.equal(canZoomOut(MIN_ZOOM), false);
});

test('formatZoomPercent formats zoom levels as readable percentages', () => {
  assert.equal(formatZoomPercent(0.5), '50%');
  assert.equal(formatZoomPercent(1), '100%');
  assert.equal(formatZoomPercent(2.25), '225%');
  assert.equal(formatZoomPercent(4), '400%');
});
