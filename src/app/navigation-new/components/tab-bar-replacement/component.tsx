import * as React from 'react';
import { StyleSheet, View } from 'react-native';

import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useTheme } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TabBarBackground } from '~/app/navigation-new/components/bar-background';
import { getTabBarStyle } from '~/app/navigation-new/navigators/styles';
import { isLegacyTheme } from '~/app/theme';

import styles from './styles';
import type { TabBarReplacementProps } from './types';

/**
 * Bar shown by a screen in place of the tab bar (see `useTabBarReplacement`), with the look of the tab bar: its style (`getTabBarStyle`:
 * the background, and the thin grey border of the legacy theme), its background with the line of the other themes (`TabBarBackground`),
 * its height (`useBottomTabBarHeight`: only in the tabs) and the bottom inset. Placed by the screen at the bottom of its layout, in the flow (not over the content).
 * The children lay out their content.
 */
export const TabBarReplacement = function ({ children }: Readonly<TabBarReplacementProps>) {
  const { bottom } = useSafeAreaInsets();
  const navTheme = useTheme();
  // The height of the tab bar, bottom inset included, measured by the tabs. Hidden (`display: 'none'`), the tab bar is measured as 0
  // (the JS tab bar applies the style to its view, without an animation): the height of the tab bar shown is kept. The bar is rendered
  // before the tab bar is hidden (`useTabBarReplacement` hides it in a layout effect, after this render), so the first height read is the one of the tab bar shown.
  const tabBarHeight = useBottomTabBarHeight();
  const [height, setHeight] = React.useState(tabBarHeight);
  if (tabBarHeight > 0 && tabBarHeight !== height) setHeight(tabBarHeight);
  const barStyle = React.useMemo(() => [getTabBarStyle(navTheme), { height, paddingBottom: bottom }], [bottom, height, navTheme]);
  return (
    <View accessibilityRole="toolbar" style={barStyle}>
      {!isLegacyTheme ? (
        <View style={StyleSheet.absoluteFill}>
          <TabBarBackground />
        </View>
      ) : null}
      <View style={isLegacyTheme ? styles.content : [styles.content, styles.contentBelowLine]}>{children}</View>
    </View>
  );
};
TabBarReplacement.displayName = 'TabBarReplacement';
