import { useFonts } from 'expo-font';
import { Stack, useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useCallback, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import 'react-native-reanimated';

import { AppProviders, useApp } from '@/src/context/AppProviders';
import { FeedbackProvider } from '@/src/context/FeedbackProvider';
import { ThemeProvider, useTheme } from '@/src/context/ThemeProvider';
import { ThemeFade } from '@/src/components/ThemeFade';
import { LoadingState, Screen } from '@/src/components/ui';
import { usePushNotifications } from '@/src/hooks/usePushNotifications';
import { appFonts } from '@/src/theme/fonts';
import { rootStackOptions } from '@/src/theme/navigation';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  anchor: 'index',
};

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const router = useRouter();
  const { isHydrated, user } = useApp();
  const { palette, mode, isReady: themeReady } = useTheme();
  const [fontsLoaded] = useFonts(appFonts);
  const ready = isHydrated && fontsLoaded && themeReady;

  const onOpenNotification = useCallback(
    (data: Record<string, unknown>) => {
      const role = user?.role === 'host' ? 'host' : 'booker';
      if (data.type === 'message' && typeof data.conversationId === 'string') {
        router.push(`/(${role})/chat/${data.conversationId}` as never);
        return;
      }
      if (data.type === 'booking' && typeof data.bookingId === 'string') {
        router.push({
          pathname: `/(${role})/booking-detail` as never,
          params: { id: data.bookingId },
        });
      }
    },
    [router, user?.role],
  );

  usePushNotifications(Boolean(user), onOpenNotification);

  useEffect(() => {
    if (ready) {
      SplashScreen.hideAsync();
    }
  }, [ready]);

  if (!ready) {
    return (
      <Screen>
        <LoadingState />
      </Screen>
    );
  }

  return (
    <ThemeFade>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          ...rootStackOptions,
          headerShadowVisible: false,
          headerStyle: { backgroundColor: palette.canvas },
          headerTintColor: palette.ink,
          headerTitleStyle: {
            fontFamily: 'Poppins_600SemiBold',
            color: palette.ink,
          },
          contentStyle: { backgroundColor: palette.canvas },
        }}>
        <Stack.Screen name="index" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="(booker)" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="(host)" options={{ headerShown: false, animation: 'fade' }} />
      </Stack>
    </ThemeFade>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppProviders>
          <FeedbackProvider>
            <RootNavigator />
          </FeedbackProvider>
        </AppProviders>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
