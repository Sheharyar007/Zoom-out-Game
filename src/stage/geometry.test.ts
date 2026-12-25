import { config } from '../rules/config';
import { Placement, placementAt, revealPlacement, Size, stageSize, toTransform } from './geometry';

const last = config.zoomLevels;
const levels = Array.from({ length: last }, (_, i) => i + 1);
const closeLevels = levels.slice(0, -1);
const phone: Size = { width: 390, height: 590 };
const stages: Size[] = [
  phone,
  { width: 375, height: 445 },
  { width: 440, height: 720 },
  { width: 400, height: 400 },
  { width: 900, height: 400 },
  { width: 200, height: 1200 },
];
const spots = [
  { x: 0.5, y: 0.5 },
  { x: 0.142, y: 0.7 },
  { x: 0, y: 1 },
  { x: 0.98, y: 0.04 },
];
const cases = stages.flatMap((stage) =>
  spots.flatMap((spot) => [0.05, 0.2, 0.6, 1].map((f0) => ({ stage, spot, f0 }))),
);

const visibleHeight = (p: Placement, stage: Size) => stage.height / p.side;

function expectCovered(p: Placement, stage: Size) {
  expect(p.x).toBeLessThanOrEqual(1e-6);
  expect(p.y).toBeLessThanOrEqual(1e-6);
  expect(p.x + p.side).toBeGreaterThanOrEqual(stage.width - 1e-6);
  expect(p.y + p.side).toBeGreaterThanOrEqual(stage.height - 1e-6);
}

test('level 1 shows the start fraction of the height, centred on the chosen spot', () => {
  const p = placementAt(1, { x: 0.4, y: 0.62 }, 0.2, phone);
  expect(visibleHeight(p, phone)).toBeCloseTo(0.2);
  expect((phone.width / 2 - p.x) / p.side).toBeCloseTo(0.4);
  expect((phone.height / 2 - p.y) / p.side).toBeCloseTo(0.62);
});

test('the visible height grows by the same ratio at every level up to the last', () => {
  const heights = closeLevels.map((n) => visibleHeight(placementAt(n, spots[0], 0.2, phone), phone));
  for (let i = 1; i < heights.length; i++) {
    expect(heights[i] / heights[i - 1]).toBeCloseTo(Math.pow(5, 1 / 5));
  }
});

test('the last level is the whole image, as wide as the stage and centred', () => {
  expect(placementAt(last, spots[1], 0.2, phone)).toEqual({ x: 0, y: 100, side: 390 });
});

test.each(cases)('never leaves the image before the last level: %j', ({ stage, spot, f0 }) => {
  const placements = closeLevels.map((n) => placementAt(n, spot, f0, stage));
  placements.forEach((p) => expectCovered(p, stage));
  // Nor on the way between two levels, however many are skipped.
  for (const from of placements) {
    for (const to of placements) {
      const between = (a: number, b: number) => a + (b - a) * 0.4;
      expectCovered(
        { x: between(from.x, to.x), y: between(from.y, to.y), side: between(from.side, to.side) },
        stage,
      );
    }
  }
});

test.each(cases)('each level shows at least as much as the one before: %j', ({ stage, spot, f0 }) => {
  const sides = levels.map((n) => placementAt(n, spot, f0, stage).side);
  for (let i = 1; i < sides.length; i++) expect(sides[i]).toBeLessThanOrEqual(sides[i - 1] + 1e-6);
});

test('the reveal fills the width from the top of the screen', () => {
  expect(revealPlacement({ width: 390, height: 844 })).toEqual({ x: -55, y: 0, side: 500 });
  expect(revealPlacement({ width: 500, height: 600 })).toEqual({ x: 0, y: 0, side: 500 });
});

test('the transform puts an image scaled about its centre in the same place', () => {
  const { x, y, scale } = toTransform({ x: -100, y: -40, side: 780 }, 390);
  expect(scale).toBe(2);
  expect(x + (390 - 390 * scale) / 2).toBe(-100);
  expect(y + (390 - 390 * scale) / 2).toBe(-40);
});

test.each([
  [{ width: 375, height: 667 }, 0, 445],
  [{ width: 390, height: 844 }, 34, 602],
  [{ width: 440, height: 956 }, 34, 714],
])('the stage is taller than wide on %j', (screen, bottomInset, atLeast) => {
  const stage = stageSize(screen, bottomInset);
  expect(stage.width).toBe(screen.width);
  expect(stage.height).toBeGreaterThan(stage.width);
  expect(Math.abs(stage.height - atLeast)).toBeLessThanOrEqual(24);
});
