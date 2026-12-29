import { PixelRatio, StyleSheet } from 'react-native';

import { UI_SIZES } from '~/framework/components/constants';
import { TextSizeStyle } from '~/framework/components/text';

const TITLE_HEIGHT = PixelRatio.getFontScale() * TextSizeStyle.Medium.lineHeight;

const TITLE = {
  borderRadius: UI_SIZES.radius.medium,
  height: TITLE_HEIGHT,
};

export default StyleSheet.create({
  title: {
    ...TITLE,
    width: '70%',
  },
  titleShort: {
    ...TITLE,
    width: '40%',
  },
});
