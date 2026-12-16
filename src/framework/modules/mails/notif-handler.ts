/**
 * Conversation notif handler
 *
 * The notifHandler registers some behaviours for given notif types and event-types.
 * It applicates to both timelineNotififation and pushNotifications.
 */
import { getAsResourceIdNotification } from '~/framework/util/notifications';
import {
  getNotificationScreenAction,
  handleNotificationNavigationAction,
  NotifHandlerThunkAction,
  registerNotifHandlers,
} from '~/framework/util/notifications/routing';

import moduleConfig from './module-config';
import { mailsRouteNames } from './navigation';

const handleConversationNotificationAction: NotifHandlerThunkAction =
  (notification, trackCategory, navigation, dispatch, allowSwitchTab) => async () => {
    try {
      const notif = getAsResourceIdNotification(notification);
      // As conversation & carbonio use same type & event-type
      // We must redirect only conversation ones
      if (!notif || notif?.resource.uri.indexOf('conversation') === -1) return { managed: 0 };

      const navAction = getNotificationScreenAction({
        allowSwitchTab,
        moduleName: moduleConfig.name,
        params: {
          fromTimeline: true,
          id: notif.resource.id,
        },
        screen: mailsRouteNames.details,
      });

      handleNotificationNavigationAction(navAction, navigation, dispatch);

      return {
        managed: 1,
        trackInfo: { action: 'Mails', name: `${notification.type}.${notification['event-type']}` },
      };
    } catch {
      return { managed: 0 };
    }
  };

export default () =>
  registerNotifHandlers([
    {
      'event-type': 'SEND-MESSAGE',
      'notifHandlerAction': handleConversationNotificationAction,
      'type': 'MESSAGERIE',
    },
  ]);
