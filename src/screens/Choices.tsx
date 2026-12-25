import { StyleSheet, View } from 'react-native';

import type { ImageState } from '../rules/game';
import { colours, radius, sizes, space } from '../theme';
import { Tap } from './Tap';
import { Txt } from './Txt';

type ChoicesProps = { image: ImageState; onPick: (choice: string) => void };

export function Choices({ image, onPick }: ChoicesProps) {
  return (
    <View style={styles.grid}>
      {image.choices.map((choice) => {
        const gone = image.crossedOut.includes(choice);
        return (
          <Tap
            key={choice}
            disabled={gone}
            accessibilityLabel={gone ? `${choice}, crossed out` : undefined}
            onPress={() => onPick(choice)}
            style={styles.choice}
          >
            <Txt kind="message" style={[styles.name, gone && styles.gone]}>
              {choice}
            </Txt>
          </Tap>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.related },
  // Too wide for three in a row, narrow enough for two with the gap between them.
  choice: {
    flexBasis: '40%',
    flexGrow: 1,
    minHeight: sizes.field,
    paddingHorizontal: space.related,
    paddingVertical: space.hair,
    borderRadius: radius.list,
    backgroundColor: colours.control,
  },
  name: { textAlign: 'center' },
  gone: { textDecorationLine: 'line-through' },
});
