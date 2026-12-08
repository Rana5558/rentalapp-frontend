import { Ionicons } from '@expo/vector-icons';
import { Image as ExpoImage } from 'expo-image';
import { useFocusEffect } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

const Image = ExpoImage as unknown as React.ComponentType<{
  source: { uri: string } | number;
  style?: object;
  contentFit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
}>;

import { ChatBubble } from '@/src/components/chat/ChatBubble';
import { TypingIndicator } from '@/src/components/chat/TypingIndicator';
import { AppText, EmptyState, Screen } from '@/src/components/ui';
import { useApp } from '@/src/context/AppProviders';
import { useTheme } from '@/src/context/ThemeProvider';
import { useAppSafeInsets } from '@/src/hooks/useAppSafeInsets';
import { marketplaceApi } from '@/src/services/marketplaceApi';
import { radius, spacing } from '@/src/theme/tokens';
import type { ChatMessage, Conversation } from '@/src/types/models';

type Props = {
  conversationId: string;
};

function sameMessages(a: ChatMessage[], b: ChatMessage[]) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i]?.id !== b[i]?.id) return false;
  }
  return true;
}

export function ChatThread({ conversationId }: Props) {
  const insets = useAppSafeInsets();
  const headerHeight = useHeaderHeight();
  const { palette } = useTheme();
  const { user } = useApp();
  const listRef = useRef<FlatList<ChatMessage>>(null);
  const typingHeartbeatRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastTypingSentRef = useRef(0);
  const markedReadRef = useRef(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [meta, setMeta] = useState<Conversation | null>(null);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [peerTyping, setPeerTyping] = useState(false);

  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvent, () => setKeyboardOpen(true));
    const hideSub = Keyboard.addListener(hideEvent, () => setKeyboardOpen(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const stopTypingHeartbeat = useCallback(() => {
    if (typingHeartbeatRef.current) {
      clearInterval(typingHeartbeatRef.current);
      typingHeartbeatRef.current = null;
    }
  }, []);

  const clearMyTyping = useCallback(async () => {
    stopTypingHeartbeat();
    if (!conversationId) return;
    try {
      await marketplaceApi.setTyping(conversationId, false);
    } catch {
      // ignore
    }
  }, [conversationId, stopTypingHeartbeat]);

  const pulseTyping = useCallback(async () => {
    if (!conversationId) return;
    try {
      await marketplaceApi.setTyping(conversationId, true);
      lastTypingSentRef.current = Date.now();
    } catch {
      // ignore
    }
  }, [conversationId]);

  const startTypingHeartbeat = useCallback(() => {
    void pulseTyping();
    if (typingHeartbeatRef.current) return;
    typingHeartbeatRef.current = setInterval(() => {
      void pulseTyping();
    }, 1800);
  }, [pulseTyping]);

  const refreshMessages = useCallback(async (opts?: { full?: boolean }) => {
    if (!conversationId) return;
    try {
      if (opts?.full) {
        const [msgsRes, conversations] = await Promise.all([
          marketplaceApi.listMessages(conversationId),
          marketplaceApi.listConversations(),
        ]);
        setMessages(msgsRes.messages);
        setPeerTyping(msgsRes.peerTyping);
        setMeta(conversations.find((c) => c.id === conversationId) ?? null);
      } else {
        const msgsRes = await marketplaceApi.listMessages(conversationId);
        setPeerTyping(msgsRes.peerTyping);
        setMessages((prev) =>
          sameMessages(prev, msgsRes.messages) ? prev : msgsRes.messages,
        );
      }

      if (!markedReadRef.current) {
        markedReadRef.current = true;
        void marketplaceApi.markConversationRead(conversationId).catch(() => undefined);
      }
      setError(undefined);
    } catch (e) {
      if (opts?.full) {
        setError(e instanceof Error ? e.message : 'Could not load chat');
      }
    } finally {
      setLoading(false);
    }
  }, [conversationId]);

  useFocusEffect(
    useCallback(() => {
      markedReadRef.current = false;
      void refreshMessages({ full: true });
      const timer = setInterval(() => {
        void refreshMessages();
      }, 1800);
      return () => {
        clearInterval(timer);
        void clearMyTyping();
      };
    }, [refreshMessages, clearMyTyping]),
  );

  const onDraftChange = (text: string) => {
    setDraft(text);
    if (!text.trim()) {
      void clearMyTyping();
      return;
    }
    const now = Date.now();
    if (now - lastTypingSentRef.current > 1200) {
      void pulseTyping();
    }
    startTypingHeartbeat();
  };

  const send = async () => {
    const body = draft.trim();
    if (!body || sending || !user) return;
    setSending(true);
    setError(undefined);
    await clearMyTyping();

    const optimisticId = `local-${Date.now()}`;
    const optimistic: ChatMessage = {
      id: optimisticId,
      conversationId,
      senderId: user.id,
      body,
      createdAt: new Date().toISOString(),
    };
    setDraft('');
    setMessages((prev) => [...prev, optimistic]);
    requestAnimationFrame(() => {
      listRef.current?.scrollToEnd({ animated: true });
    });

    try {
      const message = await marketplaceApi.sendMessage(conversationId, body);
      setMessages((prev) => {
        const withoutOptimistic = prev.filter((m) => m.id !== optimisticId);
        return withoutOptimistic.some((m) => m.id === message.id)
          ? withoutOptimistic
          : [...withoutOptimistic, message];
      });
    } catch (e) {
      setMessages((prev) => prev.filter((m) => m.id !== optimisticId));
      setDraft(body);
      setError(e instanceof Error ? e.message : 'Could not send');
    } finally {
      setSending(false);
    }
  };

  const title = useMemo(
    () => meta?.peerName ?? 'Chat',
    [meta?.peerName],
  );

  if (!user) {
    return (
      <Screen>
        <EmptyState title="Sign in to chat" />
      </Screen>
    );
  }

  return (
    <Screen>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior="padding"
        keyboardVerticalOffset={headerHeight}>
        <View
          style={[
            styles.header,
            {
              borderBottomColor: palette.border,
              backgroundColor: palette.canvas,
            },
          ]}>
          <View
            style={[
              styles.headerAvatar,
              { backgroundColor: palette.primarySoft },
            ]}>
            {meta?.peerAvatarUrl ? (
              <Image
                source={{ uri: meta.peerAvatarUrl }}
                style={styles.headerAvatarImage}
                contentFit="cover"
              />
            ) : (
              <AppText variant="label" color={palette.primary}>
                {(title || '?').slice(0, 1).toUpperCase()}
              </AppText>
            )}
          </View>
          <View style={styles.headerCopy}>
            <AppText variant="h3" numberOfLines={1}>
              {title}
            </AppText>
            {peerTyping ? (
              <AppText variant="caption" color={palette.primary}>
                typing…
              </AppText>
            ) : meta?.spaceName ? (
              <AppText
                variant="caption"
                color={palette.muted}
                numberOfLines={1}>
                {meta.spaceName}
              </AppText>
            ) : null}
          </View>
        </View>

        {loading ? (
          <ActivityIndicator
            color={palette.primary}
            style={{ marginTop: spacing.xl }}
          />
        ) : (
          <FlatList
            ref={listRef}
            data={messages}
            keyExtractor={(item) => item.id}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            contentContainerStyle={[
              styles.list,
              messages.length === 0 && styles.emptyList,
            ]}
            onContentSizeChange={() =>
              listRef.current?.scrollToEnd({ animated: false })
            }
            ListEmptyComponent={
              <AppText color={palette.muted} style={{ textAlign: 'center' }}>
                No messages yet. Say hello about the booking.
              </AppText>
            }
            ListFooterComponent={
              peerTyping ? (
                <TypingIndicator name={meta?.peerName} />
              ) : undefined
            }
            renderItem={({ item }) => (
              <ChatBubble
                body={item.body}
                mine={item.senderId === user.id}
                time={item.createdAt}
              />
            )}
          />
        )}

        {error ? (
          <AppText
            variant="caption"
            color={palette.danger}
            style={{ paddingHorizontal: spacing.lg }}>
            {error}
          </AppText>
        ) : null}

        <View
          style={[
            styles.composer,
            {
              borderTopColor: palette.border,
              backgroundColor: palette.surface,
              paddingBottom: keyboardOpen
                ? spacing.sm
                : Math.max(insets.bottom, spacing.sm),
            },
          ]}>
          <TextInput
            value={draft}
            onChangeText={onDraftChange}
            placeholder="Write a message…"
            placeholderTextColor={palette.muted}
            style={[
              styles.input,
              {
                color: palette.ink,
                backgroundColor: palette.canvas,
                borderColor: palette.border,
              },
            ]}
            multiline
            maxLength={4000}
          />
          <Pressable
            onPress={() => {
              void send();
            }}
            disabled={sending || !draft.trim()}
            style={[
              styles.send,
              {
                backgroundColor: palette.primary,
                opacity: sending || !draft.trim() ? 0.45 : 1,
              },
            ]}>
            {sending ? (
              <ActivityIndicator color={palette.onPrimary} />
            ) : (
              <Ionicons name="send" size={18} color={palette.onPrimary} />
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  headerAvatarImage: {
    width: 40,
    height: 40,
  },
  headerCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  list: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    flexGrow: 1,
  },
  emptyList: {
    justifyContent: 'center',
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    borderTopWidth: 1,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    borderWidth: 1,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: Platform.OS === 'ios' ? spacing.sm : spacing.xs,
    fontSize: 15,
  },
  send: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
