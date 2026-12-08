import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { DatePickerField } from '@/src/components/DatePickerField';
import { TimePickerField } from '@/src/components/TimePickerField';
import {
  AppText,
  EmptyState,
  PrimaryButton,
  Screen,
  TextField,
} from '@/src/components/ui';
import { useApp } from '@/src/context/AppProviders';
import { useTheme } from '@/src/context/ThemeProvider';
import { radius, spacing } from '@/src/theme/tokens';
import { todayISODate } from '@/src/utils/dates';
import {
  calcDurationHours,
  calcPaymentSummary,
  formatMoney,
  formatPriceLabel,
  parseTimeToMinutes,
} from '@/src/utils/pricing';
import {
  autoEndTime,
  buildTimeSlots,
  ensureEndAfterStart,
  getHoursForDate,
  isSelectableDate,
  nextOpenDate,
  pickStepMinutes,
} from '@/src/utils/schedule';

export default function ConfigureBookingScreen() {
  const params = useLocalSearchParams<{ spaceId: string }>();
  const spaceId =
    typeof params.spaceId === 'string'
      ? params.spaceId
      : Array.isArray(params.spaceId)
        ? params.spaceId[0]
        : undefined;
  const router = useRouter();
  const { palette, shadow } = useTheme();
  const { getSpace, searchFilters, user } = useApp();
  const space = spaceId ? getSpace(spaceId) : undefined;

  const minHours = space?.minimumDurationHours ?? 1;
  const step = pickStepMinutes(minHours);
  const availability = {
    availableDays: space?.availableDays,
    weeklyHours: space?.weeklyHours,
    blockedDates: space?.blockedDates,
  };

  const initialDate = useMemo(() => {
    const preferred = searchFilters.date || todayISODate();
    return isSelectableDate(preferred, availability)
      ? preferred
      : nextOpenDate(preferred, availability);
  }, [searchFilters.date, space?.id]);

  const [date, setDate] = useState(initialDate);
  const dayHours = space ? getHoursForDate(space, date) : null;
  const openTime = dayHours?.openTime || space?.openTime || '09:00';
  const closeTime = dayHours?.closeTime || space?.closeTime || '18:00';

  const startSlots = useMemo(
    () =>
      buildTimeSlots(openTime, closeTime, step, {
        includeEnd: false,
        reserveHours: minHours,
      }),
    [openTime, closeTime, step, minHours],
  );

  const clampStart = (time: string) => {
    if (startSlots.includes(time)) return time;
    return startSlots[0] ?? openTime;
  };

  const [startTime, setStartTime] = useState(() =>
    clampStart(searchFilters.startTime || '10:00'),
  );
  const [endTime, setEndTime] = useState(() =>
    autoEndTime(
      clampStart(searchFilters.startTime || '10:00'),
      minHours,
      closeTime,
    ),
  );
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    const nextStart = startSlots.includes(startTime)
      ? startTime
      : (startSlots[0] ?? openTime);
    if (nextStart !== startTime) {
      setStartTime(nextStart);
      setEndTime(autoEndTime(nextStart, minHours, closeTime));
      return;
    }
    setEndTime((prev) => ensureEndAfterStart(nextStart, prev, minHours, closeTime));
  }, [date, openTime, closeTime, minHours, startSlots]);

  const duration = useMemo(
    () => calcDurationHours(startTime, endTime),
    [startTime, endTime],
  );

  const summary = useMemo(() => {
    if (!space || duration <= 0) return null;
    return calcPaymentSummary(space, duration);
  }, [space, duration]);

  if (!space) {
    return (
      <Screen>
        <EmptyState
          title="Space not found"
          actionLabel="Go back"
          onAction={() => router.back()}
        />
      </Screen>
    );
  }

  const onDateChange = (next: string) => {
    setDate(next);
    setError(undefined);
  };

  const onStartChange = (nextStart: string) => {
    setStartTime(nextStart);
    setEndTime(autoEndTime(nextStart, minHours, closeTime));
    setError(undefined);
  };

  const onEndChange = (nextEnd: string) => {
    if (parseTimeToMinutes(nextEnd) <= parseTimeToMinutes(startTime)) {
      setError('End time must be after start time');
      setEndTime(autoEndTime(startTime, minHours, closeTime));
      return;
    }
    setEndTime(ensureEndAfterStart(startTime, nextEnd, minHours, closeTime));
    setError(undefined);
  };

  const continueCheckout = () => {
    if (!user) {
      setError('Please log in as a booker to continue');
      router.push('/(auth)/login');
      return;
    }
    if (user.role !== 'booker') {
      setError('Only booker accounts can create bookings');
      return;
    }
    if (!isSelectableDate(date, availability) || !dayHours) {
      setError('Pick an open day for this space');
      return;
    }
    if (duration <= 0) {
      setError('End time must be after start time');
      return;
    }
    if (duration < minHours) {
      setError(`Minimum duration is ${minHours} hour(s)`);
      return;
    }
    if (
      parseTimeToMinutes(startTime) < parseTimeToMinutes(openTime) ||
      parseTimeToMinutes(endTime) > parseTimeToMinutes(closeTime)
    ) {
      setError(`Hours are ${openTime}–${closeTime}`);
      return;
    }
    setError(undefined);
    router.push({
      pathname: '/(booker)/booking/checkout',
      params: {
        spaceId: space.id,
        date,
        startTime,
        endTime,
        notes,
      },
    });
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <AppText variant="h2">{space.name}</AppText>
        <AppText color={palette.muted}>
          {formatPriceLabel(space.price, space.pricingType)} · {space.city}
        </AppText>
        <AppText variant="caption" color={palette.muted}>
          {dayHours
            ? `Open ${openTime}–${closeTime} on this day`
            : 'Closed or blocked on this day'}
          {minHours ? ` · Min ${minHours}h` : ''}
        </AppText>

        <DatePickerField
          label="Date"
          value={date}
          onChange={onDateChange}
          availableDays={space.availableDays}
          weeklyHours={space.weeklyHours}
          blockedDates={space.blockedDates}
        />

        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <TimePickerField
              label="Start time"
              value={startTime}
              onChange={onStartChange}
              openTime={openTime}
              closeTime={closeTime}
              stepMinutes={step}
              mode="start"
              reserveHours={minHours}
            />
          </View>
          <View style={{ flex: 1 }}>
            <TimePickerField
              label="End time"
              value={endTime}
              onChange={onEndChange}
              openTime={openTime}
              closeTime={closeTime}
              stepMinutes={step}
              mode="end"
              minTime={autoEndTime(startTime, minHours, closeTime)}
            />
          </View>
        </View>

        <TextField
          label="Notes (optional)"
          value={notes}
          onChangeText={setNotes}
          multiline
          style={{ minHeight: 80, textAlignVertical: 'top' }}
          placeholder="Setup needs, headcount, etc."
        />

        <View
          style={[
            styles.summary,
            shadow.soft,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}>
          <AppText variant="h3">Estimate</AppText>
          <Row label="Duration" value={duration > 0 ? `${duration} hours` : '—'} />
          <Row
            label="Base"
            value={summary ? formatMoney(summary.basePrice) : '—'}
          />
          <Row
            label="Service fee"
            value={summary ? formatMoney(summary.serviceFee) : '—'}
          />
          <Row
            label="Total"
            value={summary ? formatMoney(summary.totalPrice) : '—'}
            strong
          />
        </View>

        {error ? (
          <AppText variant="caption" color={palette.danger}>
            {error}
          </AppText>
        ) : null}

        <PrimaryButton label="Continue to checkout" onPress={continueCheckout} />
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
    <View style={styles.metaRow}>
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
  row: { flexDirection: 'row', gap: spacing.sm },
  summary: {
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.xs,
    borderWidth: 1,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
