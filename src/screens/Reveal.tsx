import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { sheetBottomSpace } from '../stage/geometry';
import { colours, LONG_NAME, space } from '../theme';
import { BigButton } from './Tap';
import { Txt } from './Txt';

type RevealProps = {
  how: string;
  name: string;
  points: string;
  /** Room left under the photo. The panel grows over the photo if it needs more. */
  minHeight: number;
  nextTitle: string;
  onNext: () => void;
};

export function Reveal({ how, name, points, minHeight, nextTitle, onNext }: RevealProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.panel, { minHeight, paddingBottom: sheetBottomSpace(insets.bottom) }]}>
      <View accessible accessibilityLiveRegion="polite" style={styles.words}>
        <Txt kind="body" quiet>
          {how}
        </Txt>
        <Txt kind={name.length > LONG_NAME ? 'longName' : 'name'}>{name}</Txt>
        <Txt kind="earned" style={styles.points}>
          {points}
        </Txt>
      </View>
      <BigButton title={nextTitle} onPress={onNext} />
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'space-between',
    gap: space.group,
    paddingTop: space.side,
    paddingHorizontal: space.side,
    backgroundColor: colours.background,
  },
  words: { gap: space.hair },
  points: { marginTop: space.related },
});
