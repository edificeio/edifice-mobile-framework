import { StyleSheet } from 'react-native';

import theme from '~/app/theme';
import { UI_SIZES } from '~/framework/components/constants';

export default StyleSheet.create({
  app: {
    alignItems: 'center',
    gap: UI_SIZES.spacing.small,
  },
  appLogo: {
    height: UI_SIZES.elements.icon.xxxlarge,
    width: UI_SIZES.elements.icon.xxxlarge,
  },
  callToAction: {
    color: theme.palette.complementary.blue.dark,
    textAlign: 'center',
  },
  caption: {
    color: theme.palette.grey.graphite,
    textAlign: 'center',
  },
  centered: {
    textAlign: 'center',
  },
  content: {
    gap: UI_SIZES.spacing.big,
    padding: UI_SIZES.spacing.medium,
  },
  links: {
    gap: UI_SIZES.spacing.small,
  },
  message: {
    backgroundColor: theme.palette.complementary.yellow.pale,
    borderColor: theme.palette.complementary.yellow.light,
    borderRadius: UI_SIZES.radius.extraLarge,
    borderWidth: UI_SIZES.border.thin,
    gap: UI_SIZES.spacing.big,
    padding: UI_SIZES.spacing.medium,
  },
});
