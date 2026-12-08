import { useRouter } from 'expo-router';
import { useState } from 'react';

import {
  defaultPropertyDraft,
  PropertyDraftForm,
} from '@/src/components/PropertyDraftForm';
import { Screen } from '@/src/components/ui';
import { ApiError } from '@/src/services/apiClient';
import { marketplaceApi } from '@/src/services/marketplaceApi';
import type { PropertyDraft } from '@/src/types/models';

export default function NewPropertyScreen() {
  const router = useRouter();
  const [draft, setDraft] = useState<PropertyDraft>(() => defaultPropertyDraft());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const submit = async () => {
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
      await marketplaceApi.createProperty(draft);
      router.replace('/(host)/properties' as never);
    } catch (e) {
      setError(
        e instanceof ApiError
          ? e.message
          : e instanceof Error
            ? e.message
            : 'Could not create property',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <PropertyDraftForm
        draft={draft}
        onChange={(patch) => setDraft((prev) => ({ ...prev, ...patch }))}
        error={error}
        busy={busy}
        submitLabel="Create property"
        onSubmit={() => {
          void submit();
        }}
      />
    </Screen>
  );
}
