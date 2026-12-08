import { Ionicons } from '@expo/vector-icons';
import { Image as ExpoImage } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/src/components/ui';
import { useTheme } from '@/src/context/ThemeProvider';
import { radius, spacing } from '@/src/theme/tokens';
import type { Conversation } from '@/src/types/models';

/** React 19 + expo-image class component typing workaround */
const Image = ExpoImage as unknown as React.ComponentType<{
  source: { uri: string } | number;
  style?: object;
  contentFit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
}>;

function formatWhen(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  if (sameDay) {
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export function ConversationRow({
  conversation,
  onPress,
}: {
  conversation: Conversation;
  onPress: () => void;
}) {
  const { palette, shadow } = useTheme();
  const unread = conversation.unreadCount > 0;
  const initial = (conversation.peerName || '?').slice(0, 1).toUpperCase();
  const avatarUrl = conversation.peerAvatarUrl?.trim();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        shadow.soft,
        {
          backgroundColor: palette.surface,
          borderColor: unread ? palette.primary : palette.border,
        },
        pressed && { opacity: 0.92, transform: [{ scale: 0.99 }] },
      ]}>
      {avatarUrl ? (
        <Image
          source={{ uri: avatarUrl }}
          style={styles.avatarImage}
          contentFit="cover"
        />
      ) : (
        <View style={[styles.avatar, { backgroundColor: palette.primarySoft }]}>
          <AppText variant="h3" color={palette.primary}>
            {initial}
          </AppText>
        </View>
      )}
      <View style={styles.body}>
        <View style={styles.top}>
          <AppText variant="bodyStrong" numberOfLines={1} style={{ flex: 1 }}>
            {conversation.peerName}
          </AppText>
          <AppText variant="caption" color={palette.muted}>
            {formatWhen(conversation.lastMessageAt)}
          </AppText>
        </View>
        {conversation.spaceName ? (
          <AppText variant="caption" color={palette.primary} numberOfLines={1}>
            {conversation.spaceName}
          </AppText>
        ) : null}
        <AppText
          variant="caption"
          color={unread ? palette.ink : palette.muted}
          numberOfLines={1}>
          {conversation.lastMessage || 'Say hello to start the chat'}
        </AppText>
      </View>
      {unread ? (
        <View style={[styles.badge, { backgroundColor: palette.primary }]}>
          <AppText variant="caption" color={palette.onPrimary}>
            {conversation.unreadCount > 9 ? '9+' : conversation.unreadCount}
          </AppText>
        </View>
      ) : (
        <Ionicons name="chevron-forward" size={16} color={palette.muted} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  body: { flex: 1, minWidth: 0, gap: 2 },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  badge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
});
