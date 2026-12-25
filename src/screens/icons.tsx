import Svg, { Path } from 'react-native-svg';

import { colours, sizes } from '../theme';

function Icon({ path, colour }: { path: string; colour: string }) {
  return (
    <Svg width={sizes.icon} height={sizes.icon} viewBox="0 0 24 24" fill="none">
      <Path
        d={path}
        stroke={colour}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export const HintIcon = () => (
  <Icon
    colour={colours.text}
    path="M9 18h6M10 21h4M8 14a6 6 0 1 1 8 0c-.7.7-1 1.300-1 2H9c0-.7-.3-1.300-1-2z"
  />
);

export const ZoomOutIcon = () => (
  <Icon colour={colours.onMain} path="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" />
);
