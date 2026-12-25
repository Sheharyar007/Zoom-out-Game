import * as Haptics from 'expo-haptics';

import { setVibrationEnabled, vibrate } from './vibration';

// jest-expo runs these as iOS.
jest.mock('expo-haptics', () => ({
  ...jest.requireActual('expo-haptics'),
  impactAsync: jest.fn(async () => {}),
  notificationAsync: jest.fn(async () => {}),
}));

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  setVibrationEnabled(true);
});
afterEach(() => jest.useRealTimers());

test('zooming out is one light tap, a correct guess the success pattern', () => {
  vibrate.zoomOut();
  expect(jest.mocked(Haptics.impactAsync).mock.calls).toEqual([['light']]);
  vibrate.correct();
  expect(jest.mocked(Haptics.notificationAsync).mock.calls).toEqual([['success']]);
});

test('a wrong guess is a soft double tap', async () => {
  vibrate.wrongGuess();
  await jest.runAllTimersAsync();
  expect(jest.mocked(Haptics.impactAsync).mock.calls).toEqual([['soft'], ['soft']]);
});

test('nothing vibrates when it is switched off', async () => {
  setVibrationEnabled(false);
  vibrate.zoomOut();
  vibrate.wrongGuess();
  vibrate.correct();
  await jest.runAllTimersAsync();
  expect(Haptics.impactAsync).not.toHaveBeenCalled();
  expect(Haptics.notificationAsync).not.toHaveBeenCalled();
});
