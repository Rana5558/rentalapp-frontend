import { Ionicons } from '@expo/vector-icons';
import { Image as ExpoImage } from 'expo-image';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

const Image = ExpoImage as unknown as React.ComponentType<{
  source: { uri: string } | number;
  style?: object;
  contentFit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
}>;

import { BrandMark } from '@/src/components/BrandMark';
import { NotificationBellButton } from '@/src/components/notifications/NotificationBellButton';
import { RoleIndicator } from '@/src/components/RoleIndicator';
import {
  AppText,
  Screen,
  SectionHeader,
  SpaceCard,
} from '@/src/components/ui';
import { CATEGORY_OPTIONS, categoryLabel } from '@/src/constants/amenities';
import { useApp } from '@/src/context/AppProviders';
import { useTheme } from '@/src/context/ThemeProvider';
import { useAppSafeInsets } from '@/src/hooks/useAppSafeInsets';
import { useUserLocation } from '@/src/hooks/useUserLocation';
import { TAB_SCROLL_BOTTOM_GAP } from '@/src/theme/tabs';
import { radius, spacing } from '@/src/theme/tokens';
import type { Space, SpaceCategory } from '@/src/types/models';
import {
  asGeoPoint,
  formatDistance,
  haversineMeters,
  type GeoPoint,
} from '@/src/utils/geo';
import { formatPriceLabel } from '@/src/utils/pricing';

function greetingForHour(hour: number) {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function withDistance(spaces: Space[], origin: GeoPoint | null): Space[] {
  if (!origin) return spaces.slice(0, 6);
  const ranked = spaces.map((space) => {
    const point = asGeoPoint(space.latitude, space.longitude);
    return {
      ...space,
      distanceMeters: point
        ? Math.round(haversineMeters(origin, point))
        : undefined,
    };
  });
  ranked.sort(
    (a, b) => (a.distanceMeters ?? Infinity) - (b.distanceMeters ?? Infinity),
  );
  return ranked.slice(0, 6);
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
    refreshToken,
  } = useApp();
  const { coords, requestAndLocate, loading: locating, error: locError } =
    useUserLocation();
  const [askedOnce, setAskedOnce] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (askedOnce) return;
      setAskedOnce(true);
      void requestAndLocate();
    }, [askedOnce, requestAndLocate]),
  );

  const onToggleFavorite = (spaceId: string) => {
    if (!user) {
      router.push('/(auth)/login');
      return;
    }
    void toggleFavorite(spaceId).catch(() => undefined);
  };

  const featured = useMemo(() => {
    void refreshToken;
    return withDistance(getPublishedSpaces(), coords);
  }, [getPublishedSpaces, refreshToken, coords]);

  const firstName = user?.name?.split(' ')[0] ?? 'there';
  const greeting = greetingForHour(new Date().getHours());

  const searchSummary = [
    searchFilters.nearMe
      ? 'Near me'
      : searchFilters.location?.trim() || 'Anywhere nearby',
    searchFilters.date,
    `${searchFilters.capacity || '1'}+ people`,
  ].join(' · ');

  const openNearbySearch = async () => {
    const next = coords ?? (await requestAndLocate());
    if (next) {
      setSearchFilters({
        nearMe: true,
        userLatitude: next.latitude,
        userLongitude: next.longitude,
        category: 'all',
        location: '',
      });
    } else {
      setSearchFilters({ category: 'all' });
    }
    router.push('/(booker)/search');
  };

  return (
    <Screen safeTop>
      <View
        style={[
          styles.header,
          { backgroundColor: palette.canvas },
        ]}>
        <View style={styles.topBar}>
          <BrandMark
            accessory={user ? <RoleIndicator role="booker" compact /> : undefined}
            style={styles.brand}
          />
          <View style={styles.topActions}>
            <NotificationBellButton
              rolePath="booker"
              enabled={Boolean(user)}
            />
            <Pressable
              onPress={() => router.push('/(booker)/(tabs)/profile')}
              style={[
                styles.avatar,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
              hitSlop={8}>
              {user?.avatarUrl ? (
                <Image
                  source={{ uri: user.avatarUrl }}
                  style={styles.avatarImage}
                  contentFit="cover"
                />
              ) : (
                <AppText variant="label" color={palette.ink}>
                  {firstName.slice(0, 1).toUpperCase()}
                </AppText>
              )}
            </Pressable>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: spacing.md,
            paddingBottom: insets.bottom + TAB_SCROLL_BOTTOM_GAP,
          },
        ]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.greetingBlock}>
          <AppText variant="caption" color={palette.muted}>
            {greeting}
          </AppText>
          <AppText variant="h1">Hey, {firstName}</AppText>
          <AppText variant="body" color={palette.muted}>
            Find a flexible workspace nearby and get to work.
          </AppText>
          {apiError && !/cancel|aborted|timed out/i.test(apiError) ? (
            <AppText variant="caption" color={palette.danger}>
              {apiError}
            </AppText>
          ) : null}
          {locError ? (
            <AppText variant="caption" color={palette.danger}>
              {locError}
            </AppText>
          ) : coords ? (
            <AppText variant="caption" color={palette.muted}>
              GPS ready · showing nearest workspaces first
            </AppText>
          ) : locating ? (
            <AppText variant="caption" color={palette.muted}>
              Getting your location…
            </AppText>
          ) : null}
        </View>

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

        <Pressable
          onPress={() => {
            if (locError && !coords) {
              void requestAndLocate();
              return;
            }
            void openNearbySearch();
          }}
          style={[
            styles.gpsBar,
            {
              backgroundColor: palette.primarySoft,
              borderColor: palette.primary,
            },
          ]}>
          <Ionicons
            name={locating ? 'sync' : coords ? 'navigate' : 'locate'}
            size={18}
            color={palette.primary}
          />
          <AppText variant="label" color={palette.primary} style={{ flex: 1 }}>
            {locating
              ? 'Getting GPS…'
              : coords
                ? 'Search nearest to me'
                : locError
                  ? 'Retry GPS permission'
                  : 'Enable GPS for nearby spaces'}
          </AppText>
          {coords ? (
            <AppText variant="caption" color={palette.primary}>
              Ready
            </AppText>
          ) : null}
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
            title={coords ? 'Nearest to you' : 'Featured nearby'}
            actionLabel="See all"
            onAction={() => {
              void openNearbySearch();
            }}
          />
          {featured.length === 0 ? (
            <AppText color={palette.muted}>
              No workspaces yet. Check back soon.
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
                reviewCount={space.reviewCount}
                image={space.photos[0] ?? ''}
                favorite={favorites.includes(space.id)}
                distance={
                  space.distanceMeters != null
                    ? formatDistance(space.distanceMeters)
                    : undefined
                }
                onToggleFavorite={() => onToggleFavorite(space.id)}
                onPress={() => router.push(`/(booker)/space/${space.id}`)}
              />
            ))
          )}
          <View style={{ height: spacing.xl }} />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  content: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  brand: {
    flexShrink: 1,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingTop: 2,
    flexShrink: 0,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    overflow: 'hidden',
  },
  avatarImage: {
    width: 36,
    height: 36,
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
  gpsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.full,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    alignSelf: 'flex-start',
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
