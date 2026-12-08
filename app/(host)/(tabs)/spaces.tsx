import { Image as ExpoImage } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import {
    AppText,
    EmptyState,
    Screen,
    SecondaryButton,
    StatusBadge,
} from '@/src/components/ui';
import { categoryLabel } from '@/src/constants/amenities';
import { useApp } from '@/src/context/AppProviders';
import { useTheme } from '@/src/context/ThemeProvider';
import { radius, spacing } from '@/src/theme/tokens';
import type { ListingStatus, Space } from '@/src/types/models';
import { FALLBACK_SPACE_PHOTO, spaceCoverPhoto } from '@/src/utils/photos';
import { formatPriceLabel } from '@/src/utils/pricing';

const Image = ExpoImage as unknown as React.ComponentType<{
  source: { uri?: string };
  style?: object;
  contentFit?: 'cover' | 'contain' | 'fill';
  onError?: () => void;
}>;

function listingTone(
  status: ListingStatus,
): 'neutral' | 'success' | 'warning' | 'danger' | 'primary' {
  if (status === 'published') return 'success';
  if (status === 'draft') return 'warning';
  return 'neutral';
}

function SpaceThumb({ space }: { space: Space }) {
  const { palette } = useTheme();
  const [uri, setUri] = useState(() => spaceCoverPhoto(space.photos));

  React.useEffect(() => {
    setUri(spaceCoverPhoto(space.photos));
  }, [space.id, space.photos]);

  return (
    <View style={[styles.thumbWrap, { backgroundColor: palette.border }]}>
      <Image
        source={{ uri }}
        style={styles.thumb}
        contentFit="cover"
        onError={() => setUri(FALLBACK_SPACE_PHOTO)}
      />
    </View>
  );
}

export default function HostSpacesScreen() {
  const router = useRouter();
  const { palette, shadow } = useTheme();
  const { getHostSpaces, refreshToken } = useApp();

  const spaces = useMemo(() => {
    void refreshToken;
    return getHostSpaces();
  }, [getHostSpaces, refreshToken]);

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: spacing.xl },
          spaces.length === 0 && styles.centered,
        ]}>
        <SecondaryButton
          label="Manage properties"
          onPress={() => router.push('/(host)/properties' as never)}
        />

        {spaces.length === 0 ? (
          <EmptyState
            title="No workspaces yet"
            subtitle="Add a property first if you want, then list a workspace room or desk."
            actionLabel="Add workspace"
            onAction={() => router.push('/(host)/spaces/new')}
          />
        ) : (
          spaces.map((space) => (
            <Pressable
              key={space.id}
              style={({ pressed }) => [
                styles.card,
                shadow.card,
                { backgroundColor: palette.surface },
                pressed && { opacity: 0.94 },
              ]}
              onPress={() => router.push(`/(host)/spaces/${space.id}/edit`)}>
              <SpaceThumb space={space} />
              <View style={styles.body}>
                <View style={styles.row}>
                  <AppText variant="h3" numberOfLines={1} style={{ flex: 1 }}>
                    {space.name}
                  </AppText>
                  <StatusBadge
                    label={space.status}
                    tone={listingTone(space.status)}
                  />
                </View>
                <AppText variant="caption" color={palette.muted}>
                  {space.city} · {categoryLabel(space.category)}
                </AppText>
                <AppText variant="bodyStrong" color={palette.primary}>
                  {formatPriceLabel(space.price, space.pricingType)}
                </AppText>

                <Pressable
                  style={styles.reviewsRow}
                  onPress={() => {
                    router.push({
                      pathname: '/(host)/spaces/[id]/reviews',
                      params: { id: space.id },
                    });
                  }}
                  hitSlop={6}>
                  <AppText variant="caption" color={palette.primary}>
                    {space.reviewCount > 0
                      ? `★ ${space.rating.toFixed(1)}`
                      : '★ —'}
                  </AppText>
                  <AppText variant="caption" color={palette.muted}>
                    {space.reviewCount > 0
                      ? `${space.reviewCount} ${
                          space.reviewCount === 1 ? 'review' : 'reviews'
                        } · View`
                      : 'No reviews · View'}
                  </AppText>
                </Pressable>
              </View>
            </Pressable>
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
  card: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'stretch',
    minHeight: 112,
  },
  thumbWrap: {
    width: 112,
    alignSelf: 'stretch',
    overflow: 'hidden',
  },
  thumb: {
    ...StyleSheet.absoluteFill,
  },
  body: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    gap: 4,
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  reviewsRow: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
});
