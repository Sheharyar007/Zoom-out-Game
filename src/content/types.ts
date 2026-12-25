import type { WordEntry, WordList } from '../rules/answers';

/** A position in an image: 0–1 from the left and from the top. */
export type Point = { readonly x: number; readonly y: number };

export type Category = 'animals' | 'landmarks';

export type GameImage = {
  readonly id: string;
  readonly category: Category;
  /** Result of require(). Every image is prepared as a square. */
  readonly source: number;
  /** Shown to the player, such as "Name the animal". */
  readonly prompt: string;
  readonly answer: WordEntry;
  readonly wrongChoices: readonly [string, string, string];
  /** A full sentence, such as "It lives in Africa." */
  readonly categoryHint: string;
  /** Centre of the closest view. */
  readonly start: Point;
  /** Centre of the view after the "Look somewhere else" hint. */
  readonly second: Point;
  /** Height of the closest view as a fraction of the image height. */
  readonly startFraction: number;
};

export type GameContent = {
  readonly images: readonly GameImage[];
  readonly wordLists: Readonly<Partial<Record<Category, WordList>>>;
};
