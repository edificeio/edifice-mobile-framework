import { EntModule } from '~/app/module-toolkit';

import { intents } from './intents';
import newsDetailsScreen from './screens/details';
import newsHomeScreen from './screens/home';

export default new EntModule({
  entries: {
    home: { route: 'news' },
  },
  entTrackingName: 'Actualites',
  intents,
  matchEntcoreApp: 'Actualites',
  name: 'news',
  scope: ['actualites'],
  screens: {
    'news': newsHomeScreen,
    'news/details': newsDetailsScreen,
  },
});
