import { compareKey, judgeAnswer, suggest, WordEntry, WordList } from './answers';

/** What the player can tap to guess, given what is in the text box. */
export type GuessOptions =
  | { readonly kind: 'none' }
  | { readonly kind: 'suggestions'; readonly names: readonly string[] }
  /** A typo equally close to several names. */
  | { readonly kind: 'didYouMean'; readonly names: readonly string[] }
  /** Nothing to offer but the player's own words. */
  | { readonly kind: 'ownWords'; readonly names: readonly [string] };

export function guessOptions(text: string, answer: WordEntry, wordList: WordList): GuessOptions {
  const judgement = judgeAnswer(text, answer, wordList);
  if (judgement.verdict === 'tooShort') return { kind: 'none' };
  const names = suggest(text, wordList);
  if (names.length > 0) return { kind: 'suggestions', names };
  if (judgement.verdict === 'unclear') return { kind: 'didYouMean', names: judgement.names };
  return { kind: 'ownWords', names: [text.trim()] };
}

const isListedName = (text: string, wordList: WordList): boolean => {
  const typed = compareKey(text);
  return wordList.some(({ name, aliases = [] }) =>
    [name, ...aliases].some((other) => compareKey(other) === typed),
  );
};

/** The guess that the keyboard's Go sends, or null when the player must say which one. */
export function guessOnGo(
  text: string,
  options: GuessOptions,
  wordList: WordList,
): string | null {
  if (options.kind === 'none') return null;
  if (isListedName(text, wordList)) return text;
  return options.names.length === 1 ? options.names[0] : null;
}
