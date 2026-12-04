import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AccountSwitcherSheet } from '@/src/components/AccountSwitcherSheet';
import { RoleIndicator } from '@/src/components/RoleIndicator';
import {
  AppText,
  Screen,
  SecondaryButton,
  SettingsRow,
} from '@/src/components/ui';
import { useApp } from '@/src/context/AppProviders';
import { useTheme } from '@/src/context/ThemeProvider';
import { useAppSafeInsets } from '@/src/hooks/useAppSafeInsets';
import { radius, spacing } from '@/src/theme/tokens';

export default function BookerProfileScreen() {
  const router = useRouter();
  const insets = useAppSafeInsets();
  const { user, logout } = useApp();
  const { palette, mode, toggleTheme, shadow } = useTheme();
  const [busy, setBusy] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);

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
            paddingBottom: spacing.lg,
          },
        ]}
        showsVerticalScrollIndicator={false}>
        <View style={[styles.card, shadow.soft, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <LinearGradient
            colors={[...palette.gradient]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.avatar}>
            <Ionicons name="person" size={28} color={palette.onPrimary} />
          </LinearGradient>
          <AppText variant="h2">{user?.name ?? 'Guest'}</AppText>
          <AppText color={palette.muted}>{user?.email}</AppText>
          {user?.phone ? (
            <AppText variant="caption" color={palette.muted}>
              {user.phone}
            </AppText>
          ) : null}
          {user ? (
            <View style={styles.roleWrap}>
              <RoleIndicator role={user.role} />
            </View>
          ) : null}
        </View>

        <View style={styles.section}>
          <AppText variant="label" color={palette.muted}>
            ACCOUNT
          </AppText>
          <SettingsRow
            icon="swap-horizontal-outline"
            label="Switch Account"
            value="Use your own Host mode — same login, no other accounts"
            onPress={() => setSwitcherOpen(true)}
          />
          <SettingsRow
            icon="calendar-outline"
            label="My bookings"
            value="View upcoming and past trips"
            onPress={() => router.push('/(booker)/(tabs)/bookings')}
          />
          <SettingsRow
            icon="heart-outline"
            label="Saved spaces"
            value="Spaces you liked"
            onPress={() => router.push('/(booker)/(tabs)/saved')}
          />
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

        <SecondaryButton label="Log out" onPress={signOut} disabled={busy} />
      </ScrollView>

      <AccountSwitcherSheet
        visible={switcherOpen}
        onClose={() => setSwitcherOpen(false)}
      />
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
  roleWrap: {
    marginTop: spacing.sm,
  },
  section: { gap: spacing.sm },
});
