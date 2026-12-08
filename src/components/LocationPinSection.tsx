import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';

import { LocationMapPreview } from '@/src/components/LocationMapPreview';
import { MapLocationPicker } from '@/src/components/MapLocationPicker';
import { AppText } from '@/src/components/ui';
import { useTheme } from '@/src/context/ThemeProvider';
import { radius, spacing } from '@/src/theme/tokens';

export type LocationPinValues = {
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  latitude: string;
  longitude: string;
};

type Props = {
  values: LocationPinValues;
  onChange: (patch: Partial<LocationPinValues>) => void;
  disabled?: boolean;
  /** Stronger copy for publishable workspaces. */
  required?: boolean;
  title?: string;
};

export function LocationPinSection({
  values,
  onChange,
  disabled,
  required = false,
  title = 'Pin on map',
}: Props) {
  const { palette } = useTheme();
  const [busy, setBusy] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [source, setSource] = useState<'gps' | 'map' | null>(null);

  const lat = Number(values.latitude);
  const lng = Number(values.longitude);
  const pinned =
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    values.latitude.trim() !== '' &&
    values.longitude.trim() !== '';

  const applyCoords = async (
    latitude: number,
    longitude: number,
    fillAddress: boolean,
  ) => {
    const nextLat = String(Number(latitude.toFixed(6)));
    const nextLng = String(Number(longitude.toFixed(6)));
    onChange({ latitude: nextLat, longitude: nextLng });

    if (!fillAddress) return;
    try {
      const places = await Location.reverseGeocodeAsync({ latitude, longitude });
      const place = places[0];
      if (!place) return;
      onChange({
        latitude: nextLat,
        longitude: nextLng,
        address:
          [place.name, place.street].filter(Boolean).join(', ') ||
          values.address,
        city: place.city || place.subregion || values.city,
        state: place.region || values.state,
        postalCode: place.postalCode || values.postalCode,
        country: place.country || values.country,
      });
    } catch {
      // Coordinates still saved.
    }
  };

  const useGps = async () => {
    if (disabled || busy) return;
    setBusy(true);
    setError(undefined);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) {
        setError('Allow location access to pin this place.');
        return;
      }
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      await applyCoords(
        position.coords.latitude,
        position.coords.longitude,
        true,
      );
      setSource('gps');
    } catch {
      setError('Could not read GPS. Try outdoors or set on Google Map.');
    } finally {
      setBusy(false);
    }
  };

  const clearPin = () => {
    if (disabled || busy) return;
    onChange({ latitude: '', longitude: '' });
    setSource(null);
    setError(undefined);
  };

  return (
    <View style={styles.wrap}>
      <AppText variant="h3">{title}</AppText>
      <AppText variant="caption" color={palette.muted}>
        {required
          ? 'Required for nearby search. Set the pin on Google Map or GPS.'
          : 'Set the pin on Google Map so nearby search can find this place.'}
      </AppText>

      <LocationMapPreview
        latitude={pinned ? lat : undefined}
        longitude={pinned ? lng : undefined}
        editable={false}
        height={180}
      />

      <View
        style={[
          styles.statusCard,
          {
            backgroundColor: pinned ? palette.primarySoft : palette.surface,
            borderColor: pinned ? palette.primary : palette.border,
          },
        ]}>
        <View
          style={[
            styles.statusIcon,
            {
              backgroundColor: pinned
                ? 'rgba(255,107,107,0.22)'
                : palette.mist,
            },
          ]}>
          {busy ? (
            <ActivityIndicator color={palette.primary} />
          ) : (
            <Ionicons
              name={pinned ? 'navigate' : 'map-outline'}
              size={22}
              color={pinned ? palette.primary : palette.muted}
            />
          )}
        </View>
        <View style={styles.statusCopy}>
          <AppText variant="bodyStrong">
            {busy
              ? 'Getting location…'
              : pinned
                ? 'Location pinned'
                : 'No pin yet'}
          </AppText>
          <AppText variant="caption" color={palette.muted} numberOfLines={2}>
            {error
              ? error
              : pinned
                ? `${lat.toFixed(5)}, ${lng.toFixed(5)}${
                    source === 'gps'
                      ? ' · from GPS'
                      : source === 'map'
                        ? ' · from Google Map'
                        : ''
                  }`
                : 'Open Google Map to tap and place the pin'}
          </AppText>
        </View>
        {pinned && !busy ? (
          <Pressable onPress={clearPin} hitSlop={10}>
            <AppText variant="caption" color={palette.danger}>
              Clear
            </AppText>
          </Pressable>
        ) : null}
      </View>

      {error && !pinned ? (
        <AppText variant="caption" color={palette.danger}>
          {error}
        </AppText>
      ) : null}

      <Pressable
        onPress={() => {
          if (disabled || busy) return;
          setMapOpen(true);
        }}
        disabled={disabled || busy}
        style={({ pressed }) => [
          styles.primaryAction,
          {
            backgroundColor: palette.primary,
            opacity: disabled || busy ? 0.55 : pressed ? 0.9 : 1,
          },
        ]}>
        <Ionicons name="map" size={20} color={palette.onPrimary} />
        <AppText variant="bodyStrong" color={palette.onPrimary}>
          {pinned ? 'Adjust on Google Map' : 'Set on Google Map'}
        </AppText>
      </Pressable>

      <Pressable
        onPress={() => {
          void useGps();
        }}
        disabled={disabled || busy}
        style={({ pressed }) => [
          styles.secondaryAction,
          {
            backgroundColor: palette.surface,
            borderColor: palette.border,
            opacity: disabled || busy ? 0.55 : pressed ? 0.9 : 1,
          },
        ]}>
        <Ionicons name="locate" size={18} color={palette.ink} />
        <AppText variant="bodyStrong">
          {busy ? 'Locating…' : 'Use current GPS'}
        </AppText>
      </Pressable>

      <MapLocationPicker
        visible={mapOpen}
        initialLatitude={pinned ? lat : undefined}
        initialLongitude={pinned ? lng : undefined}
        onClose={() => setMapOpen(false)}
        onConfirm={(nextLat, nextLng) => {
          setMapOpen(false);
          setSource('map');
          setError(undefined);
          void applyCoords(nextLat, nextLng, true);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
  },
  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  statusIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  primaryAction: {
    minHeight: 48,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  secondaryAction: {
    minHeight: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
  },
});
