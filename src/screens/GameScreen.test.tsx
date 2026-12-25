import { act, fireEvent, render, screen, userEvent } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';

import { sampleGame } from '../content/sampleGame';
import { config } from '../rules/config';
import { motion } from '../theme';
import { GameScreen } from './GameScreen';
import { vibrate } from './vibration';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);
jest.mock('./vibration', () => ({
  vibrate: { zoomOut: jest.fn(), wrongGuess: jest.fn(), correct: jest.fn() },
}));

const press = (name: string | RegExp) => userEvent.press(screen.getByRole('button', { name }));
const wait = (ms: number) => act(async () => jest.advanceTimersByTime(ms));
const box = () => screen.getByLabelText('Your guess');
const expectText = (text: string) => expect(screen.getByText(text)).toBeOnTheScreen();
const expectWorth = (points: string) =>
  expect(screen.getByLabelText(`Points up for grabs: ${points}`)).toBeOnTheScreen();
const expectLevel = (level: number) =>
  expect(screen.getByLabelText(`Zoom level ${level} of 6`)).toBeOnTheScreen();

const startGame = () => render(<GameScreen content={sampleGame} />);

async function type(text: string) {
  await userEvent.clear(box());
  await userEvent.type(box(), text);
}

/** Types and presses Go on the keyboard. */
async function guess(text: string) {
  await type(text);
  await fireEvent(box(), 'submitEditing');
}

async function next(name = 'Next photo') {
  await wait(motion.zoom);
  await press(name);
}

async function openHint(name: RegExp) {
  await press('Hints');
  await press(name);
}

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
});
afterEach(async () => {
  await act(async () => jest.runOnlyPendingTimers());
  jest.useRealTimers();
});

test('a full game adds up to the total', async () => {
  await startGame();
  expect(screen.getByLabelText('Photo 1 of 5')).toBeOnTheScreen();
  expectText('Name the animal');
  expectWorth('1,000');

  // 1: a tapped suggestion is sent straight away.
  await type('li');
  await press('Guess Lion');
  expectText('First look. Sharp!');
  expectText('1,000 points');
  expect(vibrate.correct).toHaveBeenCalledTimes(1);
  await next();

  // 2: two zoom-outs and an accepted typo.
  await press('Zoom out');
  await press('Zoom out');
  expect(vibrate.zoomOut).toHaveBeenCalledTimes(2);
  expectLevel(3);
  expectWorth('700');
  await guess('pengiun');
  expectText('Got it on zoom 3');
  expectText('700 points');
  await next();

  // 3: the free wrong guess costs nothing, the next one zooms out.
  await guess('cow');
  expectText('Not a cow. That one’s on us.');
  expectLevel(1);
  expectWorth('1,000');
  await guess('owl');
  expectText('Not an owl. Take a wider look.');
  expectLevel(2);
  expect(vibrate.wrongGuess).toHaveBeenCalledTimes(2);
  await guess('elephant');
  expectText('850 points');
  await next();

  // 4: asking for the answer takes two taps.
  await press('Hints');
  await press('Show me the answer');
  expect(screen.queryByText('Zebra')).toBeNull();
  await press('Sure? Tap again');
  expectText('Now you know');
  expectText('Zebra');
  expectText('0 points');
  await next();

  // 5
  await guess('octopus');
  await next('See your score');
  expectText('3,550');
  expectText('Zebra');

  await press('Play again');
  expect(screen.getByLabelText('Photo 1 of 5')).toBeOnTheScreen();
  await guess('cow');
  expectText('Not a cow. That one’s on us.');
});

test('the points count down to the new value while screen readers hear only the end', async () => {
  await startGame();
  await press('Zoom out');
  expectWorth('850');
  await wait(motion.points / 5);
  const shown = Number(screen.getByText(/^\d{3}$/).props.children);
  expect(shown).toBeGreaterThan(850);
  expect(shown).toBeLessThan(1000);
  await wait(motion.points);
  expectText('850');
});

test('an unknown word is a wrong guess: free once, then it zooms out', async () => {
  await startGame();
  await type('pangolin');
  await press('Guess “pangolin”');
  expectText('Not “pangolin”. That one’s on us.');
  expectLevel(1);
  await guess('quokka');
  expectText('Not “quokka”. Take a wider look.');
  expectLevel(2);
  expectWorth('850');
});

test('repeating a guess costs nothing and says so', async () => {
  await startGame();
  await guess('tiger');
  await guess('Tigr');
  expectText('You already tried a tiger.');
  expectLevel(1);
  expect(vibrate.wrongGuess).toHaveBeenCalledTimes(1);
});

test('an unclear typo asks which name was meant, and spends nothing until one is tapped', async () => {
  await startGame();
  await guess('mose');
  expectText('Which one do you mean?');
  expect(box()).toHaveDisplayValue('mose');
  expect(vibrate.wrongGuess).not.toHaveBeenCalled();
  expect(screen.getByRole('button', { name: 'Did you mean mouse?' })).toBeOnTheScreen();
  await press('Did you mean moose?');
  expectText('Not a moose. That one’s on us.');
});

