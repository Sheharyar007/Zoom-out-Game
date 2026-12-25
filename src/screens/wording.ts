import type { Category } from '../content/types';
import { config } from '../rules/config';
import type { ImageState } from '../rules/game';

// Animal names that keep a capital in the middle of a sentence.
const PROPER = /^(Komodo|Tasmanian) /;

const inSentence = (name: string, category: Category): string => {
  if (category === 'landmarks') return name;
  const proper = name.match(PROPER)?.[0] ?? '';
  return proper + name.slice(proper.length).toLowerCase();
};

export const quoted = (words: string): string => `“${words}”`;

/** "a tiger", "an okapi", "Big Ben", or the player's own words in quotes. */
export function theGuess(name: string, known: boolean, category: Category): string {
  if (!known) return quoted(name);
  const word = inSentence(name, category);
  if (category === 'landmarks') return word;
  return `${/^[aeiou]/i.test(word) ? 'an' : 'a'} ${word}`;
}

export const didYouMean = (name: string, category: Category): string =>
  `Did you mean ${inSentence(name, category)}?`;

/** The line above the answer. */
export function howItWent({ outcome, zoomLevel }: ImageState): string {
  if (outcome === 'gaveUp') return 'Now you know';
  if (outcome === 'failed') return 'So close';
  if (zoomLevel === 1) return 'First look. Sharp!';
  if (zoomLevel === config.zoomLevels) return 'Got there in the end';
  return `Got it on zoom ${zoomLevel}`;
}
