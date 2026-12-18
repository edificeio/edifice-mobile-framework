import * as React from 'react';

import { BottomTabNavigationOptions, BottomTabNavigatorProps, createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator, NativeStackNavigationOptions } from '@react-navigation/native-stack';
import { useSelector } from 'react-redux';

import { EntModule, TabModule } from '~/app/module-toolkit';
import { useConfirmChangeTab } from '~/app/navigation-new';
import { getTabLabel } from '~/app/navigation-new/navigators';
import { UI_SIZES } from '~/framework/components/constants';
import { Picture, PictureProps, Svg } from '~/framework/components/picture';
import { CaptionText } from '~/framework/components/text';
import { selectors } from '~/framework/modules/auth/redux/reducer';
import { ModuleScreens } from '~/framework/navigation/moduleScreens';
import { tabModules } from '~/framework/navigation/tabModules';
import Feedback from '~/framework/util/feedback/feedback';
import { AnyNavigableModuleConfig } from '~/framework/util/moduleTool';
import { useEntApps } from '~/modules/myapps/hooks';

import { defaultTabOptions, tabBarIconSize, TabScreenLayout } from './layout';
import { createLeafStackNavigator } from './leaf-stack';
import { renderCoreModulesScreens } from './root-navigation';
import { AllModulesNavigationParams } from './types';

const MainTabs = createBottomTabNavigator();
const LeafStack = createLeafStackNavigator<AllModulesNavigationParams>();

