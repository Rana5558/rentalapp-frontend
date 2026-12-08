import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  RazorpayCheckout,
  type RazorpayCheckoutOrder,
  type RazorpaySuccessPayload,
} from '@/src/components/payments/RazorpayCheckout';
import {
  AppText,
  EmptyState,
  PrimaryButton,
  Screen,
} from '@/src/components/ui';
import { useApp } from '@/src/context/AppProviders';
import { useTheme } from '@/src/context/ThemeProvider';
import { marketplaceApi } from '@/src/services/marketplaceApi';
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
  const { getSpace, registerBooking, user } = useApp();
  const [busy, setBusy] = useState(false);
  const [payBusy, setPayBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [checkoutOrder, setCheckoutOrder] = useState<RazorpayCheckoutOrder | null>(
    null,
  );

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

  const finishPaidBooking = async (payload: RazorpaySuccessPayload) => {
    setPayBusy(true);
    setError(undefined);
    try {
      const booking = await marketplaceApi.verifyRazorpayPayment(payload);
      registerBooking(booking);
      setCheckoutOrder(null);
      router.replace({
        pathname: '/(booker)/booking/confirmation',
        params: { id: booking.id },
      });
    } catch (e) {
      const message =
        e instanceof Error ? e.message : 'Could not verify payment';
      setError(message);
    } finally {
      setPayBusy(false);
      setBusy(false);
    }
  };

  const startPayment = async () => {
    if (busy || payBusy) return;
    if (!user) {
      setError('Please log in to pay for your booking');
      router.push('/(auth)/login');
      return;
    }
    if (user.role !== 'booker') {
      setError('Switch to User Account to complete payment');
      return;
    }
    setBusy(true);
    setError(undefined);
    try {
      const order = await marketplaceApi.createRazorpayOrder({
        spaceId: space.id,
        date: params.date,
        startTime: params.startTime,
        endTime: params.endTime,
        notes: params.notes || undefined,
      });
      setCheckoutOrder({
        orderId: order.orderId,
        amount: order.amount,
        currency: order.currency,
        keyId: order.keyId,
        mock: order.mock,
        summary: {
          spaceName: order.summary.spaceName,
          totalPrice: order.summary.totalPrice,
        },
        prefill: order.prefill,
      });
    } catch (e) {
      const message =
        e instanceof Error ? e.message : 'Could not start payment';
      setError(
        /cancel|aborted/i.test(message)
          ? 'Connection interrupted. Please try again.'
          : message,
      );
    } finally {
      setBusy(false);
    }
  };

  const handleMockSuccess = async () => {
    if (!checkoutOrder) return;
    setPayBusy(true);
    setError(undefined);
    try {
      const payload = await marketplaceApi.mockCompleteRazorpay(
        checkoutOrder.orderId,
      );
      await finishPaidBooking(payload);
    } catch (e) {
      const message =
        e instanceof Error ? e.message : 'Mock payment failed';
      setError(message);
      setPayBusy(false);
    }
  };

  return (
    <Screen>
      <View style={styles.content}>
        <AppText variant="h1">Checkout</AppText>
        <AppText color={palette.muted}>
          Complete payment, then we send your booking request to the host.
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

        <View
          style={[
            styles.modePill,
            {
              backgroundColor: palette.primarySoft,
              borderColor: palette.primary,
            },
          ]}>
          <AppText variant="caption" color={palette.primary}>
            {checkoutOrder
              ? checkoutOrder.mock
                ? 'Local mock payment — no Razorpay keys configured'
                : 'Razorpay checkout — use a test card in the payment sheet'
              : 'Tap Pay to open checkout (mock if keys are missing)'}
          </AppText>
        </View>

        {error ? (
          <AppText variant="caption" color={palette.danger}>
            {error}
          </AppText>
        ) : null}

        <PrimaryButton
          label={`Pay ${formatMoney(summary.totalPrice)}`}
          onPress={() => {
            void startPayment();
          }}
          loading={busy}
        />
      </View>

      <RazorpayCheckout
        visible={!!checkoutOrder}
        order={checkoutOrder}
        busy={payBusy}
        onClose={() => {
          if (payBusy) return;
          setCheckoutOrder(null);
        }}
        onMockSuccess={() => {
          void handleMockSuccess();
        }}
        onRazorpaySuccess={(payload) => {
          void finishPaidBooking(payload);
        }}
        onError={(message) => {
          setError(message);
          setCheckoutOrder(null);
        }}
      />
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
  modePill: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
});
