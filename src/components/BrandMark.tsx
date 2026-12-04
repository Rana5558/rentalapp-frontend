import { Image as ExpoImage } from 'expo-image';
import React from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';

const Image = ExpoImage as unknown as React.ComponentType<{
  source: number;
  style?: object;
  contentFit?: 'cover' | 'contain';
}>;

type BrandMarkProps = {
  /** Compact header mark (logo + optional accessory under the wordmark area). */
  accessory?: React.ReactNode;
  style?: ViewStyle;
  height?: number;
};

/**
 * Flat Offility brand mark for light/soft backgrounds.
 * Uses the primary logo asset; keeps aspect ratio; no shadows/glow.
 */
export function BrandMark({ accessory, style, height = 28 }: BrandMarkProps) {
  return (
    <View style={[styles.wrap, style]}>
      <Image
        source={require('../../assets/images/offility-brand-mark.png')}
        style={[styles.logo, { height, width: height * 4.2 }]}
        contentFit="contain"
      />
      {accessory ? <View style={styles.accessory}>{accessory}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 4,
    minHeight: 32,
  },
  logo: {
    maxWidth: 140,
  },
  accessory: {
    marginLeft: 2,
  },
});
