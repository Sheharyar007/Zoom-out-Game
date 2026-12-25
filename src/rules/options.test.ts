import { guessOnGo, guessOptions } from './options';

const list = [
  { name: 'Lion' },
  { name: 'Sea Lion' },
  { name: 'Giraffe' },
  { name: 'Moose', aliases: ['Elk'] },
  { name: 'Mouse' },
];
const answer = list[0];
const optionsFor = (text: string) => guessOptions(text, answer, list);
const go = (text: string) => guessOnGo(text, optionsFor(text), list);

test('there is something to tap from two letters on', () => {
  expect(optionsFor('')).toEqual({ kind: 'none' });
  expect(optionsFor(' l ')).toEqual({ kind: 'none' });
  expect(optionsFor('li')).toEqual({ kind: 'suggestions', names: ['Lion', 'Sea Lion'] });
  expect(optionsFor('mose')).toEqual({ kind: 'didYouMean', names: ['Moose', 'Mouse'] });
  expect(optionsFor(' pangolin ')).toEqual({ kind: 'ownWords', names: ['pangolin'] });
});

test('Go sends a recognised name even when other suggestions show', () => {
  expect(go('lion')).toBe('lion');
  expect(go('ELK')).toBe('ELK');
});

test('Go sends the only option there is', () => {
  expect(go('gira')).toBe('Giraffe');
  expect(go('pangolin')).toBe('pangolin');
});

test('Go never picks for the player when several things could be meant', () => {
  expect(go('lio')).toBeNull();
  expect(go('mo')).toBeNull();
  expect(go('mose')).toBeNull();
  expect(go('l')).toBeNull();
});
