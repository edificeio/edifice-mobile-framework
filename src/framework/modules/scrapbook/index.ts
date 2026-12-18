import { EntModule } from '~/app/module-toolkit';

import { intents } from './intents';
import scrapbookDetailsModal from './screens/details';
import scrapbookExplorerScreen from './screens/explorer';

export default new EntModule({
  entries: {
    home: { route: 'scrapbook' },
  },
  entTrackingName: 'Scrapbook',
  intents,
  matchEntcoreApp: 'Cahier Multimédia',
  modals: {
    'scrapbook/details': scrapbookDetailsModal,
  },
  name: 'scrapbook',
  scope: ['scrapbook'],
  screens: {
    scrapbook: scrapbookExplorerScreen,
  },
});
