import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';

import { AccountSwitcherSheet } from '@/src/components/AccountSwitcherSheet';
import { ProfileAvatar } from '@/src/components/ProfileAvatar';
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
import { marketplaceApi } from '@/src/services/marketplaceApi';
import { radius, spacing } from '@/src/theme/tokens';
import type { NotificationPrefs } from '@/src/types/models';

export default function BookerProfileScreen() {
  const router = useRouter();
  const insets = useAppSafeInsets();
  const { user, logout, updateProfile } = useApp();
  const { palette, mode, toggleTheme, shadow } = useTheme();
  const [busy, setBusy] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [prefs, setPrefs] = useState<NotificationPrefs>({
    messages: true,
    bookings: true,
  });

  useEffect(() => {
    if (!user) return;
    void marketplaceApi
      .getNotificationPrefs()
      .then(setPrefs)
      .catch(() => undefined);
  }, [user?.id]);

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
    <Screen safeTop>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: spacing.md,
            paddingBottom: insets.bottom + 88,
          },
        ]}
        showsVerticalScrollIndicator={false}>
        <View style={[styles.card, shadow.soft, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <ProfileAvatar
            avatarUrl={user?.avatarUrl}
            editable={Boolean(user)}
            onChangeAvatar={async (avatarUrl) => {
              await updateProfile({ avatarUrl });
            }}
          />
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
          <SettingsRow
            icon="chatbubbles-outline"
            label="Messages"
            value="Chats about your bookings"
            onPress={() => router.push('/(booker)/(tabs)/messages')}
          />
          <SettingsRow
            icon="notifications-outline"
            label="Notification inbox"
            value="Booking and message alerts"
            onPress={() => router.push('/(booker)/notifications')}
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
          <SettingsRow
            icon="chatbubble-ellipses-outline"
            label="Message alerts"
            value="Notify when hosts reply"
            switchValue={prefs.messages}
            onSwitch={() => {
              const next = !prefs.messages;
              setPrefs((p) => ({ ...p, messages: next }));
              void marketplaceApi
                .updateNotificationPrefs({ messages: next })
                .catch(() => undefined);
            }}
          />
          <SettingsRow
            icon="calendar-outline"
            label="Booking alerts"
            value="Accept, reject, and status updates"
            switchValue={prefs.bookings}
            onSwitch={() => {
              const next = !prefs.bookings;
              setPrefs((p) => ({ ...p, bookings: next }));
              void marketplaceApi
                .updateNotificationPrefs({ bookings: next })
                .catch(() => undefined);
            }}
          />
          {Constants.appOwnership === 'expo' && Platform.OS === 'android' ? (
            <AppText variant="caption" color={palette.muted}>
              Push alerts are limited in Expo Go on Android. Use the in-app
              notification inbox, or a development build for full push.
            </AppText>
          ) : null}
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
  roleWrap: {
    marginTop: spacing.sm,
  },
  section: { gap: spacing.sm },
});
