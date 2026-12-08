import { Ionicons } from '@expo/vector-icons';
import { Image as ExpoImage } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    Pressable,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    View,
    type TextInputProps,
    type ViewStyle,
} from 'react-native';

import { useTheme } from '@/src/context/ThemeProvider';
import { useAppSafeInsets } from '@/src/hooks/useAppSafeInsets';
import { fonts, radius, spacing, typography } from '@/src/theme/tokens';

/** React 19 + expo-image class component typing workaround */
const Image = ExpoImage as unknown as React.ComponentType<{
  source: { uri: string } | number;
  style?: object;
  contentFit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
  onError?: () => void;
}>;

const SCREEN_WIDTH = Dimensions.get('window').width;

export function Screen({
  children,
  style,
  gradient,
  safeTop = false,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
  gradient?: boolean;
  /** Non-scrolling top inset so content never slides under the status bar. */
  safeTop?: boolean;
}) {
  const { palette } = useTheme();
  const insets = useAppSafeInsets();
  const padTop = safeTop ? insets.top : 0;

  if (gradient) {
    return (
      <LinearGradient
        colors={[palette.heroTop, palette.heroMid, palette.heroBottom]}
        locations={[0, 0.45, 1]}
        style={[
          { flex: 1, backgroundColor: palette.canvas, paddingTop: padTop },
          style,
        ]}>
        {children}
      </LinearGradient>
    );
  }
  return (
    <View
      style={[
        { flex: 1, backgroundColor: palette.canvas, paddingTop: padTop },
        style,
      ]}>
      {children}
    </View>
  );
}

export function AppText({
  children,
  variant = 'body',
  color,
  style,
  numberOfLines,
}: {
  children: React.ReactNode;
  variant?: keyof typeof typography;
  color?: string;
  style?: object;
  numberOfLines?: number;
}) {
  const { palette } = useTheme();
  return (
    <Text
      numberOfLines={numberOfLines}
      style={[typography[variant], { color: color ?? palette.ink }, style]}>
      {children}
    </Text>
  );
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
  loading,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
}) {
  const { palette } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        { borderRadius: radius.md, overflow: 'hidden' },
        (disabled || loading) && { opacity: 0.5 },
        pressed && { opacity: 0.9, transform: [{ scale: 0.985 }] },
      ]}>
      <View style={[styles.primaryBtn, { backgroundColor: palette.primary }]}>
        {loading ? (
          <ActivityIndicator color={palette.onPrimary} />
        ) : (
          <Text style={[styles.primaryBtnLabel, { color: palette.onPrimary }]}>
            {label}
          </Text>
        )}
      </View>
    </Pressable>
  );
}

export function SecondaryButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  const { palette } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.secondaryBtn,
        {
          borderColor: palette.isDark
            ? 'rgba(255, 107, 107, 0.35)'
            : palette.border,
        },
        disabled && { opacity: 0.5 },
        pressed && { opacity: 0.88, backgroundColor: palette.mist },
      ]}>
      <Text style={[styles.secondaryBtnLabel, { color: palette.ink }]}>{label}</Text>
    </Pressable>
  );
}

