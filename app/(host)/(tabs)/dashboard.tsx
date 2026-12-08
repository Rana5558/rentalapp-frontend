import { Ionicons } from '@expo/vector-icons';
import { Image as ExpoImage } from 'expo-image';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

const Image = ExpoImage as unknown as React.ComponentType<{
  source: { uri: string } | number;
  style?: object;
  contentFit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
}>;

import { BrandMark } from '@/src/components/BrandMark';
import { NotificationBellButton } from '@/src/components/notifications/NotificationBellButton';
import { RoleIndicator } from '@/src/components/RoleIndicator';
import {
    AppText,
    PrimaryButton,
    Screen,
    SecondaryButton,
    SectionHeader,
    StatusBadge,
} from '@/src/components/ui';
import { useApp } from '@/src/context/AppProviders';
import { useTheme } from '@/src/context/ThemeProvider';
import { useAppSafeInsets } from '@/src/hooks/useAppSafeInsets';
import { radius, spacing } from '@/src/theme/tokens';
import { formatDisplayDate } from '@/src/utils/dates';
import { formatMoney } from '@/src/utils/pricing';

function greetingForHour(hour: number) {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function HostDashboardScreen() {
  const router = useRouter();
  const insets = useAppSafeInsets();
  const { palette, shadow } = useTheme();
  // Host home — keep this screen free of enter animations for snappy tabs.
  const {
    user,
    getHostSpaces,
    getHostBookings,
    getSpace,
    refreshToken,
    apiError,
  } = useApp();

  const spaces = useMemo(() => {
    void refreshToken;
    return getHostSpaces();
  }, [getHostSpaces, refreshToken]);

  const bookings = useMemo(() => {
    void refreshToken;
    return getHostBookings();
  }, [getHostBookings, refreshToken]);

  const pending = bookings.filter((b) => b.status === 'pending');
  const confirmed = bookings.filter((b) => b.status === 'confirmed');
  const published = spaces.filter((s) => s.status === 'published');

  const hostName = user?.businessName ?? user?.name ?? 'Host';
  const firstName = (user?.name ?? hostName).split(' ')[0];
  const greeting = greetingForHour(new Date().getHours());

  return (
    <Screen safeTop>
      <View
        style={[
          styles.header,
          {
            backgroundColor: palette.canvas,
            borderBottomColor: palette.border,
          },
        ]}>
        <View style={styles.topBar}>
          <BrandMark
            accessory={<RoleIndicator role="host" compact />}
            style={styles.brand}
          />
          <View style={styles.topActions}>
            <NotificationBellButton
              rolePath="host"
              enabled={Boolean(user)}
            />
            <Pressable
              onPress={() => router.push('/(host)/(tabs)/profile')}
              style={[
                styles.avatar,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
              hitSlop={8}>
              {user?.avatarUrl ? (
                <Image
                  source={{ uri: user.avatarUrl }}
                  style={styles.avatarImage}
                  contentFit="cover"
                />
              ) : (
                <AppText variant="label" color={palette.ink}>
                  {firstName.slice(0, 1).toUpperCase()}
                </AppText>
              )}
            </Pressable>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingBottom: insets.bottom + 88,
          },
        ]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.greetingBlock}>
          <AppText variant="caption" color={palette.muted}>
            {greeting}
          </AppText>
          <AppText variant="h1" numberOfLines={2}>
            {hostName}
          </AppText>
          <AppText variant="body" color={palette.muted}>
            Review requests and keep your workspaces ready.
          </AppText>
          {apiError && !/cancel|aborted|timed out/i.test(apiError) ? (
            <AppText variant="caption" color={palette.danger}>
              {apiError}
            </AppText>
          ) : null}
        </View>

        <View style={styles.stats}>
          <StatCard
            icon="business-outline"
            label="Published"
            value={String(published.length)}
            onPress={() => router.push('/(host)/(tabs)/spaces')}
          />
          <StatCard
            icon="hourglass-outline"
            label="Pending"
            value={String(pending.length)}
            onPress={() => router.push('/(host)/(tabs)/bookings')}
          />
          <StatCard
            icon="checkmark-circle-outline"
            label="Confirmed"
            value={String(confirmed.length)}
            onPress={() => router.push('/(host)/(tabs)/bookings')}
          />
        </View>

        <View style={styles.actions}>
          <PrimaryButton
            label="Add new space"
            onPress={() => router.push('/(host)/spaces/new')}
          />
          <SecondaryButton
            label="Manage properties"
            onPress={() => router.push('/(host)/properties' as never)}
          />
          <SecondaryButton
            label="Manage bookings"
            onPress={() => router.push('/(host)/(tabs)/bookings')}
          />
        </View>

        <View style={{ gap: spacing.sm }}>
          <SectionHeader
            title="Pending requests"
            actionLabel={pending.length ? 'See all' : undefined}
            onAction={
              pending.length
                ? () => router.push('/(host)/(tabs)/bookings')
                : undefined
            }
          />
          {pending.length === 0 ? (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}>
              <View style={[styles.emptyIcon, { backgroundColor: palette.primarySoft }]}>
                <Ionicons name="mail-open-outline" size={20} color={palette.primary} />
              </View>
              <AppText variant="bodyStrong">All caught up</AppText>
              <AppText color={palette.muted} style={styles.emptyCopy}>
                New booking requests will show up here.
              </AppText>
            </View>
          ) : (
            pending.slice(0, 3).map((booking) => {
              const space = getSpace(booking.spaceId);
              return (
                <Pressable
                  key={booking.id}
                  style={({ pressed }) => [
                    styles.card,
                    shadow.soft,
                    {
                      backgroundColor: palette.surface,
                      borderColor: palette.border,
                    },
                    pressed && { opacity: 0.92 },
                  ]}
                  onPress={() =>
                    router.push({
                      pathname: '/(host)/booking-detail',
                      params: { id: booking.id },
                    })
                  }>
                  <View style={styles.cardTop}>
                    <View style={styles.cardTitleBlock}>
                      <AppText variant="h3" numberOfLines={1}>
                        {booking.bookerName}
                      </AppText>
                      {space?.name ? (
                        <AppText variant="caption" color={palette.muted} numberOfLines={1}>
                          {space.name}
                        </AppText>
                      ) : null}
                    </View>
                    <StatusBadge label="pending" tone="warning" />
                  </View>
                  <View style={styles.cardMeta}>
                    <View style={styles.metaItem}>
                      <Ionicons name="calendar-outline" size={14} color={palette.muted} />
                      <AppText variant="caption" color={palette.muted} numberOfLines={1}>
                        {formatDisplayDate(booking.date)} · {booking.startTime}–{booking.endTime}
                      </AppText>
                    </View>
                    <AppText variant="bodyStrong" color={palette.ink}>
                      {formatMoney(booking.totalPrice)}
                    </AppText>
                  </View>
                </Pressable>
              );
            })
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

function StatCard({
  icon,
  label,
  value,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  onPress?: () => void;
}) {
  const { palette, shadow } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.stat,
        shadow.soft,
        { backgroundColor: palette.surface, borderColor: palette.border },
        pressed && { opacity: 0.9 },
      ]}>
      <View style={[styles.statIcon, { backgroundColor: palette.primarySoft }]}>
        <Ionicons name={icon} size={16} color={palette.primary} />
      </View>
      <AppText variant="h2">{value}</AppText>
      <AppText variant="caption" color={palette.muted} numberOfLines={1}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.md,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  brand: {
    flexShrink: 1,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingTop: 2,
    flexShrink: 0,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    overflow: 'hidden',
  },
  avatarImage: {
    width: 36,
    height: 36,
  },
  greetingBlock: {
    gap: 4,
  },
  stats: { flexDirection: 'row', gap: spacing.sm },
  stat: {
    flex: 1,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: 2,
    borderWidth: 1,
  },
  statIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  actions: { gap: spacing.sm },
  emptyCard: {
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    alignItems: 'center',
    gap: spacing.xs,
  },
  emptyIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyCopy: {
    textAlign: 'center',
  },
  card: {
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  cardTitleBlock: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  metaItem: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
