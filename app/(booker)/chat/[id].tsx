import { useLocalSearchParams } from 'expo-router';

import { ChatThread } from '@/src/components/chat/ChatThread';
import { EmptyState, Screen } from '@/src/components/ui';

export default function BookerChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  if (!id || Array.isArray(id)) {
    return (
      <Screen>
        <EmptyState title="Chat not found" />
      </Screen>
    );
  }
  return <ChatThread conversationId={id} />;
}
