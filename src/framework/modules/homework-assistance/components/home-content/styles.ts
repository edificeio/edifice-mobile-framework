import { StyleSheet } from 'react-native';

import { UI_SIZES } from '~/framework/components/constants';
import { BUTTON_WIDTH } from '~/framework/modules/homework-assistance/components/feedback-menu/button/styles';

export default StyleSheet.create({
  backgroundImage: {
    bottom: 80,
    maxHeight: 300,
    opacity: 0.8,
    position: 'absolute',
    right: -UI_SIZES.spacing.major,
  },
  container: {
    rowGap: UI_SIZES.spacing.medium,
  },
  containerPadding: {
    paddingBottom: BUTTON_WIDTH + UI_SIZES.spacing.minor,
  },
  parametersContainer: {
    padding: UI_SIZES.spacing.big,
    rowGap: UI_SIZES.spacing.medium,
  },
  primaryText: {
    textAlign: 'center',
  },
  rowContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    height: 40,
  },
  secondaryText: {
    marginLeft: UI_SIZES.spacing.minor,
  },
});
