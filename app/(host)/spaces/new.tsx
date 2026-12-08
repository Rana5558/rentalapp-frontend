import { useRouter } from 'expo-router';
import { useState } from 'react';

import { Screen } from '@/src/components/ui';
import { useApp } from '@/src/context/AppProviders';
import type { SpaceDraft } from '@/src/types/models';
import {
    parsePositiveInt,
    parsePositiveNumber,
} from '@/src/utils/numberInputs';
import { estimatePhotoPayloadBytes } from '@/src/utils/photos';

import {
  SpaceDraftForm,
  defaultSpaceDraft,
} from '@/src/components/SpaceDraftForm';

export default function NewSpaceScreen() {
  const router = useRouter();
  const { saveSpace } = useApp();
  const [draft, setDraft] = useState<SpaceDraft>(() => defaultSpaceDraft());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const patch = (next: Partial<SpaceDraft>) => {
    setDraft((prev) => ({ ...prev, ...next }));
  };

  const validate = (status: SpaceDraft['status']) => {
    if (!draft.name.trim()) {
      setError('Name is required');
      return false;
    }
    if (!draft.address.trim() || !draft.city.trim()) {
      setError('Address and city are required');
      return false;
    }
    if (status === 'published') {
      const lat = Number(draft.latitude);
      const lng = Number(draft.longitude);
      if (
        !Number.isFinite(lat) ||
        !Number.isFinite(lng) ||
        lat < -90 ||
        lat > 90 ||
        lng < -180 ||
        lng > 180
      ) {
        setError('Add GPS with Use GPS or Find address before publishing');
        return false;
      }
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
    if (!validate(status)) return;
    setBusy(true);
    try {
      const space = await saveSpace({ ...draft, status });
      router.replace(`/(host)/spaces/${space.id}/edit`);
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
        publishLabel="Publish listing"
      />
    </Screen>
  );
}
