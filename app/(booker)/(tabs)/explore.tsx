import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { AnimatedScreen } from '@/src/components/AnimatedScreen';
import { BrandMark } from '@/src/components/BrandMark';
import { RoleIndicator } from '@/src/components/RoleIndicator';
import {
  AppText,
  SectionHeader,
  SpaceCard,
} from '@/src/components/ui';
import { CATEGORY_OPTIONS, categoryLabel } from '@/src/constants/amenities';
import { useApp } from '@/src/context/AppProviders';
import { useTheme } from '@/src/context/ThemeProvider';
import { useAppSafeInsets } from '@/src/hooks/useAppSafeInsets';
import { radius, spacing } from '@/src/theme/tokens';
import { formatPriceLabel } from '@/src/utils/pricing';
import type { SpaceCategory } from '@/src/types/models';

function greetingForHour(hour: number) {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function ExploreScreen() {
  const router = useRouter();
  const insets = useAppSafeInsets();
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
  const greeting = greetingForHour(new Date().getHours());

  const searchSummary = [
    searchFilters.location?.trim() || 'Anywhere nearby',
    searchFilters.date,
    `${searchFilters.capacity || '1'}+ people`,
  ].join(' · ');

  return (
    <AnimatedScreen>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + spacing.md,
            paddingBottom: spacing.xl,
          },
        ]}
        showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInDown.duration(380)} style={styles.topBar}>
          <BrandMark
            accessory={user ? <RoleIndicator role="booker" compact /> : undefined}
          />
          <Pressable
            onPress={() => router.push('/(booker)/(tabs)/profile')}
            style={[
              styles.avatar,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
            hitSlop={8}>
            <AppText variant="label" color={palette.ink}>
              {firstName.slice(0, 1).toUpperCase()}
            </AppText>
          </Pressable>
        </Animated.View>

        <Animated.View
          entering={FadeInDown.delay(50).duration(380)}
          style={styles.greetingBlock}>
          <AppText variant="caption" color={palette.muted}>
            {greeting}
          </AppText>
          <AppText variant="h1">Hey, {firstName}</AppText>
          <AppText variant="body" color={palette.muted}>
            Find a flexible workspace nearby and get to work.
          </AppText>
          {apiError ? (
            <AppText variant="caption" color={palette.danger}>
              {apiError}
            </AppText>
          ) : null}
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).duration(380)}>
          <Pressable
            onPress={() => router.push('/(booker)/search')}
            style={[
              styles.searchBar,
              shadow.soft,
              {
                backgroundColor: palette.surface,
                borderColor: palette.border,
              },
            ]}>
            <Ionicons name="search" size={20} color={palette.primary} />
            <View style={styles.searchCopy}>
              <AppText variant="bodyStrong" numberOfLines={1}>
                Search workspaces
              </AppText>
              <AppText variant="caption" color={palette.muted} numberOfLines={1}>
                {searchSummary}
              </AppText>
            </View>
            <Ionicons name="chevron-forward" size={18} color={palette.muted} />
          </Pressable>
        </Animated.View>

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
                  {
                    backgroundColor: palette.surface,
                    borderColor: palette.border,
                  },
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
                <AppText variant="label" numberOfLines={1}>
                  {cat.label}
                </AppText>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        <View style={{ gap: spacing.sm }}>
          <SectionHeader
            title="Featured nearby"
            actionLabel="See all"
            onAction={() => {
              setSearchFilters({ category: 'all' });
              router.push('/(booker)/search');
            }}
          />
          {featured.length === 0 ? (
            <AppText color={palette.muted}>
              No workspaces nearby yet. Check back soon.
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
    gap: spacing.md,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 40,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  greetingBlock: {
    gap: 4,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
  },
  searchCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
    paddingRight: spacing.xs,
  },
  catRow: {
    gap: spacing.sm,
    paddingRight: spacing.md,
    paddingTop: spacing.xs,
  },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  catIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
