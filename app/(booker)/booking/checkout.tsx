import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  AppText,
  EmptyState,
  PrimaryButton,
  Screen,
} from '@/src/components/ui';
import { useApp } from '@/src/context/AppProviders';
import { useTheme } from '@/src/context/ThemeProvider';
import { radius, spacing } from '@/src/theme/tokens';
import { formatDisplayDate } from '@/src/utils/dates';
import {
  calcDurationHours,
  calcPaymentSummary,
  formatMoney,
} from '@/src/utils/pricing';

export default function CheckoutScreen() {
  const params = useLocalSearchParams<{
    spaceId: string;
    date: string;
    startTime: string;
    endTime: string;
    notes?: string;
  }>();
  const router = useRouter();
  const { palette, shadow } = useTheme();
  const { getSpace, createBooking, user } = useApp();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const space = params.spaceId ? getSpace(params.spaceId) : undefined;
  const duration = calcDurationHours(params.startTime ?? '', params.endTime ?? '');
  const summary = useMemo(() => {
    if (!space || duration <= 0) return null;
    return calcPaymentSummary(space, duration);
  }, [space, duration]);

  if (!space || !params.date || !params.startTime || !params.endTime || !summary) {
    return (
      <Screen>
        <EmptyState
          title="Missing booking details"
          subtitle="Go back and configure your booking again."
          actionLabel="Go back"
          onAction={() => router.back()}
        />
      </Screen>
    );
  }

  const confirmBooking = async () => {
    if (!user) {
      setError('Please log in to confirm your booking');
      router.push('/(auth)/login');
      return;
    }
    setBusy(true);
    setError(undefined);
    try {
      const booking = await createBooking({
        spaceId: space.id,
        date: params.date,
        startTime: params.startTime,
        endTime: params.endTime,
        notes: params.notes || undefined,
      });
      router.replace({
        pathname: '/(booker)/booking/confirmation',
        params: { id: booking.id },
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not create booking');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <View style={styles.content}>
        <AppText variant="h1">Checkout</AppText>
        <AppText color={palette.muted}>
          Review your details and submit a booking request. The host will confirm your
          reservation.
        </AppText>

        <View
          style={[
            styles.card,
            shadow.soft,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}>
          <AppText variant="h3">{space.name}</AppText>
          <AppText color={palette.muted}>
            {formatDisplayDate(params.date)} · {params.startTime}–{params.endTime}
          </AppText>
          <AppText color={palette.muted}>{duration} hours</AppText>
          {params.notes ? (
            <AppText variant="caption" color={palette.muted}>
              Notes: {params.notes}
            </AppText>
          ) : null}

          <View style={[styles.divider, { backgroundColor: palette.border }]} />
          <Row label="Base price" value={formatMoney(summary.basePrice)} />
          <Row label="Service fee" value={formatMoney(summary.serviceFee)} />
          <Row label="Total" value={formatMoney(summary.totalPrice)} strong />
        </View>

        {error ? (
          <AppText variant="caption" color={palette.danger}>
            {error}
          </AppText>
        ) : null}

        <PrimaryButton
          label="Confirm booking"
          onPress={() => {
            void confirmBooking();
          }}
          loading={busy}
        />
      </View>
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
    flex: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  card: {
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
    borderWidth: 1,
  },
  divider: {
    height: 1,
    marginVertical: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
