import { StyleSheet } from 'react-native';

import theme from '~/app/theme';
import { UI_SIZES, UI_STYLES } from '~/framework/components/constants';

export const ACTIVITY_ICON_SIZE = UI_SIZES.elements.icon.medium;

export default StyleSheet.create({
  container: {
    ...UI_STYLES.clickZone,
    alignItems: 'center',
    backgroundColor: theme.palette.grey.fog,
    borderColor: theme.palette.grey.pearl,
    borderRadius: UI_SIZES.radius.mediumPlus,
    borderWidth: UI_SIZES.elements.border.thin,
    flexDirection: 'row',
    gap: UI_SIZES.spacing.small,
    marginVertical: UI_SIZES.spacing.minor,
    paddingHorizontal: UI_SIZES.spacing.small,
    paddingVertical: UI_SIZES.spacing.minor,
  },
  start: {
    color: theme.palette.primary.regular,
  },
  texts: {
    flexShrink: 1,
  },
});
