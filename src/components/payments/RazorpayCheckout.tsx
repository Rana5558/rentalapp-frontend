import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, PrimaryButton, SecondaryButton } from '@/src/components/ui';
import { useTheme } from '@/src/context/ThemeProvider';
import { radius, spacing } from '@/src/theme/tokens';
import { formatMoney } from '@/src/utils/pricing';

export type RazorpayCheckoutOrder = {
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
  mock: boolean;
  summary: {
    spaceName: string;
    totalPrice: number;
  };
  prefill: {
    name: string;
    email: string;
  };
};

export type RazorpaySuccessPayload = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type Props = {
  visible: boolean;
  order: RazorpayCheckoutOrder | null;
  busy?: boolean;
  onClose: () => void;
  onMockSuccess: () => void;
  onRazorpaySuccess: (payload: RazorpaySuccessPayload) => void;
  onError: (message: string) => void;
};

function buildCheckoutHtml(order: RazorpayCheckoutOrder): string {
  const options = {
    key: order.keyId,
    amount: order.amount,
    currency: order.currency,
    name: 'Offility',
    description: order.summary.spaceName,
    order_id: order.orderId,
    prefill: {
      name: order.prefill.name,
      email: order.prefill.email,
    },
    theme: { color: '#FF6B6B' },
  };

  return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
    <style>
      html, body { margin: 0; padding: 0; background: #F8F9FA; font-family: -apple-system, sans-serif; }
      .wrap { display: flex; align-items: center; justify-content: center; min-height: 100vh; color: #1D3557; }
    </style>
    <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
  </head>
  <body>
    <div class="wrap">Opening secure checkout…</div>
    <script>
      (function () {
        function post(payload) {
          window.ReactNativeWebView.postMessage(JSON.stringify(payload));
        }
        try {
          var options = ${JSON.stringify(options)};
          options.handler = function (response) {
            post({ type: 'success', response: response });
          };
          options.modal = {
            ondismiss: function () {
              post({ type: 'dismiss' });
            }
          };
          var rzp = new Razorpay(options);
          rzp.on('payment.failed', function (response) {
            var err = (response && response.error) || {};
            post({
              type: 'failed',
              message: err.description || err.reason || 'Payment failed'
            });
          });
          rzp.open();
        } catch (e) {
          post({ type: 'failed', message: (e && e.message) || 'Could not open Razorpay' });
        }
      })();
    </script>
  </body>
</html>`;
}

export function RazorpayCheckout({
  visible,
  order,
  busy,
  onClose,
  onMockSuccess,
  onRazorpaySuccess,
  onError,
}: Props) {
  const { palette } = useTheme();
  const insets = useSafeAreaInsets();
  const [webLoading, setWebLoading] = useState(true);

  const html = useMemo(
    () => (order && !order.mock ? buildCheckoutHtml(order) : ''),
    [order],
  );

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const data = JSON.parse(event.nativeEvent.data) as {
        type: string;
        response?: RazorpaySuccessPayload;
        message?: string;
      };
      if (data.type === 'success' && data.response) {
        onRazorpaySuccess(data.response);
        return;
      }
      if (data.type === 'dismiss') {
        onClose();
        return;
      }
      if (data.type === 'failed') {
        onError(data.message || 'Payment failed');
      }
    } catch {
      onError('Could not read payment response');
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}>
      <View
        style={[
          styles.sheet,
          {
            backgroundColor: palette.canvas,
            paddingTop: insets.top + spacing.sm,
            paddingBottom: insets.bottom + spacing.md,
          },
        ]}>
        <View style={styles.header}>
          <AppText variant="h2">Payment</AppText>
          <Pressable onPress={onClose} hitSlop={12} disabled={busy}>
            <AppText color={palette.primary}>Close</AppText>
          </Pressable>
        </View>

        {order?.mock ? (
          <View style={styles.mockBody}>
            <AppText variant="h3">Mock payment</AppText>
            <AppText color={palette.muted}>
              Razorpay keys are not set, so this is a local test payment. Your
              booking still completes after you confirm below. Add Razorpay test
              keys on the API for the real checkout sheet.
            </AppText>
            <View
              style={[
                styles.summary,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}>
              <AppText variant="bodyStrong">{order.summary.spaceName}</AppText>
              <AppText color={palette.primary}>
                {formatMoney(order.summary.totalPrice)}
              </AppText>
            </View>
            <PrimaryButton
              label={busy ? 'Confirming…' : 'Confirm mock payment'}
              onPress={onMockSuccess}
              loading={busy}
            />
            <SecondaryButton label="Cancel" onPress={onClose} disabled={!!busy} />
          </View>
        ) : order ? (
          <View style={styles.webWrap}>
            {(webLoading || busy) && (
              <View style={styles.loadingOverlay}>
                <ActivityIndicator color={palette.primary} />
                <AppText color={palette.muted}>
                  {busy ? 'Confirming payment…' : 'Loading Razorpay…'}
                </AppText>
              </View>
            )}
            <WebView
              originWhitelist={['*']}
              source={{ html }}
              onLoadEnd={() => setWebLoading(false)}
              onMessage={handleMessage}
              javaScriptEnabled
              domStorageEnabled
              startInLoadingState
              style={styles.webview}
            />
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  sheet: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  mockBody: {
    flex: 1,
    gap: spacing.md,
    paddingTop: spacing.md,
  },
  summary: {
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  webWrap: {
    flex: 1,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 2,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: 'rgba(248, 249, 250, 0.9)',
  },
});
