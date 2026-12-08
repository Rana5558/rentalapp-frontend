import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import {
  EmptyState,
  Screen,
  SpaceCard,
} from '@/src/components/ui';
import { categoryLabel } from '@/src/constants/amenities';
import { useApp } from '@/src/context/AppProviders';
import { useAppSafeInsets } from '@/src/hooks/useAppSafeInsets';
import { TAB_SCROLL_BOTTOM_GAP } from '@/src/theme/tabs';
import { spacing } from '@/src/theme/tokens';
import { formatPriceLabel } from '@/src/utils/pricing';

export default function SavedScreen() {
  const router = useRouter();
  const insets = useAppSafeInsets();
  const { favorites, getPublishedSpaces, getSpace, toggleFavorite, user } =
    useApp();

  const saved = useMemo(() => {
    const published = getPublishedSpaces();
    const byId = new Map(published.map((s) => [s.id, s]));
    return favorites
      .map((id) => byId.get(id) ?? getSpace(id))
      .filter((s): s is NonNullable<typeof s> => Boolean(s));
  }, [favorites, getPublishedSpaces, getSpace]);

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + TAB_SCROLL_BOTTOM_GAP },
          saved.length === 0 && styles.centered,
        ]}>
        {saved.length === 0 ? (
          <EmptyState
            title="No saved workspaces"
            subtitle="Tap the heart on any workspace to save it for later."
            actionLabel="Find workspaces"
            onAction={() => router.push('/(booker)/(tabs)/explore')}
          />
        ) : (
          saved.map((space) => (
            <SpaceCard
              key={space.id}
              name={space.name}
              city={space.city}
              category={categoryLabel(space.category)}
              priceLabel={formatPriceLabel(space.price, space.pricingType)}
              capacity={space.capacity}
              rating={space.rating}
              reviewCount={space.reviewCount}
              image={space.photos[0] ?? ''}
              favorite
              onToggleFavorite={() => {
                if (!user) {
                  router.push('/(auth)/login');
                  return;
                }
                void toggleFavorite(space.id).catch(() => undefined);
              }}
              onPress={() => router.push(`/(booker)/space/${space.id}`)}
            />
          ))
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    gap: spacing.md,
    flexGrow: 1,
  },
  centered: { justifyContent: 'center' },
});
