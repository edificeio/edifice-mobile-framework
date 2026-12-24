import { StyleSheet } from 'react-native';

import { getScaleWidth, UI_SIZES } from '~/framework/components/constants';

// Width over height of the e-Enfance logo, so that it keeps its proportions.
const LOGO_RATIO = 720 / 398;
const LOGO_WIDTH = getScaleWidth(180);

export default StyleSheet.create({
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: UI_SIZES.spacing.small,
    justifyContent: 'center',
  },
  intro: {
    alignItems: 'center',
    gap: UI_SIZES.spacing.medium,
    paddingBottom: UI_SIZES.spacing.medium,
    paddingHorizontal: UI_SIZES.spacing.small,
  },
  logo: {
    height: LOGO_WIDTH / LOGO_RATIO,
    width: LOGO_WIDTH,
  },
  text: {
    textAlign: 'center',
  },
});
