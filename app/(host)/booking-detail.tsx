import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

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
import { marketplaceApi } from '@/src/services/marketplaceApi';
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

export default function HostBookingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { palette, shadow } = useTheme();
  const { getBooking, getSpace, updateBookingStatus, refreshToken } = useApp();
  void refreshToken;
  const [busy, setBusy] = useState(false);
  const [chatBusy, setChatBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const booking = id ? getBooking(id) : undefined;
  const space = booking ? getSpace(booking.spaceId) : undefined;

  if (!booking) {
    return (
      <Screen>
        <EmptyState
          title="Booking not found"
          actionLabel="Back to bookings"
          onAction={() => router.replace('/(host)/(tabs)/bookings')}
        />
      </Screen>
    );
  }

  const setStatus = async (status: BookingStatus) => {
    setBusy(true);
    setError(undefined);
    try {
      await updateBookingStatus(booking.id, status);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update booking');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <AppText variant="h1" style={styles.title} numberOfLines={2}>
            {space?.name ?? 'Space'}
          </AppText>
          <View style={styles.badgeWrap}>
            <StatusBadge label={booking.status} tone={statusTone(booking.status)} />
          </View>
        </View>

        <View
          style={[
            styles.card,
            shadow.soft,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}>
          <AppText variant="h3">Booker</AppText>
          <AppText>{booking.bookerName}</AppText>
          <AppText color={palette.muted}>{booking.bookerEmail}</AppText>
        </View>

        <View
          style={[
            styles.card,
            shadow.soft,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}>
          <Row label="Date" value={formatDisplayDate(booking.date)} />
          <Row label="Time" value={`${booking.startTime}–${booking.endTime}`} />
          <Row label="Duration" value={`${booking.durationHours} hours`} />
          <Row label="Base" value={formatMoney(booking.basePrice)} />
          <Row label="Service fee" value={formatMoney(booking.serviceFee)} />
          <Row label="Total" value={formatMoney(booking.totalPrice)} strong />
          <Row
            label="Payment"
            value={
              booking.paymentStatus === 'paid'
                ? 'Paid'
                : booking.paymentStatus === 'refunded'
                  ? 'Refunded'
                  : 'Unpaid'
            }
          />
        </View>

        {booking.notes ? (
          <View
            style={[
              styles.card,
              shadow.soft,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}>
            <AppText variant="h3">Notes</AppText>
            <AppText color={palette.muted}>{booking.notes}</AppText>
          </View>
        ) : null}

        {error ? (
          <AppText variant="caption" color={palette.danger}>
            {error}
          </AppText>
        ) : null}

        <SecondaryButton
          label={chatBusy ? 'Opening chat…' : 'Message guest'}
          disabled={chatBusy || busy}
          onPress={() => {
            void (async () => {
              setChatBusy(true);
              setError(undefined);
              try {
                const conversation = await marketplaceApi.openConversation(
                  booking.id,
                );
                router.push({
                  pathname: '/(host)/chat/[id]',
                  params: { id: conversation.id },
                });
              } catch (e) {
                setError(
                  e instanceof Error ? e.message : 'Could not open chat',
                );
              } finally {
                setChatBusy(false);
              }
            })();
          }}
        />

        {booking.status === 'pending' ? (
          <View style={styles.actions}>
            <PrimaryButton
              label="Accept booking"
              loading={busy}
              onPress={() => {
                void setStatus('confirmed');
              }}
            />
            <SecondaryButton
              label="Reject booking"
              disabled={busy}
              onPress={() => {
                void setStatus('rejected');
              }}
            />
          </View>
        ) : null}

        {booking.status === 'confirmed' ? (
          <PrimaryButton
            label="Mark as completed"
            loading={busy}
            onPress={() => {
              void setStatus('completed');
            }}
          />
        ) : null}

        <AppText variant="caption" color={palette.muted}>
          Booking ID: {booking.id}
        </AppText>
      </ScrollView>
    </Screen>
  );
}

function Row({
  label,
  value,
  strong,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  const { palette } = useTheme();
  return (
    <View style={styles.row}>
      <AppText color={palette.muted}>{label}</AppText>
      <AppText
        variant={strong ? 'bodyStrong' : 'body'}
        color={strong ? palette.primary : palette.ink}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
    minWidth: 0,
  },
  badgeWrap: {
    flexShrink: 0,
    marginTop: 4,
  },
  card: {
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  actions: { gap: spacing.sm },
});
