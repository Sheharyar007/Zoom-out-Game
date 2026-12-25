import { config } from './config';

export type WordEntry = {
  readonly name: string;
  readonly aliases?: readonly string[];
};

export type WordList = readonly WordEntry[];

// Letters that NFD does not split into a base letter plus an accent.
const FOLDS: Record<string, string> = { ø: 'o', ł: 'l', æ: 'ae', œ: 'oe', ß: 'ss', đ: 'd' };

// Listed by range because Hermes must not be relied on for \p{...}.
const APOSTROPHES = /['`´ʹʼ‘’‛′＇]/g;
const PUNCTUATION = /[\s!-/:-@[-`{-~\u00a1-\u00bf×÷\u2000-\u206f\u3000-\u303f]+/g;
const ACCENTS = /[\u0300-\u036f]/g;

export function normalise(text: string): string {
  const words = text
    .toLowerCase()
    .replace(APOSTROPHES, '')
    .normalize('NFD')
    .replace(ACCENTS, '')
    .replace(/[øłæœßđ]/g, (letter) => FOLDS[letter])
    .replace(PUNCTUATION, ' ')
    .trim()
    .split(' ');
  if (words.length > 1 && words[0] === 'the') words.shift();
  return words.join(' ');
}

/** The form answers are compared in: normalised, with no spaces. */
export function compareKey(text: string): string {
  return normalise(text).replace(/ /g, '');
}

function keysOf(entry: WordEntry): string[] {
  return [entry.name, ...(entry.aliases ?? [])].map(compareKey);
}

/** Optimal string alignment: swapping two adjacent letters is one edit. */
function editDistance(a: string, b: string): number {
  let twoBack: number[] = [];
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      const substitution = a[i - 1] === b[j - 1] ? 0 : 1;
      let best = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + substitution);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        best = Math.min(best, twoBack[j - 2] + 1);
      }
      current.push(best);
    }
    twoBack = previous;
    previous = current;
  }
  return previous[b.length];
}

function toleranceFor(length: number): number {
  const row = config.typoTolerance.upTo.find(({ letters }) => length <= letters);
  return row ? row.edits : config.typoTolerance.longer;
}

export type Judgement =
  | { readonly verdict: 'correct' }
  /** `name` is the word-list name the player meant, or their own words if it is not `known`. */
  | { readonly verdict: 'wrong'; readonly name: string; readonly known: boolean }
  /** A typo equally close to more than one name. `names` lets the screen ask which. */
  | { readonly verdict: 'unclear'; readonly names: readonly string[] }
  /** Nothing to judge: fewer letters than a guess needs. */
  | { readonly verdict: 'tooShort' };

/** How far the typed text is from an entry, or Infinity if beyond the typo tolerance. */
function distanceTo(typed: string, keys: readonly string[]): number {
  return Math.min(
    ...keys.map((key) => {
      const distance = editDistance(typed, key);
      return distance <= toleranceFor(key.length) ? distance : Infinity;
    }),
  );
}

export function judgeAnswer(text: string, answer: WordEntry, wordList: WordList): Judgement {
  const typed = compareKey(text);
  if (typed.length < config.minimumGuessLetters) return { verdict: 'tooShort' };

  const answerKeys = keysOf(answer);
  const answerName = compareKey(answer.name);
  const isAnswersOwnEntry = (entry: WordEntry) =>
    answerKeys.includes(compareKey(entry.name)) || keysOf(entry).includes(answerName);

  let answerDistance = distanceTo(typed, answerKeys);
  let otherDistance = Infinity;
  let closestOthers: string[] = [];
  for (const entry of wordList) {
    const distance = distanceTo(typed, keysOf(entry));
    if (isAnswersOwnEntry(entry)) {
      answerDistance = Math.min(answerDistance, distance);
    } else if (distance < otherDistance) {
      otherDistance = distance;
      closestOthers = [entry.name];
    } else if (distance === otherDistance && distance !== Infinity) {
      closestOthers.push(entry.name);
    }
  }

  // An exact match always counts, even if two entries share that name.
  if (answerDistance === 0) return { verdict: 'correct' };
  if (otherDistance === 0) return { verdict: 'wrong', name: closestOthers[0], known: true };

  if (answerDistance < otherDistance) return { verdict: 'correct' };
  if (otherDistance === Infinity) return { verdict: 'wrong', name: text.trim(), known: false };
  if (otherDistance < answerDistance && closestOthers.length === 1) {
    return { verdict: 'wrong', name: closestOthers[0], known: true };
  }
  const names = answerDistance === otherDistance ? [answer.name, ...closestOthers] : closestOthers;
  // Alphabetical, so the order says nothing about which one is the answer.
  return { verdict: 'unclear', names: [...names].sort() };
}

const startsInnerWord = (name: string, query: string) =>
  name.split(' ').some((_, i, words) => i > 0 && words.slice(i).join(' ').startsWith(query));

/** Takes only the typed text and the word list, so it cannot give the answer away. */
export function suggest(text: string, wordList: WordList): string[] {
  const query = normalise(text);
  if (query.replace(/ /g, '').length < config.suggestions.minimumLetters) return [];

  const matches: { name: string; sortKey: string; rank: number }[] = [];
  for (const entry of wordList) {
    const name = normalise(entry.name);
    const aliases = (entry.aliases ?? []).map(normalise);
    let rank: number;
    if (name.startsWith(query)) rank = 0;
    else if (aliases.some((alias) => alias.startsWith(query))) rank = 1;
    else if ([name, ...aliases].some((n) => startsInnerWord(n, query))) rank = 2;
    else continue;
    matches.push({ name: entry.name, sortKey: name, rank });
  }

  matches.sort(
    (a, b) => a.rank - b.rank || (a.sortKey < b.sortKey ? -1 : a.sortKey > b.sortKey ? 1 : 0),
  );
  return [...new Set(matches.map((match) => match.name))].slice(0, config.suggestions.limit);
}
