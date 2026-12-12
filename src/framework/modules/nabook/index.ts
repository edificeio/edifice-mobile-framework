import { EntModule } from '~/app/module';

import { intents } from './intents';
import nabookHomeScreen from './screens/home';

export default new EntModule({
  entries: {
    myApps: { route: 'nabook' },
  },
  entTrackingName: 'Nabook',
  intents,
  matchEntcoreApp: 'nabook',
  name: 'nabook',
  scope: ['nabook'],
  screens: {
    nabook: nabookHomeScreen,
  },
});
