/**
 * Navigation Tab Bar Replacement
 *
 * A screen of a tab replaces the tab bar by its own bar (actions of a selection mode...) while a condition is true: `useTabBarReplacement`.
 * The hook is kept with its component, not in `hooks/` (an exception to the layout of the folder): the feature stays in one place.
 */
import * as React from 'react';

import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { type ParamListBase, useIsFocused, useNavigation, useTheme } from '@react-navigation/native';

import navigatorStyles, { getTabBarStyle } from '~/app/navigation-new/navigators/styles';

import { TabBarReplacement } from './component';

/**
 * Replaces the tab bar by `element` while `enabled` is true and the screen is focused.
 * - The tab bar is hidden by the option of the tab (`tabBarStyle` with `display: 'none'`), which the JS tab bar and the native one
 *   (`createNativeBottomTabNavigator`) both take; it comes back as soon as `enabled` is false or the screen loses the focus.
 * - The bar is not drawn by the tab bar: the hook returns it (`element` in a bar with the look and the height of the tab bar, see
 *   `TabBarReplacement`), and the screen places it at the bottom of its layout. It returns `null` while `enabled` is false.
 * Only for a screen of a tab (in the stack of a tab): the bar takes the height of the tab bar (`useBottomTabBarHeight`, which throws
 * outside of the tabs).
 * @param enabled whether the tab bar is replaced
 * @param element the content of the bar, laid out by the screen
 * @returns the bar to render at the bottom of the screen, or `null`
 */
export function useTabBarReplacement(enabled: boolean, element: React.ReactNode): React.ReactNode {
  const navigation = useNavigation();
  const navTheme = useTheme();
  const isFocused = useIsFocused();
  const hidesTabBar = enabled && isFocused;

  // A layout effect, not `useFocusEffect` (a passive effect, run after the frame is drawn): `setOptions` updates the state of the tab
  // navigator, and React applies the updates of a layout effect before drawing. So the tab bar is hidden (and shown back) in the same
  // frame as the replacement appears (and disappears), not one frame after it.
  React.useLayoutEffect(() => {
    if (!hidesTabBar) return;
    // The stack of the tab is a child of the tab navigator: its parent is the navigation of the tab, whose options draw the tab bar
    const tabs = navigation.getParent<BottomTabNavigationProp<ParamListBase>>();
    if (tabs?.getState().type !== 'tab') {
      if (__DEV__) console.warn('[useTabBarReplacement] The screen is not in a tab: the tab bar is not hidden.');
      return;
    }
    const tabBarStyle = getTabBarStyle(navTheme);
    tabs.setOptions({ tabBarStyle: [tabBarStyle, navigatorStyles.hiddenTabBar] });
    return () => tabs.setOptions({ tabBarStyle });
  }, [hidesTabBar, navigation, navTheme]);

  return enabled ? <TabBarReplacement>{element}</TabBarReplacement> : null;
}
