import { fonts } from '@/src/theme/tokens';
import type { AppPalette } from '@/src/theme/tokens';

/** Content area above icons+label (not including home-indicator inset). */
const TAB_BAR_CONTENT_HEIGHT = 52;

/**
 * Extra scroll padding under tab screens so list content clears the tab bar.
 */
export const TAB_SCROLL_BOTTOM_GAP = TAB_BAR_CONTENT_HEIGHT + 48;

/**
 * Shared tab bar options.
 * Height = content + bottom inset; paddingBottom = inset so labels sit
 * fully above the home indicator (no clipped Dashboard / Spaces text).
 */
export function makeTabScreenOptions(palette: AppPalette, bottomInset: number) {
  const safeBottom = Math.max(bottomInset, 0);

  return {
    headerShadowVisible: false,
    headerStyle: { backgroundColor: palette.canvas },
    headerTitleStyle: {
      fontFamily: fonts.sansSemi,
      color: palette.ink,
    },
    tabBarActiveTintColor: palette.primary,
    tabBarInactiveTintColor: palette.isDark ? '#C5CED8' : '#3D4F63',
    tabBarShowLabel: true,
    tabBarLabelStyle: {
      fontFamily: fonts.sansSemi,
      fontSize: 11,
      lineHeight: 13,
      marginTop: 0,
      marginBottom: 0,
      paddingBottom: 0,
    },
    tabBarIconStyle: {
      marginTop: 0,
    },
    tabBarItemStyle: {
      paddingTop: 6,
      paddingBottom: 4,
      justifyContent: 'center' as const,
    },
    // Let React Navigation know we consume the bottom inset ourselves via height/padding.
    safeAreaInsets: { bottom: 0, top: 0, left: 0, right: 0 },
    animation: 'none' as const,
    lazy: true,
    freezeOnBlur: true,
    sceneStyle: { backgroundColor: palette.canvas },
    tabBarStyle: {
      backgroundColor: palette.surface,
      borderTopColor: palette.border,
      borderTopWidth: 1,
      // Explicit size: content band + safe bottom. Labels live in the content band.
      height: TAB_BAR_CONTENT_HEIGHT + safeBottom,
      paddingTop: 0,
      paddingBottom: safeBottom,
    },
    tabBarHideOnKeyboard: true,
  };
}
