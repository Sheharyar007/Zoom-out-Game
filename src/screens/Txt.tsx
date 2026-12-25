import { StyleSheet, Text, TextProps } from 'react-native';

import { colours, MAX_FONT_SCALE, text, TextKind } from '../theme';

const DISPLAY: readonly TextKind[] = ['score', 'name', 'longName', 'points'];

type TxtProps = TextProps & { kind: TextKind; quiet?: boolean };

/** The only way text gets on screen, so font, sizes and scaling live in one place. */
export function Txt({ kind, quiet = false, style, ...props }: TxtProps) {
  return (
    <Text
      maxFontSizeMultiplier={DISPLAY.includes(kind) ? 1 : MAX_FONT_SCALE}
      {...props}
      style={[styles.base, text[kind], quiet && styles.quiet, style]}
    />
  );
}

const styles = StyleSheet.create({
  base: { color: colours.text, fontVariant: ['tabular-nums'], includeFontPadding: false },
  quiet: { color: colours.quietText },
});