export function TextField({
  label,
  error,
  style,
  multiline,
  ...props
}: TextInputProps & { label: string; error?: string }) {
  const { palette } = useTheme();
  return (
    <View style={styles.field}>
      <AppText variant="label" color={palette.muted}>
        {label}
      </AppText>
      <TextInput
        {...props}
        multiline={multiline}
        placeholderTextColor={palette.muted}
        selectionColor={palette.primary}
        cursorColor={palette.primary}
        style={[
          styles.input,
          {
            backgroundColor: palette.surface,
            borderColor: error ? palette.danger : palette.border,
            color: palette.ink,
          },
          multiline ? styles.inputMultiline : null,
          style,
        ]}
      />
      {error ? (
        <AppText variant="caption" color={palette.danger}>
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

export function SectionHeader({
  title,
  actionLabel,
  onAction,
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const { palette } = useTheme();
  return (
    <View style={styles.sectionHeader}>
      <AppText variant="h2">{title}</AppText>
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} hitSlop={8}>
          <AppText variant="bodyStrong" color={palette.primary}>
            {actionLabel}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

export function EmptyState({
  title,
  subtitle,
  actionLabel,
  onAction,
}: {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const { palette } = useTheme();
  return (
    <View style={styles.empty}>
      <View style={[styles.emptyIcon, { backgroundColor: palette.primarySoft }]}>
        <Ionicons name="file-tray-outline" size={28} color={palette.primary} />
      </View>
      <AppText variant="h3">{title}</AppText>
      {subtitle ? (
        <AppText variant="body" color={palette.muted} style={{ textAlign: 'center' }}>
          {subtitle}
        </AppText>
      ) : null}
      {actionLabel && onAction ? (
        <View style={{ alignSelf: 'stretch', marginTop: spacing.xs }}>
          <PrimaryButton label={actionLabel} onPress={onAction} />
        </View>
      ) : null}
    </View>
  );
}

export function LoadingState() {
  const { palette } = useTheme();
  return (
    <View style={styles.loading} accessibilityLabel="Loading">
      <ActivityIndicator color={palette.primary} size="large" />
      <AppText color={palette.muted}>Loading…</AppText>
    </View>
  );
}

export function StatusBadge({
  label,
  tone = 'neutral',
}: {
  label: string;
  tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'primary';
}) {
  const { palette } = useTheme();
  const bg =
    tone === 'success'
      ? `${palette.success}29`
      : tone === 'warning'
        ? `${palette.warning}29`
        : tone === 'danger'
          ? `${palette.danger}29`
          : tone === 'primary'
            ? palette.primarySoft
            : palette.mist;
  const color =
    tone === 'success'
      ? palette.success
      : tone === 'warning'
        ? palette.warning
        : tone === 'danger'
          ? palette.danger
          : tone === 'primary'
            ? palette.primary
            : palette.muted;
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <AppText variant="label" color={color}>
        {label}
      </AppText>
    </View>
  );
}

export function SpaceCard({
  name,
  city,
  category,
  priceLabel,
  capacity,
  rating,
  reviewCount = 0,
  image,
  favorite,
  distance,
  onPress,
  onToggleFavorite,
}: {
  name: string;
  city: string;
  category: string;
  priceLabel: string;
  capacity: number;
  rating: number;
  reviewCount?: number;
  image: string;
  favorite?: boolean;
  distance?: string;
  onPress: () => void;
  onToggleFavorite?: () => void;
}) {
  const { palette, shadow, mode } = useTheme();
  const fallback =
    'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&q=80';
  const [cover, setCover] = React.useState(image?.trim() ? image : fallback);
  React.useEffect(() => {
    setCover(image?.trim() ? image : fallback);
  }, [image]);
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        shadow.soft,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
        },
        pressed && { transform: [{ scale: 0.985 }], opacity: 0.97 },
      ]}>
      <View style={styles.cardImageWrap}>
        <Image
          source={{ uri: cover }}
          style={styles.cardImage}
          contentFit="cover"
          onError={() => setCover(fallback)}
        />
        <LinearGradient
          colors={[
            'transparent',
            mode === 'dark' ? 'rgba(7,9,15,0.9)' : 'rgba(16,24,40,0.72)',
          ]}
          style={styles.cardImageFade}
        />
        {/* Title on the photo so it stays readable even near the tab bar */}
        <View style={styles.cardImageTitle} pointerEvents="none">
          <AppText variant="h3" numberOfLines={2} style={styles.cardImageTitleText}>
            {name}
          </AppText>
        </View>
        {onToggleFavorite ? (
          <Pressable onPress={onToggleFavorite} style={styles.favBtn} hitSlop={8}>
            <Ionicons
              name={favorite ? 'heart' : 'heart-outline'}
              size={18}
              color={favorite ? '#FF6B6B' : '#fff'}
            />
          </Pressable>
        ) : null}
      </View>
      <View style={styles.cardBody}>
        <AppText variant="caption" color={palette.muted} numberOfLines={1}>
          {city} · {category}
          {distance ? ` · ${distance}` : ''}
        </AppText>
        <View style={styles.cardMeta}>
          <AppText variant="bodyStrong" color={palette.primary}>
            {priceLabel}
          </AppText>
          <AppText variant="caption" color={palette.muted}>
            {capacity} people
            {rating > 0
              ? ` · ★ ${rating.toFixed(1)}${
                  reviewCount > 0 ? ` (${reviewCount})` : ''
                }`
              : ''}
          </AppText>
        </View>
      </View>
    </Pressable>
  );
}

export function SettingsRow({
  icon,
  label,
  value,
  onPress,
  switchValue,
  onSwitch,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string;
  onPress?: () => void;
  switchValue?: boolean;
  onSwitch?: (next: boolean) => void;
}) {
  const { palette } = useTheme();
  const content = (
    <>
      <View style={[styles.settingsIcon, { backgroundColor: palette.primarySoft }]}>
        <Ionicons name={icon} size={18} color={palette.primary} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <AppText variant="bodyStrong">{label}</AppText>
        {value ? (
          <AppText variant="caption" color={palette.muted}>
            {value}
          </AppText>
        ) : null}
      </View>
      {onSwitch != null && switchValue != null ? (
        <Switch
          value={switchValue}
          onValueChange={onSwitch}
          trackColor={{ false: palette.mist, true: palette.primary }}
          thumbColor="#fff"
        />
      ) : (
        <Ionicons name="chevron-forward" size={18} color={palette.muted} />
      )}
    </>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={[
          styles.settingsRow,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}>
        {content}
      </Pressable>
    );
  }

  return (
    <View
      style={[
        styles.settingsRow,
        { backgroundColor: palette.surface, borderColor: palette.border },
      ]}>
      {content}
    </View>
  );
}

export function FilterChip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  const { palette } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: active ? palette.primarySoft : palette.surface,
          borderColor: active ? palette.primary : palette.border,
        },
      ]}>
      <AppText variant="label" color={active ? palette.primary : palette.muted}>
        {label}
      </AppText>
    </Pressable>
  );
}

