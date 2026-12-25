import { Pressable, StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';

import { colours, MAX_FONT_SCALE } from './theme';

type ButtonProps = {
  title: string;
  onPress: () => void;
  /** primary: filled accent. secondary: outlined. quiet: small underlined text. */
  kind?: 'primary' | 'secondary' | 'quiet';
  accessibilityLabel?: string;
  disabled?: boolean;
  /** Bigger text, for a screen's main action. */
  large?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({
  title,
  onPress,
  kind = 'primary',
  accessibilityLabel,
  disabled = false,
  large = false,
  style,
}: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        kind !== 'quiet' && styles[kind],
        disabled && styles.disabled,
        pressed && styles.pressed,
        style,
      ]}
    >
      <Text
        maxFontSizeMultiplier={MAX_FONT_SCALE}
        style={[styles.text, styles[`${kind}Text`], large && styles.largeText, disabled && styles.disabledText]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: colours.accent },
  secondary: { borderWidth: 1, borderColor: colours.outline, backgroundColor: colours.panel },
  disabled: { backgroundColor: colours.panel },
  pressed: { opacity: 0.7 },
  text: { fontSize: 16, fontWeight: '700', textAlign: 'center' },
  primaryText: { color: colours.onAccent },
  secondaryText: { color: colours.text, fontWeight: '600' },
  quietText: { color: colours.muted, fontSize: 14, textDecorationLine: 'underline' },
  largeText: { fontSize: 20 },
  disabledText: { color: colours.muted },
});
