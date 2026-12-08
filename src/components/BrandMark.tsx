import { Image as ExpoImage } from 'expo-image';
import React from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';

const Image = ExpoImage as unknown as React.ComponentType<{
  source: number;
  style?: object;
  contentFit?: 'cover' | 'contain';
}>;

type BrandMarkProps = {
  /** Role badge under the wordmark — keep left-aligned with the brand. */
  accessory?: React.ReactNode;
  style?: ViewStyle;
  height?: number;
};

/**
 * Flat Offility brand mark for light/soft backgrounds.
 * Logo is nudged left to cancel asset padding so it lines up with Host/User badge.
 */
export function BrandMark({ accessory, style, height = 28 }: BrandMarkProps) {
  return (
    <View style={[styles.wrap, style]}>
      <Image
        source={require('../../assets/images/offility-brand-mark.png')}
        style={[
          styles.logo,
          {
            height,
            width: height * 4.2,
          },
        ]}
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
    // Brand PNG has left transparent padding — pull visual mark flush left
    // so it lines up with the Host/User Account badge below.
    marginLeft: -10,
  },
  accessory: {
    marginLeft: 0,
  },
});
