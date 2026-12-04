import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';

import { AppText } from '@/src/components/ui';
import { useTheme } from '@/src/context/ThemeProvider';
import type { DaySchedule } from '@/src/types/models';
import { radius, spacing } from '@/src/theme/tokens';
import { formatDisplayDate, todayISODate } from '@/src/utils/dates';
import {
  isSelectableDate,
  nextOpenDate,
} from '@/src/utils/schedule';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

type Props = {
  label: string;
  value: string;
  onChange: (isoDate: string) => void;
  /** 0=Sun … 6=Sat. When set, closed weekdays are disabled. */
  availableDays?: number[];
  weeklyHours?: DaySchedule[];
  blockedDates?: string[];
};

function monthLabel(year: number, month: number): string {
  return new Date(year, month, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

function toISO(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function DatePickerField({
  label,
  value,
  onChange,
  availableDays,
  weeklyHours,
  blockedDates,
}: Props) {
  const { palette, shadow } = useTheme();
  const [open, setOpen] = useState(false);
  const availability = { availableDays, weeklyHours, blockedDates };
  const initial =
    value || nextOpenDate(todayISODate(), availability);
  const seed = new Date(`${(value || initial)}T12:00:00`);
  const [cursorYear, setCursorYear] = useState(seed.getFullYear());
  const [cursorMonth, setCursorMonth] = useState(seed.getMonth());

  const cells = useMemo(() => {
    const first = new Date(cursorYear, cursorMonth, 1);
    const startPad = first.getDay();
    const daysInMonth = new Date(cursorYear, cursorMonth + 1, 0).getDate();
    const items: { iso: string; day: number; inMonth: boolean }[] = [];

    for (let i = 0; i < startPad; i += 1) {
      items.push({ iso: '', day: 0, inMonth: false });
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      items.push({
        iso: toISO(cursorYear, cursorMonth, d),
        day: d,
        inMonth: true,
      });
    }
    while (items.length % 7 !== 0) {
      items.push({ iso: '', day: 0, inMonth: false });
    }
    return items;
  }, [cursorYear, cursorMonth]);

  const shiftMonth = (delta: number) => {
    const next = new Date(cursorYear, cursorMonth + delta, 1);
    setCursorYear(next.getFullYear());
    setCursorMonth(next.getMonth());
  };

  const openModal = () => {
    const base = value || nextOpenDate(todayISODate(), availability);
    const d = new Date(`${base}T12:00:00`);
    setCursorYear(d.getFullYear());
    setCursorMonth(d.getMonth());
    setOpen(true);
  };

  return (
    <>
      <Pressable
        onPress={openModal}
        style={[
          styles.field,
          {
            backgroundColor: palette.surface,
            borderColor: palette.border,
          },
        ]}>
        <View style={{ flex: 1, gap: 2 }}>
          <AppText variant="label" color={palette.muted}>
            {label}
          </AppText>
          <AppText variant="bodyStrong">
            {value ? formatDisplayDate(value) : 'Select date'}
          </AppText>
        </View>
        <Ionicons name="calendar-outline" size={20} color={palette.primary} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable
            style={[
              styles.sheet,
              shadow.card,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
            onPress={(e) => e.stopPropagation()}>
            <View style={styles.monthRow}>
              <Pressable onPress={() => shiftMonth(-1)} hitSlop={10} style={styles.navBtn}>
                <Ionicons name="chevron-back" size={20} color={palette.ink} />
              </Pressable>
              <AppText variant="h3">{monthLabel(cursorYear, cursorMonth)}</AppText>
              <Pressable onPress={() => shiftMonth(1)} hitSlop={10} style={styles.navBtn}>
                <Ionicons name="chevron-forward" size={20} color={palette.ink} />
              </Pressable>
            </View>

            <View style={styles.weekRow}>
              {WEEKDAYS.map((d) => (
                <AppText key={d} variant="caption" color={palette.muted} style={styles.weekCell}>
                  {d}
                </AppText>
              ))}
            </View>

            <View style={styles.grid}>
              {cells.map((cell, idx) => {
                if (!cell.inMonth) {
                  return <View key={`pad-${idx}`} style={styles.dayCell} />;
                }
                const enabled = isSelectableDate(cell.iso, availability);
                const selected = Boolean(value) && cell.iso === value;
                const blocked = Boolean(blockedDates?.includes(cell.iso));
                const closedHint =
                  !enabled &&
                  !blocked &&
                  Boolean(availableDays?.length || weeklyHours?.length) &&
                  !isSelectableDate(cell.iso, {
                    availableDays,
                    weeklyHours,
                  });
                return (
                  <Pressable
                    key={cell.iso}
                    disabled={!enabled}
                    onPress={() => {
                      onChange(cell.iso);
                      setOpen(false);
                    }}
                    style={[
                      styles.dayCell,
                      selected && { backgroundColor: palette.primary },
                      !enabled && { opacity: 0.35 },
                    ]}>
                    <AppText
                      variant="bodyStrong"
                      color={selected ? palette.onPrimary : palette.ink}
                      style={{ textAlign: 'center' }}>
                      {cell.day}
                    </AppText>
                    {blocked || closedHint ? (
                      <View
                        style={[
                          styles.dot,
                          {
                            backgroundColor: blocked
                              ? palette.warning
                              : palette.danger,
                          },
                        ]}
                      />
                    ) : null}
                  </Pressable>
                );
              })}
            </View>

            {(availableDays?.length || weeklyHours?.length || blockedDates?.length) ? (
              <AppText variant="caption" color={palette.muted} style={{ marginTop: spacing.sm }}>
                Closed and blocked dates can’t be selected.
              </AppText>
            ) : null}

            <Pressable
              onPress={() => {
                onChange(nextOpenDate(todayISODate(), availability));
                setOpen(false);
              }}
              style={{ marginTop: spacing.md }}>
              <AppText variant="bodyStrong" color={palette.primary}>
                Jump to next open day
              </AppText>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  field: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(7,9,15,0.55)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  sheet: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
  },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  navBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekRow: { flexDirection: 'row', marginBottom: spacing.xs },
  weekCell: { flex: 1, textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: {
    width: '14.2857%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 2,
  },
});
