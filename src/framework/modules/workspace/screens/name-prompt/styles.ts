import { StyleSheet } from 'react-native';

import theme from '~/app/theme';
import { UI_SIZES } from '~/framework/components/constants';

export default StyleSheet.create({
  textInput: {
    backgroundColor: theme.palette.grey.fog,
    borderColor: theme.ui.border.input,
    borderRadius: 5,
    borderWidth: UI_SIZES.border.thin,
    color: theme.ui.text.regular,
    marginVertical: UI_SIZES.spacing.medium,
    padding: UI_SIZES.spacing.minor,
  },
});
