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
      prompt: 'Name the animal',
      answer: entry(animals, 'Hippopotamus'),
      wrongChoices: ['Elephant', 'Rhinoceros', 'Walrus'],
      categoryHint: 'African mammal',
      start: { x: 0.525, y: 0.4425 },
      startFraction: 0.16,
    },
    {
      id: 'zebra',
      category: 'animals',
      source: require('../../assets/photos/zebra.jpg'),
      prompt: 'Name the animal',
      answer: entry(animals, 'Zebra'),
      wrongChoices: ['Tiger', 'Okapi', 'Badger'],
      categoryHint: 'African mammal',
      start: { x: 0.142, y: 0.7 },
      startFraction: 0.1425,
    },
    {
      id: 'statue-of-liberty',
      category: 'landmarks',
      source: require('../../assets/photos/statue-of-liberty.jpg'),
      prompt: 'Name the landmark',
      answer: entry(landmarks, 'Statue of Liberty'),
      wrongChoices: ['Christ the Redeemer', 'Little Mermaid', 'Great Sphinx'],
      categoryHint: 'Statue',
      start: { x: 0.46, y: 0.653 },
      startFraction: 0.15,
    },
    {
      id: 'giraffe',
      category: 'animals',
      source: require('../../assets/photos/giraffe.jpg'),
      prompt: 'Name the animal',
      answer: entry(animals, 'Giraffe'),
      wrongChoices: ['Horse', 'Leopard', 'Camel'],
      categoryHint: 'African mammal',
      start: { x: 0.375, y: 0.27 },
      startFraction: 0.1725,
    },
    {
      id: 'monkey',
      category: 'animals',
      source: require('../../assets/photos/monkey.jpg'),
      prompt: 'Name the animal',
      answer: entry(animals, 'Monkey'),
      wrongChoices: ['Fox', 'Lemur', 'Red Panda'],
      categoryHint: 'Tree climber',
      start: { x: 0.766, y: 0.411 },
      startFraction: 0.15,
    },
  ],
};
