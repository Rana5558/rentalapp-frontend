import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import {
  AppText,
  EmptyState,
  Screen,
  StatusBadge,
} from '@/src/components/ui';
import { useApp } from '@/src/context/AppProviders';
import { useTheme } from '@/src/context/ThemeProvider';
import { useAppSafeInsets } from '@/src/hooks/useAppSafeInsets';
import { TAB_SCROLL_BOTTOM_GAP } from '@/src/theme/tabs';
import { radius, spacing } from '@/src/theme/tokens';
import type { Booking, BookingStatus } from '@/src/types/models';
import { formatDisplayDate } from '@/src/utils/dates';
import { formatMoney } from '@/src/utils/pricing';

type TabKey = 'upcoming' | 'completed' | 'cancelled';

const TABS: { id: TabKey; label: string }[] = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
];

function matchesTab(status: BookingStatus, tab: TabKey): boolean {
  if (tab === 'upcoming') return status === 'pending' || status === 'confirmed';
  if (tab === 'completed') return status === 'completed';
  return status === 'cancelled' || status === 'rejected';
}

function statusTone(
  status: BookingStatus,
): 'neutral' | 'success' | 'warning' | 'danger' | 'primary' {
  if (status === 'confirmed' || status === 'completed') return 'success';
  if (status === 'pending') return 'warning';
  if (status === 'cancelled' || status === 'rejected') return 'danger';
  return 'neutral';
}

export default function BookerBookingsScreen() {
  const router = useRouter();
  const insets = useAppSafeInsets();
  const { palette } = useTheme();
  const { getBookerBookings, getSpace, refreshToken } = useApp();
  const [tab, setTab] = useState<TabKey>('upcoming');

  const bookings = useMemo(() => {
    void refreshToken;
    return getBookerBookings().filter((b) => matchesTab(b.status, tab));
  }, [getBookerBookings, refreshToken, tab]);

  return (
    <Screen>
      <View
        style={[
          styles.tabs,
          { backgroundColor: palette.mist, borderColor: palette.border },
        ]}>
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <Pressable
              key={t.id}
              onPress={() => setTab(t.id)}
              style={[
                styles.tab,
                active && {
                  backgroundColor: palette.surface,
                },
              ]}>
              <AppText
                variant="bodyStrong"
                color={active ? palette.primary : palette.muted}>
                {t.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + TAB_SCROLL_BOTTOM_GAP },
          bookings.length === 0 && styles.centered,
        ]}>
        {bookings.length === 0 ? (
          <EmptyState
            title={`No ${tab} bookings`}
            subtitle="When you book a workspace, it will show up here."
            actionLabel="Find workspaces"
            onAction={() => router.push('/(booker)/(tabs)/explore')}
          />
        ) : (
          bookings.map((booking) => (
            <BookingRow
              key={booking.id}
              booking={booking}
              spaceName={getSpace(booking.spaceId)?.name ?? 'Space'}
              onPress={() =>
                router.push({
                  pathname: '/(booker)/booking-detail',
                  params: { id: booking.id },
                })
              }
            />
          ))
        )}
      </ScrollView>
    </Screen>
  );
}

function BookingRow({
  booking,
  spaceName,
  onPress,
}: {
  booking: Booking;
  spaceName: string;
  onPress: () => void;
}) {
  const { palette, shadow } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.card,
        shadow.soft,
        { backgroundColor: palette.surface, borderColor: palette.border },
      ]}>
      <View style={styles.cardTop}>
        <AppText variant="h3" numberOfLines={1} style={{ flex: 1 }}>
          {spaceName}
        </AppText>
        <StatusBadge label={booking.status} tone={statusTone(booking.status)} />
      </View>
      <AppText variant="body" color={palette.muted}>
        {formatDisplayDate(booking.date)} · {booking.startTime}–{booking.endTime}
      </AppText>
      <AppText variant="bodyStrong" color={palette.primary}>
        {formatMoney(booking.totalPrice)}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    borderRadius: radius.md,
    padding: 4,
    gap: 4,
    borderWidth: 1,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.sm,
    flexGrow: 1,
  },
  centered: { justifyContent: 'center' },
  card: {
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.xs,
    borderWidth: 1,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
});
