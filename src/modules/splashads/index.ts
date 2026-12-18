/**
 * Splashads module
 *
 * The ad of the day: when a session starts, if the platform has one for the profile of the user (`Platform.splashads`) and it was not
 * shown today, a modal shows it. A core module (no ENT app), like `debug`.
 */
import { CoreModule } from '~/app/module-toolkit';

import { checkAndShowSplashAds, hasTodaySplashads } from './actions';
import splashadsModal from './screens/splashads';

export default new CoreModule({
  entries: {
    // « Annonce du jour » in « Mon compte »: shown on the day the splashads were found
    userMenu: [
      {
        icon: 'ui-megaphone',
        if: hasTodaySplashads,
        labelI18n: 'user-page-splashads',
        order: 30,
        route: 'splashads',
        section: 'others',
        testID: 'account-splashads',
      },
    ],
  },
  modals: {
    splashads: splashadsModal,
  },
  name: 'splashads',

  // Not awaited: a failure is only logged (see `checkAndShowSplashAds`)
  sessionEffect: (session, { navigation, signal }) => {
    checkAndShowSplashAds(session.platform, session.user.type, navigation, signal);
  },
});
