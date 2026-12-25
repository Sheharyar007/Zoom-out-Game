import {
  Action,
  allowedActions,
  applyAction,
  createGame,
  currentImage,
  GameState,
  imageScore,
  isRepeatGuess,
  pointsAvailable,
  Puzzle,
  totalScore,
} from './game';

const puzzles: Puzzle[] = ['Lion', 'Tiger', 'Zebra', 'Koala', 'Panda'].map((answer, i) => ({
  id: `img${i}`,
  answer,
  wrongChoices: ['Otter', 'Camel', 'Moose'],
}));

const zoomOut: Action = { type: 'zoomOut' };
const category: Action = { type: 'useCategoryHint' };
const moveView: Action = { type: 'useMoveView' };
const fourChoices: Action = { type: 'useFourChoices' };
const right: Action = { type: 'guess', judgement: { verdict: 'correct' } };
const wrongly = (name: string): Action => ({ type: 'guess', judgement: { verdict: 'wrong', name, known: true } });
const wrong = wrongly('Badger');
const wrong2 = wrongly('Walrus');
const unclear: Action = {
  type: 'guess',
  judgement: { verdict: 'unclear', names: ['Moose', 'Mouse'] },
};
const tooShort: Action = { type: 'guess', judgement: { verdict: 'tooShort' } };
const pick = (choice: string): Action => ({ type: 'pickChoice', choice });
const giveUp: Action = { type: 'giveUp' };
const next: Action = { type: 'next' };

const newGame = () => createGame(puzzles, () => 0.5);
const play = (actions: Action[], state: GameState = newGame()) =>
  actions.reduce(applyAction, state);
const times = (n: number, action: Action): Action[] => Array(n).fill(action);

