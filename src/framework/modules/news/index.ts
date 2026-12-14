import { EntModule } from '~/app/module';

import { intents } from './intents';
import newsDetailsScreen from './screens/details';
import newsHomeScreen from './screens/home';

export default new EntModule({
  entries: {
    myApps: { route: 'news' },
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
