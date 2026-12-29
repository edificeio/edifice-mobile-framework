import { StyleSheet } from 'react-native';

import theme from '~/app/theme';
import { UI_SIZES } from '~/framework/components/constants';

export default StyleSheet.create({
  announcementHeader: {
    gap: UI_SIZES.spacing.minor,
    paddingBottom: UI_SIZES.spacing.minor,
  },
  emptyContent: {
    paddingHorizontal: UI_SIZES.spacing.big,
  },
  itemContainer: {
    backgroundColor: theme.ui.background.card,
    gap: UI_SIZES.spacing.medium,
    padding: UI_SIZES.spacing.big,
  },
  itemSeparator: {
    borderBottomColor: theme.palette.grey.cloudy,
    borderBottomWidth: UI_SIZES.border.normal,
  },
  tiles: {
    gap: UI_SIZES.spacing.medium,
    paddingHorizontal: UI_SIZES.spacing.big,
    paddingTop: UI_SIZES.spacing.medium,
  },
  tilesCol: {
    flex: 1,
    gap: UI_SIZES.spacing.minor,
  },
  tilesRow: {
    flex: 1,
    flexDirection: 'row',
    gap: UI_SIZES.spacing.minor,
  },
});
