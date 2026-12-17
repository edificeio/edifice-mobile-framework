import { StyleSheet } from 'react-native';

import theme from '~/app/theme';
import { UI_SIZES } from '~/framework/components/constants';

export const bottomSheetTopMargin = UI_SIZES.spacing.medium;

export default StyleSheet.create({
  defaultFolders: {
    rowGap: UI_SIZES.spacing.minor,
  },
  emptyscreen: {
    backgroundColor: theme.palette.grey.white,
  },
  newFolderButton: {
    alignSelf: 'baseline',
    marginLeft: UI_SIZES.spacing.minor,
    marginTop: UI_SIZES.spacing.minor,
  },
  newFolderHeader: {
    alignItems: 'center',
    columnGap: UI_SIZES.spacing.small,
    flexDirection: 'row',
    marginBottom: UI_SIZES.spacing.big,
  },
  page: {
    backgroundColor: theme.palette.grey.white,
  },
  // The field and its cancel button, in the header of the search mode (its width is the one of the header)
  searchHeader: {
    alignItems: 'center',
    columnGap: UI_SIZES.spacing.small,
    flexDirection: 'row',
  },
  selectFolderTitle: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: UI_SIZES.spacing.medium,
  },
  // The checkbox and its label, in the header of the selection mode
  selectionHeader: {
    alignItems: 'center',
    columnGap: UI_SIZES.spacing.minor,
    flexDirection: 'row',
  },
  // The actions of the selection mode, in the bar that replaces the tab bar (`useTabBarReplacement`)
  selectModeBottom: {
    alignItems: 'baseline',
    columnGap: UI_SIZES.spacing.medium,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: UI_SIZES.spacing.medium,
    paddingTop: UI_SIZES.spacing.small,
  },
  spacingFolder: {
    height: UI_SIZES.spacing.tiny,
  },
  swipeAction: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    width: 80,
  },
});
