/**
 * Audience module
 * Reactions and views of the resources of other modules: the `Audience` bar (`components/`) and its two modals of details.
 * Loads the valid reaction types of the platform of the account each time a session starts (see `store.ts`).
 */

import { CoreModule } from '~/app/module-toolkit';

import { loadPlatformReactionTypes } from './actions';
import audienceReactionsModal from './screens/reactions';
import audienceViewsModal from './screens/views';

export default new CoreModule({
  modals: {
    'audience/reactions': audienceReactionsModal,
    'audience/views': audienceViewsModal,
  },
  name: 'audience',

  scope: ['audience'],

  // Failures are only logged: it must not prevent the use of the app
  sessionEffect: session => {
    loadPlatformReactionTypes(session).catch(e => console.warn('[Audience] Unable to load valid reaction types:', e));
  },
});
