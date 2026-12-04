import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AppText,
  Screen,
  SecondaryButton,
  SettingsRow,
} from '@/src/components/ui';
import { useApp } from '@/src/context/AppProviders';
import { useTheme } from '@/src/context/ThemeProvider';
import { radius, spacing } from '@/src/theme/tokens';

export default function HostProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, logout } = useApp();
  const { palette, mode, toggleTheme, shadow } = useTheme();
  const [busy, setBusy] = useState(false);

  const signOut = async () => {
    setBusy(true);
    try {
      await logout();
      requestAnimationFrame(() => {
        router.replace('/');
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + spacing.md,
            paddingBottom: insets.bottom + spacing.lg,
          },
        ]}
        showsVerticalScrollIndicator={false}>
        <View
          style={[
            styles.card,
            shadow.soft,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}>
          <LinearGradient
            colors={[...palette.gradient]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.avatar}>
            <Ionicons name="storefront-outline" size={28} color={palette.onPrimary} />
          </LinearGradient>
          <AppText variant="h2">{user?.name ?? 'Host'}</AppText>
          {user?.businessName ? (
            <AppText variant="bodyStrong" color={palette.primary}>
              {user.businessName}
            </AppText>
          ) : null}
          <AppText color={palette.muted}>{user?.email}</AppText>
          <AppText variant="caption" color={palette.muted}>
            {user?.phone ? `${user.phone} · ` : ''}Host
          </AppText>
        </View>

        <View style={styles.section}>
          <AppText variant="label" color={palette.muted}>
            PREFERENCES
          </AppText>
          <SettingsRow
            icon={mode === 'dark' ? 'moon' : 'sunny'}
            label="Dark mode"
            value={mode === 'dark' ? 'Navy night theme' : 'Soft daylight theme'}
            switchValue={mode === 'dark'}
            onSwitch={() => toggleTheme()}
          />
        </View>

        <View style={styles.section}>
          <AppText variant="label" color={palette.muted}>
            HOSTING
          </AppText>
          <SettingsRow
            icon="business-outline"
            label="My spaces"
            value="Manage listings"
            onPress={() => router.push('/(host)/(tabs)/spaces')}
          />
          <SettingsRow
            icon="calendar-outline"
            label="Booking requests"
            value="Accept or decline bookings"
            onPress={() => router.push('/(host)/(tabs)/bookings')}
          />
        </View>

        <SecondaryButton label="Log out" onPress={signOut} disabled={busy} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  card: {
    borderRadius: radius.lg,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.xs,
    borderWidth: 1,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  section: { gap: spacing.sm },
});
