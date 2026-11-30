import { PixelRatio, StyleSheet } from 'react-native';

import theme from '~/app/theme';
import { getScaleWidth, UI_SIZES } from '~/framework/components/constants';
import { TextSizeStyle } from '~/framework/components/text';

const LOADER_HEIGHT =
  TextSizeStyle.Normal.lineHeight * PixelRatio.getFontScale() + UI_SIZES.spacing.minor * 2 + UI_SIZES.spacing.tiny * 2;

export const styles = StyleSheet.create({
  activeContainer: {
    backgroundColor: theme.palette.primary.pale,
  },
  container: {
    alignItems: 'center',
    borderRadius: UI_SIZES.radius.medium,
    flexDirection: 'row',
    gap: UI_SIZES.spacing.tiny,
    justifyContent: 'center',
    minWidth: getScaleWidth(101),
    padding: UI_SIZES.spacing.minor,
  },
  inactiveContainer: {
    backgroundColor: theme.palette.grey.white,
  },
  loaderContainer: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    flexDirection: 'row',
    flexShrink: 1,
    justifyContent: 'center',
  },
  loaderContainerFullWidth: {
    alignSelf: 'stretch',
  },
  loaderContent: {
    borderRadius: UI_SIZES.radius.input,
    height: LOADER_HEIGHT,
    width: UI_SIZES.elements.segmentedControl.segmentWidth,
  },

  loaderContentFullWidth: {
    width: '100%',
  },
  // The width travels down from the parent to the segments, one level per style. A segment never
  // drops below its own, so enough of them overflow the row and it scrolls.
  matchParentWidthContent: {
    flexGrow: 1,
  },

  matchParentWidthItem: {
    flexGrow: 1,
    width: UI_SIZES.elements.segmentedControl.segmentWidth,
  },
  // The frame moves up to the scroll view, which stays put, the row being the part that travels.
  matchParentWidthRow: {
    borderWidth: 0,
    flexGrow: 1,
  },
  matchParentWidthScrollView: {
    alignSelf: 'stretch',
    borderColor: theme.palette.primary.pale,
    borderRadius: UI_SIZES.radius.input,
    borderWidth: UI_SIZES.border.thin,
  },
  scrollContainer: {
    borderColor: theme.palette.primary.pale,
    borderRadius: UI_SIZES.radius.input,
    borderWidth: UI_SIZES.border.thin,
    flexDirection: 'row',
    gap: UI_SIZES.spacing.tiny,
    padding: UI_SIZES.spacing.tiny,
  },
});
