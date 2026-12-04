import { Ionicons } from '@expo/vector-icons';
import React, { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/src/components/ui';
import { useTheme } from '@/src/context/ThemeProvider';
import { useAppSafeInsets } from '@/src/hooks/useAppSafeInsets';
import { radius, spacing } from '@/src/theme/tokens';

export type AccountSwitchToastProps = {
  visible: boolean;
  title: string;
  message: string;
  onDismiss: () => void;
  autoDismissMs?: number;
  badge?: string;
};

/**
 * Static top notice — no zoom, no slide, no pulse.
 * Theme-aware Soft White / navy card with a thin coral accent.
 */
export function AccountSwitchToast({
  visible,
  title,
  message,
  onDismiss,
  autoDismissMs = 2200,
  badge,
}: AccountSwitchToastProps) {
  const { palette, shadow } = useTheme();
  const insets = useAppSafeInsets();

  useEffect(() => {
    if (!visible || !autoDismissMs) return;
    const timer = setTimeout(onDismiss, autoDismissMs);
    return () => clearTimeout(timer);
  }, [visible, autoDismissMs, onDismiss]);

  if (!visible) return null;

  return (
    <View style={styles.portal} pointerEvents="box-none">
      <View
        style={[
          styles.toast,
          shadow.soft,
          {
            marginTop: insets.top + spacing.sm,
            backgroundColor: palette.surface,
            borderColor: palette.border,
          },
        ]}>
        <View style={[styles.accent, { backgroundColor: palette.primary }]} />

        <View style={[styles.iconWrap, { backgroundColor: palette.primarySoft }]}>
          <Ionicons name="checkmark" size={18} color={palette.primary} />
        </View>

        <View style={styles.copy}>
          <View style={styles.titleRow}>
            <AppText variant="bodyStrong" color={palette.ink} numberOfLines={1}>
              {title}
            </AppText>
            {badge ? (
              <AppText variant="caption" color={palette.muted} numberOfLines={1}>
                · {badge}
              </AppText>
            ) : null}
          </View>
          <AppText variant="caption" color={palette.muted} numberOfLines={2}>
            {message}
          </AppText>
        </View>

        <Pressable
          onPress={onDismiss}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Dismiss"
          style={styles.dismiss}>
          <Ionicons name="close" size={18} color={palette.muted} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  portal: {
    ...StyleSheet.absoluteFill,
    zIndex: 9999,
    elevation: 9999,
    alignItems: 'center',
    paddingHorizontal: spacing.md,
  },
  toast: {
    width: '100%',
    maxWidth: 420,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 12,
    overflow: 'hidden',
  },
  accent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  dismiss: {
    padding: 4,
  },
});
