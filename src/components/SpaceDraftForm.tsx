import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { DatePickerField } from '@/src/components/DatePickerField';
import { LocationPinSection } from '@/src/components/LocationPinSection';
import { PhotoCarousel } from '@/src/components/PhotoCarousel';
import { TimePickerField } from '@/src/components/TimePickerField';
import {
  AppText,
  PrimaryButton,
  SecondaryButton,
  TextField,
} from '@/src/components/ui';
import {
  AMENITY_OPTIONS,
  CATEGORY_OPTIONS,
} from '@/src/constants/amenities';
import { useTheme } from '@/src/context/ThemeProvider';
import { marketplaceApi } from '@/src/services/marketplaceApi';
import { radius, spacing } from '@/src/theme/tokens';
import type {
  AmenityId,
  DaySchedule,
  PricingType,
  Property,
  SpaceCategory,
  SpaceDraft,
} from '@/src/types/models';
import { formatDisplayDate } from '@/src/utils/dates';
import { decimalOnly, digitsOnly } from '@/src/utils/numberInputs';
import { estimatePhotoPayloadBytes } from '@/src/utils/photos';
import {
  defaultWeeklyHours,
  deriveLegacyAvailability,
  normalizeWeeklyHours,
} from '@/src/utils/schedule';

const FORM_WIDTH = Dimensions.get('window').width - spacing.lg * 2;

export const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function withDerivedAvailability(weeklyHours: DaySchedule[]) {
  return {
    weeklyHours,
    ...deriveLegacyAvailability(weeklyHours),
  };
}

export function defaultSpaceDraft(): SpaceDraft {
  const weeklyHours = defaultWeeklyHours();
  return {
    name: '',
    propertyId: '',
    category: 'meeting',
    description: '',
    address: '',
    city: '',
    state: '',
    country: 'India',
    postalCode: '',
    latitude: '',
    longitude: '',
    capacity: '8',
    pricingType: 'hourly',
    price: '2500',
    minimumDurationHours: '1',
    amenities: ['wifi'],
    photos: [],
    rules: '',
    ...withDerivedAvailability(weeklyHours),
    blockedDates: [],
    status: 'draft',
  };
}

export function spaceToDraft(space: {
  name: string;
  propertyId?: string;
  category: SpaceCategory;
  description: string;
  address: string;
  city: string;
  state?: string;
  country?: string;
  postalCode?: string;
  latitude?: number;
  longitude?: number;
  capacity: number;
  pricingType: PricingType;
  price: number;
  minimumDurationHours?: number;
  amenities: AmenityId[];
  photos: string[];
  rules: string;
  availableDays: number[];
  openTime: string;
  closeTime: string;
  weeklyHours?: DaySchedule[];
  blockedDates?: string[];
  status: SpaceDraft['status'];
}): SpaceDraft {
  const weeklyHours = normalizeWeeklyHours(space);
  return {
    name: space.name,
    propertyId: space.propertyId ?? '',
    category: space.category,
    description: space.description,
    address: space.address,
    city: space.city,
    state: space.state ?? '',
    country: space.country || 'India',
    postalCode: space.postalCode ?? '',
    latitude:
      space.latitude != null && Number.isFinite(space.latitude)
        ? String(space.latitude)
        : '',
    longitude:
      space.longitude != null && Number.isFinite(space.longitude)
        ? String(space.longitude)
        : '',
    capacity: String(space.capacity ?? ''),
    pricingType: space.pricingType,
    price: String(space.price ?? ''),
    minimumDurationHours: String(space.minimumDurationHours ?? 1),
    amenities: space.amenities,
    photos: space.photos,
    rules: space.rules,
    ...withDerivedAvailability(weeklyHours),
    blockedDates: [...(space.blockedDates ?? [])].sort(),
    status: space.status,
  };
}

type Props = {
  draft: SpaceDraft;
  onChange: (patch: Partial<SpaceDraft>) => void;
  error?: string;
  busy?: boolean;
  onSaveDraft: () => void;
  onPublish: () => void;
  publishLabel?: string;
};