export function useThemedStyles<T>(factory: (palette: ReturnType<typeof useTheme>['palette']) => T): T {
  const { palette } = useTheme();
  return useMemo(() => factory(palette), [palette, factory]);
}

const styles = StyleSheet.create({
  primaryBtn: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  primaryBtnLabel: {
    fontFamily: fonts.sansSemi,
    fontSize: 15,
  },
  secondaryBtn: {
    backgroundColor: 'transparent',
    borderRadius: radius.md,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderWidth: 1.5,
  },
  secondaryBtnLabel: {
    fontFamily: fonts.sansSemi,
    fontSize: 15,
  },
  field: { gap: spacing.xs },
  input: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: 15,
    fontFamily: fonts.sans,
    minHeight: 52,
  },
  inputMultiline: {
    minHeight: 96,
    textAlignVertical: 'top',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.xl,
  },
  /** Full-screen centered spinner (must fill parent Screen). */
  loading: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.xl,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
  },
  card: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
  },
  cardImageWrap: {
    width: '100%',
    height: 188,
    overflow: 'hidden',
    backgroundColor: '#10131C',
  },
  cardImage: { width: '100%', height: '100%' },
  cardImageFade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 96,
  },
  cardImageTitle: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: spacing.sm,
  },
  cardImageTitleText: {
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.45)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  favBtn: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    backgroundColor: 'rgba(7,9,15,0.55)',
    borderRadius: radius.full,
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: { padding: spacing.md, gap: 4 },
  cardMeta: {
    marginTop: spacing.xs,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  settingsIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
  },
});

export const layout = {
  screenWidth: SCREEN_WIDTH,
};
