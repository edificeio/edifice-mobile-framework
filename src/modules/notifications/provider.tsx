/**
 * Listens to the push notifications that the user touches, for the whole life of the app, with or without a session: the one that
 * launched the app, then the ones touched while it runs. Keeps the last one in `usePushNotificationStore`, where the session running
 * takes it to open it (see `push-opening.ts`).
 * Declared in `app/providers.ts`, mounted once at the start of the app: above the navigation, it can't open them itself.
 */
import React from 'react';

import { getInitialNotification, getMessaging, onNotificationOpenedApp } from '@react-native-firebase/messaging';

import { usePushNotificationStore } from './store';

export const PushNotificationsProvider = React.memo(function ({ children }: React.PropsWithChildren) {
  React.useEffect(() => {
    const { setPendingMessage } = usePushNotificationStore.getState();
    const messagingService = getMessaging();
    // The notification that launched the app, if any
    getInitialNotification(messagingService)
      .then(message => message && setPendingMessage(message))
      .catch(error => console.warn('[Notifications] Unable to get the notification that launched the app', error));
    // The ones touched while the app runs
    return onNotificationOpenedApp(messagingService, setPendingMessage);
  }, []);
  return <>{children}</>;
});
PushNotificationsProvider.displayName = 'PushNotificationsProvider';
