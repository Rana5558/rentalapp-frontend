import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { AppText, EmptyState, Screen } from '@/src/components/ui';
import { useTheme } from '@/src/context/ThemeProvider';
import { useAppSafeInsets } from '@/src/hooks/useAppSafeInsets';
import { marketplaceApi } from '@/src/services/marketplaceApi';
import { radius, spacing } from '@/src/theme/tokens';
import type { AppNotification } from '@/src/types/models';

type Props = {
  rolePath: 'booker' | 'host';
};

function iconFor(type: AppNotification['type']): keyof typeof Ionicons.glyphMap {
  if (type === 'message') return 'chatbubble-ellipses';
  if (type === 'booking') return 'calendar';
  return 'notifications';
}

function relativeTime(iso: string): string {
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return '';
  const diff = Math.max(0, Date.now() - t);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
  });
}

export function NotificationsInbox({ rolePath }: Props) {
  const router = useRouter();
  const insets = useAppSafeInsets();
  const { palette, shadow } = useTheme();
  const [items, setItems] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const unreadCount = useMemo(
    () => items.filter((n) => !n.read).length,
    [items],
  );

  const load = useCallback(async () => {
    try {
      const res = await marketplaceApi.listNotifications();
      setItems(res.notifications);
    } catch {
      // keep previous
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const openItem = async (item: AppNotification) => {
    if (!item.read) {
      try {
        await marketplaceApi.markNotificationRead(item.id);
        setItems((prev) =>
          prev.map((n) => (n.id === item.id ? { ...n, read: true } : n)),
        );
      } catch {
        // ignore
      }
    }
    const data = item.data ?? {};
    if (data.type === 'message' && typeof data.conversationId === 'string') {
      router.push(`/(${rolePath})/chat/${data.conversationId}` as never);
      return;
    }
    if (data.type === 'booking' && typeof data.bookingId === 'string') {
      router.push({
        pathname: `/(${rolePath})/booking-detail` as never,
        params: { id: data.bookingId },
      });
    }
  };

  const markAll = async () => {
    try {
      await marketplaceApi.markAllNotificationsRead();
      setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch {
      // ignore
    }
  };

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingBottom: insets.bottom + spacing.xl,
          },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              void load();
            }}
            tintColor={palette.primary}
          />
        }
        showsVerticalScrollIndicator={false}>
        <View style={styles.toolbar}>
          <AppText variant="caption" color={palette.muted}>
            {unreadCount > 0
              ? `${unreadCount} unread`
              : items.length > 0
                ? 'All caught up'
                : 'Stay in the loop'}
          </AppText>
          {unreadCount > 0 ? (
            <Pressable
              onPress={() => void markAll()}
              hitSlop={8}
              style={({ pressed }) => [
                styles.markAll,
                {
                  backgroundColor: palette.primarySoft,
                  borderColor: 'transparent',
                },
                pressed && { opacity: 0.85 },
              ]}>
              <AppText variant="label" color={palette.primary}>
                Mark all read
              </AppText>
            </Pressable>
          ) : null}
        </View>

        {loading ? (
          <ActivityIndicator
            color={palette.primary}
            style={{ marginTop: spacing.xl }}
          />
        ) : items.length === 0 ? (
          <View style={styles.emptyWrap}>
            <View
              style={[
                styles.emptyIcon,
                { backgroundColor: palette.primarySoft },
              ]}>
              <Ionicons
                name="notifications-outline"
                size={28}
                color={palette.primary}
              />
            </View>
            <EmptyState
              title="No notifications yet"
              subtitle="Booking updates and new messages will appear here."
            />
          </View>
        ) : (
          <View style={styles.list}>
            {items.map((item) => {
              const unread = !item.read;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => {
                    void openItem(item);
                  }}
                  style={({ pressed }) => [
                    styles.card,
                    shadow.soft,
                    {
                      backgroundColor: palette.surface,
                      borderColor: unread ? palette.primary : palette.border,
                    },
                    pressed && { opacity: 0.92, transform: [{ scale: 0.99 }] },
                  ]}>
                  <View
                    style={[
                      styles.icon,
                      {
                        backgroundColor: unread
                          ? palette.primarySoft
                          : palette.mist,
                      },
                    ]}>
                    <Ionicons
                      name={iconFor(item.type)}
                      size={18}
                      color={unread ? palette.primary : palette.accent}
                    />
                  </View>

                  <View style={styles.copy}>
                    <View style={styles.titleRow}>
                      <AppText
                        variant="bodyStrong"
                        numberOfLines={1}
                        style={{ flex: 1 }}>
                        {item.title}
                      </AppText>
                      <AppText variant="caption" color={palette.muted}>
                        {relativeTime(item.createdAt)}
                      </AppText>
                    </View>
                    <AppText
                      variant="caption"
                      color={unread ? palette.ink : palette.muted}
                      numberOfLines={2}
                      style={unread ? undefined : { opacity: 0.9 }}>
                      {item.body}
                    </AppText>
                  </View>

                  {unread ? (
                    <View
                      style={[styles.dot, { backgroundColor: palette.primary }]}
                    />
                  ) : (
                    <Ionicons
                      name="chevron-forward"
                      size={16}
                      color={palette.muted}
                    />
                  )}
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    gap: spacing.md,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 32,
  },
  markAll: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  list: {
    gap: spacing.sm,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  emptyWrap: {
    paddingTop: spacing.xl,
    alignItems: 'center',
    gap: spacing.md,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
