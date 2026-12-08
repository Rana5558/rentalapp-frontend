import React from 'react';
import { type ViewStyle } from 'react-native';

import { Screen } from '@/src/components/ui';

/**
 * Screen wrapper. Kept lightweight (no enter/exit animation) so tab
 * switches and back navigation stay snappy.
 */
export function AnimatedScreen({
  children,
  style,
  gradient,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
  gradient?: boolean;
  duration?: number;
}) {
  return (
    <Screen style={style} gradient={gradient}>
      {children}
    </Screen>
  );
}
