import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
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
import type { BookingStatus, Review } from '@/src/types/models';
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

function bookingEnded(date: string, endTime: string) {
  const end = new Date(`${date}T${endTime}:00`);
  if (Number.isNaN(end.getTime())) return false;
  return end.getTime() <= Date.now();
}

export default function BookerBookingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { palette, shadow } = useTheme();
  const { getBooking, getSpace, updateBookingStatus, refreshToken } = useApp();
  void refreshToken;
  const [busy, setBusy] = useState(false);
  const [chatBusy, setChatBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [existingReview, setExistingReview] = useState<Review | null | undefined>(
    undefined,
  );

  const booking = id ? getBooking(id) : undefined;
  const space = booking ? getSpace(booking.spaceId) : undefined;

  useEffect(() => {
    if (!booking) return;
    let cancelled = false;
    void marketplaceApi
      .getBookingReview(booking.id)
      .then((review) => {
        if (!cancelled) setExistingReview(review);
      })
      .catch(() => {
        if (!cancelled) setExistingReview(null);
      });
    return () => {
      cancelled = true;
    };
  }, [booking?.id, booking?.status]);

  if (!booking) {
    return (
      <Screen>
        <EmptyState
          title="Booking not found"
          actionLabel="Back to bookings"
          onAction={() => router.replace('/(booker)/(tabs)/bookings')}
        />
      </Screen>
    );
  }

  const cancelBooking = async () => {
    setBusy(true);
    setError(undefined);
    try {
      await updateBookingStatus(booking.id, 'cancelled');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not cancel booking');
    } finally {
      setBusy(false);
    }
  };

  const canCancel = booking.status === 'pending' || booking.status === 'confirmed';
  const canReview =
    !existingReview &&
    (booking.status === 'completed' ||
      (booking.status === 'confirmed' &&
        bookingEnded(booking.date, booking.endTime)));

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

        {space ? (
          <View
            style={[
              styles.card,
              shadow.soft,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}>
            <AppText variant="h3">Space details</AppText>
            <AppText color={palette.muted}>
              {space.address}, {space.city}
            </AppText>
            <AppText color={palette.muted}>Capacity: {space.capacity}</AppText>
          </View>
        ) : null}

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

        {existingReview ? (
          <View
            style={[
              styles.card,
              shadow.soft,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}>
            <AppText variant="h3">Your review</AppText>
            <AppText variant="bodyStrong" color={palette.primary}>
              {'★'.repeat(existingReview.rating)}
              {'☆'.repeat(5 - existingReview.rating)}
            </AppText>
            {existingReview.comment ? (
              <AppText color={palette.muted}>{existingReview.comment}</AppText>
            ) : null}
          </View>
        ) : null}

        {error ? (
          <AppText variant="caption" color={palette.danger}>
            {error}
          </AppText>
        ) : null}

        <PrimaryButton
          label={chatBusy ? 'Opening chat…' : 'Message host'}
          loading={chatBusy}
          onPress={() => {
            void (async () => {
              setChatBusy(true);
              setError(undefined);
              try {
                const conversation = await marketplaceApi.openConversation(
                  booking.id,
                );
                router.push({
                  pathname: '/(booker)/chat/[id]',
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

        {canReview ? (
          <PrimaryButton
            label="Write a review"
            onPress={() =>
              router.push({
                pathname: '/(booker)/write-review',
                params: { bookingId: booking.id },
              })
            }
          />
        ) : null}

        {canCancel ? (
          <SecondaryButton
            label={busy ? 'Cancelling…' : 'Cancel booking'}
            disabled={busy}
            onPress={() => {
              void cancelBooking();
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
});
