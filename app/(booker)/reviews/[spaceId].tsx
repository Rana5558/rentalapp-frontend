import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { ReviewsSection } from '@/src/components/ReviewsSection';
import { AppText, EmptyState, Screen } from '@/src/components/ui';
import { useApp } from '@/src/context/AppProviders';
import { useTheme } from '@/src/context/ThemeProvider';
import { useAppSafeInsets } from '@/src/hooks/useAppSafeInsets';
import { radius, spacing } from '@/src/theme/tokens';

function paramValue(value: string | string[] | undefined) {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value[0];
  return undefined;
}

export default function BookerSpaceReviewsScreen() {
  const params = useLocalSearchParams<{ spaceId: string }>();
  const router = useRouter();
  const insets = useAppSafeInsets();
  const { palette, shadow } = useTheme();
  const { getSpace } = useApp();
  const spaceId = paramValue(params.spaceId);
  const space = spaceId ? getSpace(spaceId) : undefined;

  if (!spaceId || !space) {
    return (
      <Screen>
        <EmptyState
          title="Space not found"
          actionLabel="Go back"
          onAction={() => router.back()}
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
          title="All guest reviews"
          subtitle="Read what bookers said about this workspace."
          emptyMessage="No guest reviews yet. Book this space and be the first to leave feedback."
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
