import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { config } from '../rules/config';
import { colours, motion, sizes, space } from '../theme';
import { formatPoints } from './format';
import { Txt } from './Txt';

/** Counts down to a new value. Only this number re-renders while it does. */
function Count({ value }: { value: number }) {
  const instant = useReducedMotion();
  const [shown, setShown] = useState(value);
  const latest = useRef(value);

  useEffect(() => {
    const from = latest.current;
    if (instant || from === value) {
      latest.current = value;
      return;
    }
    const start = performance.now();
    let frame = 0;
    const step = () => {
      const left = 1 - Math.min(1, (performance.now() - start) / motion.points);
      latest.current = value + (from - value) * left ** 3;
      setShown(latest.current);
      if (left > 0) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value, instant]);

  return <Txt kind="points">{formatPoints(Math.round(instant ? value : shown))}</Txt>;
}

/** Give it a key per image, so a new image starts at its full value without counting. */
export function PointsRow({ value }: { value: number }) {
  return (
    <View
      accessible
      accessibilityLabel={`Points up for grabs: ${formatPoints(value)}`}
      style={styles.points}
    >
      <Txt kind="label" quiet style={styles.label}>
        Points up for grabs
      </Txt>
      <Count value={value} />
    </View>
  );
}

/** One bar per look that is left, counting this one. */
export function ZoomBars({ level }: { level: number }) {
  const { zoomLevels } = config;
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Zoom level ${level} of ${zoomLevels}`}
      style={styles.bars}
    >
      {Array.from({ length: zoomLevels }, (_, i) => (
        <Bar key={i} left={i <= zoomLevels - level} />
      ))}
    </View>
  );
}

const FADE = { duration: motion.points, reduceMotion: ReduceMotion.System };

function Bar({ left }: { left: boolean }) {
  const target = left ? 1 : 0;
  const opacity = useSharedValue(target);
  useEffect(() => {
    opacity.value = withTiming(target, FADE);
  }, [opacity, target]);
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return (
    <View style={styles.bar}>
      <Animated.View style={[styles.barLeft, style]} />
    </View>
  );
}

const styles = StyleSheet.create({
  points: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: space.related,
  },
  label: { flexShrink: 1 },
  bars: { flexDirection: 'row', gap: space.hair },
  bar: {
    flex: 1,
    height: sizes.zoomBar,
    borderRadius: sizes.zoomBar / 2,
    overflow: 'hidden',
    backgroundColor: colours.spent,
  },
  barLeft: { flex: 1, backgroundColor: colours.text },
});
