import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';

import { marketplaceApi } from '@/src/services/marketplaceApi';

/** Expo Go on Android cannot use remote push / channels reliably (SDK 53+). */
function isExpoGo(): boolean {
  return Constants.appOwnership === 'expo';
}

try {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
} catch {
  // Native notifications module unavailable (e.g. some Expo Go builds).
}

async function ensureAndroidChannel() {
  if (Platform.OS !== 'android' || isExpoGo()) return;
  try {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Offility',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF6B6B',
    });
  } catch {
    // Channel setup can NPE in Expo Go / incomplete native builds — ignore.
  }
}

export async function registerForPushNotificationsAsync(): Promise<string | null> {
  try {
    // Remote push is unsupported in Expo Go on Android from SDK 53.
    if (Platform.OS === 'android' && isExpoGo()) {
      return null;
    }

    await ensureAndroidChannel();

    if (!Device.isDevice) {
      return null;
    }

    const { status: existing } = await Notifications.getPermissionsAsync();
    let finalStatus = existing;
    if (existing !== 'granted') {
      const asked = await Notifications.requestPermissionsAsync();
      finalStatus = asked.status;
    }
    if (finalStatus !== 'granted') {
      return null;
    }

    const projectId =
      Constants.easConfig?.projectId ??
      Constants.expoConfig?.extra?.eas?.projectId;
    if (!projectId || typeof projectId !== 'string') {
      return null;
    }

    const token = (
      await Notifications.getExpoPushTokenAsync({ projectId })
    ).data;
    return token;
  } catch {
    // Keep the app running; in-app notification inbox still works.
    return null;
  }
}

/** Registers push token after login and listens for taps. */
export function usePushNotifications(
  enabled: boolean,
  onOpenNotification?: (data: Record<string, unknown>) => void,
) {
  const responseListener = useRef<Notifications.EventSubscription | null>(
    null,
  );

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;

    void (async () => {
      try {
        const token = await registerForPushNotificationsAsync();
        if (cancelled || !token) return;
        await marketplaceApi.registerPushToken(token);
      } catch {
        // Ignore registration / network failures.
      }
    })();

    try {
      responseListener.current =
        Notifications.addNotificationResponseReceivedListener((response) => {
          const data = response.notification.request.content.data as Record<
            string,
            unknown
          >;
          onOpenNotification?.(data);
        });
    } catch {
      // Listener unavailable in this environment.
    }

    return () => {
      cancelled = true;
      try {
        responseListener.current?.remove();
      } catch {
        // ignore
      }
    };
  }, [enabled, onOpenNotification]);
}
