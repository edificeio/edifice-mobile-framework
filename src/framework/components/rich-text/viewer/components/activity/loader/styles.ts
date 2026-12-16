import { PixelRatio, StyleSheet } from 'react-native';

import { UI_SIZES } from '~/framework/components/constants';
import { TextSizeStyle } from '~/framework/components/text';

const fontScale = PixelRatio.getFontScale();

const TYPE_PILL_HEIGHT =
  TextSizeStyle.Normal.lineHeight * fontScale + 2 * UI_SIZES.spacing.tiny + 2 * UI_SIZES.elements.border.thin;
const TITLE_HEIGHT = TextSizeStyle.Medium.lineHeight * fontScale;

export default StyleSheet.create({
  container: {
    flex: 1,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: UI_SIZES.spacing.small,
  },
  title: {
    borderRadius: UI_SIZES.radius.small,
    flex: 1,
    height: TITLE_HEIGHT,
  },
  typePill: {
    borderRadius: UI_SIZES.radius.extraLarge,
    height: TYPE_PILL_HEIGHT,
    width: '35%',
  },
});
