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
  searchModeTopButton: {
    marginBottom: UI_SIZES.spacing.tiny,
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
  selectMode: {
    backgroundColor: theme.palette.grey.white,
    flexDirection: 'row',
    paddingHorizontal: UI_SIZES.spacing.medium,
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
  selectModeTop: {
    alignContent: 'flex-end',
    alignItems: 'flex-end',
    columnGap: UI_SIZES.spacing.small,
    justifyContent: 'space-between',
    paddingBottom: UI_SIZES.spacing.tiny,
  },
  selectModeTopButton: {
    alignSelf: 'flex-end',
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
