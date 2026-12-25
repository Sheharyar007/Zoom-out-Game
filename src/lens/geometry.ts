import { config } from '../rules/config';
import type { Point } from '../content/types';

/** A square part of an image, as fractions of the image's width. */
export type LensView = { readonly x: number; readonly y: number; readonly width: number };

// These run on the UI thread every frame, hence the worklet directives.

function clamp(value: number, low: number, high: number): number {
  'worklet';
  return Math.min(high, Math.max(low, value));
}

/**
 * What the lens shows at a level. `level` may be fractional, for animation.
 * Width grows by the same ratio per level, and the centre moves in step with the
 * width, so each view contains the ones before it and stays inside the image.
 */
export function viewAt(level: number, start: Point, startFraction: number): LensView {
  'worklet';
  const last = config.zoomLevels;
  const t = clamp(level, 1, last);
  const width = Math.pow(startFraction, (last - t) / (last - 1));
  const progress = startFraction < 1 ? (width - startFraction) / (1 - startFraction) : 1;
  const margin = startFraction / 2;
  const startX = clamp(start.x, margin, 1 - margin);
  const startY = clamp(start.y, margin, 1 - margin);
  return {
    x: startX + (0.5 - startX) * progress,
    y: startY + (0.5 - startY) * progress,
    width,
  };
}

/** 0 while the lens is round, rising to 1 as it opens into a square at the last level. */
export function openness(level: number): number {
  'worklet';
  return clamp(level - (config.zoomLevels - 1), 0, 1);
}
