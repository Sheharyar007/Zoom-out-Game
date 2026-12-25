import { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { GameContent } from '../content/types';
import { judgeAnswer } from '../rules/answers';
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
} from '../rules/game';
import { guessOnGo, guessOptions } from '../rules/options';
import { placementAt, revealPlacement, sheetBottomSpace, stageSize } from '../stage/geometry';
import { PhotoStage } from '../stage/PhotoStage';
import { colours, motion, radius, sizes, space } from '../theme';
import { Choices } from './Choices';
import { FinalScreen } from './FinalScreen';
import { formatPoints } from './format';
import { GuessBox } from './GuessBox';
import { Header } from './Header';
import { HintsSheet, HintType } from './HintsSheet';
import { ZoomOutIcon } from './icons';
import { PointsRow, ZoomBars } from './PointsRow';
import { Reveal } from './Reveal';
import { BigButton } from './Tap';
import { Txt } from './Txt';
import { vibrate } from './vibration';
import { howItWent, theGuess } from './wording';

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

/** The screen without a keyboard: some phones shrink the window when it opens. */
function useFullScreenSize() {
  const { width, height } = useWindowDimensions();
  const [full, setFull] = useState({ width, height });
  if (width !== full.width || height > full.height) setFull({ width, height });
  return full;
}

// Android reads the live regions; iOS has none.
const announce = (words: string) => {
  if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(words);
};

