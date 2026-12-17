import * as React from 'react';

import moduleConfig from '~/framework/modules/widgets/stop-3018/module-config';
import Stop3018HomeScreen, { computeNavBar as homeNavBar } from '~/framework/modules/widgets/stop-3018/screens/home';
import { setModalModeForRoutes } from '~/framework/navigation/hideTabBarAndroid';
import { createModuleNavigator } from '~/framework/navigation/moduleScreens';

import { Stop3018NavigationParams, stop3018RouteNames } from '.';

export default () =>
  createModuleNavigator<Stop3018NavigationParams>(moduleConfig.name, Stack => (
    <>
      <Stack.Group screenOptions={{ presentation: 'modal' }}>
        <Stack.Screen name={stop3018RouteNames.home} component={Stop3018HomeScreen} options={homeNavBar} initialParams={{}} />
      </Stack.Group>
    </>
  ));

setModalModeForRoutes([stop3018RouteNames.home]);
