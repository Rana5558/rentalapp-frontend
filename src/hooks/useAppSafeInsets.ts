import { Platform, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Safe-area insets with reliable floors so tab labels / CTAs clear
 * the iOS home indicator and Android gesture / 3-button bars.
 */
export function useAppSafeInsets() {
  const insets = useSafeAreaInsets();

  const top =
    Platform.OS === 'android'
      ? Math.max(insets.top, StatusBar.currentHeight ?? 0, 32)
      : Math.max(insets.top, 44);

  // iOS home indicator is typically ~34. A tiny floor clips tab labels.
  const bottom =
    Platform.OS === 'ios'
      ? Math.max(insets.bottom, 34)
      : Math.max(insets.bottom, 16);

  return {
    top,
    bottom,
    left: insets.left,
    right: insets.right,
    /** Raw library values (no fallbacks) — useful for debugging. */
    raw: insets,
  };
}
