/**
 * Splashads module
 *
 * The ad of the day: when a session starts, if the platform has one for the profile of the user (`Platform.splashads`) and it was not
 * shown today, a modal shows it. A core module (no ENT app), like `debug`.
 */
import { CoreModule } from '~/app/module';

import { checkAndShowSplashAds } from './actions';
import splashadsModal from './screens/splashads';

export default new CoreModule({
  modals: {
    splashads: splashadsModal,
  },
  name: 'splashads',

  // Not awaited: a failure is only logged (see `checkAndShowSplashAds`)
  onSessionStart: (session, { navigation, signal }) => {
    checkAndShowSplashAds(session.platform, session.user.type, navigation, signal);
  },

  scope: ['splashads'],
});
