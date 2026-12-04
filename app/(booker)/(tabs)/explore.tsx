import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnimatedScreen } from '@/src/components/AnimatedScreen';
import {
  AppText,
  SectionHeader,
  SpaceCard,
} from '@/src/components/ui';
import { CATEGORY_OPTIONS, categoryLabel } from '@/src/constants/amenities';
import { useApp } from '@/src/context/AppProviders';
import { useTheme } from '@/src/context/ThemeProvider';
import { radius, spacing } from '@/src/theme/tokens';
import { formatPriceLabel } from '@/src/utils/pricing';
import type { SpaceCategory } from '@/src/types/models';

export default function ExploreScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { palette, shadow } = useTheme();
  const {
    user,
    searchFilters,
    setSearchFilters,
    getPublishedSpaces,
    favorites,
    toggleFavorite,
    apiError,
  } = useApp();

  const onToggleFavorite = (spaceId: string) => {
    if (!user) {
      router.push('/(auth)/login');
      return;
    }
    void toggleFavorite(spaceId).catch(() => undefined);
  };

  const featured = useMemo(() => getPublishedSpaces().slice(0, 6), [getPublishedSpaces]);
  const firstName = user?.name?.split(' ')[0] ?? 'there';

  return (
    <AnimatedScreen>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + spacing.md,
            paddingBottom: insets.bottom + spacing.xl,
          },
        ]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <AppText variant="caption" color={palette.primary}>
            OFFILITY
          </AppText>
          <AppText variant="h1">Hey, {firstName}</AppText>
          <AppText variant="body" color={palette.muted}>
            Find flexible workspaces nearby for your next meeting or focus day.
          </AppText>
          {apiError ? (
            <AppText variant="caption" color={palette.danger}>
              {apiError}
            </AppText>
          ) : null}
        </View>

        <Pressable
          onPress={() => router.push('/(booker)/search')}
          style={[
            styles.searchBar,
            shadow.soft,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}>
          <View style={[styles.searchIcon, { backgroundColor: palette.primarySoft }]}>
            <Ionicons name="search" size={18} color={palette.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <AppText variant="bodyStrong">Search spaces</AppText>
            <AppText variant="caption" color={palette.muted} numberOfLines={1}>
              {searchFilters.location || 'Anywhere'} · {searchFilters.date} ·{' '}
              {searchFilters.capacity || '1'}+ guests
            </AppText>
          </View>
          <Ionicons name="options-outline" size={20} color={palette.muted} />
        </Pressable>

        <View>
          <SectionHeader title="Browse by type" />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.catRow}>
            {CATEGORY_OPTIONS.filter((c) => c.id !== 'all').map((cat) => (
              <Pressable
                key={cat.id}
                style={[
                  styles.catChip,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}
                onPress={() => {
                  setSearchFilters({ category: cat.id as SpaceCategory });
                  router.push('/(booker)/search');
                }}>
                <View style={[styles.catIcon, { backgroundColor: palette.primarySoft }]}>
                  <Ionicons
                    name={cat.icon as keyof typeof Ionicons.glyphMap}
                    size={18}
                    color={palette.primary}
                  />
                </View>
                <AppText variant="label">{cat.label}</AppText>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        <View style={{ gap: spacing.sm }}>
          <SectionHeader
            title="Featured spaces"
            actionLabel="See all"
            onAction={() => {
              setSearchFilters({ category: 'all' });
              router.push('/(booker)/search');
            }}
          />
          {featured.length === 0 ? (
            <AppText color={palette.muted}>
              No spaces yet. Pull to refresh after the backend is ready.
            </AppText>
          ) : (
            featured.map((space) => (
              <SpaceCard
                key={space.id}
                name={space.name}
                city={space.city}
                category={categoryLabel(space.category)}
                priceLabel={formatPriceLabel(space.price, space.pricingType)}
                capacity={space.capacity}
                rating={space.rating}
                image={space.photos[0] ?? ''}
                favorite={favorites.includes(space.id)}
                onToggleFavorite={() => onToggleFavorite(space.id)}
                onPress={() => router.push(`/(booker)/space/${space.id}`)}
              />
            ))
          )}
        </View>
      </ScrollView>
    </AnimatedScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.lg,
    gap: spacing.lg,
  },
  header: { gap: spacing.xs },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
  },
  searchIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catRow: { gap: spacing.sm, paddingRight: spacing.md },
  catChip: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    minWidth: 92,
  },
  catIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
