import { StyleSheet } from 'react-native';

import theme from '~/app/theme';
import { UI_SIZES } from '~/framework/components/constants';

export default StyleSheet.create({
  captionText: {
    color: theme.ui.text.light,
    maxWidth: '50%',
  },
  centerPanel: {
    flex: 1,
    marginLeft: UI_SIZES.spacing.small,
  },
  dateContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: UI_SIZES.spacing.tiny,
  },
  item: {
    backgroundColor: theme.ui.background.card,
    borderBottomWidth: UI_SIZES.border.thin,
  },
  itemDisabled: {
    borderBottomWidth: 0,
  },
  itemSelected: {
    backgroundColor: theme.palette.primary.pale,
  },
});
