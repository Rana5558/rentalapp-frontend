import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import {
  propertyToDraft,
  PropertyDraftForm,
} from '@/src/components/PropertyDraftForm';
import { AppText, EmptyState, Screen } from '@/src/components/ui';
import { useTheme } from '@/src/context/ThemeProvider';
import { ApiError } from '@/src/services/apiClient';
import { marketplaceApi } from '@/src/services/marketplaceApi';
import { spacing } from '@/src/theme/tokens';
import type { PropertyDraft } from '@/src/types/models';

export default function EditPropertyScreen() {
  const router = useRouter();
  const { palette } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [draft, setDraft] = useState<PropertyDraft | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    if (!id) {
      setMissing(true);
      setLoading(false);
      return;
    }
    void (async () => {
      try {
        const property = await marketplaceApi.getProperty(id);
        setDraft(propertyToDraft(property));
      } catch {
        setMissing(true);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const submit = async () => {
    if (!draft || !id) return;
    if (!draft.name.trim()) {
      setError('Property name is required');
      return;
    }
    if (!draft.address.trim() || !draft.city.trim()) {
      setError('Address and city are required');
      return;
    }
    setBusy(true);
    setError(undefined);
    try {
      await marketplaceApi.updateProperty(id, draft);
      router.replace('/(host)/properties' as never);
    } catch (e) {
      setError(
        e instanceof ApiError
          ? e.message
          : e instanceof Error
            ? e.message
            : 'Could not update property',
      );
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!id) return;
    setBusy(true);
    setError(undefined);
    try {
      await marketplaceApi.deleteProperty(id);
      router.replace('/(host)/properties' as never);
    } catch (e) {
      setError(
        e instanceof ApiError
          ? e.message
          : e instanceof Error
            ? e.message
            : 'Could not delete property',
      );
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <Screen>
        <View style={{ padding: spacing.lg }}>
          <ActivityIndicator color={palette.primary} />
        </View>
      </Screen>
    );
  }

  if (missing || !draft) {
    return (
      <Screen>
        <EmptyState
          title="Property not found"
          actionLabel="Back"
          onAction={() => router.back()}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <PropertyDraftForm
        draft={draft}
        onChange={(patch) => setDraft((prev) => (prev ? { ...prev, ...patch } : prev))}
        error={error}
        busy={busy}
        submitLabel="Save changes"
        onSubmit={() => {
          void submit();
        }}
        onDelete={() => {
          void remove();
        }}
      />
      <AppText
        variant="caption"
        color={palette.muted}
        style={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.lg }}>
        Delete is blocked while workspaces are still linked to this property.
      </AppText>
    </Screen>
  );
}
