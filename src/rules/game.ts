import { Judgement, normalise } from './answers';
import { config } from './config';

export type Puzzle = {
  readonly id: string;
  readonly answer: string;
  readonly wrongChoices: readonly string[];
};

export type Outcome = 'correct' | 'failed' | 'gaveUp';

export type ImageState = {
  readonly id: string;
  readonly answer: string;
  /** The four choices, in the order to show them. */
  readonly choices: readonly string[];
  /** 1 is the closest; the last level shows the whole image. */
  readonly zoomLevel: number;
  readonly categoryUsed: boolean;
  readonly moveViewUsed: boolean;
  readonly fourChoicesUsed: boolean;
  readonly crossedOut: readonly string[];
  /** Names already guessed wrongly by typing. */
  readonly tried: readonly string[];
  readonly outcome: Outcome | null;
};

export type GameState = {
  readonly phase: 'playing' | 'reveal' | 'finished';
  readonly imageIndex: number;
  readonly images: readonly ImageState[];
  readonly freeGuessUsed: boolean;
};

export type Action =
  | { readonly type: 'zoomOut' }
  | { readonly type: 'useCategoryHint' }
  | { readonly type: 'useMoveView' }
  | { readonly type: 'useFourChoices' }
  /** Typed text is judged by judgeAnswer before it gets here. */
  | { readonly type: 'guess'; readonly judgement: Judgement }
  | { readonly type: 'pickChoice'; readonly choice: string }
  | { readonly type: 'giveUp' }
  | { readonly type: 'next' };

function checkPuzzles(puzzles: readonly Puzzle[]): void {
  if (puzzles.length !== config.imagesPerGame) {
    throw new Error(`A game needs ${config.imagesPerGame} images, got ${puzzles.length}`);
  }
  if (new Set(puzzles.map((p) => p.id)).size !== puzzles.length) {
    throw new Error('Duplicate image id');
  }
  for (const { id, answer, wrongChoices } of puzzles) {
    if (wrongChoices.length !== config.wrongChoicesPerImage) {
      throw new Error(`Image ${id} needs exactly ${config.wrongChoicesPerImage} wrong choices`);
    }
    const all = [answer, ...wrongChoices];
    if (new Set(all.map(normalise)).size !== all.length) {
      throw new Error(`Image ${id} has a duplicate among its answer and wrong choices`);
    }
  }
}

/** Fisher–Yates. */
function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function createGame(
  puzzles: readonly Puzzle[],
  random: () => number = Math.random,
): GameState {
  checkPuzzles(puzzles);
  return {
    phase: 'playing',
    imageIndex: 0,
    freeGuessUsed: false,
    images: puzzles.map(({ id, answer, wrongChoices }) => ({
      id,
      answer,
      choices: shuffle([answer, ...wrongChoices], random),
      zoomLevel: 1,
      categoryUsed: false,
      moveViewUsed: false,
      fourChoicesUsed: false,
      crossedOut: [],
      tried: [],
      outcome: null,
    })),
  };
}

export const currentImage = (state: GameState): ImageState => state.images[state.imageIndex];

export function allowedActions(state: GameState): Readonly<Record<Action['type'], boolean>> {
  const playing = state.phase === 'playing';
  const image = currentImage(state);
  const canZoom = image.zoomLevel < config.zoomLevels;
  return {
    zoomOut: playing && canZoom,
    useCategoryHint: playing && !image.categoryUsed,
    useMoveView: playing && !image.moveViewUsed && canZoom,
    useFourChoices: playing && !image.fourChoicesUsed,
    guess: playing && !image.fourChoicesUsed,
    pickChoice: playing && image.fourChoicesUsed,
    giveUp: playing,
    next: state.phase === 'reveal',
  };
}

function updateImage(state: GameState, changes: Partial<ImageState>): GameState {
  const images = state.images.map((image, i) =>
    i === state.imageIndex ? { ...image, ...changes } : image,
  );
  return { ...state, images };
}

const endImage = (state: GameState, outcome: Outcome): GameState => ({
  ...updateImage(state, { outcome }),
  phase: 'reveal',
});

function wrongGuess(state: GameState): GameState {
  if (!state.freeGuessUsed) return { ...state, freeGuessUsed: true };
  const { zoomLevel } = currentImage(state);
  if (zoomLevel >= config.zoomLevels) return endImage(state, 'failed');
  return updateImage(state, { zoomLevel: zoomLevel + 1 });
}

const includesName = (names: readonly string[], name: string) =>
  names.some((other) => normalise(other) === normalise(name));

/** True when this wrong guess was already made on the current image, so it is free. */
export const isRepeatGuess = (state: GameState, judgement: Judgement): boolean =>
  judgement.verdict === 'wrong' && includesName(currentImage(state).tried, judgement.name);

/** Returns the same state object when the action is not allowed or changes nothing. */
export function applyAction(state: GameState, action: Action): GameState {
  if (!allowedActions(state)[action.type]) return state;
  const image = currentImage(state);

  switch (action.type) {
    case 'zoomOut':
      return updateImage(state, { zoomLevel: image.zoomLevel + 1 });
    case 'useCategoryHint':
      return updateImage(state, { categoryUsed: true });
    case 'useMoveView':
      return updateImage(state, { moveViewUsed: true });
    case 'useFourChoices':
      return updateImage(state, {
        fourChoicesUsed: true,
        crossedOut: image.choices.filter((choice) => includesName(image.tried, choice)),
      });
    case 'guess': {
      const { judgement } = action;
      if (judgement.verdict === 'correct') return endImage(state, 'correct');
      if (judgement.verdict === 'unrecognised' || isRepeatGuess(state, judgement)) return state;
      return wrongGuess(updateImage(state, { tried: [...image.tried, judgement.name] }));
    }
    case 'pickChoice': {
      const { choice } = action;
      if (!image.choices.includes(choice) || image.crossedOut.includes(choice)) return state;
      if (choice === image.answer) return endImage(state, 'correct');
      return wrongGuess(updateImage(state, { crossedOut: [...image.crossedOut, choice] }));
    }
    case 'giveUp':
      return endImage(state, 'gaveUp');
    case 'next':
      return state.imageIndex < state.images.length - 1
        ? { ...state, phase: 'playing', imageIndex: state.imageIndex + 1 }
        : { ...state, phase: 'finished' };
  }
}

/** What a correct answer on this image is worth, given its zoom level and hints. */
function worth(image: ImageState): number {
  const { points } = config;
  const cost =
    (image.zoomLevel - 1) * points.zoomOutCost +
    (image.categoryUsed ? points.categoryHintCost : 0) +
    (image.moveViewUsed ? points.moveViewCost : 0) +
    (image.fourChoicesUsed ? points.fourChoicesCost : 0);
  return Math.max(points.minimumCorrect, points.start - cost);
}

export const pointsAvailable = (state: GameState): number =>
  state.phase === 'playing' ? worth(currentImage(state)) : 0;

/** 0 for an image that was failed, given up or not finished yet. */
export function imageScore(state: GameState, index: number): number {
  const image = state.images[index];
  return image?.outcome === 'correct' ? worth(image) : 0;
}

export const totalScore = (state: GameState): number =>
  state.images.reduce((sum, _, i) => sum + imageScore(state, i), 0);
