import { Ionicons } from '@expo/vector-icons';
import { Image as ExpoImage } from 'expo-image';
import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';

import { AppText } from '@/src/components/ui';
import { useTheme } from '@/src/context/ThemeProvider';
import { spacing } from '@/src/theme/tokens';

/** React 19 + expo-image class component typing workaround */
const Image = ExpoImage as unknown as React.ComponentType<{
  source: { uri: string } | number;
  style?: object;
  contentFit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
}>;

type Props = {
  avatarUrl?: string;
  /** Host profile uses storefront fallback icon. */
  fallbackIcon?: keyof typeof Ionicons.glyphMap;
  editable?: boolean;
  onChangeAvatar?: (avatarUrl: string) => Promise<void>;
};

export function ProfileAvatar({
  avatarUrl,
  fallbackIcon = 'person',
  editable = false,
  onChangeAvatar,
}: Props) {
  const { palette } = useTheme();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const pickAvatar = async () => {
    if (!editable || !onChangeAvatar || busy) return;
    setError(undefined);
    setBusy(true);
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setError('Allow photo access to set your profile image.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: false,
        quality: 0.8,
        aspect: [1, 1],
        allowsEditing: true,
      });

      if (result.canceled || !result.assets?.[0]?.uri) return;

      const manipulated = await ImageManipulator.manipulateAsync(
        result.assets[0].uri,
        [{ resize: { width: 512 } }],
        {
          compress: 0.55,
          format: ImageManipulator.SaveFormat.JPEG,
          base64: true,
        },
      );

      if (!manipulated.base64) {
        setError('Could not process that photo. Try another image.');
        return;
      }

      const dataUri = `data:image/jpeg;base64,${manipulated.base64}`;
      await onChangeAvatar(dataUri);
    } catch {
      setError('Could not update profile photo. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const removeAvatar = async () => {
    if (!editable || !onChangeAvatar || busy || !avatarUrl) return;
    setError(undefined);
    setBusy(true);
    try {
      await onChangeAvatar('');
    } catch {
      setError('Could not remove photo. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={() => {
          void pickAvatar();
        }}
        disabled={!editable || busy}
        style={({ pressed }) => [
          styles.press,
          pressed && editable && { opacity: 0.88 },
        ]}>
        {avatarUrl ? (
          <Image
            source={{ uri: avatarUrl }}
            style={styles.image}
            contentFit="cover"
          />
        ) : (
          <LinearGradient
            colors={[...palette.gradient]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.fallback}>
            <Ionicons
              name={fallbackIcon}
              size={28}
              color={palette.onPrimary}
            />
          </LinearGradient>
        )}

        {editable ? (
          <View
            style={[
              styles.badge,
              {
                backgroundColor: palette.primary,
                borderColor: palette.surface,
              },
            ]}>
            {busy ? (
              <ActivityIndicator size="small" color={palette.onPrimary} />
            ) : (
              <Ionicons name="camera" size={14} color={palette.onPrimary} />
            )}
          </View>
        ) : null}
      </Pressable>

      {editable ? (
        <View style={styles.actions}>
          <AppText variant="caption" color={palette.muted}>
            {busy
              ? 'Saving…'
              : avatarUrl
                ? 'Tap to change photo'
                : 'Tap to add photo'}
          </AppText>
          {avatarUrl ? (
            <Pressable onPress={() => void removeAvatar()} hitSlop={8}>
              <AppText variant="caption" color={palette.danger}>
                Remove
              </AppText>
            </Pressable>
          ) : null}
        </View>
      ) : null}
      {error ? (
        <AppText variant="caption" color={palette.danger}>
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  press: {
    width: 88,
    height: 88,
    borderRadius: 44,
  },
  image: {
    width: 88,
    height: 88,
    borderRadius: 44,
  },
  fallback: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: {
    alignItems: 'center',
    gap: 4,
  },
});
