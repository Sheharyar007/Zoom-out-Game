import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { config } from '../rules/config';
import { GameState, imageScore, Outcome, totalScore } from '../rules/game';
import { Button } from './Button';
import { formatPoints } from './format';
import { colours } from './theme';

export const outcomeText: Record<Outcome, string> = {
  correct: 'Correct',
  failed: 'Out of guesses',
  gaveUp: 'Gave up',
};

export function FinalScreen({ game, onPlayAgain }: { game: GameState; onPlayAgain: () => void }) {
  const insets = useSafeAreaInsets();
  const maximum = config.imagesPerGame * config.points.start;
  return (
    <ScrollView
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 },
      ]}
    >
      <Text accessibilityRole="header" style={styles.title}>
        Final total
      </Text>
      <Text style={styles.total}>{formatPoints(totalScore(game))}</Text>
      <Text style={styles.detail}>out of {formatPoints(maximum)}</Text>
      <View style={styles.list}>
        {game.images.map((image, i) => (
          <View key={image.id} accessible style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.answer}>
                {i + 1}. {image.answer}
              </Text>
              <Text style={styles.detail}>{image.outcome && outcomeText[image.outcome]}</Text>
            </View>
            <Text style={styles.score}>{formatPoints(imageScore(game, i))}</Text>
          </View>
        ))}
      </View>
      <Button title="Play again" onPress={onPlayAgain} style={styles.button} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 20 },
  title: { color: colours.text, fontSize: 22, fontWeight: '700', textAlign: 'center' },
  total: { color: colours.accent, fontSize: 64, fontWeight: '800', textAlign: 'center' },
  detail: { color: colours.muted, fontSize: 15, textAlign: 'center' },
  list: { marginVertical: 24, gap: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: colours.panel,
  },
  rowText: { flex: 1, alignItems: 'flex-start' },
  answer: { color: colours.text, fontSize: 18, fontWeight: '600' },
  score: { color: colours.text, fontSize: 20, fontWeight: '700' },
  button: { minHeight: 56, borderRadius: 28 },
});
