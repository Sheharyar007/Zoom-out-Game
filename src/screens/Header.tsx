import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { colours, shade, sizes, space } from '../theme';
import { Txt } from './Txt';

type HeaderProps = {
  /** 1 for the first photo. */
  photo: number;
  photos: number;
  /** Left out once the answer is shown. */
  question?: string;
};

/** Progress and question, on a shade that keeps them readable over any photo. */
export function Header({ photo, photos, question }: HeaderProps) {
  const insets = useSafeAreaInsets();
  return (
    <View pointerEvents="none" style={[styles.header, { paddingTop: insets.top + space.group }]}>
      <Shade id="shade" from={shade.top} to={shade.question} style={StyleSheet.absoluteFill} />
      <Shade id="fade" from={shade.question} to={0} style={styles.fade} />
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={`Photo ${photo} of ${photos}`}
        style={styles.progress}
      >
        {Array.from({ length: photos }, (_, i) => (
          <View key={i} style={[styles.dash, i < photo && styles.dashDone]} />
        ))}
      </View>
      {question && (
        <Txt kind="question" accessibilityRole="header">
          {question}
        </Txt>
      )}
    </View>
  );
}

type ShadeProps = { id: string; from: number; to: number; style: object };

function Shade({ id, from, to, style }: ShadeProps) {
  return (
    <View style={style}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colours.background} stopOpacity={from} />
            <Stop offset="1" stopColor={colours.background} stopOpacity={to} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: space.side,
    gap: space.group,
  },
  fade: { position: 'absolute', top: '100%', left: 0, right: 0, height: shade.fade },
  progress: { flexDirection: 'row', gap: space.hair },
  dash: {
    flex: 1,
    height: sizes.progress,
    borderRadius: sizes.progress / 2,
    backgroundColor: colours.upcoming,
  },
  dashDone: { backgroundColor: colours.text },
});
