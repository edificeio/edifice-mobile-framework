/**
 * Navigation Tabs
 *
 * Tabs that are displayed when user is logged in.
 * TabNavigator is a direct child of the Root Stack, like modals.
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';

import {
  BottomTabBarButtonProps,
  BottomTabNavigationOptions,
  BottomTabNavigatorProps,
  createBottomTabNavigator,
  createBottomTabScreen,
} from '@react-navigation/bottom-tabs';
import { PlatformPressable } from '@react-navigation/elements';

import { AllModulesStaticScreens, AnyTabModule, isModuleAvailableForUser, useModuleScreens, useTabModules } from '~/app/module';
import theme, { isLegacyTheme } from '~/app/theme';
import { UI_SIZES } from '~/framework/components/constants';
import { Svg } from '~/framework/components/picture';
import { CaptionBoldText, CaptionText } from '~/framework/components/text';
import Feedback from '~/framework/util/feedback/feedback';
import { useSession } from '~/modules/auth/store/accounts';
import { type EntAppDisplay, useModuleAppDisplay } from '~/modules/myapps/hooks';
import { I18n } from '~/util/i18n';

import { getTabScreenName, type TabScreenName } from './names';
import styles from './styles';
import { createTabStackNavigation } from './tab-stack';
import { BarBackground } from '../components/bar-background';
import { useUrlOpening } from '../hooks/open-module';
import { commonScreenOptions } from '../screen/options';
import { useConfirmChangeTab } from '../util/change-tab';
import { useUserScreensReady } from '../util/user-screens-ready';

/**
 * Label of the tab of a module: an arbitrary rule, kept here. In order:
 * 1. the translation of `entries.home.tab.labelI18n`, when the module gives one (and the key has a translation);
 * 2. else the label of the app of the module (`useModuleAppDisplay`: `appName` translated by the server, loaded by `myapps`, else the
 *    name of the module, always defined).
 */
export const getTabLabel = (tab: { labelI18n?: string } | undefined, appDisplay: Pick<EntAppDisplay, 'label'>): string => {
  const key = tab?.labelI18n;
  const translated = key ? I18n.get(key) : undefined;
  return translated && translated !== key ? translated : appDisplay.label;
};

/** Label of a tab: the translation of `entries.home.tab.labelI18n`, else the label of the app of the module, else its name (see `getTabLabel`). */
function TabLabel({
  color,
  focused,
  module,
}: { module: AnyTabModule } & Parameters<Extract<BottomTabNavigationOptions['tabBarLabel'], Function>>[0]) {
  const label = getTabLabel(module.entries.home.tab, useModuleAppDisplay(module.name));
  const style = React.useMemo(() => [styles.tabLabel, { color }], [color]);
  // Legacy theme: the label of the active tab is not bold
  const LabelText = focused && !isLegacyTheme ? CaptionBoldText : CaptionText;
  return (
    <LabelText numberOfLines={1} ellipsizeMode="middle" style={style}>
      {label}
    </LabelText>
  );
}

export const tabBarIconSize = UI_SIZES.elements.icon.small;

function TabIcon({
  color,
  focused,
  iconActive,
  iconInactive,
}: Readonly<AnyTabModule['entries']['home']['tab'] & Parameters<Extract<BottomTabNavigationOptions['tabBarIcon'], Function>>[0]>) {
  const icon = <Svg width={tabBarIconSize} height={tabBarIconSize} name={focused ? iconActive : iconInactive} fill={color} />;
  return <View style={focused ? [styles.tabIcon, styles.activeTabIcon] : styles.tabIcon}>{icon}</View>;
}

/**
 * Whether the tab of the module is shown: only if the session can use the module (see `isModuleAvailableForUser`).
 * The tabs are only rendered with a session. Without one (while they are leaving, after a sign-out), they are all kept: hiding them
 * all would leave the tab navigator without any screen, which throws.
 */
const useIsTabAvailable = (module: AnyTabModule) => {
  const session = useSession();
  return session === undefined || isModuleAvailableForUser(module, session);
};

const createTabRoute = (screens: AllModulesStaticScreens, module: AnyTabModule) => {
  const { route, tab: tabConfig } = module.entries.home;
  const useIsAvailable = () => useIsTabAvailable(module);
  return createBottomTabScreen({
    if: useIsAvailable,
    // The colors of the tabs are the ones of the tab bar (`tabsOptions`)
    options: {
      tabBarButtonTestID: tabConfig.testId,
      tabBarIcon: props => <TabIcon {...props} {...tabConfig} />,
      tabBarIconStyle: {
        height: tabBarIconSize,
        width: tabBarIconSize,
      },
      tabBarLabel: props => <TabLabel {...props} module={module} />,
    },
    screen: createTabStackNavigation(screens, route),
  });
};

