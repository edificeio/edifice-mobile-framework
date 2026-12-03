/**
 * User module
 * The account of the user. It replaces the legacy user module (`framework/modules/user`), which is brought here step by step:
 * for now it has the home screen and the choice of the theme.
 */

import { EntModule } from '~/app/module';

import UserHomeScreen from './screens/home';
import UserThemeScreen from './screens/theme';

export default new EntModule({
  name: 'user',
  screens: {
    'user': UserHomeScreen,
    'user/theme': UserThemeScreen,
  },
});
