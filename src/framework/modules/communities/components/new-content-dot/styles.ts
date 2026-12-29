import { StyleSheet, ViewStyle } from 'react-native';

import theme from '~/app/theme';
import { getScaleWidth, UI_SIZES } from '~/framework/components/constants';

const MEDIUM_SIZE = getScaleWidth(12);
const SMALL_SIZE = getScaleWidth(6);

const DOT_STYLE: ViewStyle = {
  backgroundColor: theme.palette.status.failure.regular,
  position: 'absolute',
  right: UI_SIZES.spacing.minor,
  top: UI_SIZES.spacing.minor,
};

export default StyleSheet.create({
  medium: {
    ...DOT_STYLE,
    borderColor: theme.palette.grey.white,
    borderRadius: MEDIUM_SIZE / 2,
    borderWidth: UI_SIZES.border.small,
    height: MEDIUM_SIZE,
    width: MEDIUM_SIZE,
  },
  small: {
    ...DOT_STYLE,
    borderRadius: SMALL_SIZE / 2,
    height: SMALL_SIZE,
    width: SMALL_SIZE,
  },
});