/**
 * Tab screens of the modules that can have a tab, indexed by `getTabScreenName(module.name)`. At runtime, only the ones of the list of
 * the level of the theme are declared (`useTabModules`).
 */
type AllModulesTabRoutes = {
  [Module in AnyTabModule as TabScreenName<Module['name']>]: ReturnType<typeof createTabRoute>;
};

/**
 * Gather all static tabs from modules.
 * @returns
 */
export const useModuleTabRoutes = (): AllModulesTabRoutes => {
  const tabModules = useTabModules();
  const screens = useModuleScreens();
  // The tabs of the list of the level of the theme are declared, in its order: each one is shown only if the session can use its
  // module (`if`), so the navigation stays static.
  return React.useMemo(() => {
    return Object.assign(
      {},
      ...tabModules.map(module => ({
        [getTabScreenName(module.name)]: createTabRoute(screens, module),
      })),
    );
  }, [screens, tabModules]);
};

const tabBarStyles = StyleSheet.create({
  // The button keeps the spacing of the design, the line (`UI_SIZES.border.small`) included in its top padding
  button: {
    gap: UI_SIZES.spacing.tiny,
    paddingBottom: 0,
    paddingHorizontal: UI_SIZES.spacing.minor,
    paddingTop: UI_SIZES.border.small + UI_SIZES.spacing.minor,
  },
  // Legacy theme: no line, a thin border instead (its color comes from the navigation theme, see `tabsOptions`)
  legacyTabBar: {
    borderTopWidth: UI_SIZES.border.thin,
  },
  // The height of the design, plus the line, plus the bottom inset that a given height leaves out
  tabBar: {
    borderTopWidth: 0,
  },
});

/**
 * Button of the tab bar without the ripple of Android: the default one (`PlatformPressable`) draws it with no option to remove it,
 * so its color is made transparent. It does nothing more than the default one (the tab press feedback is in the tab listeners).
 */
const TabBarButton = (props: BottomTabBarButtonProps) => (
  <PlatformPressable {...props} pressColor="transparent" style={[props.style, !isLegacyTheme && tabBarStyles.button]} />
);

/** Background of the tabBar, with the line above it (see `isLegacyTheme`). */
const TabBarBackground = () => (
  <BarBackground backgroundColor={theme.ui.navigation.tabBar.background} barType="tabBar" lineImage="ui-navigation-line" />
);

/**
 * What the tabs do when the user opens or leaves one, apart from how they look (`tabsOptions`). Given to `useConfirmChangeTab` too:
 * `popToTopOnBlur` alone decides whether leaving a tab closes its screens, so whether the user is asked first.
 */
const tabsBehaviorOptions = {
  freezeOnBlur: true,
  lazy: true,
  popToTopOnBlur: true,
} satisfies BottomTabNavigationOptions;

export const tabsOptions: BottomTabNavigatorProps['screenOptions'] = ({ theme: navTheme }) => ({
  ...commonScreenOptions,
  ...tabsBehaviorOptions,
  headerShown: false,
  tabBarActiveTintColor: theme.ui.navigation.tabBar.tintFocus?.toString(),
  tabBarBackground: !isLegacyTheme ? TabBarBackground : undefined,
  tabBarButton: TabBarButton,
  tabBarInactiveTintColor: theme.ui.navigation.tabBar.tintBlur?.toString(),
  tabBarStyle: [
    { backgroundColor: theme.ui.navigation.tabBar.background },
    isLegacyTheme ? [tabBarStyles.legacyTabBar, { borderTopColor: navTheme.colors.border }] : tabBarStyles.tabBar,
  ],
});

/**
 * Around the tabs, the screens of the user: tells the app each time they are ready (`useUserScreensReady`), and opens in the app the
 * urls of the platform that a module takes (`useUrlOpening`).
 */
const TabsLayout = ({ Navigator }: { Navigator: React.ComponentType }) => {
  useUserScreensReady();
  useUrlOpening();
  return <Navigator />;
};

export const useTabNavigation = () => {
  const tabs = useModuleTabRoutes();
  const confirmChangeTabListeners = useConfirmChangeTab(tabsBehaviorOptions);
  const tabListeners = React.useCallback<NonNullable<BottomTabNavigatorProps['screenListeners'] & Function>>(
    props => ({
      ...confirmChangeTabListeners(props),
      tabPress: event => {
        Feedback.tabPressed();
        confirmChangeTabListeners(props).tabPress?.(event);
      },
    }),
    [confirmChangeTabListeners],
  );
  const Navigation = React.useMemo(
    () =>
      createBottomTabNavigator({
        screenListeners: tabListeners,
        screenOptions: tabsOptions,
        screens: tabs,
      }).with(TabsLayout),
    [tabListeners, tabs],
  );
  return Navigation;
};
