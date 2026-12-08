import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { KeyboardForm } from '@/src/components/KeyboardForm';
import {
  AppText,
  PrimaryButton,
  Screen,
  TextField,
} from '@/src/components/ui';
import { useApp } from '@/src/context/AppProviders';
import { useTheme } from '@/src/context/ThemeProvider';
import { ApiError } from '@/src/services/apiClient';
import { marketplaceApi } from '@/src/services/marketplaceApi';
import { radius, spacing } from '@/src/theme/tokens';

export default function WriteReviewScreen() {
  const router = useRouter();
  const { palette } = useTheme();
  const { getBooking, getSpace, refreshAll } = useApp();
  const params = useLocalSearchParams<{ bookingId?: string }>();
  const booking = params.bookingId ? getBooking(params.bookingId) : undefined;
  const space = booking ? getSpace(booking.spaceId) : undefined;

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!done) return;
    const timer = setTimeout(() => {
      router.back();
    }, 1600);
    return () => clearTimeout(timer);
  }, [done, router]);

  const submit = async () => {
    if (!booking) {
      setError('Booking not found');
      return;
    }
    setBusy(true);
    setError(undefined);
    try {
      await marketplaceApi.createReview({
        bookingId: booking.id,
        rating,
        comment: comment.trim(),
      });
      void refreshAll().catch(() => undefined);
      setDone(true);
    } catch (e) {
      setError(
        e instanceof ApiError
          ? e.message
          : e instanceof Error
            ? e.message
            : 'Could not submit review',
      );
    } finally {
      setBusy(false);
    }
  };

  if (!booking) {
    return (
      <Screen>
        <View style={styles.pad}>
          <AppText variant="h2">Booking not found</AppText>
          <PrimaryButton label="Go back" onPress={() => router.back()} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <KeyboardForm>
        <AppText variant="h1">
          {done ? 'Thanks for your review' : 'Write a review'}
        </AppText>
        <AppText variant="body" color={palette.muted}>
          {space?.name ?? 'Workspace'} · {booking.date}
        </AppText>

        {done ? (
          <View
            style={[
              styles.success,
              {
                backgroundColor: palette.isDark
                  ? 'rgba(61, 220, 151, 0.14)'
                  : '#ECFDF5',
              },
            ]}>
            <AppText variant="bodyStrong" color={palette.success}>
              Review submitted
            </AppText>
            <AppText color={palette.muted}>
              {'★'.repeat(rating)}
              {'☆'.repeat(5 - rating)} · updating the space rating
            </AppText>
            <PrimaryButton label="Back to booking" onPress={() => router.back()} />
          </View>
        ) : (
          <>
            <AppText variant="label" color={palette.muted}>
              Your rating
            </AppText>
            <View style={styles.stars}>
              {[1, 2, 3, 4, 5].map((value) => (
                <Pressable
                  key={value}
                  onPress={() => setRating(value)}
                  hitSlop={6}
                  style={styles.starBtn}>
                  <Ionicons
                    name={value <= rating ? 'star' : 'star-outline'}
                    size={32}
                    color={palette.primary}
                  />
                </Pressable>
              ))}
            </View>

            <TextField
              label="Comment (optional)"
              value={comment}
              onChangeText={setComment}
              multiline
              placeholder="How was the workspace?"
            />

            {error ? (
              <AppText variant="caption" color={palette.danger}>
                {error}
              </AppText>
            ) : null}

            <PrimaryButton
              label="Submit review"
              loading={busy}
              onPress={() => {
                void submit();
              }}
            />
          </>
        )}
      </KeyboardForm>
    </Screen>
  );
}

const styles = StyleSheet.create({
  pad: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  stars: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  starBtn: {
    padding: 4,
    borderRadius: radius.sm,
  },
  success: {
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.sm,
  },
});
