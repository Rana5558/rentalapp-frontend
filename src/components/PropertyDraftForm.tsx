import { StyleSheet, View } from 'react-native';

import { KeyboardForm } from '@/src/components/KeyboardForm';
import { LocationPinSection } from '@/src/components/LocationPinSection';
import {
  AppText,
  PrimaryButton,
  SecondaryButton,
  TextField,
} from '@/src/components/ui';
import { useTheme } from '@/src/context/ThemeProvider';
import { spacing } from '@/src/theme/tokens';
import type { Property, PropertyDraft } from '@/src/types/models';

export function defaultPropertyDraft(): PropertyDraft {
  return {
    name: '',
    address: '',
    city: '',
    state: '',
    country: 'India',
    postalCode: '',
    latitude: '',
    longitude: '',
  };
}

export function propertyToDraft(property: Property): PropertyDraft {
  return {
    name: property.name,
    address: property.address,
    city: property.city,
    state: property.state ?? '',
    country: property.country || 'India',
    postalCode: property.postalCode ?? '',
    latitude:
      property.latitude != null && Number.isFinite(property.latitude)
        ? String(property.latitude)
        : '',
    longitude:
      property.longitude != null && Number.isFinite(property.longitude)
        ? String(property.longitude)
        : '',
  };
}

type Props = {
  draft: PropertyDraft;
  onChange: (patch: Partial<PropertyDraft>) => void;
  error?: string;
  busy?: boolean;
  submitLabel?: string;
  onSubmit: () => void;
  onDelete?: () => void;
};

export function PropertyDraftForm({
  draft,
  onChange,
  error,
  busy,
  submitLabel = 'Save property',
  onSubmit,
  onDelete,
}: Props) {
  const { palette } = useTheme();

  return (
    <KeyboardForm>
      <AppText variant="h3">Property details</AppText>
      <AppText color={palette.muted}>
        A property is the building or site. Workspaces (rooms) link to it.
      </AppText>

      <TextField
        label="Property name"
        value={draft.name}
        onChangeText={(name) => onChange({ name })}
        placeholder="Harbor Hub"
      />
      <TextField
        label="Address"
        value={draft.address}
        onChangeText={(address) => onChange({ address })}
      />
      <TextField
        label="City"
        value={draft.city}
        onChangeText={(city) => onChange({ city })}
      />
      <View style={styles.row2}>
        <View style={{ flex: 1 }}>
          <TextField
            label="State"
            value={draft.state}
            onChangeText={(state) => onChange({ state })}
          />
        </View>
        <View style={{ flex: 1 }}>
          <TextField
            label="Postal code"
            value={draft.postalCode}
            onChangeText={(postalCode) => onChange({ postalCode })}
          />
        </View>
      </View>
      <TextField
        label="Country"
        value={draft.country}
        onChangeText={(country) => onChange({ country })}
      />

      <LocationPinSection
        title="Pin on GPS"
        values={draft}
        onChange={onChange}
        disabled={busy}
      />

      {error ? (
        <AppText variant="caption" color={palette.danger}>
          {error}
        </AppText>
      ) : null}

      <PrimaryButton label={submitLabel} loading={busy} onPress={onSubmit} />
      {onDelete ? (
        <SecondaryButton
          label="Delete property"
          onPress={onDelete}
          disabled={busy}
        />
      ) : null}
    </KeyboardForm>
  );
}

const styles = StyleSheet.create({
  row2: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
});
