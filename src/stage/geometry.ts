import type { Point } from '../content/types';
import { config } from '../rules/config';
import { radius, sizes, space, text } from '../theme';

export type Size = { readonly width: number; readonly height: number };

/** Where the whole square image lies on the stage: its top left corner and its side. */
export type Placement = { readonly x: number; readonly y: number; readonly side: number };

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** Space under the sheet's last control, clear of the home indicator or navigation bar. */
export const sheetBottomSpace = (bottomInset: number): number =>
  Math.max(space.side, bottomInset + space.related);

/**
 * The photo area: everything above the sheet at rest, plus the sheet's round corners.
 * It depends only on the phone, so a taller sheet or the keyboard overlaps the photo
 * instead of moving it.
 */
export function stageSize(screen: Size, bottomInset: number): Size {
  const sheetAtRest =
    space.side +
    text.points.lineHeight +
    sizes.zoomBar +
    sizes.field +
    sizes.mainButton +
    3 * space.group +
    sheetBottomSpace(bottomInset);
  return { width: screen.width, height: screen.height - sheetAtRest + radius.sheet };
}

/**
 * The part of the image to show at a zoom level. The visible height grows by the same
 * ratio per level and the sides are cropped to the stage's shape. The last level is the
 * whole image, fitted to the width.
 */
export function placementAt(
  level: number,
  focus: Point,
  startFraction: number,
  stage: Size,
): Placement {
  const last = config.zoomLevels;
  if (level >= last) {
    return { x: 0, y: (stage.height - stage.width) / 2, side: stage.width };
  }
  const shape = stage.width / stage.height;
  const wanted = Math.pow(startFraction, (last - Math.max(1, level)) / (last - 1));
  // On a stage wider than it is tall, the width runs out first.
  const height = Math.min(wanted, 1 / shape);
  const progress = startFraction < 1 ? (wanted - startFraction) / (1 - startFraction) : 1;
  const centre = (from: number, visible: number) =>
    clamp(from + (0.5 - from) * progress, visible / 2, 1 - visible / 2);
  const side = stage.height / height;
  return {
    x: stage.width / 2 - centre(focus.x, height * shape) * side,
    y: stage.height / 2 - centre(focus.y, height) * side,
    side,
  };
}

/** The photo at the top of the screen once the answer is shown, filling the width. */
export function revealPlacement(screen: Size): Placement {
  const side = Math.max(screen.width, Math.round(screen.height * sizes.revealShare));
  return { x: (screen.width - side) / 2, y: 0, side };
}

/** The same placement as a transform of an image laid out `base` wide at the top left. */
export function toTransform({ x, y, side }: Placement, base: number) {
  const offset = (side - base) / 2;
  return { x: x + offset, y: y + offset, scale: side / base };
}
