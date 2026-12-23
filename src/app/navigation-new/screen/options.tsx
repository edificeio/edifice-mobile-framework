import { Platform, StyleSheet, View } from 'react-native';

import { BottomTabNavigationOptions } from '@react-navigation/bottom-tabs';
import { HeaderTitle } from '@react-navigation/elements';
import { NativeStackNavigationOptions, NativeStackNavigatorProps } from '@react-navigation/native-stack';

import theme, { isLegacyTheme, navBarActionColor } from '~/app/theme';
import { UI_SIZES } from '~/framework/components/constants';

import { BarBackground } from '../components/bar-background';

/*
 * The navBar and the tabBar are drawn with a line (under the navBar, above the tabBar): `ui-navigation-line`, an image that the brand can
 * override (`assets/images/navigation/navigation-line.svg` of its override).
 * The legacy theme (`isLegacyTheme`) has no line: react-navigation paints its bars itself. Its options are overrides of the normal ones.
 * The options of the tabBar are in `navigators/tabs.tsx` (`tabsOptions`).
 */

/**
 * All screens have these options
 */
export const commonScreenOptions: NativeStackNavigationOptions & BottomTabNavigationOptions = {};

/**
 * All stack navigator have these options
 */
const commonStackOptions: NativeStackNavigatorProps['screenOptions'] = {
  ...commonScreenOptions,
  scrollEdgeEffects: { bottom: 'automatic', left: 'automatic', right: 'automatic', top: 'automatic' },
};

/** Background of the navBar, with the line under it (see `isLegacyTheme`). */
const NavBarBackground = () => (
  <BarBackground backgroundColor={theme.ui.navigation.navBar.background} barType="navBar" lineImage="ui-navigation-line" />
);

/**
 * For a screen that draws its own content behind its navBar. Use them instead of `headerTransparent` alone: the background of the navBar
 * (`headerBackground`, see `visibleStackScreenOptions`) would hide that content under an opaque bar.
 *
 * `headerMinimizeBehavior`: since iOS 27, a translucent header minimizes on scroll by default. `never` keeps it always expanded, as on
 * the previous versions. To get the iOS 27 behavior on a screen, give one of these values after these options:
 * - `automatic`: the system decides (default of react-navigation for a translucent header);
 * - `onScrollDown` / `onScrollUp`: the header minimizes when scrolling in that direction.
 */
export const transparentHeaderOptions = {
  headerBackground: undefined,
  headerMinimizeBehavior: 'never',
  headerTransparent: true,
} as const satisfies NativeStackNavigationOptions;

/**
 * Every stack screen that **hides** navBar have these options
 */
export const hiddenStackScreenOptions: NativeStackNavigatorProps['screenOptions'] = {
  headerShown: false,
};

/**
 * Android: the centered title is a React view, as wide as the room left between the header items, so it touches the one on the
 * right when it is long. The header item on the left (back or close button) is `headerButtonSizeAndroid` wide: an empty item of
 * the same width on the right keeps the title centered, with the same margins on both sides.
 * It is only a default: a screen giving its own `headerRight` replaces it.
 */
export const androidHeaderRightSpacerStyle = StyleSheet.create({
  closeButton: { width: UI_SIZES.navigation.headerButtonSizeAndroid + UI_SIZES.spacing.minor },
  default: { width: UI_SIZES.navigation.headerButtonSizeAndroid },
});

/**
 * The title of a visible header (see `visibleStackScreenOptions`): the native one on iOS, a React view with its `testID` on Android.
 * A screen that replaced it with `setOptions` (`headerTitleCustom`) gives these options back to show its title again.
 */
export const defaultHeaderTitleOptions: Pick<NativeStackNavigationOptions, 'headerTitle'> =
  Platform.OS === 'android'
    ? { headerTitle: ({ children }) => <HeaderTitle testID="header-title">{children}</HeaderTitle> }
    : { headerTitle: undefined };

/**
 * Every stack screen that **shows** navBar have these options
 *
 * E2E TESTS (Appium): the identifiers of the header are the same on iOS and Android, in modals or not
 * (see also the comment of `modalCloseButtonOptions`).
 * - Title: `header-title`.
 *   - iOS: the title is the NATIVE one (UIKit truncates it correctly, a React title would overflow under the header items).
 *     It can't carry a `testID`, so its identifier is set natively by `ios/appe/UINavigationBarTitleIdentifier.m`.
 *   - Android: `headerTitleAlign: 'center'` makes react-navigation render the title as a React view (`ScreenStackHeaderCenterView`),
 *     never as the native one. It is given here with a `testID` (`HeaderTitle` of react-navigation forwards it to its text).
 *     A default empty `headerRight` balances the left button, so the title is centered and keeps equal margins when it is long.
 *   - A screen that gives its own `headerTitle` replaces this one on Android: it must then set its own `testID="header-title"`
 *     (an empty title doesn't need one). On iOS a custom `headerTitle` is a React view too, so it needs it as well.
 * - Back button: `BackButton`. It is the NATIVE button (we don't render it, so we can't give it a `testID`):
 *   on iOS UIKit already names it `BackButton`, on Android the patch of `react-native-screens`
 *   (`patches/react-native-screens+*.patch`) does.
 */
export const visibleStackScreenOptions: NativeStackNavigatorProps['screenOptions'] = {
  headerBackButtonDisplayMode: 'minimal',
  headerBackground: !isLegacyTheme ? NavBarBackground : undefined,
  headerShadowVisible: !isLegacyTheme ? false : true,
  headerTintColor: navBarActionColor?.toString(), // @fixme: does not tint liquid glass buttons @see https://github.com/react-navigation/react-navigation/issues/12932
  headerTitleAlign: 'center',
  headerTitleStyle: { color: theme.ui.navigation.navBar.tint?.toString() },
  statusBarStyle: theme.ui.navigation.statusBarStyle,
  ...(Platform.OS === 'android' && {
    headerRight: () => <View style={androidHeaderRightSpacerStyle.default} />,
    ...defaultHeaderTitleOptions,
  }),
};
/**
 * Only the root stack navigator have these options
 */
export const rootStackOptions: NativeStackNavigatorProps['screenOptions'] = {
  ...commonStackOptions,
};

/**
 * The modals group & the tabStack group must have the same options
 */
export const tabStackOptions: NativeStackNavigatorProps['screenOptions'] = {
  ...commonStackOptions,
  ...visibleStackScreenOptions,
};
