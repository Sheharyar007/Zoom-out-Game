import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  ReduceMotion,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import type { GameImage } from '../content/types';
import { colours } from '../screens/theme';
import { openness, viewAt } from './geometry';

// The lens is laid out at one fixed size and scaled to fit, so a resize (keyboard
// opening) can never be a frame out of step with the zoom transform.
const GLASS = 320;
const RING = 7;
const OUTER = GLASS + 2 * RING;
const OPEN_RADIUS = 14;

/** Critically damped: a new tap carries on from the current position and speed. */
const ZOOM_SPRING = {
  duration: 550,
  dampingRatio: 1,
  overshootClamping: true,
  reduceMotion: ReduceMotion.System,
};

type LensProps = {
  image: GameImage;
  /** Loaded in advance, out of sight. */
  nextImage?: GameImage;
  /** 1 to config.zoomLevels. */
  level: number;
  /** Width and height on screen. */
  size: number;
  /** Must not give the answer away while the image is being guessed. */
  accessibilityLabel: string;
};

/** Mounts at most two full-size images: the current one and the next. */
export function Lens({ image, nextImage, level, size, accessibilityLabel }: LensProps) {
  const inset = (size - OUTER) / 2;
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      style={{ width: size, height: size }}
    >
      <View
        style={[styles.outer, { left: inset, top: inset, transform: [{ scale: size / OUTER }] }]}
      >
        {[image, nextImage].map(
          (item) =>
            item && (
              // Keyed by image, each with its own zoom value: when the next image takes
              // over it is already loaded and already at level 1, so nothing can flash.
              <Layer
                key={item.id}
                image={item}
                level={item.id === image.id ? level : 1}
                current={item.id === image.id}
              />
            ),
        )}
      </View>
    </View>
  );
}

function useRadiusStyle(level: SharedValue<number>, roundRadius: number, openRadius: number) {
  return useAnimatedStyle(() => ({
    borderRadius: roundRadius + (openRadius - roundRadius) * openness(level.value),
  }));
}

function Layer({ image, level, current }: { image: GameImage; level: number; current: boolean }) {
  const [status, setStatus] = useState<'loading' | 'shown' | 'failed'>('loading');
  const animatedLevel = useSharedValue(level);
  const { start, startFraction } = image;

  useEffect(() => {
    animatedLevel.value = withSpring(level, ZOOM_SPRING);
  }, [animatedLevel, level]);

  const zoomStyle = useAnimatedStyle(() => {
    const view = viewAt(animatedLevel.value, start, startFraction);
    return {
      transform: [
        { translateX: ((0.5 - view.x) * GLASS) / view.width },
        { translateY: ((0.5 - view.y) * GLASS) / view.width },
        { scale: 1 / view.width },
      ],
    };
  });
  const ringStyle = useRadiusStyle(animatedLevel, OUTER / 2, OPEN_RADIUS + RING);
  const glassStyle = useRadiusStyle(animatedLevel, GLASS / 2, OPEN_RADIUS);

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.ring, ringStyle, { opacity: current ? 1 : 0 }]}
    >
      <Animated.View style={[styles.glass, glassStyle]}>
        <View style={{ opacity: status === 'shown' ? 1 : 0 }}>
          <Animated.View style={[styles.image, zoomStyle]}>
            <Image
              source={image.source}
              style={styles.image}
              contentFit="fill"
              // Keep every pixel of the file. By default the bitmap is shrunk to the view's
              // size (on iOS even with "fill"), which would be a blur at level 1.
              allowDownscaling={false}
              // The files ship with the app; caching would only hold extra copies.
              cachePolicy="none"
              transition={null}
              onDisplay={() => setStatus('shown')}
              onError={() => setStatus('failed')}
            />
          </Animated.View>
        </View>
        {status === 'failed' && <Text style={styles.failed}>This image could not be loaded.</Text>}
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  outer: { position: 'absolute', width: OUTER, height: OUTER },
  ring: {
    position: 'absolute',
    width: OUTER,
    height: OUTER,
    padding: RING,
    backgroundColor: colours.accent,
  },
  glass: {
    width: GLASS,
    height: GLASS,
    overflow: 'hidden',
    backgroundColor: colours.panel,
  },
  image: { width: GLASS, height: GLASS },
  failed: {
    position: 'absolute',
    top: GLASS / 2 - 24,
    width: GLASS,
    paddingHorizontal: 32,
    textAlign: 'center',
    color: colours.text,
    fontSize: 18,
  },
});