export function SpaceDraftForm({
  draft,
  onChange,
  error,
  busy,
  onSaveDraft,
  onPublish,
  publishLabel = 'Publish',
}: Props) {
  const router = useRouter();
  const { palette } = useTheme();
  const [picking, setPicking] = useState(false);
  const [photoError, setPhotoError] = useState<string | undefined>();
  const [properties, setProperties] = useState<Property[]>([]);

  useEffect(() => {
    void marketplaceApi
      .listHostProperties()
      .then(setProperties)
      .catch(() => setProperties([]));
  }, []);

  const applyProperty = (property: Property | null) => {
    if (!property) {
      onChange({ propertyId: '' });
      return;
    }
    onChange({
      propertyId: property.id,
      address: property.address,
      city: property.city,
      state: property.state ?? '',
      country: property.country || 'India',
      postalCode: property.postalCode ?? '',
      latitude:
        property.latitude != null && Number.isFinite(property.latitude)
          ? String(property.latitude)
          : draft.latitude,
      longitude:
        property.longitude != null && Number.isFinite(property.longitude)
          ? String(property.longitude)
          : draft.longitude,
    });
  };

  const toggleAmenity = (id: AmenityId) => {
    const amenities = draft.amenities.includes(id)
      ? draft.amenities.filter((a) => a !== id)
      : [...draft.amenities, id];
    onChange({ amenities });
  };

  const patchDay = (day: number, patch: Partial<DaySchedule>) => {
    const weeklyHours = normalizeWeeklyHours(draft).map((row) =>
      row.day === day ? { ...row, ...patch, day } : row,
    );
    onChange(withDerivedAvailability(weeklyHours));
  };

  const addBlockedDate = (iso: string) => {
    if (draft.blockedDates.includes(iso)) return;
    onChange({ blockedDates: [...draft.blockedDates, iso].sort() });
  };

  const removeBlockedDate = (iso: string) => {
    onChange({ blockedDates: draft.blockedDates.filter((d) => d !== iso) });
  };

  const pickPhotos = async () => {
    setPicking(true);
    setPhotoError(undefined);
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setPhotoError('Please allow photo library access to upload images.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        selectionLimit: 4,
        quality: 0.7,
        orderedSelection: true,
      });

      if (result.canceled || !result.assets?.length) return;

      // Resize + compress to JPEG data-URIs so photos persist and load on any device.
      const uris: string[] = [];
      for (const asset of result.assets) {
        if (!asset.uri) continue;
        const manipulated = await ImageManipulator.manipulateAsync(
          asset.uri,
          [{ resize: { width: 1280 } }],
          {
            compress: 0.45,
            format: ImageManipulator.SaveFormat.JPEG,
            base64: true,
          },
        );
        if (manipulated.base64) {
          uris.push(`data:image/jpeg;base64,${manipulated.base64}`);
        }
      }

      const merged = [...draft.photos, ...uris].slice(0, 4);
      if (estimatePhotoPayloadBytes(merged) > 10 * 1024 * 1024) {
        setPhotoError(
          'Photos are too large to upload. Remove one or choose smaller images.',
        );
        return;
      }
      onChange({ photos: merged });
    } catch {
      setPhotoError('Could not open your photo library. Please try again.');
    } finally {
      setPicking(false);
    }
  };

  const removePhoto = (uri: string) => {
    onChange({ photos: draft.photos.filter((p) => p !== uri) });
  };

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <AppText variant="h3">Basics</AppText>
      <TextField
        label="Space name"
        value={draft.name}
        onChangeText={(name) => onChange({ name })}
        placeholder="Glassline Meeting Room"
      />
      <TextField
        label="Description"
        value={draft.description}
        onChangeText={(description) => onChange({ description })}
        multiline
        style={{ minHeight: 90, textAlignVertical: 'top' }}
      />

      <AppText variant="label" color={palette.muted}>
        Category
      </AppText>
      <View style={styles.chips}>
        {CATEGORY_OPTIONS.filter((c) => c.id !== 'all').map((cat) => {
          const active = draft.category === cat.id;
          return (
            <Pressable
              key={cat.id}
              onPress={() => onChange({ category: cat.id as SpaceCategory })}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? palette.primarySoft : palette.surface,
                  borderColor: active ? palette.primary : palette.border,
                },
              ]}>
              <AppText variant="label" color={active ? palette.primary : palette.muted}>
                {cat.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      <AppText variant="h3">Property</AppText>
      <AppText variant="caption" color={palette.muted}>
        Link this workspace to a building/site. Selecting one fills the location
        fields below.
      </AppText>
      <View style={styles.chips}>
        <Pressable
          onPress={() => applyProperty(null)}
          style={[
            styles.chip,
            {
              backgroundColor: !draft.propertyId
                ? palette.primarySoft
                : palette.surface,
              borderColor: !draft.propertyId
                ? palette.primary
                : palette.border,
            },
          ]}>
          <AppText
            variant="label"
            color={!draft.propertyId ? palette.primary : palette.muted}>
            None
          </AppText>
        </Pressable>
        {properties.map((property) => {
          const active = draft.propertyId === property.id;
          return (
            <Pressable
              key={property.id}
              onPress={() => applyProperty(property)}
              style={[
                styles.chip,
                {
                  backgroundColor: active
                    ? palette.primarySoft
                    : palette.surface,
                  borderColor: active ? palette.primary : palette.border,
                },
              ]}>
              <AppText
                variant="label"
                color={active ? palette.primary : palette.muted}>
                {property.name}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      <SecondaryButton
        label="Manage properties"
        onPress={() => router.push('/(host)/properties' as never)}
        disabled={busy}
      />

      <AppText variant="h3">Location</AppText>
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
        required
        values={{
          address: draft.address,
          city: draft.city,
          state: draft.state,
          country: draft.country,
          postalCode: draft.postalCode,
          latitude: draft.latitude,
          longitude: draft.longitude,
        }}
        onChange={onChange}
        disabled={busy}
      />

      <AppText variant="h3">Capacity & pricing</AppText>
      <TextField
        label="Capacity"
        value={draft.capacity}
        onChangeText={(v) => onChange({ capacity: digitsOnly(v) })}
        keyboardType="number-pad"
        placeholder="e.g. 8"
      />
      <AppText variant="label" color={palette.muted}>
        Pricing type
      </AppText>
      <View style={styles.chips}>
        {(['hourly', 'daily'] as PricingType[]).map((pt) => {
          const active = draft.pricingType === pt;
          return (
            <Pressable
              key={pt}
              onPress={() => onChange({ pricingType: pt })}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? palette.primarySoft : palette.surface,
                  borderColor: active ? palette.primary : palette.border,
                },
              ]}>
              <AppText variant="label" color={active ? palette.primary : palette.muted}>
                {pt === 'hourly' ? 'Hourly' : 'Daily'}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      <TextField
        label="Price (₹ INR)"
        value={draft.price}
        onChangeText={(v) => onChange({ price: digitsOnly(v) })}
        keyboardType="number-pad"
        placeholder="e.g. 2500"
      />
      <TextField
        label="Minimum duration (hours)"
        value={draft.minimumDurationHours}
        onChangeText={(v) =>
          onChange({ minimumDurationHours: decimalOnly(v) })
        }
        keyboardType="decimal-pad"
        placeholder="e.g. 1"
      />

      <AppText variant="h3">Amenities</AppText>
      <View style={styles.chips}>
        {AMENITY_OPTIONS.map((a) => {
          const active = draft.amenities.includes(a.id);
          return (
            <Pressable
              key={a.id}
              onPress={() => toggleAmenity(a.id)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? palette.primarySoft : palette.surface,
                  borderColor: active ? palette.primary : palette.border,
                },
              ]}>
              <AppText variant="label" color={active ? palette.primary : palette.muted}>
                {a.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      <AppText variant="h3">Weekly hours</AppText>
      <AppText variant="caption" color={palette.muted}>
        Set different open/close times for each day, or mark a day closed.
      </AppText>
      {normalizeWeeklyHours(draft).map((row) => (
        <View
          key={row.day}
          style={[
            styles.dayRow,
            {
              backgroundColor: palette.surface,
              borderColor: palette.border,
            },
          ]}>
          <View style={styles.dayHeader}>
            <AppText variant="bodyStrong">{DAY_LABELS[row.day]}</AppText>
            <Pressable
              onPress={() => patchDay(row.day, { open: !row.open })}
              style={[
                styles.dayToggle,
                {
                  backgroundColor: row.open ? palette.primarySoft : palette.mist,
                  borderColor: row.open ? palette.primary : palette.border,
                },
              ]}>
              <AppText
                variant="label"
                color={row.open ? palette.primary : palette.muted}>
                {row.open ? 'Open' : 'Closed'}
              </AppText>
            </Pressable>
          </View>
          {row.open ? (
            <View style={styles.row2}>
              <View style={{ flex: 1 }}>
                <TimePickerField
                  label="Opens"
                  value={row.openTime}
                  onChange={(openTime) => patchDay(row.day, { openTime })}
                  openTime="05:00"
                  closeTime="23:30"
                  stepMinutes={30}
                  mode="start"
                />
              </View>
              <View style={{ flex: 1 }}>
                <TimePickerField
                  label="Closes"
                  value={row.closeTime}
                  onChange={(closeTime) => patchDay(row.day, { closeTime })}
                  openTime="05:30"
                  closeTime="23:30"
                  stepMinutes={30}
                  mode="end"
                  minTime={row.openTime}
                />
              </View>
            </View>
          ) : null}
        </View>
      ))}

      <AppText variant="h3">Blocked dates</AppText>
      <AppText variant="caption" color={palette.muted}>
        Block holidays or maintenance days so bookers can’t select them.
      </AppText>
      <DatePickerField
        label="Add blocked date"
        value=""
        onChange={addBlockedDate}
      />
      {draft.blockedDates.length ? (
        <View style={styles.chips}>
          {draft.blockedDates.map((iso) => (
            <Pressable
              key={iso}
              onPress={() => removeBlockedDate(iso)}
              style={[
                styles.chip,
                {
                  backgroundColor: palette.mist,
                  borderColor: palette.border,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                },
              ]}>
              <AppText variant="label" color={palette.ink}>
                {formatDisplayDate(iso)}
              </AppText>
              <Ionicons name="close" size={14} color={palette.muted} />
            </Pressable>
          ))}
        </View>
      ) : (
        <AppText variant="caption" color={palette.muted}>
          No blocked dates yet.
        </AppText>
      )}

      <AppText variant="h3">Photos</AppText>
      <AppText variant="caption" color={palette.muted}>
        Upload multiple office photos. Swipe the carousel — dots show which photo
        you are on.
      </AppText>

      <View style={[styles.carouselCard, { borderColor: palette.border }]}>
        <PhotoCarousel
          photos={draft.photos}
          width={FORM_WIDTH}
          height={220}
          editable
          onRemove={removePhoto}
          emptyLabel="No photos yet — tap Upload photos"
        />
      </View>

      <Pressable
        onPress={() => {
          void pickPhotos();
        }}
        disabled={picking || busy}
        style={({ pressed }) => [
          styles.uploadBtn,
          {
            backgroundColor: palette.primarySoft,
            borderColor: palette.primary,
            opacity: picking || busy ? 0.6 : pressed ? 0.85 : 1,
          },
        ]}>
        {picking ? (
          <ActivityIndicator color={palette.primary} />
        ) : (
          <Ionicons name="cloud-upload-outline" size={20} color={palette.primary} />
        )}
        <AppText variant="bodyStrong" color={palette.primary}>
          {picking ? 'Opening gallery…' : 'Upload photos'}
        </AppText>
      </Pressable>
      {draft.photos.length ? (
        <AppText variant="caption" color={palette.muted}>
          {draft.photos.length} photo{draft.photos.length === 1 ? '' : 's'} selected
          (max 4)
        </AppText>
      ) : null}
      {photoError ? (
        <AppText variant="caption" color={palette.danger}>
          {photoError}
        </AppText>
      ) : null}

      <AppText variant="h3">Rules</AppText>
      <TextField
        label="House rules"
        value={draft.rules}
        onChangeText={(rules) => onChange({ rules })}
        multiline
        style={{ minHeight: 80, textAlignVertical: 'top' }}
      />

      {error ? (
        <AppText variant="caption" color={palette.danger}>
          {error}
        </AppText>
      ) : null}

      <PrimaryButton label={publishLabel} onPress={onPublish} loading={busy} />
      <SecondaryButton label="Save as draft" onPress={onSaveDraft} disabled={busy} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  chip: {
    borderWidth: 1,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  row2: { flexDirection: 'row', gap: spacing.sm },
  dayRow: {
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.sm,
    gap: spacing.sm,
  },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dayToggle: {
    borderWidth: 1,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  carouselCard: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
  },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: 52,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderStyle: 'dashed',
  },
});
