import { act, fireEvent, render, screen, userEvent } from '@testing-library/react-native';

import { sampleGame } from '../content/sampleGame';
import { config } from '../rules/config';
import { GameScreen } from './GameScreen';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

const press = (name: string | RegExp) =>
  userEvent.press(screen.getByRole('button', { name }));

async function startGame() {
  await render(<GameScreen content={sampleGame} />);
  await fireEvent.layout(screen.getByTestId('stage'), { width: 340, height: 300, x: 0, y: 0 });
}

async function guess(text: string) {
  await userEvent.clear(screen.getByLabelText('Your guess'));
  await userEvent.type(screen.getByLabelText('Your guess'), text);
  await press('Guess');
}

beforeEach(() => {
  jest.useFakeTimers();
});
afterEach(async () => {
  await act(async () => jest.runOnlyPendingTimers());
  jest.useRealTimers();
});

test('a full game: suggestion, zoom, typo, free guess and give up add up to the total', async () => {
  await startGame();
  expect(screen.getByText('Image 1 of 5')).toBeOnTheScreen();
  expect(screen.getByText('Worth 1,000')).toBeOnTheScreen();

  // 1: a tapped suggestion is submitted straight away.
  await userEvent.type(screen.getByLabelText('Your guess'), 'li');
  await press('Guess Lion');
  expect(screen.getByText('1,000 points')).toBeOnTheScreen();
  await press('Next image');

  // 2: two zoom-outs and an accepted typo.
  await press(/^Zoom out/);
  await press(/^Zoom out/);
  expect(screen.getByText('Zoom level 3 of 6')).toBeOnTheScreen();
  expect(screen.getByText('Worth 700')).toBeOnTheScreen();
  await guess('pengiun');
  expect(screen.getByText('700 points')).toBeOnTheScreen();
  await press('Next image');

  // 3: the free wrong guess costs nothing, the next one zooms out.
  await guess('cow');
  expect(screen.getByText('Free wrong guess used')).toBeOnTheScreen();
  expect(screen.getByText('Free wrong guess: used')).toBeOnTheScreen();
  expect(screen.getByText('Zoom level 1 of 6')).toBeOnTheScreen();
  await guess('dog');
  expect(screen.getByText('Wrong: zoomed out')).toBeOnTheScreen();
  expect(screen.getByText('Zoom level 2 of 6')).toBeOnTheScreen();
  await guess('elephant');
  expect(screen.getByText('850 points')).toBeOnTheScreen();
  await press('Next image');

  // 4: giving up needs confirming.
  await press('Give up');
  await press('Keep guessing');
  expect(screen.getByLabelText('Your guess')).toBeOnTheScreen();
  await press('Give up');
  await press('Yes, give up');
  expect(screen.getByText('Zebra')).toBeOnTheScreen();
  expect(screen.getByText('0 points')).toBeOnTheScreen();
  await press('Next image');

  // 5
  await guess('octopus');
  await press('See total');
  expect(screen.getByText('3,550')).toBeOnTheScreen();
  expect(screen.getByText('Gave up')).toBeOnTheScreen();

  await press('Play again');
  expect(screen.getByText('Image 1 of 5')).toBeOnTheScreen();
  expect(screen.getByText('Total 0')).toBeOnTheScreen();
  expect(screen.getByText('Free wrong guess: 1 left')).toBeOnTheScreen();
});

test('repeating a guess costs nothing and says so', async () => {
  await startGame();
  await guess('tiger');
  await guess('Tigr');
  expect(screen.getByText('Already tried Tiger')).toBeOnTheScreen();
  expect(screen.getByText('Zoom level 1 of 6')).toBeOnTheScreen();
});

test('an unrecognised guess costs nothing and stays in the box', async () => {
  await startGame();
  await guess('mose');
  expect(screen.getByText('Not in our list, try a suggestion')).toBeOnTheScreen();
  expect(screen.getByLabelText('Your guess')).toHaveDisplayValue('mose');
  expect(screen.getByText('Free wrong guess: 1 left')).toBeOnTheScreen();
});

test('a wrong guess at the last level with no free guess ends the image with 0', async () => {
  await startGame();
  await guess('tiger');
  for (let level = 1; level < config.zoomLevels; level++) await press(/^Zoom out/);
  expect(screen.getByRole('button', { name: 'Fully zoomed out' })).toBeDisabled();
  await guess('bear');
  expect(screen.getByText('Out of guesses')).toBeOnTheScreen();
  expect(screen.getByText('0 points')).toBeOnTheScreen();
});

test('the lens does not reveal the answer to screen readers until the image is over', async () => {
  await startGame();
  expect(screen.getByRole('image')).toHaveAccessibleName('Mystery image, zoom level 1 of 6');
  await guess('lion');
  expect(screen.getByRole('image')).toHaveAccessibleName('The whole image: Lion');
});
