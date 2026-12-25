import { didYouMean, theGuess } from './wording';

test.each([
  ['Tiger', 'a tiger'],
  ['Okapi', 'an okapi'],
  ['Polar Bear', 'a polar bear'],
  ['Komodo Dragon', 'a Komodo dragon'],
])('animal %s reads as "%s"', (name, expected) => {
  expect(theGuess(name, true, 'animals')).toBe(expected);
});

test('landmarks have no article and keep their capitals', () => {
  expect(theGuess('Eiffel Tower', true, 'landmarks')).toBe('Eiffel Tower');
  expect(didYouMean('Pantheon', 'landmarks')).toBe('Did you mean Pantheon?');
  expect(didYouMean('Moose', 'animals')).toBe('Did you mean moose?');
});

test('unknown words are quoted as typed', () => {
  expect(theGuess('Pangolin', false, 'animals')).toBe('“Pangolin”');
});
