import React from 'react';
import { StyleSheet, type ViewStyle } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { Screen } from '@/src/components/ui';

/**
 * Screen wrapper with a short fade-in so route changes feel smooth.
 */
export function AnimatedScreen({
  children,
  style,
  gradient,
  duration = 320,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
  gradient?: boolean;
  duration?: number;
}) {
  return (
    <Screen style={style} gradient={gradient}>
      <Animated.View
        entering={FadeIn.duration(duration)}
        exiting={FadeOut.duration(180)}
        style={styles.fill}>
        {children}
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
