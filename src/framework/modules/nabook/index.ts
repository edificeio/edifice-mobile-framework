import { EntModule } from '~/app/module-toolkit';

import { intents } from './intents';
import nabookHomeScreen from './screens/home';

export default new EntModule({
  entries: {
    home: { route: 'nabook' },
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
