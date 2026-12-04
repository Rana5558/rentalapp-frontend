import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/src/components/ui';
import { useTheme } from '@/src/context/ThemeProvider';
import { radius, spacing } from '@/src/theme/tokens';
import type { UserRole } from '@/src/types/models';

export function roleAccountLabel(role: UserRole): string {
  return role === 'host' ? 'Host Account' : 'User Account';
}

export function RoleIndicator({
  role,
  compact = false,
}: {
  role: UserRole;
  compact?: boolean;
}) {
  const { palette } = useTheme();
  const isHost = role === 'host';

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: isHost ? palette.accentSoft : palette.primarySoft,
          borderColor: isHost
            ? 'rgba(29, 53, 87, 0.16)'
            : 'rgba(255, 107, 107, 0.22)',
        },
        compact && styles.compact,
      ]}>
      <Ionicons
        name={isHost ? 'storefront-outline' : 'person-outline'}
        size={compact ? 12 : 13}
        color={isHost ? palette.accent : palette.primary}
      />
      <AppText
        variant="label"
        color={isHost ? palette.accent : palette.primary}
        style={compact ? styles.compactLabel : undefined}>
        {roleAccountLabel(role)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  compact: {
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: 4,
    gap: 4,
  },
  compactLabel: {
    fontSize: 11,
    letterSpacing: 0.1,
  },
});
