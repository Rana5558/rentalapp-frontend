import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';

import { AppText } from '@/src/components/ui';
import { useTheme } from '@/src/context/ThemeProvider';
import { radius, spacing } from '@/src/theme/tokens';
import { buildTimeSlots } from '@/src/utils/schedule';

type Props = {
  label: string;
  value: string;
  onChange: (time: string) => void;
  openTime?: string;
  closeTime?: string;
  stepMinutes?: number;
  /** For end-time pickers: include closeTime and enforce min start. */
  mode?: 'start' | 'end';
  minTime?: string;
  /** Keep this much room after a start slot (hours). */
  reserveHours?: number;
};

export function TimePickerField({
  label,
  value,
  onChange,
  openTime = '06:00',
  closeTime = '23:00',
  stepMinutes = 30,
  mode = 'start',
  minTime,
  reserveHours,
}: Props) {
  const { palette, shadow } = useTheme();
  const [open, setOpen] = useState(false);

  const slots = useMemo(
    () =>
      buildTimeSlots(openTime, closeTime, stepMinutes, {
        includeEnd: mode === 'end',
        minTime: mode === 'end' ? minTime : undefined,
        reserveHours:
          mode === 'start'
            ? (reserveHours ?? stepMinutes / 60)
            : 0,
      }),
    [openTime, closeTime, stepMinutes, mode, minTime, reserveHours],
  );

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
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
          <AppText variant="bodyStrong">{value || 'Select time'}</AppText>
        </View>
        <Ionicons name="time-outline" size={20} color={palette.primary} />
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
            <AppText variant="h3" style={{ marginBottom: spacing.xs }}>
              {label}
            </AppText>
            <AppText variant="caption" color={palette.muted} style={{ marginBottom: spacing.sm }}>
              {openTime}–{closeTime} · every {stepMinutes} min
            </AppText>

            {slots.length === 0 ? (
              <AppText color={palette.muted}>No valid times in this range.</AppText>
            ) : (
              <FlatList
                data={slots}
                keyExtractor={(item) => item}
                style={{ maxHeight: 320 }}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => {
                  const selected = item === value;
                  return (
                    <Pressable
                      onPress={() => {
                        onChange(item);
                        setOpen(false);
                      }}
                      style={[
                        styles.slot,
                        {
                          backgroundColor: selected
                            ? palette.primarySoft
                            : palette.mist,
                          borderColor: selected ? palette.primary : 'transparent',
                        },
                      ]}>
                      <AppText
                        variant="bodyStrong"
                        color={selected ? palette.primary : palette.ink}>
                        {item}
                      </AppText>
                      {selected ? (
                        <Ionicons name="checkmark-circle" size={18} color={palette.primary} />
                      ) : null}
                    </Pressable>
                  );
                }}
              />
            )}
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
    maxHeight: '75%',
  },
  slot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1.5,
    marginBottom: spacing.xs,
  },
});