export function GameScreen({ content }: { content: GameContent }) {
  const [game, setGame] = useState(() => newGame(content));
  const [text, setText] = useState('');
  const [message, setMessage] = useState('');
  const [hintsOpen, setHintsOpen] = useState(false);
  /** When the main button last changed into another one. */
  const buttonChangedAt = useRef(-Infinity);

  const insets = useSafeAreaInsets();
  const keyboardOpen = useKeyboardOpen();
  const screen = useFullScreenSize();
  const [visibleHeight, setVisibleHeight] = useState(screen.height);

  if (game.phase === 'finished') {
    return (
      <FinalScreen game={game} content={content} onPlayAgain={() => setGame(newGame(content))} />
    );
  }

  const playing = game.phase === 'playing';
  const allowed = allowedActions(game);
  const image = currentImage(game);
  const picture = content.images[game.imageIndex];
  const { category } = picture;
  const wordList = content.wordLists[category] ?? [];
  const options = guessOptions(text, picture.answer, wordList);
  const typing = options.kind !== 'none';

  const stage = stageSize(screen, insets.bottom);
  const reveal = revealPlacement(screen);
  const placement = playing
    ? placementAt(
        image.zoomLevel,
        image.moveViewUsed ? picture.second : picture.start,
        picture.startFraction,
        stage,
      )
    : reveal;

  const say = (words: string) => {
    setMessage(words);
    announce(words);
  };

  /** Shows a state in which the main button may have become a different one. */
  const moveTo = (after: GameState) => {
    setGame(after);
    if (after.phase !== game.phase || !allowedActions(after).zoomOut) {
      buttonChangedAt.current = Date.now();
    }
    if (after.phase === 'reveal') {
      const ended = currentImage(after);
      const points = formatPoints(imageScore(after, after.imageIndex));
      Keyboard.dismiss();
      setText('');
      setMessage('');
      setHintsOpen(false);
      announce(`${howItWent(ended)}. ${ended.answer}. ${points} points`);
    }
  };

  /** Rapid taps on Zoom out must not land on the button that replaces it. */
  const unlessJustChanged = (act: () => void) => () => {
    if (Date.now() - buttonChangedAt.current >= motion.zoom) act();
  };

  const zoomOut = () => {
    if (!allowed.zoomOut) return;
    vibrate.zoomOut();
    moveTo(applyAction(game, { type: 'zoomOut' }));
    setMessage('');
  };

  /** After a typed guess or a picked choice that was judged. */
  const settle = (after: GameState, guess: string) => {
    if (after === game) return;
    const won = after.phase === 'reveal' && currentImage(after).outcome === 'correct';
    if (won) vibrate.correct();
    else vibrate.wrongGuess();
    moveTo(after);
    if (after.phase === 'reveal') return;
    const free = after.freeGuessUsed !== game.freeGuessUsed;
    say(`Not ${guess}. ${free ? 'That one’s on us.' : 'Take a wider look.'}`);
  };

  const guess = (typed: string) => {
    const judgement = judgeAnswer(typed, picture.answer, wordList);
    if (judgement.verdict === 'tooShort') return;
    if (judgement.verdict === 'unclear') {
      say('Which one do you mean?');
      return;
    }
    setText('');
    const words =
      judgement.verdict === 'wrong' ? theGuess(judgement.name, judgement.known, category) : '';
    if (isRepeatGuess(game, judgement)) say(`You already tried ${words}.`);
    else settle(applyAction(game, { type: 'guess', judgement }), words);
  };

  const pressGo = () => {
    if (!typing) return;
    const choice = guessOnGo(text, options, wordList);
    if (choice === null) say('Which one do you mean?');
    else guess(choice);
  };

  const pickChoice = (choice: string) =>
    settle(applyAction(game, { type: 'pickChoice', choice }), theGuess(choice, true, category));

  const useHint = (type: HintType) => {
    setGame(applyAction(game, { type }));
    setHintsOpen(false);
    setMessage('');
    if (type === 'useCategoryHint') announce(picture.categoryHint);
    if (type === 'useFourChoices') setText('');
  };

  const showAnswer = () => moveTo(applyAction(game, { type: 'giveUp' }));

  const openHints = () => {
    Keyboard.dismiss();
    setHintsOpen(true);
  };

  const next = () => {
    setGame(applyAction(game, { type: 'next' }));
  };

  // Some phones shrink the window for the keyboard instead of reporting it.
  const squeezed = keyboardOpen || visibleHeight < screen.height - sizes.mainButton;
  const isLastImage = game.imageIndex === game.images.length - 1;

  return (
    <View style={styles.fill}>
      <PhotoStage
        image={picture}
        nextImage={content.images[game.imageIndex + 1]}
        placement={placement}
        size={stage}
        accessibilityLabel={
          playing
            ? `A close-up to guess, zoom level ${image.zoomLevel} of ${config.zoomLevels}`
            : image.answer
        }
      />
      <Header
        photo={game.imageIndex + 1}
        photos={game.images.length}
        question={playing ? picture.prompt : undefined}
      />

      {playing ? (
        <KeyboardAvoidingView behavior="padding" pointerEvents="box-none" style={styles.fill}>
          <View
            pointerEvents="box-none"
            onLayout={({ nativeEvent }) => setVisibleHeight(nativeEvent.layout.height)}
            style={styles.above}
          >
            <View
              style={[
                styles.sheet,
                { paddingBottom: squeezed ? space.related : sheetBottomSpace(insets.bottom) },
              ]}
            >
              {image.categoryUsed && (
                <Txt kind="message" accessibilityLiveRegion="polite" quiet={message !== ''}>
                  {picture.categoryHint}
                </Txt>
              )}
              {message !== '' && (
                <Txt kind="message" accessibilityLiveRegion="polite">
                  {message}
                </Txt>
              )}
              {/* Hidden, not removed, while typing: a wrong guess counts it down. */}
              <View style={[styles.standing, typing && styles.away]}>
                <PointsRow key={image.id} value={pointsAvailable(game)} />
                <ZoomBars level={image.zoomLevel} />
              </View>
              {image.fourChoicesUsed ? (
                <Choices image={image} onPick={pickChoice} />
              ) : (
                <GuessBox
                  text={text}
                  options={options}
                  category={category}
                  tight={visibleHeight < sizes.tightHeight}
                  onChangeText={(typed) => {
                    setText(typed);
                    setMessage('');
                  }}
                  onGuess={guess}
                  onGo={pressGo}
                  onOpenHints={openHints}
                />
              )}
              {allowed.zoomOut ? (
                <BigButton
                  key="zoom"
                  title="Zoom out"
                  icon={<ZoomOutIcon />}
                  onPress={zoomOut}
                />
              ) : (
                <BigButton
                  key="answer"
                  title="Show me the answer"
                  quiet
                  onPress={unlessJustChanged(showAnswer)}
                />
              )}
            </View>
          </View>
        </KeyboardAvoidingView>
      ) : (
        <Reveal
          how={howItWent(image)}
          name={image.answer}
          points={`${formatPoints(imageScore(game, game.imageIndex))} points`}
          minHeight={screen.height - reveal.side}
          nextTitle={isLastImage ? 'See your score' : 'Next photo'}
          onNext={unlessJustChanged(next)}
        />
      )}

      {playing && hintsOpen && (
        <HintsSheet
          image={image}
          allowed={allowed}
          onHint={useHint}
          onShowAnswer={showAnswer}
          onClose={() => setHintsOpen(false)}
          announce={announce}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  above: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    maxHeight: '100%',
    gap: space.group,
    paddingTop: space.side,
    paddingHorizontal: space.side,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    backgroundColor: colours.sheet,
  },
  standing: { gap: space.group },
  away: { display: 'none' },
});
