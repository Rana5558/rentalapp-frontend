import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { DatePickerField } from '@/src/components/DatePickerField';
import { TimePickerField } from '@/src/components/TimePickerField';
import {
  AppText,
  EmptyState,
  FilterChip,
  Screen,
  SpaceCard,
  TextField,
} from '@/src/components/ui';
import {
  AMENITY_OPTIONS,
  CATEGORY_OPTIONS,
  categoryLabel,
} from '@/src/constants/amenities';
import { useApp } from '@/src/context/AppProviders';
import { useTheme } from '@/src/context/ThemeProvider';
import { useAppSafeInsets } from '@/src/hooks/useAppSafeInsets';
import { useUserLocation } from '@/src/hooks/useUserLocation';
import { radius, spacing } from '@/src/theme/tokens';
import type { AmenityId, SpaceCategory } from '@/src/types/models';
import { formatDistance } from '@/src/utils/geo';
import { formatPriceLabel, parseTimeToMinutes } from '@/src/utils/pricing';
import { autoEndTime, ensureEndAfterStart } from '@/src/utils/schedule';
import { spaceCoverPhoto } from '@/src/utils/photos';

const SEARCH_OPEN = '06:00';
const SEARCH_CLOSE = '23:00';
const SEARCH_STEP = 30;
const SEARCH_MIN_HOURS = 1;

