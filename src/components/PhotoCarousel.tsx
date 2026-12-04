import { Ionicons } from '@expo/vector-icons';
import { Image as ExpoImage } from 'expo-image';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { AppText } from '@/src/components/ui';
import { useTheme } from '@/src/context/ThemeProvider';
import { radius, spacing } from '@/src/theme/tokens';

const Image = ExpoImage as unknown as React.ComponentType<{
  source: { uri: string };
  style?: object;
  contentFit?: 'cover' | 'contain';
}>;

const SCREEN_WIDTH = Dimensions.get('window').width;

type Props = {
  photos: string[];
  height?: number;
  /** When set, carousel uses this width (e.g. full screen). Defaults to screen width. */
  width?: number;
  editable?: boolean;
  onRemove?: (uri: string) => void | Promise<void>;
  emptyLabel?: string;
};

export function PhotoCarousel({
  photos,
  height = 260,
  width = SCREEN_WIDTH,
  editable,
  onRemove,
  emptyLabel = 'No photos yet',
}: Props) {
  const { palette } = useTheme();
  const [index, setIndex] = useState(0);
  const [removingUri, setRemovingUri] = useState<string | null>(null);

  useEffect(() => {
    if (index > photos.length - 1) {
      setIndex(Math.max(0, photos.length - 1));
    }
  }, [photos.length, index]);

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = e.nativeEvent.contentOffset.x;
    const next = Math.round(x / Math.max(width, 1));
    setIndex(Math.max(0, Math.min(next, photos.length - 1)));
  };

  const handleRemove = async (uri: string) => {
    if (!onRemove || removingUri) return;
    setRemovingUri(uri);
    try {
      // Brief loading feedback so remove feels intentional
      await new Promise((r) => setTimeout(r, 350));
      await onRemove(uri);
    } finally {
      setRemovingUri(null);
    }
  };

  if (!photos.length) {
    return (
      <View
        style={[
          styles.empty,
          {
            width,
            height,
            backgroundColor: palette.mist,
            borderColor: palette.border,
          },
        ]}>
        <Ionicons name="images-outline" size={32} color={palette.muted} />
        <AppText variant="caption" color={palette.muted}>
          {emptyLabel}
        </AppText>
      </View>
    );
  }

  return (
    <View style={{ width }}>
      <ScrollView
        horizontal
        pagingEnabled
        scrollEnabled={!removingUri}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
        decelerationRate="fast"
        style={{ height }}
        snapToInterval={width}
        snapToAlignment="start"
        disableIntervalMomentum>
        {photos.map((uri, i) => (
          <View key={`${uri}-${i}`} style={{ width, height }}>
            <Image source={{ uri }} style={styles.image} contentFit="cover" />
            {editable && onRemove ? (
              <Pressable
                style={[styles.removeBtn, removingUri === uri && styles.removeBtnBusy]}
                onPress={() => {
                  void handleRemove(uri);
                }}
                disabled={!!removingUri}
                hitSlop={8}>
                {removingUri === uri ? (
                  <>
                    <ActivityIndicator color="#fff" size="small" />
                    <AppText variant="label" color="#fff">
                      Removing…
                    </AppText>
                  </>
                ) : (
                  <>
                    <Ionicons name="trash-outline" size={16} color="#fff" />
                    <AppText variant="label" color="#fff">
                      Remove
                    </AppText>
                  </>
                )}
              </Pressable>
            ) : null}
          </View>
        ))}
      </ScrollView>

      {removingUri ? (
        <View style={[styles.loadingOverlay, { height }]}>
          <View style={styles.loadingCard}>
            <ActivityIndicator color="#fff" size="large" />
            <AppText variant="bodyStrong" color="#fff">
              Removing photo…
            </AppText>
          </View>
        </View>
      ) : null}

      {photos.length > 1 && !removingUri ? (
        <View style={styles.dots}>
          {photos.map((_, i) => (
            <View
              key={`dot-${i}`}
              style={[
                styles.dot,
                {
                  backgroundColor:
                    i === index ? palette.primary : 'rgba(255,255,255,0.45)',
                  width: i === index ? 18 : 7,
                },
              ]}
            />
          ))}
        </View>
      ) : null}

      {photos.length > 0 && !removingUri ? (
        <View style={[styles.counter, { backgroundColor: 'rgba(7,9,15,0.55)' }]}>
          <AppText variant="label" color="#fff">
            {index + 1} / {photos.length}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    borderWidth: 1,
    borderRadius: radius.lg,
    borderStyle: 'dashed',
  },
  image: { width: '100%', height: '100%', backgroundColor: '#10131C' },
  dots: {
    position: 'absolute',
    bottom: spacing.sm,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    height: 7,
    borderRadius: 4,
  },
  counter: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  removeBtn: {
    position: 'absolute',
    bottom: spacing.lg + 8,
    alignSelf: 'center',
    left: '28%',
    right: '28%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: radius.full,
    paddingVertical: 8,
  },
  removeBtnBusy: {
    opacity: 0.95,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(7,9,15,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5,
  },
  loadingCard: {
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
  },
});
