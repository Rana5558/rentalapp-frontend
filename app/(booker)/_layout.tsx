import { Stack } from 'expo-router';

import { useTheme } from '@/src/context/ThemeProvider';
import { flowStackOptions } from '@/src/theme/navigation';

export default function BookerLayout() {
  const { palette } = useTheme();

  return (
    <Stack
      screenOptions={{
        ...flowStackOptions,
        headerShown: false,
        contentStyle: { backgroundColor: palette.canvas },
        headerStyle: { backgroundColor: palette.canvas },
        headerTintColor: palette.ink,
        headerTitleStyle: { color: palette.ink },
      }}>
      <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
      <Stack.Screen
        name="search"
        options={{ headerShown: true, title: 'Search', headerShadowVisible: false }}
      />
      <Stack.Screen
        name="space/[id]"
        options={{ headerShown: true, title: 'Space', headerShadowVisible: false }}
      />
      <Stack.Screen
        name="reviews/[spaceId]"
        options={{
          headerShown: true,
          title: 'Guest reviews',
          headerShadowVisible: false,
        }}
      />
      <Stack.Screen
        name="booking/configure"
        options={{
          headerShown: true,
          title: 'Configure booking',
          headerShadowVisible: false,
        }}
      />
      <Stack.Screen
        name="booking/checkout"
        options={{ headerShown: true, title: 'Checkout', headerShadowVisible: false }}
      />
      <Stack.Screen
        name="booking/confirmation"
        options={{
          headerShown: true,
          title: 'Confirmed',
          headerShadowVisible: false,
          animation: 'fade',
        }}
      />
      <Stack.Screen
        name="booking-detail"
        options={{
          headerShown: true,
          title: 'Booking detail',
          headerShadowVisible: false,
        }}
      />
      <Stack.Screen
        name="write-review"
        options={{
          headerShown: true,
          title: 'Write a review',
          headerShadowVisible: false,
        }}
      />
      <Stack.Screen
        name="chat/[id]"
        options={{
          headerShown: true,
          title: 'Chat',
          headerShadowVisible: false,
        }}
      />
      <Stack.Screen
        name="notifications"
        options={{
          headerShown: true,
          title: 'Notifications',
          headerShadowVisible: false,
        }}
      />
    </Stack>
  );
}
