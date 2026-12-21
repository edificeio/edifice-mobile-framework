import { StyleSheet } from 'react-native';

import theme from '~/app/theme';
import { UI_SIZES } from '~/framework/components/constants';

export default StyleSheet.create({
  infoBody: {
    gap: UI_SIZES.spacing.medium,
    paddingBottom: UI_SIZES.spacing.large,
    paddingHorizontal: UI_SIZES.spacing.big,
  },
  infoCloseButton: {
    marginBottom: -2 * UI_SIZES.spacing.minor,
  },
  infoHandle: {
    backgroundColor: theme.palette.grey.grey,
  },
  infoHandleContainer: {
    paddingBottom: 0,
  },
  infoHeader: {
    alignItems: 'flex-end',
    paddingHorizontal: UI_SIZES.spacing.medium - UI_SIZES.spacing.minor,
  },
  infoTitle: {
    textAlign: 'center',
  },
});
