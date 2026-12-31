// Pure framework-free automatic sizing helpers for Homepage Co-Sponsor logos.
// Ensures any uploaded sponsor logo (wide, square, portrait, small, or high-res)
// scales proportionally inside the uniform 232x104px sponsor card (200x76px inner slot)
// without stretching or overflowing.

export const SPONSOR_BOX_MAX_WIDTH = 200;
export const SPONSOR_BOX_MAX_HEIGHT = 76;
export const SPONSOR_BOX_MIN_WIDTH = 64;
export const SPONSOR_BOX_MIN_HEIGHT = 40;

export function computeAutoSponsorBox(naturalWidth, naturalHeight) {
  const natW = Number(naturalWidth);
  const natH = Number(naturalHeight);
  if (!Number.isFinite(natW) || !Number.isFinite(natH) || natW <= 0 || natH <= 0) {
    return { width: SPONSOR_BOX_MAX_WIDTH, height: SPONSOR_BOX_MAX_HEIGHT };
  }
  const scale = Math.min(SPONSOR_BOX_MAX_WIDTH / natW, SPONSOR_BOX_MAX_HEIGHT / natH);
  return {
    width: Math.max(SPONSOR_BOX_MIN_WIDTH, Math.min(SPONSOR_BOX_MAX_WIDTH, Math.round(natW * scale))),
    height: Math.max(SPONSOR_BOX_MIN_HEIGHT, Math.min(SPONSOR_BOX_MAX_HEIGHT, Math.round(natH * scale))),
  };
}

export function resolveSponsorDisplayFrame(sponsor) {
  const rawW = Number(sponsor?.width);
  const rawH = Number(sponsor?.height);
  const maxWidth = Number.isFinite(rawW) && rawW > 0
    ? Math.max(SPONSOR_BOX_MIN_WIDTH, Math.min(SPONSOR_BOX_MAX_WIDTH, Math.round(rawW)))
    : SPONSOR_BOX_MAX_WIDTH;
  const maxHeight = Number.isFinite(rawH) && rawH > 0
    ? Math.max(SPONSOR_BOX_MIN_HEIGHT, Math.min(SPONSOR_BOX_MAX_HEIGHT, Math.round(rawH)))
    : SPONSOR_BOX_MAX_HEIGHT;
  const bg = typeof sponsor?.bg === 'string' && sponsor.bg.trim() ? sponsor.bg.trim() : '#fff';
  return { maxWidth, maxHeight, bg };
}
