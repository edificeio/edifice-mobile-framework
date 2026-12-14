import { StyleSheet } from 'react-native';

import theme from '~/app/theme';
import { UI_SIZES } from '~/framework/components/constants';

import { BUTTON_WIDTH } from './button/styles';

export default StyleSheet.create({
  backdropContainer: {
    height: '100%',
    position: 'absolute',
    width: '100%',
  },
  buttonContainer: {
    left: UI_SIZES.spacing.medium,
    position: 'absolute',
    top: -BUTTON_WIDTH / 2,
  },
  closeButtonContainer: {
    padding: UI_SIZES.spacing.minor,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  description: {
    marginBottom: UI_SIZES.spacing.medium,
    textAlign: 'center',
  },
  floatingButtonContainer: {
    bottom: UI_SIZES.spacing.medium,
    position: 'absolute',
    right: UI_SIZES.spacing.medium,
  },
  mainContainer: {
    backgroundColor: theme.ui.background.card,
    borderColor: theme.palette.grey.cloudy,
    borderRadius: UI_SIZES.radius.card,
    borderWidth: UI_SIZES.border.thin,
    bottom: UI_SIZES.spacing.medium,
    left: UI_SIZES.spacing.medium,
    padding: UI_SIZES.spacing.medium,
    paddingTop: UI_SIZES.spacing.large,
    position: 'absolute',
    width: UI_SIZES.screen.width - 2 * UI_SIZES.spacing.medium,
  },
});
