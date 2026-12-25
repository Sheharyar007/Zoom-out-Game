import { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Keyboard,
  KeyboardAvoidingView,
  LayoutChangeEvent,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { GameContent } from '../content/types';
import { Lens } from '../lens/Lens';
import { judgeAnswer, suggest } from '../rules/answers';
import { config } from '../rules/config';
import {
  allowedActions,
  applyAction,
  createGame,
  currentImage,
  GameState,
  imageScore,
  isRepeatGuess,
  pointsAvailable,
  totalScore,
} from '../rules/game';
import { Button } from './Button';
import { FinalScreen, outcomeText } from './FinalScreen';
import { formatPoints } from './format';
import { GiveUpDialog } from './GiveUpDialog';
import { colours, MAX_FONT_SCALE } from './theme';

/** Below this height the zoom controls move beside the lens to leave it more room. */
const COMPACT_HEIGHT = 480;
const COMPACT_LENS_SHARE = 0.6;

const newGame = (content: GameContent): GameState =>
  createGame(
    content.images.map(({ id, answer, wrongChoices }) => ({
      id,
      answer: answer.name,
      wrongChoices,
    })),
  );

function useKeyboardOpen(): boolean {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    // Android only sends the "Did" events.
    const ios = Platform.OS === 'ios';
    const show = Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', () =>
      setOpen(true),
    );
    const hide = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', () =>
      setOpen(false),
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return open;
}

