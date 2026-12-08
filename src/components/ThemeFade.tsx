import React, { useEffect, useRef } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { useTheme } from '@/src/context/ThemeProvider';

/**
 * Soft fade only when the user toggles theme — not on every mount/re-render.
 */
export function ThemeFade({ children }: { children: React.ReactNode }) {
  const { mode, palette } = useTheme();
  const opacity = useSharedValue(1);
  const isFirst = useRef(true);

  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }
    opacity.value = 0.85;
    opacity.value = withTiming(1, { duration: 180 });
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
