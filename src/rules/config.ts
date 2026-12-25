/** Every tunable number in the rules (SPEC.md section 3). Change values here only. */
export const config = {
  imagesPerGame: 5,
  zoomLevels: 6,
  wrongChoicesPerImage: 3,
  points: {
    start: 1000,
    zoomOutCost: 150,
    categoryHintCost: 50,
    moveViewCost: 75,
    fourChoicesCost: 300,
    minimumCorrect: 50,
  },
  /** Shorter text is ignored, not judged. */
  minimumGuessLetters: 2,
  suggestions: {
    minimumLetters: 2,
    limit: 5,
  },
  /** By answer length in letters, without spaces. First matching row wins. */
  typoTolerance: {
    upTo: [
      { letters: 3, edits: 0 },
      { letters: 7, edits: 1 },
    ],
    longer: 2,
  },
} as const;
