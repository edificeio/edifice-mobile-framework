import { StyleSheet, ViewStyle } from 'react-native';

import theme from '~/app/theme';
import { getScaleHeight, UI_SIZES } from '~/framework/components/constants';

const IMAGE_ASPECT_RATIO = 250 / 143;
const CELL_HEIGHT = getScaleHeight(48);

const cellBase: ViewStyle = {
  alignItems: 'center',
  backgroundColor: theme.palette.grey.white,
  borderColor: theme.palette.grey.white,
  borderRadius: UI_SIZES.radius.medium,
  borderWidth: UI_SIZES.dimensions.width.tiny,
  flex: 1,
  height: CELL_HEIGHT,
  justifyContent: 'center',
};

export default StyleSheet.create({
  cell: cellBase,
  cellError: {
    ...cellBase,
    borderColor: theme.palette.status.failure.regular,
  },
  cellPlaceholder: {
    backgroundColor: theme.palette.grey.cloudy,
    borderRadius: UI_SIZES.radius.small,
    bottom: UI_SIZES.spacing.minor,
    height: UI_SIZES.dimensions.width.small,
    position: 'absolute',
    width: '50%',
  },
  codeContainer: {
    backgroundColor: theme.palette.primary.pale,
    borderRadius: UI_SIZES.radius.mediumPlus,
    gap: UI_SIZES.spacing.minor,
    padding: UI_SIZES.spacing.medium,
  },
  codeField: {
    gap: UI_SIZES.spacing.tiny,
  },
  errorText: {
    color: theme.palette.status.failure.regular,
    textAlign: 'center',
  },
  image: {
    alignSelf: 'center',
    height: UI_SIZES.elements.image.large / IMAGE_ASPECT_RATIO,
    width: UI_SIZES.elements.image.large,
  },
  page: {
    gap: UI_SIZES.spacing.medium,
    paddingBottom: UI_SIZES.spacing.big,
  },
  text: {
    textAlign: 'center',
  },
});