export function GameScreen({ content }: { content: GameContent }) {
  const [game, setGame] = useState(() => newGame(content));
  const [text, setText] = useState('');
  const [message, setMessage] = useState('');
  const [confirmingGiveUp, setConfirmingGiveUp] = useState(false);

  const insets = useSafeAreaInsets();
  const keyboardOpen = useKeyboardOpen();
  const { height: windowHeight, fontScale } = useWindowDimensions();
  const [height, setHeight] = useState(windowHeight);
  const [stage, setStage] = useState({ width: 0, height: 0 });

  if (game.phase === 'finished') {
    return <FinalScreen game={game} onPlayAgain={() => setGame(newGame(content))} />;
  }

  const playing = game.phase === 'playing';
  const allowed = allowedActions(game);
  const image = currentImage(game);
  const picture = content.images[game.imageIndex];
  const wordList = content.wordLists[picture.category] ?? [];
  const suggestions = playing ? suggest(text, wordList) : [];
  const isLastImage = game.imageIndex === game.images.length - 1;

  const compact = playing && height < COMPACT_HEIGHT * Math.min(fontScale, MAX_FONT_SCALE);
  const lensSize = Math.floor(
    Math.min(stage.height, stage.width * (compact ? COMPACT_LENS_SHARE : 1)),
  );

  const say = (words: string) => {
    setMessage(words);
    // Android reads the live region below; iOS has no live regions.
    if (words && Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(words);
  };

  const zoomOut = () => {
    setGame((latest) => applyAction(latest, { type: 'zoomOut' }));
    setMessage('');
  };

  const guess = (typed: string) => {
    if (!typed.trim()) return;
    const judgement = judgeAnswer(typed, picture.answer, wordList);
    if (judgement.verdict === 'unrecognised') {
      say('Not in our list, try a suggestion');
      return;
    }
    setText('');
    if (judgement.verdict === 'wrong' && isRepeatGuess(game, judgement)) {
      say(`Already tried ${judgement.name}`);
      return;
    }
    const after = applyAction(game, { type: 'guess', judgement });
    setGame(after);
    if (after.phase === 'reveal') setMessage('');
    else if (after.freeGuessUsed !== game.freeGuessUsed) say('Free wrong guess used');
    else say('Wrong: zoomed out');
  };

  const giveUp = () => {
    setConfirmingGiveUp(false);
    setGame((latest) => applyAction(latest, { type: 'giveUp' }));
    setText('');
    setMessage('');
  };

  const askToGiveUp = () => {
    Keyboard.dismiss();
    setConfirmingGiveUp(true);
  };

  const onStageLayout = ({ nativeEvent }: LayoutChangeEvent) => {
    const { width, height: stageHeight } = nativeEvent.layout;
    setStage({ width, height: stageHeight });
  };

  const levelText = `Zoom level ${image.zoomLevel} of ${config.zoomLevels}`;
  const status = (
    <>
      <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.detail}>
        {levelText}
      </Text>
      <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.worth}>
        Worth {formatPoints(pointsAvailable(game))}
      </Text>
    </>
  );
  const zoomButton = (
    <Button
      title={
        allowed.zoomOut ? `Zoom out −${config.points.zoomOutCost}` : 'Fully zoomed out'
      }
      accessibilityLabel={
        allowed.zoomOut ? `Zoom out, costs ${config.points.zoomOutCost} points` : undefined
      }
      disabled={!allowed.zoomOut}
      onPress={zoomOut}
      large={!compact}
      style={compact ? styles.zoomCompact : styles.zoom}
    />
  );
  const giveUpButton = <Button title="Give up" kind="quiet" onPress={askToGiveUp} />;

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.fill}>
      <View
        onLayout={({ nativeEvent }) => setHeight(nativeEvent.layout.height)}
        style={[
          styles.screen,
          {
            paddingTop: insets.top + 8,
            paddingBottom: (keyboardOpen ? 0 : insets.bottom) + 8,
            gap: compact ? 4 : 8,
          },
        ]}
      >
        <View style={styles.spread}>
          <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.detail}>
            Image {game.imageIndex + 1} of {game.images.length}
          </Text>
          <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.detail}>
            Total {formatPoints(totalScore(game))}
          </Text>
          <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.detail}>
            Free wrong guess: {game.freeGuessUsed ? 'used' : '1 left'}
          </Text>
        </View>

        <Text
          accessibilityRole="header"
          maxFontSizeMultiplier={MAX_FONT_SCALE}
          style={[styles.prompt, compact && styles.promptCompact]}
        >
          {picture.prompt}
        </Text>

        {/* The lens keeps this one place in the tree so it is never reloaded. */}
        <View testID="stage" onLayout={onStageLayout} style={styles.stage}>
          {lensSize > 0 && (
            <Lens
              image={picture}
              nextImage={content.images[game.imageIndex + 1]}
              level={playing ? image.zoomLevel : config.zoomLevels}
              size={lensSize}
              accessibilityLabel={
                playing
                  ? `Mystery image, ${levelText.toLowerCase()}`
                  : `The whole image: ${image.answer}`
              }
            />
          )}
          {compact && (
            <View style={styles.side}>
              {status}
              {zoomButton}
              {giveUpButton}
            </View>
          )}
        </View>

        {playing ? (
          <>
            {!compact && <View style={styles.spread}>{status}</View>}
            {!compact && zoomButton}
            <Text
              accessibilityLiveRegion="polite"
              maxFontSizeMultiplier={MAX_FONT_SCALE}
              style={styles.message}
            >
              {message}
            </Text>
            <View style={styles.suggestions}>
              <ScrollView
                horizontal
                keyboardShouldPersistTaps="always"
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.suggestionList}
              >
                {suggestions.map((name) => (
                  <Button
                    key={name}
                    title={name}
                    kind="secondary"
                    accessibilityLabel={`Guess ${name}`}
                    onPress={() => guess(name)}
                  />
                ))}
              </ScrollView>
            </View>
            <View style={styles.inputRow}>
              <TextInput
                accessibilityLabel="Your guess"
                placeholder="Type your guess"
                placeholderTextColor={colours.muted}
                value={text}
                onChangeText={(typed) => {
                  setText(typed);
                  setMessage('');
                }}
                onSubmitEditing={() => guess(text)}
                submitBehavior="submit"
                returnKeyType="go"
                autoCorrect={false}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                keyboardAppearance="dark"
                maxFontSizeMultiplier={MAX_FONT_SCALE}
                style={styles.input}
              />
              <Button
                title="Guess"
                disabled={!text.trim()}
                onPress={() => guess(text)}
                style={styles.guess}
              />
            </View>
            {!compact && giveUpButton}
          </>
        ) : (
          <View style={styles.reveal}>
            <View accessible accessibilityLiveRegion="polite" style={styles.revealText}>
              <Text style={styles.detail}>{image.outcome && outcomeText[image.outcome]}</Text>
              <Text style={styles.answer}>{image.answer}</Text>
              <Text style={styles.worth}>
                {formatPoints(imageScore(game, game.imageIndex))} points
              </Text>
            </View>
            <Button
              title={isLastImage ? 'See total' : 'Next image'}
              onPress={() => setGame((latest) => applyAction(latest, { type: 'next' }))}
              large
              style={styles.zoom}
            />
          </View>
        )}
      </View>
      <GiveUpDialog
        visible={confirmingGiveUp}
        onCancel={() => setConfirmingGiveUp(false)}
        onConfirm={giveUp}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  screen: { flex: 1, paddingHorizontal: 16 },
  spread: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    columnGap: 12,
  },
  detail: { color: colours.muted, fontSize: 14 },
  prompt: { color: colours.text, fontSize: 24, fontWeight: '700', textAlign: 'center' },
  promptCompact: { fontSize: 18 },
  stage: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  side: { flex: 1, alignItems: 'stretch', justifyContent: 'center', gap: 4 },
  worth: { color: colours.accent, fontSize: 20, fontWeight: '700' },
  zoom: { minHeight: 56, borderRadius: 28 },
  zoomCompact: { minHeight: 60, paddingHorizontal: 8 },
  message: { minHeight: 20, color: colours.text, fontSize: 15, textAlign: 'center' },
  suggestions: { minHeight: 44 },
  suggestionList: { gap: 8 },
  inputRow: { flexDirection: 'row', gap: 8 },
  input: {
    flex: 1,
    minWidth: 0,
    minHeight: 48,
    paddingHorizontal: 16,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colours.outline,
    backgroundColor: colours.panel,
    color: colours.text,
    fontSize: 17,
  },
  guess: { minHeight: 48 },
  reveal: { gap: 16 },
  revealText: { alignItems: 'center', gap: 2 },
  answer: { color: colours.text, fontSize: 32, fontWeight: '800', textAlign: 'center' },
});
