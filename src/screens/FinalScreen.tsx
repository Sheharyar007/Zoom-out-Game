import { Image } from 'expo-image';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { GameContent } from '../content/types';
import { GameState, imageScore, totalScore } from '../rules/game';
import { sheetBottomSpace } from '../stage/geometry';
import { radius, sizes, space, text } from '../theme';
import { formatPoints } from './format';
import { BigButton } from './Tap';
import { Txt } from './Txt';

type FinalScreenProps = { game: GameState; content: GameContent; onPlayAgain: () => void };

export function FinalScreen({ game, content, onPlayAgain }: FinalScreenProps) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const top = insets.top + space.side;
  const bottom = sheetBottomSpace(insets.bottom);

  // Smaller pictures on smaller phones, so the whole list shows without scrolling.
  const count = game.images.length;
  const free =
    height -
    (top + text.title.lineHeight + text.score.lineHeight + sizes.mainButton + bottom) -
    3 * space.group -
    (count - 1) * space.related;
  const side = Math.min(
    sizes.thumbnail,
    Math.max(sizes.smallestThumbnail, Math.floor(free / count)),
  );
  const corner = (radius.thumbnail * side) / sizes.thumbnail;

  return (
    <View style={[styles.screen, { paddingTop: top, paddingBottom: bottom }]}>
      <View accessible>
        <Txt kind="title" accessibilityRole="header">
          Your score
        </Txt>
        <Txt kind="score">{formatPoints(totalScore(game))}</Txt>
      </View>
      <ScrollView style={styles.list} contentContainerStyle={styles.rows}>
        {game.images.map((image, i) => (
          <View key={image.id} accessible style={styles.row}>
            <Image
              source={content.images[i].source}
              style={{ width: side, height: side, borderRadius: corner }}
              cachePolicy="none"
              transition={null}
            />
            <Txt kind="result" style={styles.name}>
              {image.answer}
            </Txt>
            <Txt kind="result">{formatPoints(imageScore(game, i))}</Txt>
          </View>
        ))}
      </ScrollView>
      <BigButton title="Play again" onPress={onPlayAgain} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, gap: space.group, paddingHorizontal: space.side },
  list: { flex: 1 },
  rows: { gap: space.related },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.group },
  name: { flex: 1 },
});
