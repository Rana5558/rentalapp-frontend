import { Platform, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Safe-area insets with Android fallbacks so content clears the status bar
 * and both gesture / 3-button navigation bars.
 */
export function useAppSafeInsets() {
  const insets = useSafeAreaInsets();

  const top =
    Platform.OS === 'android'
      ? Math.max(insets.top, StatusBar.currentHeight ?? 0, 24)
      : Math.max(insets.top, 20);

  const bottom =
    Platform.OS === 'android'
      ? Math.max(insets.bottom, 12)
      : Math.max(insets.bottom, 8);

  return {
    top,
    bottom,
    left: insets.left,
    right: insets.right,
    /** Raw library values (no fallbacks) — useful for debugging. */
    raw: insets,
  };
}
