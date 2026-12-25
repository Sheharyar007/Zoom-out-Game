import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { config } from '../rules/config';
import type { Action, ImageState } from '../rules/game';
import { sheetBottomSpace } from '../stage/geometry';
import { colours, radius, sizes, space } from '../theme';
import { Tap } from './Tap';
import { Txt } from './Txt';

export type HintType = 'useCategoryHint' | 'useMoveView' | 'useFourChoices';

const CONFIRM = 'Sure? Tap again';

type HintsSheetProps = {
  image: ImageState;
  allowed: Readonly<Record<Action['type'], boolean>>;
  onHint: (type: HintType) => void;
  onShowAnswer: () => void;
  onClose: () => void;
  announce: (words: string) => void;
};

/** Mount it to open it. */
export function HintsSheet({
  image,
  allowed,
  onHint,
  onShowAnswer,
  onClose,
  announce,
}: HintsSheetProps) {
  const insets = useSafeAreaInsets();
  const instant = useReducedMotion();
  const [confirming, setConfirming] = useState(false);
  const { categoryHintCost, moveViewCost, fourChoicesCost } = config.points;

  const hint = (type: HintType, title: string, cost: number, used: boolean) => (
    <Tap
      disabled={!allowed[type]}
      onPress={() => onHint(type)}
      style={styles.hint}
    >
      <Txt kind="row" style={styles.hintTitle}>
        {title}
      </Txt>
      <Txt kind="small" quiet>
        {used ? 'Used' : allowed[type] ? `Costs ${cost}` : 'All in view'}
      </Txt>
    </Tap>
  );

  const showAnswer = () => {
    if (confirming) {
      onShowAnswer();
    } else {
      setConfirming(true);
      announce(CONFIRM);
    }
  };

  return (
    // onRequestClose is Android's back button.
    <Modal
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType={instant ? 'none' : 'fade'}
      onRequestClose={onClose}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close hints"
        onPress={onClose}
        style={styles.dim}
      />
      <View style={[styles.sheet, { paddingBottom: sheetBottomSpace(insets.bottom) }]}>
        <Txt kind="title" accessibilityRole="header" style={styles.title}>
          Need a hint?
        </Txt>
        {hint(
          'useCategoryHint',
          'Tell me something about it',
          categoryHintCost,
          image.categoryUsed,
        )}
        {hint('useMoveView', 'Look somewhere else', moveViewCost, image.moveViewUsed)}
        {hint('useFourChoices', 'Give me four choices', fourChoicesCost, image.fourChoicesUsed)}
        <Tap onPress={showAnswer} style={styles.answer}>
          <Txt kind="message" quiet={!confirming}>
            {confirming ? CONFIRM : 'Show me the answer'}
          </Txt>
        </Tap>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  dim: { flex: 1, marginBottom: -radius.sheet, backgroundColor: colours.dim },
  sheet: {
    gap: space.related,
    paddingTop: space.side,
    paddingHorizontal: space.side,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    backgroundColor: colours.raisedSheet,
  },
  title: { marginBottom: space.hair },
  hint: {
    minHeight: sizes.hint,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.related,
    paddingHorizontal: space.group,
    borderRadius: radius.list,
    backgroundColor: colours.control,
  },
  hintTitle: { flexShrink: 1 },
  answer: { minHeight: sizes.row, alignItems: 'center' },
});
