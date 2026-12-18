/**
 * Notifications module
 * Push notifications (Firebase Cloud Messaging): the device is registered with the platform of the account for the length of its
 * session, and unregistered when the session ends. Crucial at login/logout/account switch.
 * The notifications touched are opened in the session running, or when the next one starts (see `push-opening.ts`).
 */

import { CoreModule } from '~/app/module-toolkit';
import firebaseService from '~/framework/util/notifications/service';

import { listenToPushNotifications } from './push-opening';

export default new CoreModule({
  name: 'notifications',

  scope: ['timeline'],

  sessionEffect: (session, options) => {
    // The device is registered for the account once the navigation shows the session: the registration may ask the user for the
    // permission to notify, which must show over the home, not over the sign-in (`onSuccess` of `sessionSetup` runs before the screens
    // of the user are mounted). Not awaited: registration failures are only logged (by the service), not being notified must not
    // prevent the use of the app. No cleanup: undone by `sessionTeardown` below, which is also called when the app was killed.
    firebaseService.enablePushNotificationsForAccount(session);
    // The notifications touched are opened until the session ends
    return listenToPushNotifications({ ...options, session });
  },

  // Unregisters the device registered by `sessionEffect` above
  sessionTeardown: account => firebaseService.disablePushNotificationsForAccount(account),
});
