import type { WordEntry, WordList } from '../rules/answers';
import type { GameContent } from './types';
import { animals } from './words/animals';
import { landmarks } from './words/landmarks';

/** Answers come from the word list, so names and alternatives live in one place. */
function entry(list: WordList, name: string): WordEntry {
  const found = list.find((word) => word.name === name);
  if (!found) throw new Error(`${name} is not in the word list`);
  return found;
}

/** The milestone 1 "is it fun?" game. Licences are recorded in docs/image-credits.md. */
export const firstGame: GameContent = {
  wordLists: { animals, landmarks },
  images: [
    {
      id: 'hippopotamus',
      category: 'animals',
      source: require('../../assets/photos/hippopotamus.jpg'),
      prompt: 'What animal is this?',
      answer: entry(animals, 'Hippopotamus'),
      wrongChoices: ['Elephant', 'Rhinoceros', 'Walrus'],
      categoryHint: 'It loves the water.',
      start: { x: 0.525, y: 0.4425 },
      second: { x: 0.76, y: 0.42 },
      startFraction: 0.2,
    },
    {
      id: 'zebra',
      category: 'animals',
      source: require('../../assets/photos/zebra.jpg'),
      prompt: 'What animal is this?',
      answer: entry(animals, 'Zebra'),
      wrongChoices: ['Tiger', 'Okapi', 'Badger'],
      categoryHint: 'It lives in Africa.',
      start: { x: 0.142, y: 0.7 },
      second: { x: 0.8, y: 0.185 },
      startFraction: 0.2,
    },
    {
      id: 'statue-of-liberty',
      category: 'landmarks',
      source: require('../../assets/photos/statue-of-liberty.jpg'),
      prompt: 'What landmark is this?',
      answer: entry(landmarks, 'Statue of Liberty'),
      wrongChoices: ['Christ the Redeemer', 'Little Mermaid', 'Great Sphinx'],
      categoryHint: 'It’s a statue.',
      start: { x: 0.46, y: 0.653 },
      second: { x: 0.4, y: 0.1 },
      startFraction: 0.2,
    },
    {
      id: 'giraffe',
      category: 'animals',
      source: require('../../assets/photos/giraffe.jpg'),
      prompt: 'What animal is this?',
      answer: entry(animals, 'Giraffe'),
      wrongChoices: ['Horse', 'Leopard', 'Camel'],
      categoryHint: 'It lives in Africa.',
      start: { x: 0.375, y: 0.27 },
      second: { x: 0.72, y: 0.85 },
      startFraction: 0.2,
    },
    {
      id: 'monkey',
      category: 'animals',
      source: require('../../assets/photos/monkey.jpg'),
      prompt: 'What animal is this?',
      answer: entry(animals, 'Monkey'),
      wrongChoices: ['Fox', 'Lemur', 'Red Panda'],
      categoryHint: 'It climbs trees.',
      start: { x: 0.766, y: 0.411 },
      second: { x: 0.404, y: 0.396 },
      startFraction: 0.2,
    },
  ],
};
