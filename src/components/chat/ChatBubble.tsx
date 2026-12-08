import { StyleSheet, View } from 'react-native';

import { AppText } from '@/src/components/ui';
import { useTheme } from '@/src/context/ThemeProvider';
import { radius, spacing } from '@/src/theme/tokens';

export function ChatBubble({
  body,
  mine,
  time,
}: {
  body: string;
  mine: boolean;
  time: string;
  /** Kept optional for call-site compatibility; avatars are not shown on bubbles. */
  avatarUrl?: string;
  avatarInitial?: string;
}) {
  const { palette } = useTheme();
  const d = new Date(time);
  const label = Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <View style={[styles.wrap, mine ? styles.mine : styles.theirs]}>
      <View
        style={[
          styles.bubble,
          mine
            ? { backgroundColor: palette.primary }
            : {
                backgroundColor: palette.surface,
                borderColor: palette.border,
                borderWidth: 1,
              },
        ]}>
        <AppText color={mine ? palette.onPrimary : palette.ink}>{body}</AppText>
      </View>
      {label ? (
        <AppText
          variant="caption"
          color={palette.muted}
          style={mine ? styles.timeMine : styles.timeTheirs}>
          {label}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    maxWidth: '82%',
    marginVertical: 4,
    gap: 2,
  },
  mine: { alignSelf: 'flex-end', alignItems: 'flex-end' },
  theirs: { alignSelf: 'flex-start', alignItems: 'flex-start' },
  bubble: {
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  timeMine: { textAlign: 'right' },
  timeTheirs: { textAlign: 'left' },
});