export default function SearchScreen() {
  const router = useRouter();
  const insets = useAppSafeInsets();
  const { palette } = useTheme();
  const {
    user,
    searchFilters,
    setSearchFilters,
    searchSpaces,
    favorites,
    toggleFavorite,
    refreshToken,
  } = useApp();
  const { requestAndLocate, loading: locating, error: locationError } =
    useUserLocation();

  const results = useMemo(() => {
    void refreshToken;
    return searchSpaces();
  }, [searchSpaces, refreshToken, searchFilters]);

  const onToggleFavorite = (spaceId: string) => {
    if (!user) {
      router.push('/(auth)/login');
      return;
    }
    void toggleFavorite(spaceId).catch(() => undefined);
  };

  const onStartChange = (startTime: string) => {
    const endTime = autoEndTime(startTime, SEARCH_MIN_HOURS, SEARCH_CLOSE);
    setSearchFilters({ startTime, endTime });
  };

  const onEndChange = (endTime: string) => {
    const startTime = searchFilters.startTime || '10:00';
    if (parseTimeToMinutes(endTime) <= parseTimeToMinutes(startTime)) {
      setSearchFilters({
        endTime: autoEndTime(startTime, SEARCH_MIN_HOURS, SEARCH_CLOSE),
      });
      return;
    }
    setSearchFilters({
      endTime: ensureEndAfterStart(
        startTime,
        endTime,
        SEARCH_MIN_HOURS,
        SEARCH_CLOSE,
      ),
    });
  };

  const enableNearMe = async () => {
    const coords = await requestAndLocate();
    if (!coords) return;
    setSearchFilters({
      nearMe: true,
      userLatitude: coords.latitude,
      userLongitude: coords.longitude,
      location: '',
    });
  };

  const clearNearMe = () => {
    setSearchFilters({
      nearMe: false,
      userLatitude: undefined,
      userLongitude: undefined,
    });
  };

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + spacing.xl },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.filters}>
          <TextField
            label="Location"
            value={searchFilters.location}
            onChangeText={(location) =>
              setSearchFilters({ location, nearMe: false })
            }
            placeholder="City or neighborhood"
            editable={!searchFilters.nearMe}
          />

          <View style={styles.nearRow}>
            <Pressable
              onPress={() => {
                void enableNearMe();
              }}
              disabled={locating}
              style={[
                styles.nearBtn,
                {
                  backgroundColor: searchFilters.nearMe
                    ? palette.primarySoft
                    : palette.surface,
                  borderColor: searchFilters.nearMe
                    ? palette.primary
                    : palette.border,
                },
              ]}>
              <AppText
                variant="label"
                color={searchFilters.nearMe ? palette.primary : palette.ink}>
                {locating
                  ? 'Getting GPS…'
                  : searchFilters.nearMe
                    ? 'GPS on · nearest first'
                    : 'Use my location'}
              </AppText>
            </Pressable>
            {searchFilters.nearMe ? (
              <Pressable onPress={clearNearMe} hitSlop={8}>
                <AppText color={palette.primary}>Clear</AppText>
              </Pressable>
            ) : null}
          </View>
          {locationError ? (
            <AppText variant="caption" color={palette.danger}>
              {locationError}
            </AppText>
          ) : searchFilters.nearMe ? (
            <AppText variant="caption" color={palette.muted}>
              Results are sorted by distance from your GPS. No map is used.
            </AppText>
          ) : null}

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <DatePickerField
                label="Date"
                value={searchFilters.date}
                onChange={(date) => setSearchFilters({ date })}
              />
            </View>
            <View style={{ width: 110 }}>
              <TextField
                label="People"
                value={searchFilters.capacity}
                onChangeText={(v) => {
                  setSearchFilters({
                    capacity: v.replace(/[^0-9]/g, ''),
                  });
                }}
                keyboardType="number-pad"
                placeholder="4"
              />
            </View>
          </View>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <TimePickerField
                label="Start"
                value={searchFilters.startTime}
                onChange={onStartChange}
                openTime={SEARCH_OPEN}
                closeTime={SEARCH_CLOSE}
                stepMinutes={SEARCH_STEP}
                mode="start"
              />
            </View>
            <View style={{ flex: 1 }}>
              <TimePickerField
                label="End"
                value={searchFilters.endTime}
                onChange={onEndChange}
                openTime={SEARCH_OPEN}
                closeTime={SEARCH_CLOSE}
                stepMinutes={SEARCH_STEP}
                mode="end"
                minTime={autoEndTime(
                  searchFilters.startTime || '10:00',
                  SEARCH_MIN_HOURS,
                  SEARCH_CLOSE,
                )}
              />
            </View>
          </View>
        </View>

        <View style={styles.block}>
          <AppText variant="label" color={palette.muted}>
            CATEGORY
          </AppText>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chips}>
            {CATEGORY_OPTIONS.map((cat) => (
              <FilterChip
                key={cat.id}
                label={cat.label}
                active={(searchFilters.category ?? 'all') === cat.id}
                onPress={() =>
                  setSearchFilters({ category: cat.id as SpaceCategory | 'all' })
                }
              />
            ))}
          </ScrollView>
        </View>

        <View style={styles.block}>
          <AppText variant="label" color={palette.muted}>
            AMENITIES
          </AppText>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chips}>
            {AMENITY_OPTIONS.map((a) => {
              const active = searchFilters.amenities.includes(a.id);
              return (
                <FilterChip
                  key={a.id}
                  label={a.label}
                  active={active}
                  onPress={() => {
                    const amenities = active
                      ? searchFilters.amenities.filter((id) => id !== a.id)
                      : [...searchFilters.amenities, a.id as AmenityId];
                    setSearchFilters({ amenities });
                  }}
                />
              );
            })}
          </ScrollView>
        </View>

        <AppText variant="h3">
          {results.length} {results.length === 1 ? 'space' : 'spaces'} found
          {searchFilters.nearMe ? ' · by distance' : ''}
        </AppText>

        {results.length === 0 ? (
          <EmptyState
            title="No workspaces match"
            subtitle="Try another city, date, or clear some filters."
            actionLabel="Clear filters"
            onAction={() =>
              setSearchFilters({
                category: 'all',
                amenities: [],
                location: '',
                nearMe: false,
                userLatitude: undefined,
                userLongitude: undefined,
              })
            }
          />
        ) : (
          results.map((space) => (
            <SpaceCard
              key={space.id}
              name={space.name}
              city={space.city}
              category={categoryLabel(space.category)}
              priceLabel={formatPriceLabel(space.price, space.pricingType)}
              capacity={space.capacity}
              rating={space.rating}
              reviewCount={space.reviewCount}
              image={spaceCoverPhoto(space.photos)}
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
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  filters: { gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
  nearRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  nearBtn: {
    borderWidth: 1,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  block: { gap: spacing.sm },
  chips: { gap: spacing.sm, paddingRight: spacing.md },
});
