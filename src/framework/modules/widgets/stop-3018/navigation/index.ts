import { ParamListBase } from '@react-navigation/native';

import moduleConfig from '~/framework/modules/widgets/stop-3018/module-config';
import type { Stop3018HomeScreenNavParams } from '~/framework/modules/widgets/stop-3018/screens/home';

export const stop3018RouteNames = {
  home: `${moduleConfig.routeName}` as 'home',
};
export interface Stop3018NavigationParams extends ParamListBase {
  home: Stop3018HomeScreenNavParams;
}
