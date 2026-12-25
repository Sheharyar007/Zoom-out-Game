import { judgeAnswer, normalise } from '../rules/answers';
import { firstGame } from './firstGame';
import { animals } from './words/animals';
import { landmarks } from './words/landmarks';

describe.each([
  ['animals', animals],
  ['landmarks', landmarks],
])('%s word list', (_, list) => {
  test('no name or alternative appears twice', () => {
    const all = list.flatMap(({ name, aliases = [] }) => [name, ...aliases].map(normalise));
    expect(all.filter((name, i) => all.indexOf(name) !== i)).toEqual([]);
  });
  test('every name is judged as itself', () => {
    for (const entry of list) {
      expect(judgeAnswer(entry.name, entry, list)).toEqual({ verdict: 'correct' });
    }
  });
});

describe.each(firstGame.images.map((image) => [image.id, image] as const))('%s', (_, image) => {
  const names = firstGame.wordLists[image.category]!.map(({ name }) => name);
  test('wrong choices are names from the word list', () => {
    expect(names).toEqual(expect.arrayContaining([...image.wrongChoices]));
  });
  test('the closest view is inside the image', () => {
    const half = image.startFraction / 2;
    for (const centre of [image.start.x, image.start.y]) {
      expect(centre).toBeGreaterThanOrEqual(half);
      expect(centre).toBeLessThanOrEqual(1 - half);
    }
  });
});
