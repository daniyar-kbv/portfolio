export const minScale = 1;
const maxScale = 4;

export function nextZoomScale(scale: number, delta: number): number {
  const next = Number((scale + delta).toFixed(2));
  return Math.min(maxScale, Math.max(minScale, next));
}

export function clampPanOffset(offset: number, imageExtent: number, scale: number): number {
  const limit = imageExtent * (scale - 1) / 2;
  return Math.max(-limit, Math.min(limit, offset));
}
