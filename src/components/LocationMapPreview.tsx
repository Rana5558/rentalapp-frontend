import { useEffect, useMemo, useRef } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import MapView, {
  Marker,
  PROVIDER_GOOGLE,
  type Region,
} from 'react-native-maps';

import { AppText } from '@/src/components/ui';
import { useTheme } from '@/src/context/ThemeProvider';
import { radius, spacing } from '@/src/theme/tokens';

const DEFAULT_REGION: Region = {
  latitude: 30.7046,
  longitude: 76.7179,
  latitudeDelta: 0.06,
  longitudeDelta: 0.06,
};

type Props = {
  latitude?: number;
  longitude?: number;
  /** When true, tapping the map moves the pin. */
  editable?: boolean;
  onPick?: (latitude: number, longitude: number) => void;
  height?: number;
};

export function LocationMapPreview({
  latitude,
  longitude,
  editable = false,
  onPick,
  height = 200,
}: Props) {
  const { palette } = useTheme();
  const mapRef = useRef<MapView | null>(null);
  const pinned =
    latitude != null &&
    longitude != null &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude);

  const region = useMemo<Region>(() => {
    if (!pinned) return DEFAULT_REGION;
    return {
      latitude: latitude!,
      longitude: longitude!,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    };
  }, [pinned, latitude, longitude]);

  useEffect(() => {
    if (!pinned || !mapRef.current) return;
    mapRef.current.animateToRegion(region, 350);
  }, [pinned, region]);

  if (Platform.OS === 'web') {
    return (
      <View
        style={[
          styles.fallback,
          {
            height,
            backgroundColor: palette.mist,
            borderColor: palette.border,
          },
        ]}>
        <AppText variant="caption" color={palette.muted}>
          Map preview is available on the mobile app.
        </AppText>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.wrap,
        {
          height,
          borderColor: palette.border,
        },
      ]}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        initialRegion={region}
        showsUserLocation
        showsMyLocationButton={false}
        rotateEnabled={false}
        pitchEnabled={false}
        scrollEnabled={editable || pinned}
        zoomEnabled
        onPress={(event) => {
          if (!editable || !onPick) return;
          const { latitude: lat, longitude: lng } = event.nativeEvent.coordinate;
          onPick(lat, lng);
        }}>
        {pinned ? (
          <Marker
            coordinate={{ latitude: latitude!, longitude: longitude! }}
            pinColor="#FF6B6B"
            draggable={editable}
            onDragEnd={(event) => {
              if (!onPick) return;
              const { latitude: lat, longitude: lng } =
                event.nativeEvent.coordinate;
              onPick(lat, lng);
            }}
          />
        ) : null}
      </MapView>
      {!pinned ? (
        <View style={styles.hint} pointerEvents="none">
          <View
            style={[
              styles.hintPill,
              { backgroundColor: 'rgba(29, 53, 87, 0.82)' },
            ]}>
            <AppText variant="caption" color="#FFFFFF">
              Use GPS or tap the map to drop a pin
            </AppText>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
  },
  fallback: {
    width: '100%',
    borderRadius: radius.lg,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
  },
  hint: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: spacing.md,
  },
  hintPill: {
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
});
