import { Ionicons } from '@expo/vector-icons';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import {
  AppText,
  PrimaryButton,
  Screen,
  SecondaryButton,
} from '@/src/components/ui';
import { useApp } from '@/src/context/AppProviders';
import { useTheme } from '@/src/context/ThemeProvider';
import { radius, spacing } from '@/src/theme/tokens';
import { formatDisplayDate } from '@/src/utils/dates';
import { formatMoney } from '@/src/utils/pricing';

export default function ConfirmationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { palette, shadow } = useTheme();
  const { getBooking, getSpace } = useApp();
  const booking = id ? getBooking(id) : undefined;
  const space = booking ? getSpace(booking.spaceId) : undefined;

  return (
    <Screen>
      <View style={styles.content}>
        <View
          style={[
            styles.iconWrap,
            { backgroundColor: palette.isDark ? 'rgba(61, 220, 151, 0.16)' : '#ECFDF3' },
          ]}>
          <Ionicons name="checkmark-circle" size={56} color={palette.success} />
        </View>
        <AppText variant="h1" style={{ textAlign: 'center' }}>
          Payment successful
        </AppText>
        <AppText color={palette.muted} style={{ textAlign: 'center' }}>
          Your payment is done. The host will accept or decline your booking
          request shortly.
        </AppText>

        {booking && space ? (
          <View
            style={[
              styles.card,
              shadow.soft,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}>
            <AppText variant="h3">{space.name}</AppText>
            <AppText color={palette.muted}>
              {formatDisplayDate(booking.date)} · {booking.startTime}–{booking.endTime}
            </AppText>
            <AppText variant="bodyStrong" color={palette.primary}>
              {formatMoney(booking.totalPrice)}
            </AppText>
            <AppText variant="caption" color={palette.muted}>
              Payment: done
              {booking.status === 'pending' ? ' · Waiting for host approval' : ` · ${booking.status}`}
            </AppText>
          </View>
        ) : null}

        <PrimaryButton
          label="View my bookings"
          onPress={() => router.replace('/(booker)/(tabs)/bookings')}
        />
        <Link href="/(booker)/(tabs)/explore" asChild>
          <SecondaryButton
            label="Keep exploring"
            onPress={() => router.replace('/(booker)/(tabs)/explore')}
          />
        </Link>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    padding: spacing.lg,
    gap: spacing.md,
    justifyContent: 'center',
  },
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    width: 88,
    height: 88,
    borderRadius: 44,
    marginBottom: spacing.sm,
  },
  card: {
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.xs,
    borderWidth: 1,
  },
});
