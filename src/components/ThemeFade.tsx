import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { useTheme } from '@/src/context/ThemeProvider';

/**
 * Softly fades the whole app when light/dark theme toggles.
 */
export function ThemeFade({ children }: { children: React.ReactNode }) {
  const { mode, palette } = useTheme();
  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.value = withSequence(
      withTiming(0.4, { duration: 90 }),
      withTiming(1, { duration: 260 }),
    );
  }, [mode, opacity]);

  const style = useAnimatedStyle(() => ({
    flex: 1,
    opacity: opacity.value,
    backgroundColor: palette.canvas,
  }));

  return <Animated.View style={[styles.fill, style]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
