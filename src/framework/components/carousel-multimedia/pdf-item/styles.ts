import { StyleSheet } from 'react-native';

import theme from '~/app/theme';
import { UI_SIZES } from '~/framework/components/constants';

const styles = StyleSheet.create({
  downloadButton: {
    paddingHorizontal: UI_SIZES.spacing.medium,
  },
  flex1: {
    flex: 1,
  },
  slowLoadText: {
    color: theme.palette.grey.white,
    marginBottom: UI_SIZES.spacing.medium,
    textAlign: 'center',
  },
});

export default styles;
