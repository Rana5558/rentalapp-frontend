import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  EmptyState,
  Screen,
  SpaceCard,
} from '@/src/components/ui';
import { categoryLabel } from '@/src/constants/amenities';
import { useApp } from '@/src/context/AppProviders';
import { spacing } from '@/src/theme/tokens';
import { formatPriceLabel } from '@/src/utils/pricing';

export default function SavedScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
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
          { paddingBottom: insets.bottom + spacing.xl },
          saved.length === 0 && styles.centered,
        ]}>
        {saved.length === 0 ? (
          <EmptyState
            title="No saved spaces"
            subtitle="Tap the heart on any space to save it for later."
            actionLabel="Explore spaces"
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
