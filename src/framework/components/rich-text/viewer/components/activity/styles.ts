import { StyleSheet } from 'react-native';

import theme from '~/app/theme';
import { UI_SIZES } from '~/framework/components/constants';

export const TYPE_ICON_SIZE = UI_SIZES.elements.icon.xsmall;

const ACCENT = theme.palette.apps.orange;

export default StyleSheet.create({
  body: {
    padding: UI_SIZES.spacing.medium,
  },
  container: {
    backgroundColor: theme.palette.grey.white,
    borderColor: ACCENT.light,
    borderRadius: UI_SIZES.radius.mediumPlus,
    borderWidth: UI_SIZES.elements.border.default,
    marginVertical: UI_SIZES.spacing.minor,
    overflow: 'hidden',
  },
  header: {
    alignItems: 'center',
    backgroundColor: theme.palette.grey.fog,
    borderBottomWidth: UI_SIZES.elements.border.thin,
    borderColor: theme.palette.grey.pearl,
    flexDirection: 'row',
    gap: UI_SIZES.spacing.small,
    paddingHorizontal: UI_SIZES.spacing.medium,
    paddingVertical: UI_SIZES.spacing.small,
  },
  startButton: {
    alignSelf: 'stretch',
    backgroundColor: ACCENT.regular,
    borderRadius: UI_SIZES.radius.medium,
    paddingVertical: UI_SIZES.spacing.small,
  },
  title: {
    flexShrink: 1,
  },
  typePill: {
    alignItems: 'center',
    backgroundColor: ACCENT.pale,
    borderColor: ACCENT.light,
    borderRadius: UI_SIZES.radius.extraLarge,
    borderWidth: UI_SIZES.elements.border.thin,
    flexDirection: 'row',
    flexShrink: 0,
    gap: UI_SIZES.spacing.tiny,
    paddingHorizontal: UI_SIZES.spacing.small,
    paddingVertical: UI_SIZES.spacing.tiny,
  },
  typeText: {
    color: ACCENT.regular,
  },
});
