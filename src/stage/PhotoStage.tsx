import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import type { GameImage } from '../content/types';
import { Txt } from '../screens/Txt';
import { colours, motion, space } from '../theme';
import { Placement, placementAt, Size, toTransform } from './geometry';

const LOAD_FAILED = 'This photo could not be loaded.';

const ZOOM = {
  duration: motion.zoom,
  easing: Easing.bezier(...motion.zoomCurve),
  reduceMotion: ReduceMotion.System,
};

type PhotoStageProps = {
  image: GameImage;
  /** Loaded in advance, out of sight. */
  nextImage?: GameImage;
  placement: Placement;
  /** Must not change while an image is played, or the photo jumps. */
  size: Size;
  /** Must not give the answer away while the image is being guessed. */
  accessibilityLabel: string;
};

/** Mounts at most two full-size images: the current one and the next. */
export function PhotoStage({
  image,
  nextImage,
  placement,
  size,
  accessibilityLabel,
}: PhotoStageProps) {
  return (
    <View testID="stage" pointerEvents="none" style={[styles.stage, size]}>
      {[image, nextImage].map(
        (item) =>
          item && (
            // Keyed by image, each with its own position: when the next image takes over
            // it is already loaded and already at level 1, so nothing can flash.
            <Layer
              key={item.id}
              image={item}
              placement={
                item.id === image.id
                  ? placement
                  : placementAt(1, item.start, item.startFraction, size)
              }
              size={size}
              label={item.id === image.id ? accessibilityLabel : null}
            />
          ),
      )}
    </View>
  );
}

type LayerProps = {
  image: GameImage;
  placement: Placement;
  size: Size;
  /** null while the image waits out of sight. */
  label: string | null;
};

function Layer({ image, placement, size, label }: LayerProps) {
  const [status, setStatus] = useState<'loading' | 'shown' | 'failed'>('loading');
  const base = size.width;
  const { x, y, scale } = toTransform(placement, base);
  // One value for all three, so they always move together. A new target carries on from
  // wherever the photo is. Straight lines between two views that lie inside the image
  // stay inside it.
  const view = useSharedValue({ x, y, scale });

  useEffect(() => {
    view.value = withTiming({ x, y, scale }, ZOOM);
  }, [view, x, y, scale]);

  const zoomStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: view.value.x },
      { translateY: view.value.y },
      { scale: view.value.scale },
    ],
  }));

  const waiting = label === null;
  const failed = status === 'failed';
  const square = { width: base, height: base };
  return (
    <View
      accessible={!waiting}
      accessibilityRole="image"
      accessibilityLabel={failed ? `${label}. ${LOAD_FAILED}` : (label ?? undefined)}
      accessibilityElementsHidden={waiting}
      importantForAccessibility={waiting ? 'no-hide-descendants' : 'yes'}
      style={[StyleSheet.absoluteFill, waiting && styles.hidden]}
    >
      <View style={status !== 'shown' && styles.hidden}>
        <Animated.View style={[square, zoomStyle]}>
          <Image
            source={image.source}
            style={square}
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
      {failed && (
        <View style={styles.failed}>
          <Txt kind="body">{LOAD_FAILED}</Txt>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    position: 'absolute',
    top: 0,
    left: 0,
    overflow: 'hidden',
    backgroundColor: colours.background,
  },
  hidden: { opacity: 0 },
  failed: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.side,
  },
});
