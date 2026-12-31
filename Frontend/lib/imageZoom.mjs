// Pure framework-free helpers for zoomable image lightbox controls.

export const MIN_ZOOM = 0.5;
export const MAX_ZOOM = 4;
export const DEFAULT_ZOOM = 1;
export const ZOOM_STEP = 0.25;

export function clampZoom(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return DEFAULT_ZOOM;
  const clamped = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, num));
  return Math.round(clamped * 100) / 100;
}

export function zoomIn(current, step = ZOOM_STEP) {
  return clampZoom((Number(current) || DEFAULT_ZOOM) + step);
}

export function zoomOut(current, step = ZOOM_STEP) {
  return clampZoom((Number(current) || DEFAULT_ZOOM) - step);
}

export function canZoomIn(zoom) {
  return clampZoom(zoom) < MAX_ZOOM;
}

export function canZoomOut(zoom) {
  return clampZoom(zoom) > MIN_ZOOM;
}

export function formatZoomPercent(zoom) {
  return `${Math.round(clampZoom(zoom) * 100)}%`;
}