test('Go on a half-typed word with several suggestions spends nothing', async () => {
  await startGame();
  await guess('go');
  expectText('Which one do you mean?');
  expect(box()).toHaveDisplayValue('go');
  await guess('goat');
  expectText('Not a goat. That one’s on us.');
});

test('one letter or an empty box is ignored', async () => {
  await startGame();
  await guess('l');
  await fireEvent(box(), 'submitEditing');
  expect(box()).toHaveDisplayValue('l');
  expect(vibrate.wrongGuess).not.toHaveBeenCalled();
});

test('zooming out works with text in the box and keeps it', async () => {
  await startGame();
  await type('li');
  await press('Zoom out');
  expect(box()).toHaveDisplayValue('li');
  expect(screen.getByRole('image', { name: /close-up/ })).toHaveAccessibleName(
    'A close-up to guess, zoom level 2 of 6',
  );
});

describe('hints', () => {
  test('the category hint costs 50 and stays readable', async () => {
    await startGame();
    await openHint(/^Tell me something/);
    expectText('Mammal');
    expectWorth('950');
    await guess('tiger');
    expectText('Not a tiger. That one’s on us.');
    expectText('Mammal');
    await press('Hints');
    expect(screen.getByRole('button', { name: /^Tell me something/ })).toBeDisabled();
  });

  test('looking somewhere else moves the photo at the same level for 75', async () => {
    await startGame();
    const transform = () => {
      const styles = JSON.stringify(screen.toJSON());
      return styles.match(/"translateX":-?[\d.]+/)?.[0];
    };
    const before = transform();
    await openHint(/^Look somewhere else/);
    expect(transform()).not.toBe(before);
    expectLevel(1);
    expectWorth('925');
  });

  test('four choices cost 300, cross out earlier guesses and follow the wrong-guess rules', async () => {
    await startGame();
    await guess('tiger');
    await openHint(/^Give me four choices/);
    expectWorth('700');
    expect(screen.queryByLabelText('Your guess')).toBeNull();
    expect(screen.getByRole('button', { name: 'Tiger, crossed out' })).toBeDisabled();
    await press('Bear');
    expectText('Not a bear. Take a wider look.');
    expect(screen.getByRole('button', { name: 'Bear, crossed out' })).toBeDisabled();
    expectLevel(2);
    await press('Lion');
    expectText('550 points');
  });

  test('closing the sheet costs nothing and forgets the first tap on the answer', async () => {
    await startGame();
    await press('Hints');
    await press('Show me the answer');
    await press('Close hints');
    expect(screen.queryByText('Need a hint?')).toBeNull();
    await press('Hints');
    expect(screen.queryByText('Sure? Tap again')).toBeNull();
    // Android's back button.
    let modal = screen.getByText('Need a hint?');
    while (modal.type !== 'Modal' && modal.parent) modal = modal.parent;
    await fireEvent(modal, 'requestClose');
    expect(screen.queryByText('Need a hint?')).toBeNull();
    expectWorth('1,000');
  });
});

describe('at the last level', () => {
  const zoomAllTheWay = async () => {
    for (let level = 1; level < config.zoomLevels; level++) await press('Zoom out');
  };

  test('a wrong guess with no free guess left ends the image with 0', async () => {
    await startGame();
    await guess('tiger');
    await zoomAllTheWay();
    expect(screen.queryByRole('button', { name: 'Zoom out' })).toBeNull();
    await guess('bear');
    expectText('So close');
    expectText('0 points');
  });

  test('the main button shows the answer in one tap, but not by tapping too fast', async () => {
    await startGame();
    await zoomAllTheWay();
    await press('Show me the answer');
    expect(screen.queryByText('Now you know')).toBeNull();
    await wait(motion.zoom);
    await press('Show me the answer');
    expectText('Now you know');
  });

  test('there is nowhere else to look', async () => {
    await startGame();
    await zoomAllTheWay();
    await press('Hints');
    expect(screen.getByRole('button', { name: /^Look somewhere else/ })).toBeDisabled();
  });
});

test('nothing gives the answer away until the image is over', async () => {
  const announced = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
  await startGame();
  await guess('tiger');
  await press('Zoom out');
  await openHint(/^Tell me something/);
  expect(JSON.stringify(screen.toJSON())).not.toMatch(/lion/i);
  expect(JSON.stringify(announced.mock.calls)).not.toMatch(/lion/i);
  await guess('lion');
  expect(screen.getByRole('image', { name: 'Lion' })).toBeOnTheScreen();
  expect(announced).toHaveBeenLastCalledWith('Got it on zoom 2. Lion. 800 points');
});
