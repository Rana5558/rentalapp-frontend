import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import MapView, {
  Marker,
  PROVIDER_GOOGLE,
  type Region,
} from 'react-native-maps';

import { AppText, PrimaryButton, SecondaryButton } from '@/src/components/ui';
import { useTheme } from '@/src/context/ThemeProvider';
import { useAppSafeInsets } from '@/src/hooks/useAppSafeInsets';
import { radius, spacing } from '@/src/theme/tokens';

const FALLBACK: Region = {
  latitude: 30.7046,
  longitude: 76.7179,
  latitudeDelta: 0.04,
  longitudeDelta: 0.04,
};

type Props = {
  visible: boolean;
  initialLatitude?: number;
  initialLongitude?: number;
  onClose: () => void;
  onConfirm: (latitude: number, longitude: number) => void;
};

export function MapLocationPicker({
  visible,
  initialLatitude,
  initialLongitude,
  onClose,
  onConfirm,
}: Props) {
  const { palette } = useTheme();
  const insets = useAppSafeInsets();
  const mapRef = useRef<MapView | null>(null);
  const hasInitial =
    initialLatitude != null &&
    initialLongitude != null &&
    Number.isFinite(initialLatitude) &&
    Number.isFinite(initialLongitude);

  const [pin, setPin] = useState<{ latitude: number; longitude: number } | null>(
    hasInitial
      ? { latitude: initialLatitude!, longitude: initialLongitude! }
      : null,
  );
  const [locating, setLocating] = useState(false);
  const [hint, setHint] = useState('Tap the map to drop a pin');

  useEffect(() => {
    if (!visible) return;
    if (hasInitial) {
      setPin({ latitude: initialLatitude!, longitude: initialLongitude! });
      setHint('Drag the pin or tap elsewhere to move it');
      return;
    }
    setPin(null);
    setHint('Tap the map to drop a pin');
  }, [visible, hasInitial, initialLatitude, initialLongitude]);

  const region = useMemo<Region>(() => {
    if (!pin) return FALLBACK;
    return {
      latitude: pin.latitude,
      longitude: pin.longitude,
      latitudeDelta: 0.012,
      longitudeDelta: 0.012,
    };
  }, [pin]);

  useEffect(() => {
    if (!visible || !pin || !mapRef.current) return;
    mapRef.current.animateToRegion(region, 280);
  }, [visible, pin?.latitude, pin?.longitude]);

  const goToMyLocation = async () => {
    setLocating(true);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) {
        setHint('Allow location access to jump to your GPS');
        return;
      }
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const next = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };
      setPin(next);
      setHint('Pin set from your GPS — confirm when ready');
      mapRef.current?.animateToRegion(
        { ...next, latitudeDelta: 0.012, longitudeDelta: 0.012 },
        300,
      );
    } catch {
      setHint('Could not read GPS. Tap the map instead.');
    } finally {
      setLocating(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}>
      <View style={[styles.root, { backgroundColor: palette.canvas }]}>
        <View
          style={[
            styles.header,
            {
              paddingTop: insets.top + spacing.sm,
              borderBottomColor: palette.border,
              backgroundColor: palette.surface,
            },
          ]}>
          <Pressable onPress={onClose} hitSlop={10} style={styles.headerBtn}>
            <Ionicons name="close" size={22} color={palette.ink} />
          </Pressable>
          <View style={styles.headerCopy}>
            <AppText variant="h3">Set on Google Map</AppText>
            <AppText variant="caption" color={palette.muted} numberOfLines={1}>
              {hint}
            </AppText>
          </View>
          <Pressable
            onPress={() => {
              void goToMyLocation();
            }}
            hitSlop={10}
            style={styles.headerBtn}
            disabled={locating}>
            {locating ? (
              <ActivityIndicator color={palette.primary} />
            ) : (
              <Ionicons name="locate" size={22} color={palette.primary} />
            )}
          </Pressable>
        </View>

        {Platform.OS === 'web' ? (
          <View style={styles.webFallback}>
            <AppText color={palette.muted}>
              Map picker works on the mobile app.
            </AppText>
          </View>
        ) : (
          <MapView
            ref={mapRef}
            style={styles.map}
            provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
            initialRegion={region}
            showsUserLocation
            showsMyLocationButton={false}
            rotateEnabled={false}
            pitchEnabled={false}
            onPress={(event) => {
              const { latitude, longitude } = event.nativeEvent.coordinate;
              setPin({ latitude, longitude });
              setHint('Pin placed — drag to fine-tune, then confirm');
            }}>
            {pin ? (
              <Marker
                coordinate={pin}
                pinColor="#FF6B6B"
                draggable
                onDragEnd={(event) => {
                  const { latitude, longitude } = event.nativeEvent.coordinate;
                  setPin({ latitude, longitude });
                  setHint('Pin updated — confirm to save');
                }}
              />
            ) : null}
          </MapView>
        )}

        <View
          style={[
            styles.footer,
            {
              paddingBottom: insets.bottom + spacing.md,
              backgroundColor: palette.surface,
              borderTopColor: palette.border,
            },
          ]}>
          {pin ? (
            <AppText variant="caption" color={palette.muted}>
              {pin.latitude.toFixed(5)}, {pin.longitude.toFixed(5)}
            </AppText>
          ) : (
            <AppText variant="caption" color={palette.muted}>
              Tap anywhere on the map to set the location
            </AppText>
          )}
          <PrimaryButton
            label="Use this location"
            disabled={!pin}
            onPress={() => {
              if (!pin) return;
              onConfirm(pin.latitude, pin.longitude);
            }}
          />
          <SecondaryButton label="Cancel" onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCopy: { flex: 1, minWidth: 0, gap: 2 },
  map: { flex: 1 },
  webFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  footer: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
