import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { EmptyState, Screen } from '@/src/components/ui';
import { useApp } from '@/src/context/AppProviders';
import { useTheme } from '@/src/context/ThemeProvider';
import type { SpaceDraft } from '@/src/types/models';
import {
  parsePositiveInt,
  parsePositiveNumber,
} from '@/src/utils/numberInputs';
import { estimatePhotoPayloadBytes } from '@/src/utils/photos';

import { SpaceDraftForm, spaceToDraft } from '../_SpaceDraftForm';

export default function EditSpaceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { palette } = useTheme();
  const { getSpace, saveSpace, refreshAll, isSyncing, refreshToken } = useApp();
  const existing = id ? getSpace(id) : undefined;

  const [draft, setDraft] = useState<SpaceDraft | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [triedLoad, setTriedLoad] = useState(false);

  useEffect(() => {
    void refreshAll().finally(() => setTriedLoad(true));
  }, [refreshAll, id]);

  useEffect(() => {
    if (existing) {
      setDraft(spaceToDraft(existing));
    }
  }, [existing, refreshToken]);

  if (!existing || !draft) {
    if (!triedLoad || isSyncing) {
      return (
        <Screen>
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <ActivityIndicator color={palette.primary} />
          </View>
        </Screen>
      );
    }
    return (
      <Screen>
        <EmptyState
          title="Space not found"
          actionLabel="Back to spaces"
          onAction={() => router.replace('/(host)/(tabs)/spaces')}
        />
      </Screen>
    );
  }

  const patch = (next: Partial<SpaceDraft>) => {
    setDraft((prev) => (prev ? { ...prev, ...next } : prev));
  };

  const validate = () => {
    if (!draft.name.trim()) {
      setError('Name is required');
      return false;
    }
    if (!draft.address.trim() || !draft.city.trim()) {
      setError('Address and city are required');
      return false;
    }
    const capacity = parsePositiveInt(draft.capacity);
    if (capacity == null) {
      setError('Capacity must be a whole number of at least 1');
      return false;
    }
    const price = parsePositiveNumber(draft.price);
    if (price == null) {
      setError('Price must be greater than 0');
      return false;
    }
    const minimumDurationHours = parsePositiveNumber(draft.minimumDurationHours);
    if (minimumDurationHours == null) {
      setError('Minimum duration must be greater than 0');
      return false;
    }
    if (estimatePhotoPayloadBytes(draft.photos) > 10 * 1024 * 1024) {
      setError('Photos are too large. Remove one and try again.');
      return false;
    }
    setError(undefined);
    return true;
  };

  const persist = async (status: SpaceDraft['status']) => {
    if (!validate()) return;
    setBusy(true);
    try {
      await saveSpace({ ...draft, status }, existing.id);
      router.replace('/(host)/(tabs)/spaces');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save space');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <SpaceDraftForm
        draft={draft}
        onChange={patch}
        error={error}
        busy={busy}
        onSaveDraft={() => {
          void persist('draft');
        }}
        onPublish={() => {
          void persist('published');
        }}
        publishLabel="Save & publish"
      />
    </Screen>
  );
}
