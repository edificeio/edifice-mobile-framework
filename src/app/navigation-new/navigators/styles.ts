import { StyleSheet } from 'react-native';

import type { Theme } from '@react-navigation/native';

import theme, { isLegacyTheme } from '~/app/theme';
import { UI_SIZES } from '~/framework/components/constants';

const { height: activeTabIconHeight, width: activeTabIconWidth } = UI_SIZES.elements.tabBarHighlight;

const styles = StyleSheet.create({
  // Rounded background of the icon of the active tab, for the themes that declare `tabBar.highlight`. Bigger than the container of the
  // icon, which has a fixed height: it overflows instead of pushing the label
  activeTabIcon: {
    backgroundColor: theme.ui.navigation.tabBar.highlight,
    borderRadius: activeTabIconHeight / 2,
    height: activeTabIconHeight,
    width: activeTabIconWidth,
  },
  // Hides the tab bar (`useTabBarReplacement`): the only way that both the JS tab bar and the native one (`createNativeBottomTabNavigator`) take
  hiddenTabBar: {
    display: 'none',
  },
  // Legacy theme: no line, a thin border instead (its color comes from the navigation theme, see `getTabBarStyle`)
  legacyTabBar: {
    borderTopWidth: UI_SIZES.border.thin,
  },
  // The line of the theme is drawn by the background of the tab bar (`BarBackground`)
  tabBar: {
    borderTopWidth: 0,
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

export default styles;

/**
 * Style of the tab bar, for the options of the tabs (`tabsOptions`) and for `useTabBarReplacement`, which hides the tab bar then gives it
 * back: options set by a screen replace the ones of the navigator, so the default style must be given again, not `undefined`.
 */
export const getTabBarStyle = (navTheme: Theme) => [
  { backgroundColor: theme.ui.navigation.tabBar.background },
  isLegacyTheme ? [styles.legacyTabBar, { borderTopColor: navTheme.colors.border }] : styles.tabBar,
];
