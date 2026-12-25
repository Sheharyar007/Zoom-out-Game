import type { ReactNode } from 'react';
import { Pressable, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { colours, DISABLED_OPACITY, motion, radius, sizes, space } from '../theme';
import { Txt } from './Txt';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const PRESS = { duration: motion.press, reduceMotion: ReduceMotion.System };

type TapProps = {
  children: ReactNode;
  onPress: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

/** Anything the player can press. Shrinks a little while pressed. */
export function Tap({ children, onPress, disabled = false, accessibilityLabel, style }: TapProps) {
  const scale = useSharedValue(1);
  const pressStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => {
        scale.value = withTiming(motion.pressedScale, PRESS);
      }}
      onPressOut={() => {
        scale.value = withTiming(1, PRESS);
      }}
      style={[styles.base, style, disabled && styles.disabled, pressStyle]}
    >
      {children}
    </AnimatedPressable>
  );
}

type BigButtonProps = {
  title: string;
  onPress: () => void;
  icon?: ReactNode;
  /** Grey instead of white, for when it is not what we hope the player does. */
  quiet?: boolean;
};

export function BigButton({ title, onPress, icon, quiet = false }: BigButtonProps) {
  return (
    <Tap onPress={onPress} style={[styles.big, quiet && styles.quiet]}>
      {icon}
      <Txt kind="button" style={!quiet && styles.onMain}>
        {title}
      </Txt>
    </Tap>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: sizes.smallestTouch, justifyContent: 'center' },
  disabled: { opacity: DISABLED_OPACITY },
  big: {
    minHeight: sizes.mainButton,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.related,
    paddingHorizontal: space.group,
    borderRadius: radius.main,
    backgroundColor: colours.main,
  },
  quiet: { backgroundColor: colours.control },
  onMain: { color: colours.onMain },
});
