import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/src/components/ui';
import { useTheme } from '@/src/context/ThemeProvider';
import { radius, spacing } from '@/src/theme/tokens';

export function TypingIndicator({ name }: { name?: string }) {
  const { palette } = useTheme();
  const [dots, setDots] = useState('.');

  useEffect(() => {
    const timer = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? '.' : `${prev}.`));
    }, 420);
    return () => clearInterval(timer);
  }, []);

  const label = name?.trim() ? `${name.trim().split(' ')[0]} is typing` : 'typing';

  return (
    <View style={styles.wrap}>
      <View
        style={[
          styles.bubble,
          {
            backgroundColor: palette.surface,
            borderColor: palette.border,
          },
        ]}>
        <AppText variant="caption" color={palette.muted}>
          {label}
          {dots}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignSelf: 'flex-start',
    maxWidth: '70%',
    marginTop: spacing.xs,
    marginBottom: spacing.xs,
  },
  bubble: {
    borderWidth: 1,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
});
