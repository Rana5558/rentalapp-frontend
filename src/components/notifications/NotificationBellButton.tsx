import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/src/components/ui';
import { useTheme } from '@/src/context/ThemeProvider';
import { marketplaceApi } from '@/src/services/marketplaceApi';
import { radius } from '@/src/theme/tokens';

type Props = {
  rolePath: 'booker' | 'host';
  /** When false, tapping prompts login instead of opening inbox. */
  enabled?: boolean;
};

export function NotificationBellButton({ rolePath, enabled = true }: Props) {
  const router = useRouter();
  const { palette, shadow } = useTheme();
  const [unread, setUnread] = useState(0);

  const refresh = useCallback(async () => {
    if (!enabled) {
      setUnread(0);
      return;
    }
    try {
      const res = await marketplaceApi.listNotifications();
      setUnread(res.unreadCount);
    } catch {
      // Keep last known count on network blips.
    }
  }, [enabled]);

  useFocusEffect(
    useCallback(() => {
      void refresh();
      const timer = setInterval(() => {
        void refresh();
      }, 12000);
      return () => clearInterval(timer);
    }, [refresh]),
  );

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        unread > 0
          ? `Notifications, ${unread} unread`
          : 'Notifications'
      }
      onPress={() => {
        if (!enabled) {
          router.push('/(auth)/login');
          return;
        }
        router.push(`/(${rolePath})/notifications` as never);
      }}
      hitSlop={8}
      style={({ pressed }) => [
        styles.bell,
        shadow.soft,
        {
          backgroundColor: palette.surface,
          borderColor: unread > 0 ? palette.primary : palette.border,
        },
        pressed && { opacity: 0.88, transform: [{ scale: 0.96 }] },
      ]}>
      <Ionicons
        name={unread > 0 ? 'notifications' : 'notifications-outline'}
        size={20}
        color={unread > 0 ? palette.primary : palette.ink}
      />
      {unread > 0 ? (
        <View style={[styles.badge, { backgroundColor: palette.primary }]}>
          <AppText variant="caption" color={palette.onPrimary} style={styles.badgeText}>
            {unread > 9 ? '9+' : String(unread)}
          </AppText>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bell: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 18,
    height: 18,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  badgeText: {
    fontSize: 10,
    lineHeight: 12,
    fontWeight: '700',
  },
});
