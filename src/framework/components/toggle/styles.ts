import { PixelRatio, StyleSheet } from 'react-native';

import { UI_SIZES } from '~/framework/components/constants';

const { height: scaledHeight, thumb: scaledThumb, width: scaledWidth } = UI_SIZES.elements.toggle;

// rounds to physical pixels to keep the thumb centered on Android.
const TRACK_BORDER_WIDTH = PixelRatio.roundToNearestPixel(UI_SIZES.border.thin);

const thumb = PixelRatio.roundToNearestPixel(scaledThumb);

const INNER_SPACING = PixelRatio.roundToNearestPixel((scaledHeight - 2 * TRACK_BORDER_WIDTH - thumb) / 2);

const height = thumb + 2 * (TRACK_BORDER_WIDTH + INNER_SPACING);

const width = PixelRatio.roundToNearestPixel(scaledWidth);

const THUMB_CROSS_DISTANCE = width - 2 * TRACK_BORDER_WIDTH - 2 * INNER_SPACING - thumb;

const HALO_SPACING = UI_SIZES.spacing.tiny;

const HALO_RADIUS = (height + 2 * HALO_SPACING) / 2;

export const TRANSLATE_X_OFF = INNER_SPACING;
export const TRANSLATE_X_ON = INNER_SPACING + THUMB_CROSS_DISTANCE;

export const styles = StyleSheet.create({
  halo: {
    alignItems: 'center',
    borderRadius: HALO_RADIUS,
    justifyContent: 'center',
    overflow: 'hidden',
    padding: HALO_SPACING,
  },
  pressable: {
    alignSelf: 'flex-start',
  },
  thumb: {
    borderRadius: thumb / 2,
    height: thumb,
    width: thumb,
  },
  track: {
    borderRadius: height / 2,
    borderWidth: TRACK_BORDER_WIDTH,
    height,
    justifyContent: 'center',
    width,
  },
});