export const MainNavigation = React.memo(function MainNavigation() {
  /**
   * IMPORTANT NOTE
   *
   * Due to a react-navigation bug, if MainNavigation re-renders while a native modal is open, screens desynchronises from navigation state,
   * leaving the app in a undefined state and tab stack not responding to navigation events.
   *
   * We cannot fix this issue ourselves, thus we enforce MainNaviagtion (and RootNavigation) to be re-rendered only if stringified data is changed.
   * Since apps rights are determined by the apps of `myapps` AND `session`, we MUST compte a stable value that determines if rights have changed or not.
   * This value is called `rightsMemoValue` and serves a memo dependency for everything in the component.
   */

  // ToDo: dependency narrowing over apps and not whole session

  const session = useSelector(selectors.session);
  const { apps } = useEntApps();
  /** Label of the tab of a module (see `getTabLabel`: the old modules have no `tab.labelI18n`). */
  const getModuleTabLabel = (module: { name: string; matchEntcoreApp?: string }) =>
    getTabLabel(undefined, { label: apps.find(app => app.name === module.matchEntcoreApp)?.label ?? module.name });
  const availableModules = React.useMemo(() => (session ? EntModule.getAvailableForAccount(session) : []), [session]);
  const availableTabModules = React.useMemo(() => EntModule.filterTabModules(availableModules), [availableModules]);
  const rightsMemoValue = React.useMemo(
    () => availableModules.map(module => module.name).toString() + apps.map(app => app.name).join(''),
    [apps, availableModules],
  );

  const tabModulesOptions = React.useMemo(
    () =>
      availableTabModules.map<BottomTabNavigationOptions>(m => ({
        tabBarButtonTestID: m.entries.home.tab.testId,
        tabBarIcon: ({ color, focused }) => <TabIcon module={m} focused={focused} size={tabBarIconSize} color={color} />,
        tabBarLabel: ({ color }) => (
          // negative marginHorizontal is necessary to prevent text wrapping
          <CaptionText numberOfLines={1} ellipsizeMode="middle" style={{ color, marginHorizontal: -UI_SIZES.spacing.minor }}>
            {getModuleTabLabel(m)}
          </CaptionText>
        ),
      })),

    [rightsMemoValue],
  );

  const tabModulesScreens = React.useMemo(
    () =>
      availableTabModules.map(tabModule => {
        return () => (
          <LeafStack.Navigator key={tabModule.name} initialRouteName={tabModule.entries.home.route}>
            {
              // New Modules screens here
              availableModules.map(module => (
                <LeafStack.Group key={module.name}>
                  {module.renderScreens ? module.renderScreens(LeafStack as ReturnType<typeof createNativeStackNavigator>) : null}
                </LeafStack.Group>
              ))
            }
            {
              // Old modules screens here
              ModuleScreens.all
            }
            {
              // Root modules replica here
              renderCoreModulesScreens(LeafStack)
            }
          </LeafStack.Navigator>
        );
      }),
    [rightsMemoValue],
  );

  /**
   * @deprecated remove when every module is ported to new module system.
   */
  const oldTabModules = React.useMemo(() => {
    return session
      ? tabModules
          .get()
          .filterAvailables(session)
          .sort((a, b) => a.config.displayOrder - b.config.displayOrder)
      : [];
  }, [rightsMemoValue]);

  /**
   * @deprecated remove when every module is ported to new module system.
   */
  const oldTabModulesScreens = React.useMemo(
    () =>
      oldTabModules.map(tabModule => {
        return () => (
          <LeafStack.Navigator key={tabModule.config.name} initialRouteName={tabModule.config.routeName}>
            {
              // New Modules screens here
              availableModules.map(module => (
                <LeafStack.Group key={module.name}>
                  {module.renderScreens ? module.renderScreens(LeafStack as ReturnType<typeof createNativeStackNavigator>) : null}
                </LeafStack.Group>
              ))
            }
            {
              // Old modules screens here
              ModuleScreens.all
            }
            {
              // Root modules replica here
              renderCoreModulesScreens(LeafStack)
            }
          </LeafStack.Navigator>
        );
      }),
    [rightsMemoValue],
  );

  /**
   * @deprecated remove when every module is ported to new module system.
   */
  const oldTabModulesOptions = React.useMemo(() => {
    return oldTabModules.map<BottomTabNavigationOptions>(m => ({
      tabBarButtonTestID: m.config.testID,
      tabBarIcon: props => createOldTabIcon(m.config, props),
      tabBarLabel: ({ color }) => (
        // negative marginHorizontal is necessary to prevent text wrapping
        <CaptionText numberOfLines={1} ellipsizeMode="middle" style={{ color, marginHorizontal: -UI_SIZES.spacing.minor }}>
          {getModuleTabLabel(m.config)}
        </CaptionText>
      ),
    }));
  }, [rightsMemoValue]);

  // Same value as `popToTopOnBlur` of `defaultTabOptions` (`layout.tsx`)
  const confirmChangeTabListeners = useConfirmChangeTab({ popToTopOnBlur: true });
  const tabListeners: NonNullable<BottomTabNavigatorProps['screenListeners']> = props => ({
    ...confirmChangeTabListeners(props),
    tabPress: event => {
      Feedback.tabPressed();
      confirmChangeTabListeners(props).tabPress?.(event);
    },
  });

  return React.useMemo(
    () => (
      <MainTabs.Navigator
        screenLayout={TabScreenLayout}
        screenOptions={defaultTabOptions}
        detachInactiveScreens
        screenListeners={tabListeners}>
        {
          // New Modules tabs here
          availableTabModules.map((tabModule, index) => {
            return (
              <MainTabs.Screen
                component={tabModulesScreens[index]}
                options={tabModulesOptions[index]}
                key={`tab-${tabModule.name}`}
                name={`tab-${tabModule.name}`}
              />
            );
          })
        }
        {
          // Old Modules tabs here
          oldTabModules.map((tabModule, index) => {
            return (
              <MainTabs.Screen
                component={oldTabModulesScreens[index]}
                options={oldTabModulesOptions[index]}
                key={`tab-${tabModule.config.name}`}
                name={`tab-${tabModule.config.name}`}
              />
            );
          })
        }
      </MainTabs.Navigator>
    ),
    [rightsMemoValue],
  );
});
export const MainNavigationOptions: NativeStackNavigationOptions = { headerShown: false };

function TabIcon({ color, focused, module, size }: { module: TabModule<string>; focused: boolean; color: string; size: number }) {
  return (
    <Svg
      width={size}
      height={size}
      name={focused ? module.entries.home.tab.iconActive : module.entries.home.tab.iconInactive}
      fill={color}
    />
  );
}

/**
 * @deprecated remove when all modules are ported to new module system
 * @param moduleConfig
 * @param props
 * @returns
 */
const createOldTabIcon = (
  moduleConfig: AnyNavigableModuleConfig,
  props: Parameters<Required<BottomTabNavigationOptions>['tabBarIcon']>[0],
) => {
  let dp: Partial<PictureProps> = { ...moduleConfig.displayPictureBlur };
  props.size = tabBarIconSize;
  if (dp.type === 'Image') {
    dp.style = [dp.style, { height: props.size, width: props.size }];
  } else if (dp.type === 'Icon') {
    dp.size = dp.size ?? props.size;
    dp.color = dp.color ?? props.color;
    dp.name = dp.name ?? 'more_vert';
  } else if (dp.type === 'Svg') {
    dp.name = dp.name ?? 'ui-options';
    dp.height = props.size;
    dp.width = props.size;
    dp.fill = props.color;
  }
  if (props.focused) {
    dp = { ...dp, ...moduleConfig.displayPictureFocus, fill: props.color } as Partial<PictureProps>;
  }
  return <Picture {...dp} />;
};
