import { StyleSheet } from 'react-native';

import theme from '~/app/theme';
import { UI_SIZES } from '~/framework/components/constants';

export default StyleSheet.create({
  childList: {
    marginLeft: UI_SIZES.spacing.medium,
  },
  listContainer: {
    marginBottom: UI_SIZES.spacing.medium,
    maxHeight: UI_SIZES.screen.height - 250,
  },
  nameText: {
    marginLeft: UI_SIZES.spacing.tiny,
  },
  row: {
    backgroundColor: theme.ui.background.card,
  },
  rowContainer: {
    alignItems: 'center',
    borderRadius: 5,
    flexDirection: 'row',
    height: 30,
    marginBottom: UI_SIZES.spacing.tiny / 2,
    paddingHorizontal: UI_SIZES.spacing.tiny,
  },
  rowSelected: {
    backgroundColor: theme.palette.primary.pale,
  },
  searchBarInput: {
    backgroundColor: theme.palette.grey.fog,
    borderColor: theme.ui.border.input,
    borderRadius: 5,
    borderWidth: UI_SIZES.border.thin,
    color: theme.ui.text.regular,
    marginBottom: UI_SIZES.spacing.small,
    marginTop: UI_SIZES.spacing.medium,
    padding: UI_SIZES.spacing.minor,
  },
});
