import type { TextStyle } from 'react-native';

/** Every colour, size and duration of the "Full frame" design (DESIGN.md). Nothing loose elsewhere. */
export const colours = {
  background: '#0C0F0E',
  sheet: '#101413',
  raisedSheet: '#1A1F1D',
  control: '#2A302E',
  text: '#FFFFFF',
  quietText: '#C4CCC9',
  spent: '#3B4340',
  main: '#FFFFFF',
  onMain: '#0C0F0E',
  /** Photos still to come, over the photo. */
  upcoming: 'rgba(255, 255, 255, 0.4)',
  /** Dims the game behind the hints sheet. */
  dim: 'rgba(6, 8, 7, 0.6)',
} as const;

export const space = { side: 24, group: 16, related: 10, hair: 4 } as const;

export const radius = { sheet: 32, main: 30, list: 20, row: 18, pill: 28, thumbnail: 24 } as const;

export const sizes = {
  mainButton: 60,
  field: 56,
  row: 52,
  hint: 64,
  smallestTouch: 44,
  icon: 24,
  progress: 4,
  zoomBar: 8,
  thumbnail: 104,
  smallestThumbnail: 56,
  /** Share of the screen height the photo takes once the answer is shown. */
  revealShare: 500 / 844,
  /** Below this height (small phone, keyboard open) the suggestions scroll in a shorter list. */
  tightHeight: 440,
  tightList: 88,
} as const;

/**
 * Darkness of the shade behind the question, from the top of the screen to the
 * question's last line, then fading out. 0.6 keeps white text above 4.5:1 on pure white.
 */
export const shade = { top: 0.78, question: 0.6, fade: 80 } as const;

/** Disabled controls keep their text above 4.5:1. */
export const DISABLED_OPACITY = 0.55;

/** How far text follows the phone's text-size setting. Display type is large already. */
export const MAX_FONT_SCALE = 1.4;

export const motion = {
  zoom: 650,
  /** Fast start, soft landing, no bounce. */
  zoomCurve: [0.22, 0.8, 0.2, 1],
  points: 500,
  press: 120,
  pressedScale: 0.97,
} as const;

const FONT = 'Figtree';

type Type = TextStyle & { fontSize: number; lineHeight: number };

const type = (
  fontSize: number,
  lineHeight: number,
  fontWeight: '600' | '700' | '800',
  letterSpacing = 0,
): Type => ({ fontFamily: FONT, fontSize, lineHeight, fontWeight, letterSpacing });

export const text = {
  score: type(88, 88, '800', -3),
  name: type(60, 62, '800', -1.5),
  longName: type(44, 46, '800', -1.5),
  points: type(36, 36, '800', -0.5),
  question: type(30, 33, '800', -0.5),
  title: type(26, 32, '800'),
  earned: type(24, 29, '700'),
  result: type(21, 26, '700'),
  button: type(19, 23, '700'),
  row: type(18, 22, '700'),
  field: type(18, 22, '600'),
  message: type(17, 21, '700'),
  body: type(17, 21, '600'),
  label: type(16, 20, '600'),
  small: type(15, 18, '600'),
} as const;

export type TextKind = keyof typeof text;

/** Names longer than this use the smaller reveal size. */
export const LONG_NAME = 10;
