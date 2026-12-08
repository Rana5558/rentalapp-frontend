import * as Location from 'expo-location';
import { useCallback, useState } from 'react';

import type { GeoPoint } from '@/src/utils/geo';

type LocationState = {
  coords: GeoPoint | null;
  loading: boolean;
  error: string | null;
  permission: Location.PermissionStatus | null;
};

const initial: LocationState = {
  coords: null,
  loading: false,
  error: null,
  permission: null,
};

export function useUserLocation() {
  const [state, setState] = useState<LocationState>(initial);

  const requestAndLocate = useCallback(async (): Promise<GeoPoint | null> => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const current = await Location.getForegroundPermissionsAsync();
      let status = current.status;
      if (status !== Location.PermissionStatus.GRANTED) {
        const asked = await Location.requestForegroundPermissionsAsync();
        status = asked.status;
      }
      if (status !== Location.PermissionStatus.GRANTED) {
        setState({
          coords: null,
          loading: false,
          error: 'Location permission is required to find nearby workspaces.',
          permission: status,
        });
        return null;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const coords: GeoPoint = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };
      setState({
        coords,
        loading: false,
        error: null,
        permission: status,
      });
      return coords;
    } catch {
      setState({
        coords: null,
        loading: false,
        error: 'Could not read your GPS location. Try again outdoors or check settings.',
        permission: null,
      });
      return null;
    }
  }, []);

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  return {
    ...state,
    requestAndLocate,
    clearError,
  };
}
