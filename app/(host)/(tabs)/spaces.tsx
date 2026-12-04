import { Image as ExpoImage } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AppText,
  EmptyState,
  PrimaryButton,
  Screen,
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
  const insets = useSafeAreaInsets();
  const { palette, shadow } = useTheme();
  const { getHostSpaces, refreshToken } = useApp();

  const spaces = useMemo(() => {
    void refreshToken;
    return getHostSpaces();
  }, [getHostSpaces, refreshToken]);

  return (
    <Screen>
      <View style={styles.top}>
        <PrimaryButton
          label="Add new space"
          onPress={() => router.push('/(host)/spaces/new')}
        />
      </View>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + spacing.xl },
          spaces.length === 0 && styles.centered,
        ]}>
        {spaces.length === 0 ? (
          <EmptyState
            title="No spaces yet"
            subtitle="Create your first listing to start receiving bookings."
            actionLabel="Create space"
            onAction={() => router.push('/(host)/spaces/new')}
          />
        ) : (
          spaces.map((space) => (
            <Pressable
              key={space.id}
              style={[
                styles.card,
                shadow.card,
                { backgroundColor: palette.surface },
              ]}
              onPress={() =>
                router.push(`/(host)/spaces/${space.id}/edit`)
              }>
              <SpaceThumb space={space} />
              <View style={styles.body}>
                <View style={styles.row}>
                  <AppText variant="h3" numberOfLines={1} style={{ flex: 1 }}>
                    {space.name}
                  </AppText>
                  <StatusBadge label={space.status} tone={listingTone(space.status)} />
                </View>
                <AppText variant="caption" color={palette.muted}>
                  {space.city} · {categoryLabel(space.category)}
                </AppText>
                <AppText variant="bodyStrong" color={palette.primary}>
                  {formatPriceLabel(space.price, space.pricingType)}
                </AppText>
              </View>
            </Pressable>
          ))
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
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
    minHeight: 104,
  },
  thumbWrap: {
    width: 104,
    alignSelf: 'stretch',
    overflow: 'hidden',
  },
  thumb: {
    ...StyleSheet.absoluteFill,
  },
  body: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    gap: 4,
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
});
