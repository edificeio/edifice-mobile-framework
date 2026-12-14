import { StyleSheet } from 'react-native';

import theme from '~/app/theme';
import { getScaleWidth } from '~/framework/components/constants';

export const BUTTON_WIDTH = getScaleWidth(48);

export default StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: theme.palette.primary.regular,
    borderRadius: BUTTON_WIDTH / 2,
    height: BUTTON_WIDTH,
    justifyContent: 'center',
    width: BUTTON_WIDTH,
  },
});
