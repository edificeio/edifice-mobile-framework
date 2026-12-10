import { PixelRatio, StyleSheet } from 'react-native';

import theme from '~/app/theme';
import { UI_SIZES } from '~/framework/components/constants';

const { height: scaledHeight, thumb: scaledThumb, thumbOff, width: scaledWidth } = UI_SIZES.elements.toggle;

// the smaller off thumb is the 2D design, 1D keeps a single size
const scaledThumbOff = theme.is1D ? scaledThumb : thumbOff;

// rounds to physical pixels to keep the thumb centered on Android.
const TRACK_BORDER_WIDTH = PixelRatio.roundToNearestPixel(UI_SIZES.border.thin);

const thumb = PixelRatio.roundToNearestPixel(scaledThumb);

const INNER_SPACING = PixelRatio.roundToNearestPixel((scaledHeight - 2 * TRACK_BORDER_WIDTH - thumb) / 2);

const height = thumb + 2 * (TRACK_BORDER_WIDTH + INNER_SPACING);

const width = PixelRatio.roundToNearestPixel(scaledWidth);

const INNER_HEIGHT = height - 2 * TRACK_BORDER_WIDTH;

const INNER_WIDTH = width - 2 * TRACK_BORDER_WIDTH;

// rounds the smaller off thumb's spacing to keep it pixel-centered.
const OFF_SPACING = PixelRatio.roundToNearestPixel((INNER_HEIGHT - scaledThumbOff) / 2);

const HALO_SPACING = UI_SIZES.spacing.tiny;

const HALO_RADIUS = (height + 2 * HALO_SPACING) / 2;

export const THUMB_SIZE_ON = thumb;
export const THUMB_SIZE_OFF = INNER_HEIGHT - 2 * OFF_SPACING;

// resting positions [off, on]
export const THUMB_X = {
  left: [OFF_SPACING, INNER_WIDTH - INNER_SPACING - THUMB_SIZE_ON],
  right: [INNER_WIDTH - OFF_SPACING - THUMB_SIZE_OFF, INNER_SPACING],
};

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
  track: {
    borderRadius: height / 2,
    borderWidth: TRACK_BORDER_WIDTH,
    height,
    justifyContent: 'center',
    width,
  },
});
