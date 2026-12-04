import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AppText,
  EmptyState,
  PrimaryButton,
  Screen,
  SecondaryButton,
  StatusBadge,
} from '@/src/components/ui';
import { useApp } from '@/src/context/AppProviders';
import { useTheme } from '@/src/context/ThemeProvider';
import { radius, spacing } from '@/src/theme/tokens';
import type { BookingStatus } from '@/src/types/models';
import { formatDisplayDate } from '@/src/utils/dates';
import { formatMoney } from '@/src/utils/pricing';

function statusTone(
  status: BookingStatus,
): 'neutral' | 'success' | 'warning' | 'danger' | 'primary' {
  if (status === 'confirmed' || status === 'completed') return 'success';
  if (status === 'pending') return 'warning';
  if (status === 'cancelled' || status === 'rejected') return 'danger';
  return 'neutral';
}

export default function HostBookingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { palette, shadow } = useTheme();
  const { getHostBookings, getSpace, updateBookingStatus, refreshToken } = useApp();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | undefined>();

  const bookings = useMemo(() => {
    void refreshToken;
    return getHostBookings();
  }, [getHostBookings, refreshToken]);

  const setStatus = async (id: string, status: BookingStatus) => {
    setBusyId(id);
    setError(undefined);
    try {
      await updateBookingStatus(id, status);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update booking');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + spacing.xl },
          bookings.length === 0 && styles.centered,
        ]}>
        {error ? (
          <AppText variant="caption" color={palette.danger}>
            {error}
          </AppText>
        ) : null}
        {bookings.length === 0 ? (
          <EmptyState
            title="No bookings yet"
            subtitle="When bookers request your spaces, they will appear here."
          />
        ) : (
          bookings.map((booking) => {
            const space = getSpace(booking.spaceId);
            return (
              <View
                key={booking.id}
                style={[
                  styles.card,
                  shadow.card,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}>
                <Pressable
                  onPress={() =>
                    router.push({
                      pathname: '/(host)/booking-detail',
                      params: { id: booking.id },
                    })
                  }>
                  <View style={styles.top}>
                    <AppText variant="h3" numberOfLines={1} style={{ flex: 1 }}>
                      {space?.name ?? 'Space'}
                    </AppText>
                    <StatusBadge
                      label={booking.status}
                      tone={statusTone(booking.status)}
                    />
                  </View>
                  <AppText color={palette.muted}>
                    {booking.bookerName} · {formatDisplayDate(booking.date)}
                  </AppText>
                  <AppText color={palette.muted}>
                    {booking.startTime}–{booking.endTime} ·{' '}
                    {formatMoney(booking.totalPrice)}
                  </AppText>
                </Pressable>

                {booking.status === 'pending' ? (
                  <View style={styles.actions}>
                    <View style={{ flex: 1 }}>
                      <PrimaryButton
                        label="Accept"
                        loading={busyId === booking.id}
                        onPress={() => {
                          void setStatus(booking.id, 'confirmed');
                        }}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <SecondaryButton
                        label="Reject"
                        disabled={busyId === booking.id}
                        onPress={() => {
                          void setStatus(booking.id, 'rejected');
                        }}
                      />
                    </View>
                  </View>
                ) : null}
              </View>
            );
          })
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    gap: spacing.md,
    flexGrow: 1,
  },
  centered: { justifyContent: 'center' },
  card: {
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.xs,
    borderWidth: 1,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
});
