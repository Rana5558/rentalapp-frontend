import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { spacing } from '@/src/theme/tokens';

type Props = {
  children: React.ReactNode;
  contentContainerStyle?: StyleProp<ViewStyle>;
  /** Vertically center short forms when keyboard is closed */
  centered?: boolean;
};

/**
 * Scroll + keyboard avoidance so focused fields stay visible above the soft keyboard.
 */
export function KeyboardForm({
  children,
  contentContainerStyle,
  centered = false,
}: Props) {
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top : 0}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={[
          styles.content,
          centered && styles.centered,
          {
            paddingTop: Math.max(insets.top, spacing.md) + spacing.md,
            paddingBottom: Math.max(insets.bottom, spacing.md) + spacing.xl,
          },
          contentContainerStyle,
        ]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
        showsVerticalScrollIndicator={false}
        bounces>
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
    flexGrow: 1,
  },
  centered: {
    justifyContent: 'center',
  },
});
