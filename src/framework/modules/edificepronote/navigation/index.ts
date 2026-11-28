import { ParamListBase } from '@react-navigation/native';

import moduleConfig from '~/framework/modules/edificepronote/module-config';
import type { EdificePronoteHomeScreen } from '~/framework/modules/edificepronote/screens/home';

export const edificePronoteRouteNames = {
  home: `${moduleConfig.routeName}` as 'home',
};

export interface EdificePronoteNavigationParams extends ParamListBase {
  home: EdificePronoteHomeScreen.NavParams;
}
