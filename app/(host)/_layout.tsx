import { Stack } from 'expo-router';

import { useTheme } from '@/src/context/ThemeProvider';
import { flowStackOptions } from '@/src/theme/navigation';

export default function HostLayout() {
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
        name="spaces/new"
        options={{ headerShown: true, title: 'New space', headerShadowVisible: false }}
      />
      <Stack.Screen
        name="spaces/[id]/edit"
        options={{ headerShown: true, title: 'Edit space', headerShadowVisible: false }}
      />
      <Stack.Screen
        name="spaces/[id]/reviews"
        options={{
          headerShown: true,
          title: 'Guest reviews',
          headerShadowVisible: false,
        }}
      />
      <Stack.Screen
        name="properties/index"
        options={{
          headerShown: true,
          title: 'Properties',
          headerShadowVisible: false,
        }}
      />
      <Stack.Screen
        name="properties/new"
        options={{
          headerShown: true,
          title: 'New property',
          headerShadowVisible: false,
        }}
      />
      <Stack.Screen
        name="properties/[id]/edit"
        options={{
          headerShown: true,
          title: 'Edit property',
          headerShadowVisible: false,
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
