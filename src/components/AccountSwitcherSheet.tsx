import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { roleAccountLabel } from '@/src/components/RoleIndicator';
import { AppText, SecondaryButton, StatusBadge } from '@/src/components/ui';
import { useApp } from '@/src/context/AppProviders';
import { useFeedback } from '@/src/context/FeedbackProvider';
import { useTheme } from '@/src/context/ThemeProvider';
import { ApiError } from '@/src/services/apiClient';
import { fonts, radius, spacing } from '@/src/theme/tokens';
import type { UserRole } from '@/src/types/models';

type AccountOption = {
  role: UserRole;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
};

const ACCOUNT_OPTIONS: AccountOption[] = [
  {
    role: 'host',
    title: 'Host Account',
    description: 'List workspaces, manage requests, and welcome your community.',
    icon: 'storefront-outline',
  },
  {
    role: 'booker',
    title: 'User Account',
    description: 'Discover flexible workspaces nearby and book when you need them.',
    icon: 'person-outline',
  },
];

function homeRouteForRole(role: UserRole) {
  return role === 'host'
    ? '/(host)/(tabs)/dashboard'
    : '/(booker)/(tabs)/explore';
}

export function AccountSwitcherSheet({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, switchRole } = useApp();
  const { showNotice } = useFeedback();
  const { palette, shadow } = useTheme();
  const [switchingTo, setSwitchingTo] = useState<UserRole | null>(null);
  const [error, setError] = useState<string | null>(null);

  const activeRole = user?.role ?? 'booker';
  const busy = switchingTo != null;

  const handleClose = useCallback(() => {
    if (busy) return;
    setError(null);
    onClose();
  }, [busy, onClose]);

  const onSwitch = async (role: UserRole) => {
    if (!user || role === activeRole || busy) return;

    const allowed = user.roles?.length ? user.roles.includes(role) : true;
    if (!allowed) {
      setError('You do not have access to that account type');
      return;
    }

    setError(null);
    setSwitchingTo(role);

    try {
      await switchRole(role);
      setSwitchingTo(null);
      onClose();
      router.replace(homeRouteForRole(role));
      showNotice({
        title: 'Switched',
        message: `Now in ${roleAccountLabel(role)}.`,
        autoDismissMs: 1800,
        badge: roleAccountLabel(role),
      });
    } catch (e) {
      const message =
        e instanceof ApiError
          ? e.message
          : e instanceof Error
            ? e.message
            : 'Could not switch accounts. Please try again.';
      setError(message);
    } finally {
      setSwitchingTo(null);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={handleClose}>
      <View style={styles.root}>
        <Pressable
          style={[styles.backdrop, { backgroundColor: palette.overlay }]}
          onPress={handleClose}
          accessibilityRole="button"
          accessibilityLabel="Dismiss account switcher"
        />
        <View
          style={[
            styles.sheet,
            shadow.card,
            {
              backgroundColor: palette.surface,
              borderColor: palette.border,
              paddingBottom: Math.max(insets.bottom, spacing.md) + spacing.sm,
            },
          ]}>
          <View style={[styles.handle, { backgroundColor: palette.border }]} />

          <View style={styles.header}>
            <AppText variant="h2">Switch Account</AppText>
            <AppText variant="body" color={palette.muted}>
              Stay signed in — switch between Host and User modes.
            </AppText>
          </View>

          <View style={styles.options}>
            {ACCOUNT_OPTIONS.map((option) => {
              const isActive = option.role === activeRole && !busy;
              const isLoading = switchingTo === option.role;
              return (
                <Pressable
                  key={option.role}
                  disabled={option.role === activeRole || busy}
                  onPress={() => {
                    void onSwitch(option.role);
                  }}
                  accessibilityRole="button"
                  accessibilityState={{
                    disabled: option.role === activeRole || busy,
                    selected: option.role === activeRole,
                  }}
                  style={({ pressed }) => [
                    styles.card,
                    {
                      backgroundColor: isActive
                        ? palette.primarySoft
                        : palette.canvas,
                      borderColor: isActive ? palette.primary : palette.border,
                      opacity: busy && !isLoading ? 0.55 : 1,
                    },
                    pressed && !busy && option.role !== activeRole && { opacity: 0.92 },
                  ]}>
                  <View
                    style={[
                      styles.iconWrap,
                      {
                        backgroundColor: isActive
                          ? palette.surface
                          : palette.primarySoft,
                      },
                    ]}>
                    <Ionicons
                      name={option.icon}
                      size={22}
                      color={isActive ? palette.primary : palette.accent}
                    />
                  </View>

                  <View style={styles.cardBody}>
                    <AppText variant="h3">{option.title}</AppText>
                    <AppText variant="caption" color={palette.muted}>
                      {option.description}
                    </AppText>
                  </View>

                  {isLoading ? (
                    <ActivityIndicator color={palette.primary} />
                  ) : option.role === activeRole ? (
                    <StatusBadge label="Active" tone="primary" />
                  ) : (
                    <View
                      style={[
                        styles.switchChip,
                        { backgroundColor: palette.primary },
                      ]}>
                      <AppText
                        variant="label"
                        color={palette.onPrimary}
                        style={styles.switchChipLabel}>
                        Switch
                      </AppText>
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>

          {error ? (
            <AppText
              variant="caption"
              color={palette.danger}
              style={styles.feedback}>
              {error}
            </AppText>
          ) : null}

          <SecondaryButton
            label="Cancel"
            onPress={handleClose}
            disabled={busy}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
  },
  sheet: {
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderTopWidth: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    gap: spacing.md,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    marginBottom: spacing.xs,
  },
  header: {
    gap: spacing.xs,
  },
  options: {
    gap: spacing.sm,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    padding: spacing.md,
    minHeight: 80,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    flex: 1,
    gap: 4,
  },
  switchChip: {
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 7,
    minWidth: 64,
    alignItems: 'center',
  },
  switchChipLabel: {
    fontFamily: fonts.sansSemi,
  },
  feedback: {
    textAlign: 'center',
  },
});
