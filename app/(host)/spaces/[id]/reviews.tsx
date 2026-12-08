import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { ReviewsSection } from '@/src/components/ReviewsSection';
import { AppText, EmptyState, Screen } from '@/src/components/ui';
import { useApp } from '@/src/context/AppProviders';
import { useTheme } from '@/src/context/ThemeProvider';
import { useAppSafeInsets } from '@/src/hooks/useAppSafeInsets';
import { radius, spacing } from '@/src/theme/tokens';

export default function HostSpaceReviewsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useAppSafeInsets();
  const { palette, shadow } = useTheme();
  const { getSpace } = useApp();
  const space = id ? getSpace(id) : undefined;

  if (!id || !space) {
    return (
      <Screen>
        <EmptyState
          title="Space not found"
          actionLabel="Back to spaces"
          onAction={() => router.replace('/(host)/(tabs)/spaces')}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + spacing.xl },
        ]}>
        <View
          style={[
            styles.hero,
            shadow.soft,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}>
          <AppText variant="caption" color={palette.muted}>
            Workspace
          </AppText>
          <AppText variant="h2" numberOfLines={2}>
            {space.name}
          </AppText>
          <AppText color={palette.muted}>
            {space.city}
            {space.address ? ` · ${space.address}` : ''}
          </AppText>
        </View>

        <ReviewsSection
          spaceId={space.id}
          title="Guest feedback"
          subtitle="Ratings and comments from bookers after completed stays."
          emptyMessage="When guests finish a booking and leave a rating, their reviews will show up here."
        />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  hero: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: 4,
  },
});
