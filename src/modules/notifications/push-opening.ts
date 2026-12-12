/**
 * Opening of the push notifications that the user touches, with the intents of the modules (`intents.notification`, see
 * `runNotificationIntents`). The route they give is opened by a redirection: the screens that are open are left first, with a
 * confirmation if one of them asks it, and the tab of the route is shown (see `redirect` of `useNavigation`). A notification that no
 * intent opens is opened in the browser when it has a resource.
 *
 * When it is touched:
 * - the app is stopped: it is the notification that launches the app (`getInitialNotification`);
 * - the app is in the background or in the foreground (`onNotificationOpenedApp`).
 * Both are listened to by `PushNotificationsProvider` (`provider.tsx`), for the whole life of the app, which keeps the last one in
 * `usePushNotificationStore`. The session running opens it (`listenToPushNotifications`, from `sessionEffect`): the one kept
 * when it starts (a restored session at launch, or a sign-in), then each one touched until it ends.
 * `sessionEffect` is only called once the navigation shows the session: the tabs are there, the redirection can open a screen.
 */
import type { RemoteMessage } from '@react-native-firebase/messaging';

import { runNotificationIntents, type SessionEffectOptions } from '~/app/module';
import { createRedirect } from '~/app/navigation-new';
import { openUrl } from '~/framework/util/linking';
import {
  getAsResourceUriNotification,
  type IEntcoreTimelineNotification,
  notificationAdapter,
} from '~/framework/util/notifications';

import { usePushNotificationStore } from './store';

type PushOpeningOptions = Pick<SessionEffectOptions, 'modules' | 'navigation'>;

/** Parses the data of a push notification into a notification of the app (`undefined` if it has none). */
const parseNotification = (message: RemoteMessage) => {
  if (!message.data) return undefined;
  const { params } = message.data;
  return notificationAdapter({
    ...message.data,
    params: typeof params === 'string' ? JSON.parse(params) : params,
  } as IEntcoreTimelineNotification);
};

/** Opens the notification with the intents of the modules available for the user, else its resource in the browser. */
const openNotification = (message: RemoteMessage, { modules, navigation }: PushOpeningOptions) => {
  try {
    const notification = parseNotification(message);
    if (!notification) return;
    const route = runNotificationIntents(modules, notification);
    if (route) {
      // Typed like `redirect` of `useNavigation`: same arguments as `navigate` (`createRedirect` takes any navigation, untyped)
      const redirect = createRedirect(navigation) as PushOpeningOptions['navigation']['navigate'];
      redirect(...route);
      return;
    }
    const notificationWithUri = getAsResourceUriNotification(notification);
    if (notificationWithUri) openUrl(notificationWithUri.resource.uri);
  } catch (error) {
    console.error('[Notifications] Failed to open the push notification', error);
  }
};

/**
 * Listens to the push notifications for a session (`sessionEffect`): opens the notification kept, if any, then each one touched.
 * The navigation shows the session already (`sessionEffect` waits for it): the tabs are there, a redirection can open a screen.
 * @returns what stops listening, to call when the session ends (the cleanup of `sessionEffect`).
 */
export const listenToPushNotifications = (options: PushOpeningOptions) => {
  const { consumePendingMessage } = usePushNotificationStore.getState();
  const openPending = () => {
    const message = consumePendingMessage();
    if (message) openNotification(message, options);
  };
  openPending();
  return usePushNotificationStore.subscribe(({ pendingMessage }) => {
    if (pendingMessage) openPending();
  });
};