function deepFreeze<T>(value: T): T {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

describe('points', () => {
  test('each image starts at 1,000', () => {
    expect(pointsAvailable(newGame())).toBe(1000);
    expect(pointsAvailable(play([zoomOut, right, next]))).toBe(1000);
  });
  test('a chosen zoom out costs 150', () => {
    expect(pointsAvailable(play([zoomOut]))).toBe(850);
  });
  test('a forced zoom out costs 150', () => {
    expect(pointsAvailable(play([wrong, wrong2]))).toBe(850);
  });
  test('the category hint costs 50', () => {
    expect(pointsAvailable(play([category]))).toBe(950);
  });
  test('the move-the-view hint costs 75', () => {
    expect(pointsAvailable(play([moveView]))).toBe(925);
  });
  test('the four-choices hint costs 300', () => {
    expect(pointsAvailable(play([fourChoices]))).toBe(700);
  });
  test('a correct answer scores the points still available', () => {
    const state = play([zoomOut, category, right]);
    expect(imageScore(state, 0)).toBe(800);
    expect(totalScore(state)).toBe(800);
  });
  test('a correct answer is never worth less than 50', () => {
    const state = play([category, moveView, fourChoices, ...times(5, zoomOut)]);
    expect(pointsAvailable(state)).toBe(50);
    expect(imageScore(play([pick('Lion')], state), 0)).toBe(50);
  });
  test('giving up scores 0', () => {
    expect(imageScore(play([giveUp]), 0)).toBe(0);
  });
  test('a wrong guess at level 6 with no free guess scores 0', () => {
    const state = play([wrong, ...times(5, zoomOut), wrong2]);
    expect(currentImage(state).outcome).toBe('failed');
    expect(imageScore(state, 0)).toBe(0);
  });
  test('a perfect game is 5,000', () => {
    const state = play([right, next, right, next, right, next, right, next, right, next]);
    expect(state.phase).toBe('finished');
    expect(totalScore(state)).toBe(5000);
  });
});

describe('zooming', () => {
  test('there are 6 levels and zooming out stops at level 6', () => {
    const state = play(times(5, zoomOut));
    expect(currentImage(state).zoomLevel).toBe(6);
    expect(pointsAvailable(state)).toBe(250);
    expect(allowedActions(state).zoomOut).toBe(false);
    expect(applyAction(state, zoomOut)).toBe(state);
  });
  test('the next image starts at level 1 with its hints unused', () => {
    const state = play([zoomOut, category, moveView, fourChoices, giveUp, next]);
    expect(currentImage(state)).toMatchObject({
      zoomLevel: 1,
      categoryUsed: false,
      moveViewUsed: false,
      fourChoicesUsed: false,
    });
  });
});

describe('wrong guesses', () => {
  test('the first wrong guess is free: no zoom, no cost, the image continues', () => {
    const state = play([wrong]);
    expect(state.phase).toBe('playing');
    expect(currentImage(state).zoomLevel).toBe(1);
    expect(pointsAvailable(state)).toBe(1000);
  });
  test('the free guess works at level 6', () => {
    const state = play([...times(5, zoomOut), wrong]);
    expect(state.phase).toBe('playing');
    expect(currentImage(state).zoomLevel).toBe(6);
    expect(pointsAvailable(state)).toBe(250);
  });
  test('there is only one free guess per game, even on a later image', () => {
    const state = play([wrong, right, next, wrong]);
    expect(currentImage(state).zoomLevel).toBe(2);
    expect(pointsAvailable(state)).toBe(850);
  });
  test('an unused free guess carries over to later images', () => {
    const state = play([right, next, giveUp, next, wrong]);
    expect(currentImage(state).zoomLevel).toBe(1);
    expect(state.freeGuessUsed).toBe(true);
  });
});

describe('slips that cost nothing', () => {
  test('repeating a wrong guess is free, even after the free guess is spent', () => {
    const state = play([wrong, wrong2]);
    expect(applyAction(state, wrong)).toBe(state);
    expect(applyAction(state, wrong2)).toBe(state);
    expect(pointsAvailable(state)).toBe(850);
  });
  test('repeating a wrong guess at level 6 does not end the image', () => {
    const state = play([wrong, ...times(5, zoomOut)]);
    expect(applyAction(state, wrong)).toBe(state);
    expect(state.phase).toBe('playing');
  });
  test('a repeat can be recognised so the screen can say so', () => {
    const state = play([wrong]);
    expect(isRepeatGuess(state, { verdict: 'wrong', name: 'Badger', known: true })).toBe(true);
    expect(isRepeatGuess(state, { verdict: 'wrong', name: 'Walrus', known: true })).toBe(false);
  });
  test('the same wrong guess on a later image counts again', () => {
    const state = play([wrong, right, next, wrong]);
    expect(currentImage(state).zoomLevel).toBe(2);
  });
  test('an unclear typo or a too-short guess is free and keeps the free guess', () => {
    const state = newGame();
    expect(applyAction(state, unclear)).toBe(state);
    expect(applyAction(state, tooShort)).toBe(state);
    expect(state.freeGuessUsed).toBe(false);
  });
  test('an unknown word is a normal wrong guess, free only when repeated', () => {
    const unknown: Action = {
      type: 'guess',
      judgement: { verdict: 'wrong', name: 'pangolin', known: false },
    };
    const state = play([wrong, unknown]);
    expect(currentImage(state).zoomLevel).toBe(2);
    expect(applyAction(state, unknown)).toBe(state);
  });
});

describe('hints', () => {
  test('each hint can be used only once per image', () => {
    for (const hint of [category, moveView, fourChoices]) {
      const state = play([hint]);
      expect(applyAction(state, hint)).toBe(state);
    }
  });
  test('move the view is unavailable at level 6', () => {
    const state = play(times(5, zoomOut));
    expect(allowedActions(state).useMoveView).toBe(false);
    expect(applyAction(state, moveView)).toBe(state);
  });
  test('the category and four-choices hints still work at level 6', () => {
    const state = play(times(5, zoomOut));
    expect(allowedActions(state).useCategoryHint).toBe(true);
    expect(allowedActions(state).useFourChoices).toBe(true);
  });
});

describe('four choices', () => {
  const chosen = () => play([fourChoices]);

  test('offers the answer and the three wrong choices', () => {
    expect([...currentImage(chosen()).choices].sort()).toEqual(['Camel', 'Lion', 'Moose', 'Otter']);
  });
  test('the order is shuffled once, using the random source given', () => {
    expect(createGame(puzzles, () => 0).images[0].choices).toEqual([
      'Otter', 'Camel', 'Moose', 'Lion',
    ]);
    expect(createGame(puzzles, () => 0.999).images[0].choices).toEqual([
      'Lion', 'Otter', 'Camel', 'Moose',
    ]);
    expect(currentImage(chosen()).choices).toEqual(newGame().images[0].choices);
  });
  test('it replaces typing', () => {
    const state = chosen();
    expect(allowedActions(state).guess).toBe(false);
    expect(applyAction(state, right)).toBe(state);
  });
  test('choices cannot be picked before the hint is used', () => {
    const state = newGame();
    expect(applyAction(state, pick('Lion'))).toBe(state);
  });
  test('picking the answer is correct', () => {
    const state = play([pick('Lion')], chosen());
    expect(state.phase).toBe('reveal');
    expect(imageScore(state, 0)).toBe(700);
  });
  test('a wrong pick with the free guess is crossed out at no cost', () => {
    const state = play([pick('Otter')], chosen());
    expect(currentImage(state).crossedOut).toEqual(['Otter']);
    expect(currentImage(state).zoomLevel).toBe(1);
    expect(pointsAvailable(state)).toBe(700);
  });
  test('a wrong pick without the free guess is crossed out and zooms out', () => {
    const state = play([wrong, fourChoices, pick('Otter')]);
    expect(currentImage(state).crossedOut).toEqual(['Otter']);
    expect(currentImage(state).zoomLevel).toBe(2);
    expect(pointsAvailable(state)).toBe(550);
  });
  test('a wrong pick at level 6 without the free guess fails the image', () => {
    const state = play([wrong, fourChoices, ...times(5, zoomOut), pick('Otter')]);
    expect(currentImage(state)).toMatchObject({ outcome: 'failed', crossedOut: ['Otter'] });
  });
  test('choices already tried by typing start crossed out', () => {
    const state = play([wrongly('Otter'), fourChoices]);
    expect(currentImage(state).crossedOut).toEqual(['Otter']);
    expect(applyAction(state, pick('Otter'))).toBe(state);
    expect(pointsAvailable(state)).toBe(700);
  });
  test('a crossed-out or unknown choice cannot be picked', () => {
    const state = play([fourChoices, pick('Otter')]);
    expect(applyAction(state, pick('Otter'))).toBe(state);
    expect(applyAction(state, pick('Walrus'))).toBe(state);
  });
});

describe('reveal and game end', () => {
  test.each([
    ['correct', right],
    ['gaveUp', giveUp],
  ])('after an image ends (%s) only next is allowed', (outcome, action) => {
    const state = play([action]);
    expect(state.phase).toBe('reveal');
    expect(currentImage(state).outcome).toBe(outcome);
    expect(pointsAvailable(state)).toBe(0);
    for (const other of [zoomOut, category, moveView, fourChoices, right, wrong, giveUp]) {
      expect(applyAction(state, other)).toBe(state);
    }
    expect(applyAction(state, next).imageIndex).toBe(1);
  });
  test('next is not allowed while an image is being played', () => {
    const state = newGame();
    expect(applyAction(state, next)).toBe(state);
  });
  test('nothing is allowed once the game is finished', () => {
    const state = play(times(5, giveUp).flatMap((action) => [action, next]));
    expect(state.phase).toBe('finished');
    expect(Object.values(allowedActions(state))).not.toContain(true);
    expect(applyAction(state, next)).toBe(state);
  });
});

describe('state', () => {
  test('actions never change the state they are given', () => {
    let state = deepFreeze(newGame());
    for (const action of [wrong, category, moveView, wrong2, fourChoices, pick('Otter'), giveUp, next]) {
      state = deepFreeze(applyAction(state, action));
    }
    expect(state.imageIndex).toBe(1);
  });
  test('a game survives being saved as JSON and loaded mid-game', () => {
    const state = play([wrong, right, next, category, fourChoices, pick('Otter')]);
    const loaded: GameState = JSON.parse(JSON.stringify(state));
    expect(loaded).toEqual(state);
    expect(play([pick('Tiger')], loaded)).toEqual(play([pick('Tiger')], state));
    expect(totalScore(play([pick('Tiger')], loaded))).toBe(1500);
  });
});

describe('bad content is refused', () => {
  const withFirst = (changes: Partial<Puzzle>) => [{ ...puzzles[0], ...changes }, ...puzzles.slice(1)];

  test.each<[string, Puzzle[], RegExp]>([
    ['too few images', puzzles.slice(1), /needs 5 images/],
    ['too many images', [...puzzles, { ...puzzles[0], id: 'extra' }], /needs 5 images/],
    ['a repeated image id', withFirst({ id: 'img1' }), /Duplicate image id/],
    ['two wrong choices', withFirst({ wrongChoices: ['Otter', 'Camel'] }), /exactly 3/],
    ['four wrong choices', withFirst({ wrongChoices: ['A', 'B', 'C', 'D'] }), /exactly 3/],
    ['a repeated wrong choice', withFirst({ wrongChoices: ['Otter', 'otter', 'Moose'] }), /duplicate/],
    ['the answer among the wrong choices', withFirst({ wrongChoices: ['Lion', 'Camel', 'Moose'] }), /duplicate/],
  ])('%s', (_, content, message) => {
    expect(() => createGame(content)).toThrow(message);
  });
});
