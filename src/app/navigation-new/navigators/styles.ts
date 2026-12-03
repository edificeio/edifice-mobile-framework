import { StyleSheet } from 'react-native';

import theme from '~/app/theme';
import { UI_SIZES } from '~/framework/components/constants';

const { height: activeTabIconHeight, width: activeTabIconWidth } = UI_SIZES.elements.tabBarHighlight;

export default StyleSheet.create({
  // Rounded background of the icon of the active tab, for the themes that declare `tabBar.highlight`. Bigger than the container of the
  // icon, which has a fixed height: it overflows instead of pushing the label
  activeTabIcon: {
    backgroundColor: theme.ui.navigation.tabBar.highlight,
    borderRadius: activeTabIconHeight / 2,
    height: activeTabIconHeight,
    width: activeTabIconWidth,
  },
  tabIcon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  // The negative margin keeps the label on one line
  tabLabel: {
    marginHorizontal: -UI_SIZES.spacing.minor,
  },
});
