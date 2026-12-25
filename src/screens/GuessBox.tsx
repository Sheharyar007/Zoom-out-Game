import { ScrollView, StyleSheet, TextInput, View } from 'react-native';

import type { Category } from '../content/types';
import type { GuessOptions } from '../rules/options';
import { colours, MAX_FONT_SCALE, radius, sizes, space, text as type } from '../theme';
import { HintIcon } from './icons';
import { Tap } from './Tap';
import { Txt } from './Txt';
import { didYouMean, quoted } from './wording';

/** More than this and the photo is hard to see. Typing on narrows them down. */
const SHOWN_SUGGESTIONS = 3;
const LONGEST_GUESS = 40;

type GuessBoxProps = {
  text: string;
  options: GuessOptions;
  category: Category;
  /** Little height left: the list gets shorter and scrolls. */
  tight: boolean;
  onChangeText: (text: string) => void;
  onGuess: (text: string) => void;
  onGo: () => void;
  onOpenHints: () => void;
};

function rowsFor(options: GuessOptions, category: Category) {
  switch (options.kind) {
    case 'none':
      return [];
    case 'suggestions':
      return options.names
        .slice(0, SHOWN_SUGGESTIONS)
        .map((name) => ({ name, title: name, label: `Guess ${name}` }));
    case 'didYouMean':
      return options.names.map((name) => ({ name, title: didYouMean(name, category) }));
    case 'ownWords':
      return options.names.map((name) => ({ name, title: `Guess ${quoted(name)}` }));
  }
}

export function GuessBox({
  text,
  options,
  category,
  tight,
  onChangeText,
  onGuess,
  onGo,
  onOpenHints,
}: GuessBoxProps) {
  const rows = rowsFor(options, category);
  return (
    <>
      {rows.length > 0 && (
        <ScrollView
          keyboardShouldPersistTaps="always"
          style={[styles.list, tight && styles.tightList]}
          contentContainerStyle={styles.rows}
        >
          {rows.map(({ name, title, label }: { name: string; title: string; label?: string }) => (
            <Tap
              key={name}
              accessibilityLabel={label}
              onPress={() => onGuess(name)}
              style={styles.row}
            >
              <Txt kind="row" numberOfLines={1}>
                {title}
              </Txt>
            </Tap>
          ))}
        </ScrollView>
      )}
      <View style={styles.inputRow}>
        <TextInput
          accessibilityLabel="Your guess"
          placeholder="Your guess"
          placeholderTextColor={colours.quietText}
          value={text}
          onChangeText={onChangeText}
          onSubmitEditing={onGo}
          submitBehavior="submit"
          returnKeyType="go"
          autoCorrect={false}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          keyboardAppearance="dark"
          selectionColor={colours.text}
          maxLength={LONGEST_GUESS}
          maxFontSizeMultiplier={MAX_FONT_SCALE}
          style={styles.input}
        />
        <Tap accessibilityLabel="Hints" onPress={onOpenHints} style={styles.hints}>
          <HintIcon />
        </Tap>
      </View>
    </>
  );
}

// A set line height makes iOS place typed text off centre.
const { lineHeight: _, ...fieldType } = type.field;

const styles = StyleSheet.create({
  list: { flexGrow: 0, flexShrink: 1, minHeight: sizes.row },
  tightList: { maxHeight: sizes.tightList },
  rows: { gap: space.related },
  row: {
    minHeight: sizes.row,
    paddingHorizontal: space.group,
    borderRadius: radius.row,
    backgroundColor: colours.control,
  },
  inputRow: { flexDirection: 'row', gap: space.related },
  input: {
    ...fieldType,
    flex: 1,
    minWidth: 0,
    minHeight: sizes.field,
    paddingHorizontal: space.group,
    borderRadius: radius.pill,
    backgroundColor: colours.control,
    color: colours.text,
  },
  hints: {
    width: sizes.field,
    height: sizes.field,
    alignItems: 'center',
    borderRadius: radius.pill,
    backgroundColor: colours.control,
  },
});
