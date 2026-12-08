import { Image as ExpoImage } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';

import { AnimatedScreen } from '@/src/components/AnimatedScreen';
import {
  AppText,
  LoadingState,
  PrimaryButton,
  SecondaryButton,
} from '@/src/components/ui';
import { useApp } from '@/src/context/AppProviders';
import { useTheme } from '@/src/context/ThemeProvider';
import { useAppSafeInsets } from '@/src/hooks/useAppSafeInsets';
import { spacing } from '@/src/theme/tokens';

const Image = ExpoImage as unknown as React.ComponentType<{
  source: number;
  style?: object;
  contentFit?: 'cover' | 'contain';
}>;

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useAppSafeInsets();
  const { user, isHydrated } = useApp();
  const { palette } = useTheme();
  // Prevent remount / user sync from yanking people back to home mid-flow.
  const didRedirect = useRef(false);

  useEffect(() => {
    if (!isHydrated || !user || didRedirect.current) return;
    didRedirect.current = true;
    if (user.role === 'host') {
      router.replace('/(host)/(tabs)/dashboard');
    } else {
      router.replace('/(booker)/(tabs)/explore');
    }
  }, [isHydrated, user, router]);

  if (user) {
    return (
      <AnimatedScreen>
        <LoadingState />
      </AnimatedScreen>
    );
  }

  return (
    <AnimatedScreen>
      <View
        style={[
          styles.content,
          {
            paddingTop: insets.top + spacing.xl,
            paddingBottom: insets.bottom + spacing.lg,
            backgroundColor: palette.canvas,
          },
        ]}>
        <View style={styles.heroBlock}>
          <Image
            source={require('../assets/images/offility-brand-mark.png')}
            style={styles.logo}
            contentFit="contain"
          />

          <AppText variant="title" style={styles.headline}>
            Workspace, Anytime.
          </AppText>
          <AppText variant="body" color={palette.muted} style={styles.sub}>
            Discover and book flexible workspaces nearby — or list yours and go live.
          </AppText>
        </View>

        <View style={styles.actions}>
          <PrimaryButton
            label="Log in"
            onPress={() => router.push('/(auth)/login')}
          />
          <SecondaryButton
            label="Create account"
            onPress={() => router.push('/(auth)/register')}
          />
        </View>
      </View>
    </AnimatedScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    justifyContent: 'space-between',
  },
  heroBlock: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.md,
  },
  logo: {
    width: '100%',
    height: 96,
    marginBottom: spacing.md,
  },
  headline: {
    maxWidth: 340,
  },
  sub: {
    maxWidth: 320,
  },
  actions: {
    gap: spacing.sm,
  },
});
