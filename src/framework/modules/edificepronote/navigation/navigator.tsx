import * as React from 'react';

import moduleConfig from '~/framework/modules/edificepronote/module-config';
import EdificePronoteHomeScreen, { computeNavBar as homeNavBar } from '~/framework/modules/edificepronote/screens/home';
import { createModuleNavigator } from '~/framework/navigation/moduleScreens';

import { EdificePronoteNavigationParams, edificePronoteRouteNames } from '.';

export default () =>
  createModuleNavigator<EdificePronoteNavigationParams>(moduleConfig.name, Stack => (
    <Stack.Screen
      name={edificePronoteRouteNames.home}
      component={EdificePronoteHomeScreen}
      options={homeNavBar}
      initialParams={{}}
    />
  ));
