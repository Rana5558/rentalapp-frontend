import { Stack } from 'expo-router';

import { useTheme } from '@/src/context/ThemeProvider';
import { fonts } from '@/src/theme/tokens';
import { authStackOptions } from '@/src/theme/navigation';

export default function AuthLayout() {
  const { palette } = useTheme();

  return (
    <Stack
      screenOptions={{
        ...authStackOptions,
        headerShadowVisible: false,
        headerTintColor: palette.ink,
        headerStyle: { backgroundColor: palette.canvas },
        headerTitleStyle: { fontFamily: fonts.sansSemi, color: palette.ink },
        contentStyle: { backgroundColor: palette.canvas },
      }}>
      <Stack.Screen name="login" options={{ title: 'Log in' }} />
      <Stack.Screen name="register" options={{ title: 'Sign up' }} />
      <Stack.Screen name="forgot-password" options={{ title: 'Reset password' }} />
      <Stack.Screen name="reset-password" options={{ title: 'New password' }} />
      <Stack.Screen name="role-select" options={{ title: 'Choose role' }} />
    </Stack>
  );
}
