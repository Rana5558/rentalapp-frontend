import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AppText,
  PrimaryButton,
  Screen,
  SecondaryButton,
  SectionHeader,
  StatusBadge,
} from '@/src/components/ui';
import { useApp } from '@/src/context/AppProviders';
import { useTheme } from '@/src/context/ThemeProvider';
import { radius, spacing } from '@/src/theme/tokens';
import { formatDisplayDate } from '@/src/utils/dates';
import { formatMoney } from '@/src/utils/pricing';

export default function HostDashboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { palette, shadow } = useTheme();
  const { user, getHostSpaces, getHostBookings, refreshToken, apiError } = useApp();

  const spaces = useMemo(() => {
    void refreshToken;
    return getHostSpaces();
  }, [getHostSpaces, refreshToken]);

  const bookings = useMemo(() => {
    void refreshToken;
    return getHostBookings();
  }, [getHostBookings, refreshToken]);

  const pending = bookings.filter((b) => b.status === 'pending');
  const confirmed = bookings.filter((b) => b.status === 'confirmed');
  const published = spaces.filter((s) => s.status === 'published');

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + spacing.md,
            paddingBottom: insets.bottom + spacing.xl,
          },
        ]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <AppText variant="caption" color={palette.primary}>
            OFFILITY HOST
          </AppText>
          <AppText variant="h1">{user?.businessName ?? user?.name ?? 'Host'}</AppText>
          <AppText variant="body" color={palette.muted}>
            Manage your workspaces, requests, and confirmed bookings.
          </AppText>
        </View>

        {apiError ? (
          <AppText variant="caption" color={palette.danger}>
            {apiError}
          </AppText>
        ) : null}

        <View style={styles.stats}>
          <StatCard
            icon="business-outline"
            label="Published"
            value={String(published.length)}
          />
          <StatCard
            icon="hourglass-outline"
            label="Pending"
            value={String(pending.length)}
          />
          <StatCard
            icon="checkmark-circle-outline"
            label="Confirmed"
            value={String(confirmed.length)}
          />
        </View>

        <View style={styles.actions}>
          <PrimaryButton
            label="Add new space"
            onPress={() => router.push('/(host)/spaces/new')}
          />
          <SecondaryButton
            label="Manage bookings"
            onPress={() => router.push('/(host)/(tabs)/bookings')}
          />
        </View>

        <View style={{ gap: spacing.sm }}>
          <SectionHeader
            title="Pending requests"
            actionLabel={pending.length ? 'See all' : undefined}
            onAction={
              pending.length
                ? () => router.push('/(host)/(tabs)/bookings')
                : undefined
            }
          />
          {pending.length === 0 ? (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}>
              <AppText color={palette.muted}>No pending requests right now.</AppText>
            </View>
          ) : (
            pending.slice(0, 3).map((booking) => (
              <Pressable
                key={booking.id}
                style={({ pressed }) => [
                  styles.card,
                  shadow.soft,
                  {
                    backgroundColor: palette.surface,
                    borderColor: palette.border,
                  },
                  pressed && { opacity: 0.92 },
                ]}
                onPress={() =>
                  router.push({
                    pathname: '/(host)/booking-detail',
                    params: { id: booking.id },
                  })
                }>
                <View style={styles.cardTop}>
                  <AppText variant="h3">{booking.bookerName}</AppText>
                  <StatusBadge label="pending" tone="warning" />
                </View>
                <AppText color={palette.muted}>
                  {formatDisplayDate(booking.date)} · {booking.startTime}–{booking.endTime}
                </AppText>
                <AppText variant="bodyStrong" color={palette.primary}>
                  {formatMoney(booking.totalPrice)}
                </AppText>
              </Pressable>
            ))
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}) {
  const { palette, shadow } = useTheme();
  return (
    <View
      style={[
        styles.stat,
        shadow.soft,
        { backgroundColor: palette.surface, borderColor: palette.border },
      ]}>
      <View style={[styles.statIcon, { backgroundColor: palette.primarySoft }]}>
        <Ionicons name={icon} size={16} color={palette.primary} />
      </View>
      <AppText variant="h2">{value}</AppText>
      <AppText variant="caption" color={palette.muted}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.lg,
    gap: spacing.lg,
  },
  header: { gap: spacing.xs },
  stats: { flexDirection: 'row', gap: spacing.sm },
  stat: {
    flex: 1,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.xxs,
    borderWidth: 1,
  },
  statIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  actions: { gap: spacing.sm },
  emptyCard: {
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
  },
  card: {
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.xs,
    borderWidth: 1,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
});
