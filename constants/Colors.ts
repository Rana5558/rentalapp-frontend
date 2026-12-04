import { brand } from '@/src/theme/tokens';

/** Legacy Expo template helper — maps to Offility brand tokens. */
const tintColorLight = brand.coral;
const tintColorDark = brand.coral;

export default {
  light: {
    text: brand.navy,
    background: brand.softWhite,
    tint: tintColorLight,
    tabIconDefault: '#A8B3C0',
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: brand.softWhite,
    background: '#0C1524',
    tint: tintColorDark,
    tabIconDefault: '#A8B3C0',
    tabIconSelected: tintColorDark,
  },
};
