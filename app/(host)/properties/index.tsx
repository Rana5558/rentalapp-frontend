import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import {
  AppText,
  EmptyState,
  PrimaryButton,
  Screen,
} from '@/src/components/ui';
import { useTheme } from '@/src/context/ThemeProvider';
import { useAppSafeInsets } from '@/src/hooks/useAppSafeInsets';
import { marketplaceApi } from '@/src/services/marketplaceApi';
import { radius, spacing } from '@/src/theme/tokens';
import type { Property } from '@/src/types/models';

export default function HostPropertiesScreen() {
  const router = useRouter();
  const insets = useAppSafeInsets();
  const { palette, shadow } = useTheme();
  const [items, setItems] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | undefined>();

  const load = useCallback(async () => {
    try {
      const properties = await marketplaceApi.listHostProperties();
      setItems(properties);
      setError(undefined);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load properties');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      void load();
    }, [load]),
  );

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingBottom: insets.bottom + spacing.xl,
          },
          items.length === 0 && !loading ? styles.centered : null,
        ]}
        showsVerticalScrollIndicator={false}>
        {!loading && items.length > 0 ? (
          <PrimaryButton
            label="Add property"
            onPress={() => router.push('/(host)/properties/new' as never)}
          />
        ) : null}

        {error ? (
          <AppText variant="caption" color={palette.danger}>
            {error}
          </AppText>
        ) : null}

        {loading ? (
          <ActivityIndicator
            color={palette.primary}
            style={{ marginTop: spacing.xl }}
          />
        ) : items.length === 0 ? (
          <EmptyState
            title="No properties yet"
            subtitle="Create a property first, then link rooms and desks to it."
            actionLabel="Add property"
            onAction={() => router.push('/(host)/properties/new' as never)}
          />
        ) : (
          items.map((property) => (
            <Pressable
              key={property.id}
              onPress={() =>
                router.push(
                  `/(host)/properties/${property.id}/edit` as never,
                )
              }
              style={({ pressed }) => [
                styles.card,
                shadow.soft,
                {
                  backgroundColor: palette.surface,
                  borderColor: palette.border,
                },
                pressed && { opacity: 0.92 },
              ]}>
              <View
                style={[
                  styles.icon,
                  { backgroundColor: palette.primarySoft },
                ]}>
                <Ionicons
                  name="business-outline"
                  size={20}
                  color={palette.primary}
                />
              </View>
              <View style={styles.body}>
                <AppText variant="bodyStrong" numberOfLines={1}>
                  {property.name}
                </AppText>
                <AppText variant="caption" color={palette.muted} numberOfLines={2}>
                  {[property.address, property.city].filter(Boolean).join(', ')}
                </AppText>
                <AppText variant="caption" color={palette.primary}>
                  {property.spaceCount ?? 0} workspace
                  {(property.spaceCount ?? 0) === 1 ? '' : 's'}
                  {property.latitude != null && property.longitude != null
                    ? ' · GPS pinned'
                    : ' · No GPS yet'}
                </AppText>
              </View>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={palette.muted}
              />
            </Pressable>
          ))
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.md,
    flexGrow: 1,
  },
  centered: { justifyContent: 'center' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
});
