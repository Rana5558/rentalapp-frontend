import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { ConversationRow } from '@/src/components/chat/ConversationRow';
import {
  AppText,
  EmptyState,
  Screen,
} from '@/src/components/ui';
import { useApp } from '@/src/context/AppProviders';
import { useTheme } from '@/src/context/ThemeProvider';
import { useAppSafeInsets } from '@/src/hooks/useAppSafeInsets';
import { marketplaceApi } from '@/src/services/marketplaceApi';
import { TAB_SCROLL_BOTTOM_GAP } from '@/src/theme/tabs';
import { radius, spacing } from '@/src/theme/tokens';
import type { Conversation } from '@/src/types/models';

type Props = {
  /** Base route group: booker | host */
  rolePath: 'booker' | 'host';
};

export function MessagesInbox({ rolePath }: Props) {
  const router = useRouter();
  const insets = useAppSafeInsets();
  const { palette } = useTheme();
  const { user } = useApp();
  const [items, setItems] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [notifUnread, setNotifUnread] = useState(0);

  const load = useCallback(async (soft = false) => {
    if (!user) {
      setItems([]);
      setLoading(false);
      return;
    }
    if (!soft) setLoading(true);
    setError(undefined);
    try {
      const [conversations, notifs] = await Promise.all([
        marketplaceApi.listConversations(),
        marketplaceApi.listNotifications(),
      ]);
      setItems(conversations);
      setNotifUnread(notifs.unreadCount);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load messages');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      void load(true);
      const timer = setInterval(() => {
        void load(true);
      }, 8000);
      return () => clearInterval(timer);
    }, [load]),
  );

  const openChat = (id: string) => {
    router.push(`/(${rolePath})/chat/${id}` as never);
  };

  if (!user) {
    return (
      <Screen>
        <EmptyState
          title="Sign in to message"
          subtitle="Chat with hosts and guests about your bookings."
          actionLabel="Log in"
          onAction={() => router.push('/(auth)/login')}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + spacing.md,
            paddingBottom: insets.bottom + TAB_SCROLL_BOTTOM_GAP,
          },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              void load(true);
            }}
            tintColor={palette.primary}
          />
        }
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <AppText variant="h1">Messages</AppText>
            <AppText color={palette.muted}>
              Booking chats with hosts and guests
            </AppText>
          </View>
          <Pressable
            onPress={() =>
              router.push(`/(${rolePath})/notifications` as never)
            }
            style={[
              styles.bell,
              {
                backgroundColor: palette.surface,
                borderColor: palette.border,
              },
            ]}>
            <Ionicons
              name="notifications-outline"
              size={22}
              color={palette.ink}
            />
            {notifUnread > 0 ? (
              <View style={[styles.dot, { backgroundColor: palette.primary }]} />
            ) : null}
          </Pressable>
        </View>

        {error ? (
          <AppText variant="caption" color={palette.danger}>
            {error}
          </AppText>
        ) : null}

        {loading ? (
          <ActivityIndicator color={palette.primary} style={{ marginTop: 40 }} />
        ) : items.length === 0 ? (
          <EmptyState
            title="No conversations yet"
            subtitle="Open a booking and tap Message to start chatting."
            actionLabel="View bookings"
            onAction={() =>
              router.push(`/(${rolePath})/(tabs)/bookings` as never)
            }
          />
        ) : (
          <View style={styles.list}>
            {items.map((c) => (
              <ConversationRow
                key={c.id}
                conversation={c}
                onPress={() => openChat(c.id)}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  bell: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  list: { gap: spacing.sm },
});
