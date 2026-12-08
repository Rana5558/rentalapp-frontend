import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import React, { useLayoutEffect } from 'react';
import { Dimensions, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { PhotoCarousel } from '@/src/components/PhotoCarousel';
import {
  AppText,
  EmptyState,
  PrimaryButton,
  Screen,
  StatusBadge,
} from '@/src/components/ui';
import { amenityLabel, categoryLabel } from '@/src/constants/amenities';
import { useApp } from '@/src/context/AppProviders';
import { useTheme } from '@/src/context/ThemeProvider';
import { useAppSafeInsets } from '@/src/hooks/useAppSafeInsets';
import { radius, spacing } from '@/src/theme/tokens';
import { formatPriceLabel } from '@/src/utils/pricing';

const WIDTH = Dimensions.get('window').width;

function paramValue(value: string | string[] | undefined) {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value[0];
  return undefined;
}

export default function SpaceDetailScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const navigation = useNavigation();
  const insets = useAppSafeInsets();
  const { palette, shadow } = useTheme();
  const { getSpace, favorites, toggleFavorite, user } = useApp();
  const spaceId = paramValue(params.id);
  const space = spaceId ? getSpace(spaceId) : undefined;

  const openReviews = () => {
    if (!spaceId) return;
    router.push({
      pathname: '/(booker)/reviews/[spaceId]',
      params: { spaceId },
    });
  };

  const onToggleFavorite = () => {
    if (!space) return;
    if (!user) {
      router.push('/(auth)/login');
      return;
    }
    void toggleFavorite(space.id).catch(() => undefined);
  };

  useLayoutEffect(() => {
    navigation.setOptions({
      title: space?.name ?? 'Space',
      headerRight: () =>
        space ? (
          <Pressable onPress={onToggleFavorite} hitSlop={12}>
            <Ionicons
              name={favorites.includes(space.id) ? 'heart' : 'heart-outline'}
              size={22}
              color={favorites.includes(space.id) ? palette.danger : palette.ink}
            />
          </Pressable>
        ) : null,
    });
  }, [navigation, space, favorites, user, palette, onToggleFavorite]);

  if (!space || !spaceId) {
    return (
      <Screen>
        <EmptyState
          title="Space not found"
          subtitle="This listing may have been removed."
          actionLabel="Go back"
          onAction={() => router.back()}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 110 }}>
        <PhotoCarousel photos={space.photos} width={WIDTH} height={300} />

        <View style={styles.body}>
          <StatusBadge label={categoryLabel(space.category)} tone="primary" />

          <AppText variant="h1">{space.name}</AppText>
          <AppText color={palette.muted}>
            {space.address}, {space.city}
          </AppText>
          <AppText variant="h2" color={palette.primary}>
            {formatPriceLabel(space.price, space.pricingType)}
          </AppText>

          <View style={styles.metaRow}>
            <Meta icon="people-outline" label={`${space.capacity} people`} />
            <Meta
              icon="time-outline"
              label={`${space.openTime}–${space.closeTime}`}
            />
            {space.minimumDurationHours ? (
              <Meta
                icon="hourglass-outline"
                label={`Min ${space.minimumDurationHours}h`}
              />
            ) : null}
          </View>

          <Pressable
            onPress={openReviews}
            style={[
              styles.reviewsEntry,
              shadow.soft,
              {
                backgroundColor: palette.surface,
                borderColor: palette.border,
              },
            ]}
            accessibilityRole="button">
            <View
              style={[styles.reviewsIcon, { backgroundColor: palette.primarySoft }]}>
              <Ionicons name="star" size={18} color={palette.primary} />
            </View>
            <View style={styles.reviewsCopy}>
              <AppText variant="bodyStrong">Guest reviews</AppText>
              <AppText variant="caption" color={palette.muted}>
                {space.reviewCount > 0
                  ? `★ ${space.rating.toFixed(1)} · ${space.reviewCount} ${
                      space.reviewCount === 1 ? 'review' : 'reviews'
                    } · Tap to read`
                  : 'No reviews yet · Tap to open'}
              </AppText>
            </View>
            <Ionicons name="chevron-forward" size={18} color={palette.muted} />
          </Pressable>

          <AppText variant="h3">About</AppText>
          <AppText color={palette.muted}>{space.description}</AppText>

          <AppText variant="h3">Amenities</AppText>
          <View style={styles.amenityGrid}>
            {space.amenities.map((a) => (
              <View
                key={a}
                style={[
                  styles.amenityChip,
                  {
                    backgroundColor: palette.surface,
                    borderColor: palette.border,
                  },
                ]}>
                <Ionicons name="checkmark-circle" size={16} color={palette.primary} />
                <AppText variant="caption">{amenityLabel(a)}</AppText>
              </View>
            ))}
          </View>

          {space.weeklyHours?.length ? (
            <>
              <AppText variant="h3">Hours</AppText>
              <AppText color={palette.muted}>
                {space.weeklyHours
                  .filter((d) => d.open)
                  .map((d) => {
                    const labels = [
                      'Sun',
                      'Mon',
                      'Tue',
                      'Wed',
                      'Thu',
                      'Fri',
                      'Sat',
                    ];
                    return `${labels[d.day]} ${d.openTime}–${d.closeTime}`;
                  })
                  .join(' · ') || 'No open days'}
              </AppText>
            </>
          ) : null}

          {space.blockedDates?.length ? (
            <AppText variant="caption" color={palette.muted}>
              {space.blockedDates.length} blocked date
              {space.blockedDates.length === 1 ? '' : 's'}
            </AppText>
          ) : null}

          {space.rules ? (
            <>
              <AppText variant="h3">House rules</AppText>
              <AppText color={palette.muted}>{space.rules}</AppText>
            </>
          ) : null}
        </View>
      </ScrollView>

      <View
        style={[
          styles.cta,
          {
            paddingBottom: insets.bottom + spacing.sm,
            backgroundColor: palette.surface,
            borderTopColor: palette.border,
          },
        ]}>
        <PrimaryButton
          label={
            !user
              ? 'Log in to book'
              : user.role !== 'booker'
                ? 'Switch to a booker account'
                : 'Book this space'
          }
          disabled={Boolean(user && user.role !== 'booker')}
          onPress={() => {
            if (!user) {
              router.push('/(auth)/login');
              return;
            }
            if (user.role !== 'booker') return;
            router.push({
              pathname: '/(booker)/booking/configure',
              params: { spaceId: space.id },
            });
          }}
        />
      </View>
    </Screen>
  );
}

function Meta({
  icon,
  label,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
}) {
  const { palette } = useTheme();
  return (
    <View style={[styles.meta, { backgroundColor: palette.primarySoft }]}>
      <Ionicons name={icon} size={16} color={palette.primary} />
      <AppText variant="caption" color={palette.ink}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginVertical: spacing.xs,
  },
  reviewsEntry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },
  reviewsIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewsCopy: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
  },
  amenityGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  amenityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderWidth: 1,
  },
  cta: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
  },
});
