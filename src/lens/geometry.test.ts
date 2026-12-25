import { config } from '../rules/config';
import { openness, viewAt } from './geometry';

const last = config.zoomLevels;
const starts = [
  { x: 0.5, y: 0.5 },
  { x: 0.3, y: 0.62 },
  { x: 0, y: 1 },
  { x: 0.98, y: 0.04 },
];
const fractions = [0.05, 0.15, 0.4, 1];
const cases = starts.flatMap((start) => fractions.map((f0) => ({ start, f0 })));
const steps = Array.from({ length: 101 }, (_, i) => 1 + (i * (last - 1)) / 100);

test('starts at the chosen spot and ends with the whole image', () => {
  const first = viewAt(1, { x: 0.3, y: 0.62 }, 0.15);
  expect(first.x).toBeCloseTo(0.3);
  expect(first.y).toBeCloseTo(0.62);
  expect(first.width).toBeCloseTo(0.15);
  expect(viewAt(last, { x: 0.3, y: 0.62 }, 0.15)).toEqual({ x: 0.5, y: 0.5, width: 1 });
});

test('every level widens the view by the same ratio', () => {
  const widths = Array.from({ length: last }, (_, i) => viewAt(i + 1, starts[0], 0.15).width);
  const ratios = widths.slice(1).map((width, i) => width / widths[i]);
  ratios.forEach((ratio) => expect(ratio).toBeCloseTo(ratios[0]));
  expect(ratios[0]).toBeGreaterThan(1);
});

test('levels outside the range are clamped', () => {
  expect(viewAt(0, starts[1], 0.15)).toEqual(viewAt(1, starts[1], 0.15));
  expect(viewAt(last + 1, starts[1], 0.15)).toEqual(viewAt(last, starts[1], 0.15));
});

test.each(cases)('views nest and stay inside the image: $start, $f0', ({ start, f0 }) => {
  const edges = steps.map((t) => {
    const { x, y, width } = viewAt(t, start, f0);
    return [x - width / 2, y - width / 2, 1 - x - width / 2, 1 - y - width / 2];
  });
  edges.forEach((gaps, i) =>
    gaps.forEach((gap, side) => {
      expect(gap).toBeGreaterThanOrEqual(-1e-9);
      if (i > 0) expect(gap).toBeLessThanOrEqual(edges[i - 1][side] + 1e-9);
    }),
  );
});

test('the lens is round until the last level', () => {
  expect(openness(1)).toBe(0);
  expect(openness(last - 1)).toBe(0);
  expect(openness(last - 0.5)).toBeCloseTo(0.5);
  expect(openness(last)).toBe(1);
});
