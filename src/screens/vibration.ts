import {
  AndroidHaptics,
  impactAsync,
  ImpactFeedbackStyle,
  notificationAsync,
  NotificationFeedbackType,
  performAndroidHapticsAsync,
} from 'expo-haptics';
import { Platform } from 'react-native';

const DOUBLE_TAP_GAP = 110;

let enabled = true;

/** For the settings screen. */
export function setVibrationEnabled(on: boolean): void {
  enabled = on;
}

function play(ios: () => Promise<void>, android: AndroidHaptics): void {
  if (!enabled || Platform.OS === 'web') return;
  // Some phones cannot vibrate, or lack a pattern. The game goes on without it.
  (Platform.OS === 'android' ? performAndroidHapticsAsync(android) : ios()).catch(() => {});
}

async function softDoubleTap(): Promise<void> {
  await impactAsync(ImpactFeedbackStyle.Soft);
  await new Promise((resolve) => setTimeout(resolve, DOUBLE_TAP_GAP));
  await impactAsync(ImpactFeedbackStyle.Soft);
}

/** The only three moments that vibrate (DESIGN.md). */
export const vibrate = {
  zoomOut: () => play(() => impactAsync(ImpactFeedbackStyle.Light), AndroidHaptics.Virtual_Key),
  wrongGuess: () => play(softDoubleTap, AndroidHaptics.Reject),
  correct: () =>
    play(() => notificationAsync(NotificationFeedbackType.Success), AndroidHaptics.Confirm),
};
