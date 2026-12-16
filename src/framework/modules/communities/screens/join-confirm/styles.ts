import { StyleSheet } from 'react-native';

import theme from '~/app/theme';
import { UI_SIZES } from '~/framework/components/constants';

export default StyleSheet.create({
  androidHeaderStyle: { backgroundColor: 'transparent' },
  container: {
    gap: UI_SIZES.spacing.medium,
    paddingHorizontal: UI_SIZES.spacing.big,
  },
  headerBlur: { backgroundColor: theme.ui.overlay.bar, height: '100%' },
  headerTitle: {
    color: theme.ui.text.regular,
    paddingVertical: UI_SIZES.spacing.small,
  },
  page: {
    flexGrow: 0,
  },
  welcomeNote: {
    backgroundColor: theme.palette.primary.pale,
    borderRadius: UI_SIZES.radius.mediumPlus,
    gap: UI_SIZES.spacing.minor,
    paddingHorizontal: UI_SIZES.spacing.medium,
    paddingVertical: UI_SIZES.spacing.small,
  },
  welcomeNoteTitle: {
    color: theme.palette.accent.regular,
  },
  welcomeNoteTitleContainer: {
    flexDirection: 'row',
    gap: UI_SIZES.spacing.minor,
  },
});

// In a formSheet, the ScrollView is not bounded by the visible sheet: it grows with its content, the sheet clips it
// natively and nothing scrolls. Cap it to the visible sheet height (window minus the top inset).
// iOS: the header is transparent and drawn over the content (`androidHeaderHeight` is 0).
// Android: the header is drawn inside the screen, above the ScrollView, so its height is subtracted.
export const getPageMaxHeight = (windowHeight: number, topInset: number, androidHeaderHeight: number) => ({
  maxHeight: windowHeight - topInset - androidHeaderHeight,
});
